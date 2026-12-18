-- /usr/lib/oui-httpd/rpc/xroute
-- Full-featured GL.iNet SDK4 RPC bridge for XRoute (Lua 5.1 / ngx_lua -> ubus luci.xroute + UCI)

local uci = require "uci"
local ubus_lib = require "ubus"
local cjson = require "cjson"

local M = {}

math.randomseed(os.time() + (ngx and ngx.worker and ngx.worker.pid and ngx.worker.pid() or 0))

local function trim(s)
    if type(s) ~= "string" then return "" end
    return (s:gsub("^%s+", ""):gsub("%s+$", ""))
end

local function valid_sid(id)
    return type(id) == "string" and id:match("^[A-Za-z0-9_]+$") ~= nil
end

local function norm_bool(v, def)
    if v == nil then return def or "0" end
    if v == true or v == "1" or v == 1 or v == "true" then return "1" end
    return "0"
end

local function gen_unique_id(c, prefix)
    for _ = 1, 16 do
        local id = prefix .. string.format("%04x%04x", os.time() % 65536, math.random(0, 65535))
        if not c:get("xroute", id) then
            return id
        end
    end
    return prefix .. tostring(os.time()) .. "_" .. tostring(math.random(1000, 9999))
end

local function to_list(v)
    if type(v) == "table" then
        local out = {}
        for _, item in ipairs(v) do
            if type(item) == "string" and trim(item) ~= "" then
                out[#out + 1] = trim(item)
            end
        end
        return out
    elseif type(v) == "string" and trim(v) ~= "" then
        return { trim(v) }
    end
    return {}
end

local function cleanup_node_refs(c, deleted_set)
    if type(deleted_set) ~= "table" then return end
    local raw_nodes = to_list(c:get("xroute", "config", "proxy_nodes"))
    local kept = {}
    for _, nid in ipairs(raw_nodes) do
        if not deleted_set[nid] then
            kept[#kept + 1] = nid
        end
    end
    if #kept > 0 then
        c:set("xroute", "config", "proxy_nodes", kept)
    else
        c:delete("xroute", "config", "proxy_nodes")
    end

    local main_node = c:get("xroute", "config", "main_node")
    if main_node and deleted_set[main_node] then
        if #kept > 0 then
            c:set("xroute", "config", "main_node", kept[1])
        else
            c:delete("xroute", "config", "main_node")
        end
    end

    local pm_node = c:get("xroute", "preset_main", "node")
    if pm_node and deleted_set[pm_node] then
        if #kept > 0 then
            c:set("xroute", "preset_main", "node", kept[1])
        else
            c:delete("xroute", "preset_main", "node")
        end
    end

    c:foreach("xroute", "node", function(s)
        if s.dialer_proxy and deleted_set[s.dialer_proxy] then
            c:delete("xroute", s[".name"], "dialer_proxy")
        end
        if s.chain_exit_node and deleted_set[s.chain_exit_node] then
            c:delete("xroute", s[".name"], "chain_exit_node")
        end
    end)
    c:foreach("xroute", "routing_rule", function(s)
        if s.outbound and deleted_set[s.outbound] then
            c:set("xroute", s[".name"], "outbound", "proxy-out")
        end
    end)
    c:foreach("xroute", "lan_host", function(s)
        if s.outbound and deleted_set[s.outbound] then
            c:delete("xroute", s[".name"], "outbound")
            c:delete("xroute", s[".name"], "outbound_global")
            if s.mode == "outbound" then
                c:set("xroute", s[".name"], "mode", "proxy")
            end
        end
    end)
end

local function read_file(path, max_bytes)
    local f = io.open(path, "r")
    if not f then return "" end
    local s = max_bytes and f:read(max_bytes) or f:read("*a")
    f:close()
    return s or ""
end

local function ubus_xr(method, params, timeout_ms)
    local conn = ubus_lib.connect(nil, timeout_ms or 30000)
    if not conn then
        return { ok = false, error = "ubus connect failed" }
    end
    local ok, res, err = pcall(function()
        return conn:call("luci.xroute", method, params or {})
    end)
    pcall(function() conn:close() end)
    if not ok or type(res) ~= "table" then
        return { ok = false, error = tostring((not ok and res) or err or "ubus call failed") }
    end
    return res
end

local function reload_bg()
    ubus_xr("service_action", { action = "reload_if_running" }, 5000)
end

local function smart_reload_bg()
    local res = ubus_xr("service_action", { action = "smart_reload" }, 10000)
    return (type(res) == "table" and res.apply_mode) or "full"
end

local function norm_rule_dns(val)
    local v = trim(tostring(val or "auto"))
    if v == "" or v == "auto" then return "auto" end
    if v == "direct" then return "preset_dns_direct" end
    if v == "proxy" then return "preset_dns_proxy" end
    if v == "fallback" then return "preset_dns_fallback" end
    return v
end

local function format_dns_sec(sec)
    if type(sec) ~= "table" or not sec.server or sec.server == "" or sec.server == "local" or sec.server == "wan" then
        return ""
    end
    local host = tostring(sec.server):gsub("^%[", ""):gsub("%]$", "")
    local h = host:find(":") and ("[" .. host .. "]") or host
    if sec.type == "https" then
        local pp = (sec.server_port and sec.server_port ~= "" and sec.server_port ~= "443") and (":" .. sec.server_port) or ""
        local p = (sec.path and sec.path ~= "") and (sec.path:sub(1, 1) == "/" and sec.path or ("/" .. sec.path)) or "/dns-query"
        return "https://" .. h .. pp .. p
    elseif sec.type == "tcp" then
        return "tcp://" .. h .. ":" .. (sec.server_port or "53")
    end
    return (sec.server_port and sec.server_port ~= "" and sec.server_port ~= "53") and (h .. ":" .. sec.server_port) or host
end

local function parse_dns_spec(raw, def_type, def_server, def_port, def_path)
    local s = trim(raw or "")
    if s == "" or s == "local" or s == "wan" then
        return { type = "udp", server = "local", server_port = nil, path = nil }
    end
    local proto, rest = s:match("^([a-zA-Z]+)://(.+)$")
    if not proto then
        proto = "udp"
        rest = s
    end
    proto = proto:lower()
    local hostport, path = rest:match("^([^/]+)(/.*)$")
    if not hostport then
        hostport = rest
        path = nil
    end
    local host, port
    if hostport:sub(1, 1) == "[" then
        host, port = hostport:match("^%[([^%]]+)%]:?(%d*)$")
    elseif hostport:find(":.*:") then
        host, port = hostport, nil
    else
        host, port = hostport:match("^([^:]+):?(%d*)$")
    end
    if not host or host == "" then
        return { type = def_type, server = def_server, server_port = def_port, path = def_path }
    end
    if port == "" then port = nil end
    if proto == "https" then
        return { type = "https", server = host, server_port = (port and port ~= "443") and port or nil, path = path or "/dns-query" }
    elseif proto == "tcp" then
        return { type = "tcp", server = host, server_port = port or "53", path = nil }
    end
    return { type = "udp", server = host, server_port = port or "53", path = nil }
end

local function upsert_dns(c, sid, spec, label, outbound)
    if not c:get("xroute", sid) then
        c:set("xroute", sid, "dns_server")
    end
    c:set("xroute", sid, "label", label)
    c:set("xroute", sid, "enabled", "1")
    c:set("xroute", sid, "type", spec.type)
    c:set("xroute", sid, "server", spec.server)
    if spec.server_port then c:set("xroute", sid, "server_port", spec.server_port) else c:delete("xroute", sid, "server_port") end
    if spec.path then c:set("xroute", sid, "path", spec.path) else c:delete("xroute", sid, "path") end
    if outbound then c:set("xroute", sid, "outbound", outbound) end
end

local function read_dhcp_leases()
    local out = {}
    local raw = read_file("/tmp/dhcp.leases")
    for line in raw:gmatch("[^\r\n]+") do
        local _, mac, ip, host = line:match("^(%S+)%s+(%S+)%s+(%S+)%s+(%S+)")
        if mac and ip then
            out[#out + 1] = { mac = mac, ip = ip, name = (host and host ~= "*") and host or "" }
        end
    end
    return out
end

local function list_net_devices()
    local out = {}
    local raw = read_file("/proc/net/dev")
    for line in raw:gmatch("[^\r\n]+") do
        local dev = line:match("^%s*([^:%s]+):")
        if dev and dev ~= "lo" then
            out[#out + 1] = dev
        end
    end
    table.sort(out)
    return out
end

local NODE_STR_FIELDS = {
    "label", "type", "address", "port", "uuid", "password", "username",
    "shadowsocks_encrypt_method", "vmess_encrypt", "vless_flow", "packet_encoding",
    "transport", "ws_host", "ws_path", "websocket_early_data", "websocket_early_data_header",
    "grpc_servicename", "httpupgrade_host", "http_path",
    "xhttp_mode", "xhttp_host", "xhttp_path", "xhttp_extra",
    "tls", "tls_sni", "tls_utls", "tls_cert_sha256", "tls_verify_name",
    "tls_min_version", "tls_max_version", "tls_ech", "tls_ech_config",
    "tls_reality", "tls_reality_public_key", "tls_reality_short_id",
    "hysteria_obfs_type", "hysteria_obfs_password", "hysteria_hop_interval",
    "hysteria_down_mbps", "hysteria_up_mbps",
    "wireguard_private_key", "wireguard_peer_public_key", "wireguard_pre_shared_key",
    "wireguard_mtu", "wireguard_persistent_keepalive_interval",
    "multiplex", "multiplex_max_streams",
    "udp_over_tcp", "udp_over_tcp_version",
    "tcp_fast_open", "tcp_multi_path",
    "dialer_proxy", "chain_exit_node", "tls_fragment", "tls_fragment_packets", "tls_fragment_length", "tls_fragment_interval"
}

local NODE_LIST_FIELDS = {
    "tls_alpn", "hysteria_hopping_port", "wireguard_local_address", "wireguard_reserved"
}

local NODE_STR_SET, NODE_LIST_SET = {}, {}
for _, f in ipairs(NODE_STR_FIELDS) do NODE_STR_SET[f] = true end
for _, f in ipairs(NODE_LIST_FIELDS) do NODE_LIST_SET[f] = true end

function M.get_status()
    return {
        runtime = ubus_xr("runtime_status"),
        mode = ubus_xr("mode_status"),
        geoip = ubus_xr("resources_get_version", { type = "geoip" }),
        geosite = ubus_xr("resources_get_version", { type = "geosite" })
    }
end

function M.get_all()
    local c = uci.cursor()
    local cfg = c:get_all("xroute", "config") or {}
    local infra = c:get_all("xroute", "infra") or {}
    local routing = c:get_all("xroute", "routing") or {}
    local dns = c:get_all("xroute", "dns") or {}
    local sub = c:get_all("xroute", "subscription") or {}
    local ctrl = c:get_all("xroute", "control") or {}

    local nodes = {}
    c:foreach("xroute", "node", function(s)
        local item = {
            id = s[".name"],
            grouphash = s.grouphash or ""
        }
        for _, f in ipairs(NODE_STR_FIELDS) do
            item[f] = s[f] or ""
        end
        if item.label == "" then
            item.label = (item.address ~= "" and (item.address .. ":" .. item.port)) or item.id
        end
        for _, f in ipairs(NODE_LIST_FIELDS) do
            item[f] = to_list(s[f])
        end
        nodes[#nodes + 1] = item
    end)

    local rules = {}
    c:foreach("xroute", "routing_rule", function(s)
        rules[#rules + 1] = {
            id = s[".name"],
            label = s.label or s[".name"],
            enabled = s.enabled or "0",
            engine = s.engine or "xray",
            action = s.action or "route",
            outbound = s.outbound or "proxy-out",
            dns_server = norm_rule_dns(s.dns_server),
            dns_fallback = s.dns_fallback or "0",
            dns_expected_geoip = to_list(s.dns_expected_geoip),
            domains = to_list(s.domains),
            geosite = to_list(s.geosite),
            geoip = to_list(s.geoip),
            ip_cidr = to_list(s.ip_cidr),
            port = to_list(s.port),
            network = s.network or "",
            protocol = to_list(s.protocol),
            rule_list_url = to_list(s.rule_list_url)
        }
    end)

    local lan_hosts = {}
    c:foreach("xroute", "lan_host", function(s)
        lan_hosts[#lan_hosts + 1] = {
            id = s[".name"],
            label = s.label or "",
            enabled = s.enabled or "1",
            target = s.target or s.macaddr or "",
            mode = s.mode or "proxy",
            outbound = s.outbound or "",
            outbound_global = s.outbound_global or "0"
        }
    end)

    local d_direct = c:get_all("xroute", "preset_dns_direct") or c:get_all("xroute", "preset_dns_china")
    local d_proxy = c:get_all("xroute", "preset_dns_proxy") or c:get_all("xroute", "preset_dns_overseas")
    local d_fallback = c:get_all("xroute", "preset_dns_fallback")
    local fb_dns_str
    if type(d_fallback) == "table" and d_fallback.server and d_fallback.server ~= "" then
        fb_dns_str = format_dns_sec(d_fallback)
    else
        local def_key = dns.default_server or "preset_dns_proxy"
        local leg_sec = c:get_all("xroute", def_key)
        if type(leg_sec) == "table" and leg_sec.server and leg_sec.server ~= "" then
            fb_dns_str = format_dns_sec(leg_sec)
        else
            fb_dns_str = "https://8.8.8.8/dns-query"
        end
    end

    local proxy_nodes = to_list(cfg.proxy_nodes)
    local main_node = proxy_nodes[1] or cfg.main_node or (c:get("xroute", "preset_main", "node") or "")
    if #proxy_nodes == 0 and main_node ~= "" then
        proxy_nodes = { main_node }
    end

    local ecs_val = ""
    if dns.client_subnet_mode == "off" then
        ecs_val = "off"
    elseif dns.client_subnet_mode == "manual" and dns.client_subnet then
        ecs_val = dns.client_subnet
    end

    return {
        features = ubus_xr("xray_get_features"),
        runtime = ubus_xr("runtime_status"),
        mode = ubus_xr("mode_status"),
        geoip = ubus_xr("resources_get_version", { type = "geoip" }),
        geosite = ubus_xr("resources_get_version", { type = "geosite" }),
        config = {
            enabled = cfg.enabled or "0",
            routing_mode = cfg.routing_mode or "proxy",
            routing_preset = cfg.routing_preset or "",
            ipv6_support = cfg.ipv6_support or "0",
            proxy_nodes = proxy_nodes,
            main_node = main_node,
            balancer_strategy = cfg.balancer_strategy or "disabled",
            balancer_probe_url = cfg.balancer_probe_url or "",
            balancer_probe_interval = cfg.balancer_probe_interval or "",
            log_level = cfg.log_level or "warn",
            gomemlimit = cfg.gomemlimit or "",
            auto_flush_ct = cfg.auto_flush_conntrack or cfg.auto_flush_ct or "0",
            proxy_protocol = cfg.proxy_protocol or "tcp_udp",
            proxy_router_output = cfg.proxy_router_output or "1",
            sniff_enabled = cfg.sniff_enabled or "1",
            sniff_route_only = cfg.sniff_route_only or "1"
        },
        dns = {
            dns_redirect = infra.dns_redirect or "1",
            direct_dns = format_dns_sec(d_direct),
            proxy_dns = format_dns_sec(d_proxy) ~= "" and format_dns_sec(d_proxy) or "https://1.1.1.1/dns-query",
            fallback_dns = fb_dns_str,
            fakedns_enabled = dns.fakedns_enabled or "0",
            fakedns_pool_v4 = dns.fakedns_pool_v4 or "198.18.0.0/15",
            fakedns_pool_v6 = dns.fakedns_pool_v6 or "fc00::/18",
            fakedns_pool_size = dns.fakedns_pool_size or "65535",
            fakedns_domains = to_list(dns.fakedns_domains),
            domain_strategy = routing.domain_strategy or "auto",
            client_subnet = ecs_val,
            proxy_dns_ipv4_only = dns.proxy_dns_ipv4_only or "0",
            default_strategy = dns.default_strategy or "",
            static_hosts_enabled = dns.static_hosts_enabled or "0",
            static_hosts = to_list(dns.static_hosts)
        },
        subscription = {
            auto_update = sub.auto_update or "0",
            auto_update_time = sub.auto_update_time or "2",
            update_via_proxy = sub.update_via_proxy or "0",
            subscription_url = to_list(sub.subscription_url),
            filter_nodes = sub.filter_nodes or "disabled",
            filter_keywords = to_list(sub.filter_keywords),
            user_agent = sub.user_agent or "",
            packet_encoding = sub.packet_encoding or "xudp"
        },
        control = {
            lan_proxy_mode = ctrl.lan_proxy_mode or "disabled",
            listen_interfaces = to_list(ctrl.listen_interfaces),
            bind_interface = ctrl.bind_interface or ""
        },
        net_devices = list_net_devices(),
        nodes = nodes,
        rules = rules,
        lan_hosts = lan_hosts,
        dhcp_leases = read_dhcp_leases()
    }
end

function M.save_basic(params)
    params = type(params) == "table" and params or {}
    local c = uci.cursor()
    if params.ipv6_support ~= nil then
        c:set("xroute", "config", "ipv6_support", norm_bool(params.ipv6_support, "0"))
    end
    if type(params.proxy_nodes) == "table" then
        local clean = {}
        for _, nid in ipairs(to_list(params.proxy_nodes)) do
            if valid_sid(nid) and c:get("xroute", nid) == "node" then
                clean[#clean + 1] = nid
            end
        end
        if #clean > 0 then
            c:set("xroute", "config", "proxy_nodes", clean)
            c:set("xroute", "config", "main_node", clean[1])
            if c:get("xroute", "preset_main") then
                c:set("xroute", "preset_main", "node", clean[1])
            end
        else
            c:delete("xroute", "config", "proxy_nodes")
            c:delete("xroute", "config", "main_node")
            if c:get("xroute", "preset_main") then
                c:delete("xroute", "preset_main", "node")
            end
        end
    end
    if params.balancer_strategy ~= nil then
        c:set("xroute", "config", "balancer_strategy", tostring(params.balancer_strategy))
    end
    if params.balancer_probe_url ~= nil then
        if trim(params.balancer_probe_url) ~= "" then
            c:set("xroute", "config", "balancer_probe_url", trim(params.balancer_probe_url))
        else
            c:delete("xroute", "config", "balancer_probe_url")
        end
    end
    if params.balancer_probe_interval ~= nil then
        if trim(params.balancer_probe_interval) ~= "" then
            c:set("xroute", "config", "balancer_probe_interval", trim(params.balancer_probe_interval))
        else
            c:delete("xroute", "config", "balancer_probe_interval")
        end
    end
    if params.log_level ~= nil then
        c:set("xroute", "config", "log_level", tostring(params.log_level))
    end
    c:commit("xroute")
    reload_bg()
    return { ok = true }
end

function M.service_action(params)
    params = type(params) == "table" and params or {}
    return ubus_xr("service_action", { action = params.action })
end

function M.set_mode(params)
    params = type(params) == "table" and params or {}
    return ubus_xr("set_mode", { mode = params.mode })
end

function M.preset_apply(params)
    params = type(params) == "table" and params or {}
    return ubus_xr("preset_apply", {
        preset = params.preset,
        node = params.node or "-",
        reload = norm_bool(params.reload, "1")
    })
end

function M.set_main_node(params)
    params = type(params) == "table" and params or {}
    return ubus_xr("set_main_node", { node = params.node, reload = "1" })
end

function M.res_update(params)
    params = type(params) == "table" and params or {}
    return ubus_xr("resources_update", { type = params.type, lang = params.lang or "", async = "1" }, 8000)
end

function M.latency_check(params)
    params = type(params) == "table" and params or {}
    return ubus_xr("latency_check", { site = params.site }, 10000)
end

function M.egress_ip()
    return ubus_xr("egress_ip", {}, 12000)
end

function M.geo_lookup(params)
    params = type(params) == "table" and params or {}
    return ubus_xr("geo_lookup", { query = params.query, action = params.action or "match" }, 15000)
end

function M.xray_generator(params)
    params = type(params) == "table" and params or {}
    return ubus_xr("xray_generator", { type = params.type, params = params.params or "" }, 10000)
end

function M.conntrack_flush()
    return ubus_xr("conntrack_flush", {})
end

function M.bind_dhcp_lease(params)
    params = type(params) == "table" and params or {}
    return ubus_xr("bind_dhcp_lease", { mac = params.mac, ip = params.ip, name = params.name or "" })
end

function M.save_subscription(params)
    params = type(params) == "table" and params or {}
    local hr = tonumber(params.auto_update_time or 2)
    if not hr or hr < 0 or hr > 23 or hr ~= math.floor(hr) then
        return { ok = false, error = "invalid auto_update_time (0-23)" }
    end
    local c = uci.cursor()
    if not c:get("xroute", "subscription") then
        c:set("xroute", "subscription", "xroute")
    end
    c:set("xroute", "subscription", "auto_update", norm_bool(params.auto_update, "0"))
    c:set("xroute", "subscription", "auto_update_time", tostring(hr))
    c:set("xroute", "subscription", "update_via_proxy", norm_bool(params.update_via_proxy, "0"))
    local urls = to_list(params.subscription_url)
    if #urls > 0 then c:set("xroute", "subscription", "subscription_url", urls) else c:delete("xroute", "subscription", "subscription_url") end
    c:set("xroute", "subscription", "filter_nodes", tostring(params.filter_nodes or "disabled"))
    local kws = to_list(params.filter_keywords)
    if #kws > 0 then c:set("xroute", "subscription", "filter_keywords", kws) else c:delete("xroute", "subscription", "filter_keywords") end
    if params.user_agent and trim(params.user_agent) ~= "" then
        c:set("xroute", "subscription", "user_agent", trim(params.user_agent))
    else
        c:delete("xroute", "subscription", "user_agent")
    end
    if params.packet_encoding ~= nil then
        if trim(params.packet_encoding) ~= "" then
            c:set("xroute", "subscription", "packet_encoding", trim(params.packet_encoding))
        else
            c:delete("xroute", "subscription", "packet_encoding")
        end
    end
    c:commit("xroute")
    reload_bg()
    return { ok = true }
end

function M.update_subscriptions()
    local r = ubus_xr("update_subscriptions", {}, 65000)
    if type(r) == "table" and (r.ok == true or r.result == true) then
        return { ok = true }
    end
    return { ok = false, error = (type(r) == "table" and r.error) or "subscription update failed" }
end

function M.remove_sub_nodes()
    local c = uci.cursor()
    local removed = 0
    local to_del = {}
    local deleted_set = {}
    c:foreach("xroute", "node", function(s)
        if s.grouphash and s.grouphash ~= "" then
            to_del[#to_del + 1] = s[".name"]
            deleted_set[s[".name"]] = true
        end
    end)
    for _, id in ipairs(to_del) do
        c:delete("xroute", id)
        removed = removed + 1
    end
    cleanup_node_refs(c, deleted_set)
    local has_node = false
    c:foreach("xroute", "node", function() has_node = true end)
    local stopped = false
    if not has_node and not c:get("xroute", "config", "main_node") then
        c:set("xroute", "config", "enabled", "0")
        stopped = true
    end
    c:commit("xroute")
    if stopped then
        ubus_xr("service_action", { action = "stop" }, 5000)
    else
        reload_bg()
    end
    return { ok = true, removed = removed, stopped = stopped }
end

function M.save_node(params)
    params = type(params) == "table" and params or {}
    local c = uci.cursor()
    local is_new = (not params.id or trim(params.id) == "")
    local id
    if is_new then
        id = gen_unique_id(c, "node_")
        c:set("xroute", id, "node")
    else
        id = trim(params.id)
        if not valid_sid(id) or c:get("xroute", id) ~= "node" then
            return { ok = false, error = "invalid node id" }
        end
    end
    local function has_dialer_cycle(start_id, next_id)
        local cur = next_id
        local steps = 0
        while cur and cur ~= "" and steps < 32 do
            if cur == start_id then return true end
            cur = trim(tostring(c:get("xroute", cur, "dialer_proxy") or ""))
            steps = steps + 1
        end
        return false
    end
    local dp_check = trim(tostring(params.dialer_proxy or ""))
    if dp_check ~= "" and (dp_check == id or has_dialer_cycle(id, dp_check)) then
        return { ok = false, error = "circular chain/dialer_proxy dependency detected" }
    end
    if params.type == "chain" then
        local entry_id = dp_check
        local exit_id = trim(tostring(params.chain_exit_node or ""))
        if not valid_sid(entry_id) or c:get("xroute", entry_id) ~= "node" then
            return { ok = false, error = "invalid entry node" }
        end
        if not valid_sid(exit_id) or c:get("xroute", exit_id) ~= "node" then
            return { ok = false, error = "invalid exit node" }
        end
        if entry_id == exit_id or entry_id == id or exit_id == id then
            return { ok = false, error = "entry and exit nodes must be distinct" }
        end
        if c:get("xroute", exit_id, "type") == "chain" then
            return { ok = false, error = "exit node cannot be a chain node" }
        end
        if trim(tostring(params.label or "")) == "" then
            local e1 = c:get("xroute", entry_id, "label") or entry_id
            local e2 = c:get("xroute", exit_id, "label") or exit_id
            params.label = e1 .. " → " .. e2
        end
        params.address = ""
        params.port = ""
    end
    for _, f in ipairs(NODE_STR_FIELDS) do
        local v = params[f]
        if v ~= nil and v ~= cjson.null and trim(tostring(v)) ~= "" then
            c:set("xroute", id, f, trim(tostring(v)))
        elseif params[f] ~= nil then
            c:delete("xroute", id, f)
        end
    end
    for _, f in ipairs(NODE_LIST_FIELDS) do
        if params[f] ~= nil then
            local arr = to_list(params[f])
            if #arr > 0 then c:set("xroute", id, f, arr) else c:delete("xroute", id, f) end
        end
    end
    c:commit("xroute")
    local hot_res = ubus_xr("node_hot_op", { action = "upsert", node = id }, 5000)
    if type(hot_res) == "table" and hot_res.hot == true then
        return { ok = true, id = id, hot = true }
    end
    reload_bg()
    return { ok = true, id = id, hot = false }
end

function M.import_links(params)
    params = type(params) == "table" and params or {}
    local items = params.nodes
    if type(items) ~= "table" or #items == 0 then
        return { ok = false, error = "no valid nodes" }
    end
    local c = uci.cursor()
    local pe = c:get("xroute", "subscription", "packet_encoding") or "xudp"
    local count = 0
    for _, n in ipairs(items) do
        if type(n) == "table" and n.type and n.address and n.port then
            local req_sid = (type(n.id) == "string") and trim(n.id) or ""
            local sid
            if valid_sid(req_sid) then
                local existing = c:get("xroute", req_sid)
                if not existing or existing == "node" then
                    sid = req_sid
                end
            end
            if not sid then
                sid = gen_unique_id(c, "node_")
            end
            c:set("xroute", sid, "node")
            for k, v in pairs(n) do
                if v ~= nil and v ~= "" and v ~= cjson.null then
                    if NODE_LIST_SET[k] then
                        local arr = to_list(v)
                        if #arr > 0 then c:set("xroute", sid, k, arr) end
                    elseif NODE_STR_SET[k] then
                        c:set("xroute", sid, k, trim(tostring(v)))
                    end
                end
            end
            if (n.type == "vless" or n.type == "vmess") and not n.packet_encoding then
                c:set("xroute", sid, "packet_encoding", pe)
            end
            count = count + 1
        end
    end
    c:commit("xroute")
    return { ok = true, imported = count }
end

function M.delete_node(params)
    params = type(params) == "table" and params or {}
    local id = trim(params.id or "")
    if not valid_sid(id) then return { ok = false, error = "invalid id" } end
    local c = uci.cursor()
    if c:get("xroute", id) ~= "node" then
        return { ok = false, error = "node not found" }
    end
    local was_active = (c:get("xroute", "config", "main_node") == id) or (c:get("xroute", "preset_main", "node") == id)
    if not was_active then
        for _, nid in ipairs(to_list(c:get("xroute", "config", "proxy_nodes"))) do
            if nid == id then was_active = true break end
        end
    end
    c:delete("xroute", id)
    cleanup_node_refs(c, { [id] = true })
    local has_node = false
    c:foreach("xroute", "node", function() has_node = true end)
    local stopped = false
    if not has_node and not c:get("xroute", "config", "main_node") then
        c:set("xroute", "config", "enabled", "0")
        stopped = true
    end
    c:commit("xroute")
    if stopped then
        ubus_xr("service_action", { action = "stop" }, 5000)
        return { ok = true, hot = false, stopped = true }
    end
    if not was_active then
        local hot_res = ubus_xr("node_hot_op", { action = "remove", node = id }, 5000)
        if type(hot_res) == "table" and hot_res.hot == true then
            return { ok = true, hot = true }
        end
    end
    reload_bg()
    return { ok = true, hot = false }
end

function M.save_dns_adv(params)
    params = type(params) == "table" and params or {}
    local c = uci.cursor()
    if not c:get("xroute", "dns") then c:set("xroute", "dns", "xroute") end
    if not c:get("xroute", "routing") then c:set("xroute", "routing", "xroute") end

    if params.dns_redirect ~= nil then c:set("xroute", "infra", "dns_redirect", norm_bool(params.dns_redirect, "1")) end
    if params.ipv6_support ~= nil then c:set("xroute", "config", "ipv6_support", norm_bool(params.ipv6_support, "0")) end
    if params.direct_dns ~= nil then
        local sp = parse_dns_spec(params.direct_dns, "udp", "local", nil, nil)
        local lbl = (sp.server == "local") and "Direct DNS (WAN ISP)" or ("Direct DNS (" .. sp.server .. ")")
        upsert_dns(c, "preset_dns_direct", sp, lbl, "direct-out")
    end
    if params.proxy_dns ~= nil then
        local sp = parse_dns_spec(params.proxy_dns, "https", "1.1.1.1", nil, "/dns-query")
        local lbl = (sp.server == "1.1.1.1" and sp.type == "https") and "Proxy DoH (Cloudflare)" or ("Proxy DNS (" .. sp.server .. ")")
        upsert_dns(c, "preset_dns_proxy", sp, lbl, "proxy-out")
    end
    if params.fallback_dns ~= nil then
        local sp = parse_dns_spec(params.fallback_dns, "https", "8.8.8.8", nil, "/dns-query")
        local lbl = (sp.server == "local") and "Fallback DNS (WAN ISP · ECS)" or ("Fallback DNS (" .. sp.server .. " · ECS)")
        upsert_dns(c, "preset_dns_fallback", sp, lbl, "auto")
        c:set("xroute", "dns", "default_server", "preset_dns_fallback")
    end

    if params.fakedns_enabled ~= nil then c:set("xroute", "dns", "fakedns_enabled", tostring(params.fakedns_enabled)) end
    if params.fakedns_pool_v4 ~= nil and trim(params.fakedns_pool_v4) ~= "" then c:set("xroute", "dns", "fakedns_pool_v4", trim(params.fakedns_pool_v4)) end
    if params.fakedns_pool_v6 ~= nil and trim(params.fakedns_pool_v6) ~= "" then c:set("xroute", "dns", "fakedns_pool_v6", trim(params.fakedns_pool_v6)) end
    if params.fakedns_pool_size ~= nil and trim(params.fakedns_pool_size) ~= "" then c:set("xroute", "dns", "fakedns_pool_size", trim(params.fakedns_pool_size)) end
    if params.fakedns_domains ~= nil then
        local arr = to_list(params.fakedns_domains)
        if #arr > 0 then c:set("xroute", "dns", "fakedns_domains", arr) else c:delete("xroute", "dns", "fakedns_domains") end
    end

    if params.domain_strategy ~= nil then c:set("xroute", "routing", "domain_strategy", tostring(params.domain_strategy)) end
    if params.client_subnet ~= nil then
        local ecs = trim(params.client_subnet)
        if ecs == "" or ecs:lower() == "auto" then
            c:set("xroute", "dns", "client_subnet_mode", "auto")
            c:delete("xroute", "dns", "client_subnet")
        elseif ecs:lower() == "off" then
            c:set("xroute", "dns", "client_subnet_mode", "off")
            c:delete("xroute", "dns", "client_subnet")
        else
            c:set("xroute", "dns", "client_subnet_mode", "manual")
            c:set("xroute", "dns", "client_subnet", ecs)
        end
    end
    if params.proxy_dns_ipv4_only ~= nil then c:set("xroute", "dns", "proxy_dns_ipv4_only", tostring(params.proxy_dns_ipv4_only)) end
    if params.default_strategy ~= nil then
        if trim(params.default_strategy) ~= "" then c:set("xroute", "dns", "default_strategy", trim(params.default_strategy)) else c:delete("xroute", "dns", "default_strategy") end
    end
    if params.static_hosts_enabled ~= nil then c:set("xroute", "dns", "static_hosts_enabled", tostring(params.static_hosts_enabled)) end
    if params.static_hosts ~= nil then
        local arr = to_list(params.static_hosts)
        if #arr > 0 then c:set("xroute", "dns", "static_hosts", arr) else c:delete("xroute", "dns", "static_hosts") end
    end
    if params.sniff_enabled ~= nil then c:set("xroute", "config", "sniff_enabled", tostring(params.sniff_enabled)) end
    if params.sniff_route_only ~= nil then c:set("xroute", "config", "sniff_route_only", tostring(params.sniff_route_only)) end
    if params.gomemlimit ~= nil then
        if trim(params.gomemlimit) ~= "" then c:set("xroute", "config", "gomemlimit", trim(params.gomemlimit)) else c:delete("xroute", "config", "gomemlimit") end
    end
    if params.auto_flush_ct ~= nil then c:set("xroute", "config", "auto_flush_conntrack", norm_bool(params.auto_flush_ct, "0")) end
    if params.proxy_protocol ~= nil then
        local pp = (params.proxy_protocol == "tcp") and "tcp" or "tcp_udp"
        c:set("xroute", "config", "proxy_protocol", pp)
    end
    if params.proxy_router_output ~= nil then
        c:set("xroute", "config", "proxy_router_output", norm_bool(params.proxy_router_output, "1"))
    end

    c:commit("xroute")
    local mode = smart_reload_bg()
    return { ok = true, apply_mode = mode }
end

function M.toggle_rule(params)
    params = type(params) == "table" and params or {}
    local id = trim(params.id or "")
    if not valid_sid(id) then return { ok = false, error = "invalid id" } end
    local c = uci.cursor()
    if c:get("xroute", id) ~= "routing_rule" then
        return { ok = false, error = "rule not found" }
    end
    c:set("xroute", id, "enabled", norm_bool(params.enabled, "0"))
    c:commit("xroute")
    local mode = smart_reload_bg()
    return { ok = true, apply_mode = mode }
end

function M.save_rule(params)
    params = type(params) == "table" and params or {}
    local c = uci.cursor()
    local is_new = (not params.id or trim(params.id) == "")
    local id
    if is_new then
        id = gen_unique_id(c, "rule_")
        c:set("xroute", id, "routing_rule")
    else
        id = trim(params.id)
        if not valid_sid(id) or c:get("xroute", id) ~= "routing_rule" then
            return { ok = false, error = "invalid rule id" }
        end
    end
    local old_engine = is_new and nil or tostring(c:get("xroute", id, "engine") or "xray")
    local new_engine = tostring(params.engine or "xray")
    c:set("xroute", id, "label", trim(params.label or id))
    c:set("xroute", id, "enabled", norm_bool(params.enabled, "1"))
    c:set("xroute", id, "engine", new_engine)
    local out = tostring(params.outbound or "proxy-out")
    if out == "block-out" then
        c:set("xroute", id, "action", "reject")
        c:set("xroute", id, "outbound", "block-out")
    else
        c:set("xroute", id, "action", "route")
        c:set("xroute", id, "outbound", out)
    end
    local rdns = norm_rule_dns(params.dns_server)
    if rdns ~= "auto" then
        c:set("xroute", id, "dns_server", rdns)
    else
        c:delete("xroute", id, "dns_server")
    end
    if params.dns_fallback ~= nil then
        c:set("xroute", id, "dns_fallback", tostring(params.dns_fallback))
    end
    local function set_list_field(field, val)
        if val == nil then return end
        local arr = to_list(val)
        if #arr > 0 then c:set("xroute", id, field, arr) else c:delete("xroute", id, field) end
    end
    set_list_field("dns_expected_geoip", params.dns_expected_geoip)
    set_list_field("domains", params.domains)
    set_list_field("geosite", params.geosite)
    set_list_field("geoip", params.geoip)
    set_list_field("ip_cidr", params.ip_cidr)
    set_list_field("port", params.port)
    set_list_field("protocol", params.protocol)
    set_list_field("rule_list_url", params.rule_list_url)
    if params.network and trim(params.network) ~= "" then
        c:set("xroute", id, "network", trim(params.network))
    else
        c:delete("xroute", id, "network")
    end

    local is_custom = not (id:match("^rule_nft_") or id:match("^rule_xray_"))
    if is_new or (is_custom and old_engine ~= new_engine) then
        local anchors = (new_engine == "nft")
            and { "rule_nft_proxy_ip", "rule_nft_direct_ip", "rule_xray_ads" }
            or  { "rule_xray_ads", "rule_xray_proxy_dom", "rule_xray_direct_dom", "rule_xray_final" }
        local idx_map = {}
        c:foreach("xroute", "routing_rule", function(s)
            idx_map[s[".name"]] = s[".index"]
        end)
        local target_idx = nil
        for _, an in ipairs(anchors) do
            if idx_map[an] then
                target_idx = idx_map[an]
                break
            end
        end
        if target_idx then
            c:reorder("xroute", id, target_idx)
        end
    end
    c:commit("xroute")
    local mode = smart_reload_bg()
    return { ok = true, id = id, apply_mode = mode }
end

function M.delete_rule(params)
    params = type(params) == "table" and params or {}
    local id = trim(params.id or "")
    if not valid_sid(id) or id:match("^rule_nft_") or id:match("^rule_xray_") then
        return { ok = false, error = "preset rules cannot be deleted" }
    end
    local c = uci.cursor()
    if c:get("xroute", id) ~= "routing_rule" then
        return { ok = false, error = "rule not found" }
    end
    c:delete("xroute", id)
    c:commit("xroute")
    local mode = smart_reload_bg()
    return { ok = true, apply_mode = mode }
end

function M.save_control(params)
    params = type(params) == "table" and params or {}
    local c = uci.cursor()
    if not c:get("xroute", "control") then c:set("xroute", "control", "xroute") end
    if params.lan_proxy_mode ~= nil then c:set("xroute", "control", "lan_proxy_mode", tostring(params.lan_proxy_mode)) end
    if params.listen_interfaces ~= nil then
        local arr = to_list(params.listen_interfaces)
        if #arr > 0 then c:set("xroute", "control", "listen_interfaces", arr) else c:delete("xroute", "control", "listen_interfaces") end
    end
    if params.bind_interface ~= nil then
        if trim(params.bind_interface) ~= "" then c:set("xroute", "control", "bind_interface", trim(params.bind_interface)) else c:delete("xroute", "control", "bind_interface") end
    end
    c:commit("xroute")
    reload_bg()
    return { ok = true }
end

function M.save_lan_host(params)
    params = type(params) == "table" and params or {}
    local c = uci.cursor()
    local target = trim(params.target or "")
    if target == "" then return { ok = false, error = "target required" } end
    local id
    if params.id and trim(params.id) ~= "" then
        id = trim(params.id)
        if not valid_sid(id) or c:get("xroute", id) ~= "lan_host" then
            return { ok = false, error = "invalid lan_host id" }
        end
    else
        id = c:add("xroute", "lan_host")
    end
    c:set("xroute", id, "label", trim(params.label or ""))
    c:set("xroute", id, "enabled", norm_bool(params.enabled, "1"))
    c:set("xroute", id, "target", target)
    c:set("xroute", id, "mode", tostring(params.mode or "proxy"))
    if params.mode == "outbound" and params.outbound and trim(params.outbound) ~= "" then
        c:set("xroute", id, "outbound", trim(params.outbound))
        c:set("xroute", id, "outbound_global", norm_bool(params.outbound_global, "0"))
    else
        c:delete("xroute", id, "outbound")
        c:delete("xroute", id, "outbound_global")
    end
    c:commit("xroute")
    reload_bg()
    return { ok = true, id = id }
end

function M.toggle_lan_host(params)
    params = type(params) == "table" and params or {}
    local id = trim(params.id or "")
    if not valid_sid(id) then return { ok = false, error = "invalid id" } end
    local c = uci.cursor()
    if c:get("xroute", id) ~= "lan_host" then
        return { ok = false, error = "lan_host not found" }
    end
    c:set("xroute", id, "enabled", norm_bool(params.enabled, "0"))
    c:commit("xroute")
    reload_bg()
    return { ok = true }
end

function M.delete_lan_host(params)
    params = type(params) == "table" and params or {}
    local id = trim(params.id or "")
    if not valid_sid(id) then return { ok = false, error = "invalid id" } end
    local c = uci.cursor()
    if c:get("xroute", id) ~= "lan_host" then
        return { ok = false, error = "lan_host not found" }
    end
    c:delete("xroute", id)
    c:commit("xroute")
    reload_bg()
    return { ok = true }
end

local function read_file_tail(path, max_bytes)
    local f = io.open(path, "r")
    if not f then return "" end
    if max_bytes then
        local sz = f:seek("end") or 0
        if sz > max_bytes then
            f:seek("set", sz - max_bytes)
            f:read("*l") -- skip partial first line
        else
            f:seek("set", 0)
        end
    end
    local s = f:read("*a")
    f:close()
    return s or ""
end

function M.get_logs(params)
    params = type(params) == "table" and params or {}
    local kind = (params.type == "xroute") and "xroute" or "xray-c"
    local txt = read_file_tail("/var/run/xroute/" .. kind .. ".log", 65536)
    return { ok = true, content = txt }
end

function M.clean_log(params)
    params = type(params) == "table" and params or {}
    return ubus_xr("log_clean", { type = (params.type == "xroute") and "xroute" or "xray-c" })
end

function M.dns_capture_toggle(params)
    params = type(params) == "table" and params or {}
    return ubus_xr("dns_capture_toggle", { enable = norm_bool(params.enable, "0") })
end

function M.dns_unmatched_list()
    local r = ubus_xr("dns_unmatched_list", {}, 10000)
    if type(r) ~= "table" or r.ok == false then
        return {
            ok = false,
            error = (type(r) == "table" and r.error) or "ubus call failed",
            capturing = true,
            fallback_server = "",
            window_sec = 300,
            counts = { fallback = 0, proxy = 0, direct = 0, all = 0 },
            items = {}
        }
    end
    r.ok = true
    if type(r.items) ~= "table" then
        r.items = {}
    end
    return r
end

function M.hot_rule_add(params)
    params = type(params) == "table" and params or {}
    return ubus_xr("hot_rule_add", {
        domain = trim(tostring(params.domain or "")),
        action = trim(tostring(params.action or ""))
    }, 15000)
end

return M
