-- /usr/lib/oui-httpd/rpc/homeproxy
-- Full-featured GL.iNet SDK4 RPC bridge for HomeProxy-Xray (Lua 5.1 / ngx_lua -> ubus luci.homeproxy + UCI)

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
        if not c:get("homeproxy", id) then
            return id
        end
    end
    return prefix .. tostring(os.time()) .. "_" .. tostring(math.random(1000, 9999))
end

local function cleanup_node_refs(c, deleted_set)
    if type(deleted_set) ~= "table" then return end
    local raw_nodes = to_list(c:get("homeproxy", "config", "proxy_nodes"))
    local kept = {}
    for _, nid in ipairs(raw_nodes) do
        if not deleted_set[nid] then
            kept[#kept + 1] = nid
        end
    end
    if #kept > 0 then
        c:set("homeproxy", "config", "proxy_nodes", kept)
    else
        c:delete("homeproxy", "config", "proxy_nodes")
    end

    local main_node = c:get("homeproxy", "config", "main_node")
    if main_node and deleted_set[main_node] then
        if #kept > 0 then
            c:set("homeproxy", "config", "main_node", kept[1])
        else
            c:delete("homeproxy", "config", "main_node")
        end
    end

    local pm_node = c:get("homeproxy", "preset_main", "node")
    if pm_node and deleted_set[pm_node] then
        if #kept > 0 then
            c:set("homeproxy", "preset_main", "node", kept[1])
        else
            c:delete("homeproxy", "preset_main", "node")
        end
    end

    c:foreach("homeproxy", "node", function(s)
        if s.dialer_proxy and deleted_set[s.dialer_proxy] then
            c:delete("homeproxy", s[".name"], "dialer_proxy")
        end
    end)
    c:foreach("homeproxy", "routing_rule", function(s)
        if s.outbound and deleted_set[s.outbound] then
            c:set("homeproxy", s[".name"], "outbound", "proxy-out")
        end
    end)
    c:foreach("homeproxy", "lan_host", function(s)
        if s.outbound and deleted_set[s.outbound] then
            c:delete("homeproxy", s[".name"], "outbound")
            c:delete("homeproxy", s[".name"], "outbound_global")
            if s.mode == "outbound" then
                c:set("homeproxy", s[".name"], "mode", "proxy")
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

local function ubus_hp(method, params, timeout_ms)
    local conn = ubus_lib.connect(nil, timeout_ms or 30000)
    if not conn then
        return { ok = false, error = "ubus connect failed" }
    end
    local ok, res, err = pcall(function()
        return conn:call("luci.homeproxy", method, params or {})
    end)
    pcall(function() conn:close() end)
    if not ok or type(res) ~= "table" then
        return { ok = false, error = tostring((not ok and res) or err or "ubus call failed") }
    end
    return res
end

local function spawn_cmd(cmd, timeout_ms)
    if ngx and ngx.pipe and ngx.pipe.spawn then
        local ok, proc = pcall(ngx.pipe.spawn, cmd, { merge_stderr = true })
        if ok and proc then
            local tm = timeout_ms or 30000
            pcall(function() proc:set_timeouts(tm, tm, tm, tm) end)
            local out, rerr = proc:stdout_read_all()
            if rerr == "timeout" then
                pcall(function() proc:kill(9) end)
                pcall(function() proc:wait() end)
                return out or "", false, "timeout"
            end
            local w_ok, reason, status = proc:wait()
            local succeeded = (w_ok and reason == "exit" and status == 0)
            return out or "", succeeded, succeeded and nil or tostring(reason or "failed")
        end
    end
    local parts = {}
    for _, a in ipairs(cmd) do
        parts[#parts + 1] = "'" .. tostring(a):gsub("'", "'\\''") .. "'"
    end
    local f = io.popen(table.concat(parts, " ") .. " 2>&1")
    local out = f and f:read("*a") or ""
    if f then f:close() end
    return out, true, nil
end

local function reload_bg()
    os.execute("(/etc/init.d/homeproxy reload >/dev/null 2>&1 </dev/null) &")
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
    if not c:get("homeproxy", sid) then
        c:set("homeproxy", sid, "dns_server")
    end
    c:set("homeproxy", sid, "label", label)
    c:set("homeproxy", sid, "enabled", "1")
    c:set("homeproxy", sid, "type", spec.type)
    c:set("homeproxy", sid, "server", spec.server)
    if spec.server_port then c:set("homeproxy", sid, "server_port", spec.server_port) else c:delete("homeproxy", sid, "server_port") end
    if spec.path then c:set("homeproxy", sid, "path", spec.path) else c:delete("homeproxy", sid, "path") end
    if outbound then c:set("homeproxy", sid, "outbound", outbound) end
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
    local raw = spawn_cmd({ "sh", "-c", "ls /sys/class/net 2>/dev/null" }, 3000)
    for dev in raw:gmatch("%S+") do
        if dev ~= "lo" then
            out[#out + 1] = dev
        end
    end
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
    "dialer_proxy", "tls_fragment", "tls_fragment_packets", "tls_fragment_length", "tls_fragment_interval"
}

local NODE_LIST_FIELDS = {
    "tls_alpn", "hysteria_hopping_port", "wireguard_local_address", "wireguard_reserved"
}

local NODE_STR_SET, NODE_LIST_SET = {}, {}
for _, f in ipairs(NODE_STR_FIELDS) do NODE_STR_SET[f] = true end
for _, f in ipairs(NODE_LIST_FIELDS) do NODE_LIST_SET[f] = true end

function M.get_status()
    return {
        runtime = ubus_hp("runtime_status"),
        mode = ubus_hp("mode_status"),
        geoip = ubus_hp("resources_get_version", { type = "geoip" }),
        geosite = ubus_hp("resources_get_version", { type = "geosite" })
    }
end

function M.get_all()
    local c = uci.cursor()
    local cfg = c:get_all("homeproxy", "config") or {}
    local infra = c:get_all("homeproxy", "infra") or {}
    local routing = c:get_all("homeproxy", "routing") or {}
    local dns = c:get_all("homeproxy", "dns") or {}
    local sub = c:get_all("homeproxy", "subscription") or {}
    local ctrl = c:get_all("homeproxy", "control") or {}

    local nodes = {}
    c:foreach("homeproxy", "node", function(s)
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
    c:foreach("homeproxy", "routing_rule", function(s)
        rules[#rules + 1] = {
            id = s[".name"],
            label = s.label or s[".name"],
            enabled = s.enabled or "0",
            engine = s.engine or "xray",
            action = s.action or "route",
            outbound = s.outbound or "proxy-out",
            dns_server = s.dns_server or "auto",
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
    c:foreach("homeproxy", "lan_host", function(s)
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

    local d_direct = c:get_all("homeproxy", "preset_dns_direct") or c:get_all("homeproxy", "preset_dns_china")
    local d_proxy = c:get_all("homeproxy", "preset_dns_proxy") or c:get_all("homeproxy", "preset_dns_overseas")
    local d_fallback = c:get_all("homeproxy", "preset_dns_fallback")

    local proxy_nodes = to_list(cfg.proxy_nodes)
    local main_node = proxy_nodes[1] or cfg.main_node or (c:get("homeproxy", "preset_main", "node") or "")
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
        features = ubus_hp("xray_get_features"),
        runtime = ubus_hp("runtime_status"),
        mode = ubus_hp("mode_status"),
        geoip = ubus_hp("resources_get_version", { type = "geoip" }),
        geosite = ubus_hp("resources_get_version", { type = "geosite" }),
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
            sniff_enabled = cfg.sniff_enabled or "1",
            sniff_route_only = cfg.sniff_route_only or "1"
        },
        dns = {
            dns_redirect = infra.dns_redirect or "1",
            direct_dns = format_dns_sec(d_direct),
            proxy_dns = format_dns_sec(d_proxy) ~= "" and format_dns_sec(d_proxy) or "https://1.1.1.1/dns-query",
            fallback_dns = format_dns_sec(d_fallback),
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
        c:set("homeproxy", "config", "ipv6_support", norm_bool(params.ipv6_support, "0"))
    end
    if type(params.proxy_nodes) == "table" then
        local clean = {}
        for _, nid in ipairs(to_list(params.proxy_nodes)) do
            if valid_sid(nid) and c:get("homeproxy", nid) == "node" then
                clean[#clean + 1] = nid
            end
        end
        if #clean > 0 then
            c:set("homeproxy", "config", "proxy_nodes", clean)
            c:set("homeproxy", "config", "main_node", clean[1])
            if c:get("homeproxy", "preset_main") then
                c:set("homeproxy", "preset_main", "node", clean[1])
            end
        else
            c:delete("homeproxy", "config", "proxy_nodes")
            c:delete("homeproxy", "config", "main_node")
            if c:get("homeproxy", "preset_main") then
                c:delete("homeproxy", "preset_main", "node")
            end
        end
    end
    if params.balancer_strategy ~= nil then
        c:set("homeproxy", "config", "balancer_strategy", tostring(params.balancer_strategy))
    end
    if params.balancer_probe_url ~= nil then
        if trim(params.balancer_probe_url) ~= "" then
            c:set("homeproxy", "config", "balancer_probe_url", trim(params.balancer_probe_url))
        else
            c:delete("homeproxy", "config", "balancer_probe_url")
        end
    end
    if params.balancer_probe_interval ~= nil then
        if trim(params.balancer_probe_interval) ~= "" then
            c:set("homeproxy", "config", "balancer_probe_interval", trim(params.balancer_probe_interval))
        else
            c:delete("homeproxy", "config", "balancer_probe_interval")
        end
    end
    if params.log_level ~= nil then
        c:set("homeproxy", "config", "log_level", tostring(params.log_level))
    end
    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.service_action(params)
    params = type(params) == "table" and params or {}
    return ubus_hp("service_action", { action = params.action })
end

function M.set_mode(params)
    params = type(params) == "table" and params or {}
    return ubus_hp("set_mode", { mode = params.mode })
end

function M.preset_apply(params)
    params = type(params) == "table" and params or {}
    return ubus_hp("preset_apply", {
        preset = params.preset,
        node = params.node or "-",
        reload = (params.reload == "0" or params.reload == false) and "0" or "1"
    })
end

function M.set_main_node(params)
    params = type(params) == "table" and params or {}
    return ubus_hp("set_main_node", { node = params.node, reload = "1" })
end

function M.res_update(params)
    params = type(params) == "table" and params or {}
    return ubus_hp("resources_update", { type = params.type, lang = params.lang or "" }, 60000)
end

function M.latency_check(params)
    params = type(params) == "table" and params or {}
    return ubus_hp("latency_check", { site = params.site }, 10000)
end

function M.egress_ip()
    return ubus_hp("egress_ip", {}, 12000)
end

function M.node_tcping(params)
    params = type(params) == "table" and params or {}
    return ubus_hp("node_tcping", { node = params.node }, 8000)
end

function M.geo_lookup(params)
    params = type(params) == "table" and params or {}
    return ubus_hp("geo_lookup", { query = params.query, action = params.action or "match" }, 15000)
end

function M.xray_generator(params)
    params = type(params) == "table" and params or {}
    return ubus_hp("xray_generator", { type = params.type, params = params.params or "" }, 10000)
end

function M.conntrack_flush()
    return ubus_hp("conntrack_flush", {})
end

function M.bind_dhcp_lease(params)
    params = type(params) == "table" and params or {}
    return ubus_hp("bind_dhcp_lease", { mac = params.mac, ip = params.ip, name = params.name or "" })
end

function M.save_subscription(params)
    params = type(params) == "table" and params or {}
    local hr = tonumber(params.auto_update_time or 2)
    if not hr or hr < 0 or hr > 23 or hr ~= math.floor(hr) then
        return { ok = false, error = "invalid auto_update_time (0-23)" }
    end
    local c = uci.cursor()
    if not c:get("homeproxy", "subscription") then
        c:set("homeproxy", "subscription", "homeproxy")
    end
    c:set("homeproxy", "subscription", "auto_update", norm_bool(params.auto_update, "0"))
    c:set("homeproxy", "subscription", "auto_update_time", tostring(hr))
    c:set("homeproxy", "subscription", "update_via_proxy", norm_bool(params.update_via_proxy, "0"))
    local urls = to_list(params.subscription_url)
    if #urls > 0 then c:set("homeproxy", "subscription", "subscription_url", urls) else c:delete("homeproxy", "subscription", "subscription_url") end
    c:set("homeproxy", "subscription", "filter_nodes", tostring(params.filter_nodes or "disabled"))
    local kws = to_list(params.filter_keywords)
    if #kws > 0 then c:set("homeproxy", "subscription", "filter_keywords", kws) else c:delete("homeproxy", "subscription", "filter_keywords") end
    if params.user_agent and trim(params.user_agent) ~= "" then
        c:set("homeproxy", "subscription", "user_agent", trim(params.user_agent))
    else
        c:delete("homeproxy", "subscription", "user_agent")
    end
    if params.packet_encoding ~= nil then
        if trim(params.packet_encoding) ~= "" then
            c:set("homeproxy", "subscription", "packet_encoding", trim(params.packet_encoding))
        else
            c:delete("homeproxy", "subscription", "packet_encoding")
        end
    end
    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.update_subscriptions()
    local _, ok, err = spawn_cmd({ "/etc/homeproxy/scripts/update_subscriptions.uc" }, 60000)
    if not ok then
        return { ok = false, error = err or "subscription update failed" }
    end
    return { ok = true }
end

function M.remove_sub_nodes()
    local c = uci.cursor()
    local removed = 0
    local to_del = {}
    local deleted_set = {}
    c:foreach("homeproxy", "node", function(s)
        if s.grouphash and s.grouphash ~= "" then
            to_del[#to_del + 1] = s[".name"]
            deleted_set[s[".name"]] = true
        end
    end)
    for _, id in ipairs(to_del) do
        c:delete("homeproxy", id)
        removed = removed + 1
    end
    cleanup_node_refs(c, deleted_set)
    c:commit("homeproxy")
    reload_bg()
    return { ok = true, removed = removed }
end

function M.save_node(params)
    params = type(params) == "table" and params or {}
    local c = uci.cursor()
    local is_new = (not params.id or trim(params.id) == "")
    local id
    if is_new then
        id = gen_unique_id(c, "node_")
        c:set("homeproxy", id, "node")
    else
        id = trim(params.id)
        if not valid_sid(id) or c:get("homeproxy", id) ~= "node" then
            return { ok = false, error = "invalid node id" }
        end
    end
    for _, f in ipairs(NODE_STR_FIELDS) do
        local v = params[f]
        if v ~= nil and v ~= cjson.null and trim(tostring(v)) ~= "" then
            c:set("homeproxy", id, f, trim(tostring(v)))
        elseif params[f] ~= nil then
            c:delete("homeproxy", id, f)
        end
    end
    for _, f in ipairs(NODE_LIST_FIELDS) do
        if params[f] ~= nil then
            local arr = to_list(params[f])
            if #arr > 0 then c:set("homeproxy", id, f, arr) else c:delete("homeproxy", id, f) end
        end
    end
    c:commit("homeproxy")
    reload_bg()
    return { ok = true, id = id }
end

function M.import_links(params)
    params = type(params) == "table" and params or {}
    local items = params.nodes
    if type(items) ~= "table" or #items == 0 then
        return { ok = false, error = "no valid nodes" }
    end
    local c = uci.cursor()
    local pe = c:get("homeproxy", "subscription", "packet_encoding") or "xudp"
    local count = 0
    for _, n in ipairs(items) do
        if type(n) == "table" and n.type and n.address and n.port then
            local req_sid = (type(n.id) == "string") and trim(n.id) or ""
            local sid
            if valid_sid(req_sid) then
                local existing = c:get("homeproxy", req_sid)
                if not existing or existing == "node" then
                    sid = req_sid
                end
            end
            if not sid then
                sid = gen_unique_id(c, "node_")
            end
            c:set("homeproxy", sid, "node")
            for k, v in pairs(n) do
                if v ~= nil and v ~= "" and v ~= cjson.null then
                    if NODE_LIST_SET[k] then
                        local arr = to_list(v)
                        if #arr > 0 then c:set("homeproxy", sid, k, arr) end
                    elseif NODE_STR_SET[k] then
                        c:set("homeproxy", sid, k, trim(tostring(v)))
                    end
                end
            end
            if (n.type == "vless" or n.type == "vmess") and not n.packet_encoding then
                c:set("homeproxy", sid, "packet_encoding", pe)
            end
            count = count + 1
        end
    end
    c:commit("homeproxy")
    return { ok = true, imported = count }
end

function M.delete_node(params)
    params = type(params) == "table" and params or {}
    local id = trim(params.id or "")
    if not valid_sid(id) then return { ok = false, error = "invalid id" } end
    local c = uci.cursor()
    if c:get("homeproxy", id) ~= "node" then
        return { ok = false, error = "node not found" }
    end
    c:delete("homeproxy", id)
    cleanup_node_refs(c, { [id] = true })
    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.save_dns_adv(params)
    params = type(params) == "table" and params or {}
    local c = uci.cursor()
    if not c:get("homeproxy", "dns") then c:set("homeproxy", "dns", "homeproxy") end
    if not c:get("homeproxy", "routing") then c:set("homeproxy", "routing", "homeproxy") end

    if params.dns_redirect ~= nil then c:set("homeproxy", "infra", "dns_redirect", norm_bool(params.dns_redirect, "1")) end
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
    if params.fallback_dns ~= nil and trim(tostring(params.fallback_dns)) ~= "" then
        local sp = parse_dns_spec(params.fallback_dns, "https", "8.8.8.8", nil, "/dns-query")
        local lbl = (sp.server == "local") and "Fallback DNS (WAN ISP · ECS)" or ("Fallback DNS (" .. sp.server .. " · ECS)")
        upsert_dns(c, "preset_dns_fallback", sp, lbl, "auto")
        c:set("homeproxy", "dns", "default_server", "preset_dns_fallback")
    end

    if params.fakedns_enabled ~= nil then c:set("homeproxy", "dns", "fakedns_enabled", tostring(params.fakedns_enabled)) end
    if params.fakedns_pool_v4 ~= nil and trim(params.fakedns_pool_v4) ~= "" then c:set("homeproxy", "dns", "fakedns_pool_v4", trim(params.fakedns_pool_v4)) end
    if params.fakedns_pool_v6 ~= nil and trim(params.fakedns_pool_v6) ~= "" then c:set("homeproxy", "dns", "fakedns_pool_v6", trim(params.fakedns_pool_v6)) end
    if params.fakedns_pool_size ~= nil and trim(params.fakedns_pool_size) ~= "" then c:set("homeproxy", "dns", "fakedns_pool_size", trim(params.fakedns_pool_size)) end
    if params.fakedns_domains ~= nil then
        local arr = to_list(params.fakedns_domains)
        if #arr > 0 then c:set("homeproxy", "dns", "fakedns_domains", arr) else c:delete("homeproxy", "dns", "fakedns_domains") end
    end

    if params.domain_strategy ~= nil then c:set("homeproxy", "routing", "domain_strategy", tostring(params.domain_strategy)) end
    if params.client_subnet ~= nil then
        local ecs = trim(params.client_subnet)
        if ecs == "" or ecs:lower() == "auto" then
            c:set("homeproxy", "dns", "client_subnet_mode", "auto")
            c:delete("homeproxy", "dns", "client_subnet")
        elseif ecs:lower() == "off" then
            c:set("homeproxy", "dns", "client_subnet_mode", "off")
            c:delete("homeproxy", "dns", "client_subnet")
        else
            c:set("homeproxy", "dns", "client_subnet_mode", "manual")
            c:set("homeproxy", "dns", "client_subnet", ecs)
        end
    end
    if params.proxy_dns_ipv4_only ~= nil then c:set("homeproxy", "dns", "proxy_dns_ipv4_only", tostring(params.proxy_dns_ipv4_only)) end
    if params.default_strategy ~= nil then
        if trim(params.default_strategy) ~= "" then c:set("homeproxy", "dns", "default_strategy", trim(params.default_strategy)) else c:delete("homeproxy", "dns", "default_strategy") end
    end
    if params.static_hosts_enabled ~= nil then c:set("homeproxy", "dns", "static_hosts_enabled", tostring(params.static_hosts_enabled)) end
    if params.static_hosts ~= nil then
        local arr = to_list(params.static_hosts)
        if #arr > 0 then c:set("homeproxy", "dns", "static_hosts", arr) else c:delete("homeproxy", "dns", "static_hosts") end
    end
    if params.sniff_enabled ~= nil then c:set("homeproxy", "config", "sniff_enabled", tostring(params.sniff_enabled)) end
    if params.sniff_route_only ~= nil then c:set("homeproxy", "config", "sniff_route_only", tostring(params.sniff_route_only)) end
    if params.gomemlimit ~= nil then
        if trim(params.gomemlimit) ~= "" then c:set("homeproxy", "config", "gomemlimit", trim(params.gomemlimit)) else c:delete("homeproxy", "config", "gomemlimit") end
    end
    if params.auto_flush_ct ~= nil then c:set("homeproxy", "config", "auto_flush_conntrack", tostring(params.auto_flush_ct)) end

    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.toggle_rule(params)
    params = type(params) == "table" and params or {}
    local id = trim(params.id or "")
    if not valid_sid(id) then return { ok = false, error = "invalid id" } end
    local c = uci.cursor()
    if c:get("homeproxy", id) ~= "routing_rule" then
        return { ok = false, error = "rule not found" }
    end
    c:set("homeproxy", id, "enabled", norm_bool(params.enabled, "0"))
    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.save_rule(params)
    params = type(params) == "table" and params or {}
    local c = uci.cursor()
    local is_new = (not params.id or trim(params.id) == "")
    local id
    if is_new then
        id = gen_unique_id(c, "rule_")
        c:set("homeproxy", id, "routing_rule")
    else
        id = trim(params.id)
        if not valid_sid(id) or c:get("homeproxy", id) ~= "routing_rule" then
            return { ok = false, error = "invalid rule id" }
        end
    end
    c:set("homeproxy", id, "label", trim(params.label or id))
    c:set("homeproxy", id, "enabled", norm_bool(params.enabled, "1"))
    c:set("homeproxy", id, "engine", tostring(params.engine or "xray"))
    local out = tostring(params.outbound or "proxy-out")
    if out == "block-out" then
        c:set("homeproxy", id, "action", "reject")
        c:set("homeproxy", id, "outbound", "block-out")
    else
        c:set("homeproxy", id, "action", "route")
        c:set("homeproxy", id, "outbound", out)
    end
    if params.dns_server and params.dns_server ~= "" and params.dns_server ~= "auto" then
        c:set("homeproxy", id, "dns_server", tostring(params.dns_server))
    else
        c:delete("homeproxy", id, "dns_server")
    end
    if params.dns_fallback ~= nil then
        c:set("homeproxy", id, "dns_fallback", tostring(params.dns_fallback))
    end
    local function set_list_field(field, val)
        if val == nil then return end
        local arr = to_list(val)
        if #arr > 0 then c:set("homeproxy", id, field, arr) else c:delete("homeproxy", id, field) end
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
        c:set("homeproxy", id, "network", trim(params.network))
    else
        c:delete("homeproxy", id, "network")
    end

    if is_new then
        local ads_idx = nil
        c:foreach("homeproxy", "routing_rule", function(s)
            if s[".name"] == "rule_xray_ads" then ads_idx = s[".index"] end
        end)
        if ads_idx then
            c:reorder("homeproxy", id, ads_idx)
        end
    end
    c:commit("homeproxy")
    reload_bg()
    return { ok = true, id = id }
end

function M.delete_rule(params)
    params = type(params) == "table" and params or {}
    local id = trim(params.id or "")
    if not valid_sid(id) or id:match("^rule_nft_") or id:match("^rule_xray_") then
        return { ok = false, error = "preset rules cannot be deleted" }
    end
    local c = uci.cursor()
    if c:get("homeproxy", id) ~= "routing_rule" then
        return { ok = false, error = "rule not found" }
    end
    c:delete("homeproxy", id)
    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.save_control(params)
    params = type(params) == "table" and params or {}
    local c = uci.cursor()
    if not c:get("homeproxy", "control") then c:set("homeproxy", "control", "homeproxy") end
    if params.lan_proxy_mode ~= nil then c:set("homeproxy", "control", "lan_proxy_mode", tostring(params.lan_proxy_mode)) end
    if params.listen_interfaces ~= nil then
        local arr = to_list(params.listen_interfaces)
        if #arr > 0 then c:set("homeproxy", "control", "listen_interfaces", arr) else c:delete("homeproxy", "control", "listen_interfaces") end
    end
    if params.bind_interface ~= nil then
        if trim(params.bind_interface) ~= "" then c:set("homeproxy", "control", "bind_interface", trim(params.bind_interface)) else c:delete("homeproxy", "control", "bind_interface") end
    end
    c:commit("homeproxy")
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
        if not valid_sid(id) or c:get("homeproxy", id) ~= "lan_host" then
            return { ok = false, error = "invalid lan_host id" }
        end
    else
        id = c:add("homeproxy", "lan_host")
    end
    c:set("homeproxy", id, "label", trim(params.label or ""))
    c:set("homeproxy", id, "enabled", norm_bool(params.enabled, "1"))
    c:set("homeproxy", id, "target", target)
    c:set("homeproxy", id, "mode", tostring(params.mode or "proxy"))
    if params.mode == "outbound" and params.outbound and trim(params.outbound) ~= "" then
        c:set("homeproxy", id, "outbound", trim(params.outbound))
        c:set("homeproxy", id, "outbound_global", norm_bool(params.outbound_global, "0"))
    else
        c:delete("homeproxy", id, "outbound")
        c:delete("homeproxy", id, "outbound_global")
    end
    c:commit("homeproxy")
    reload_bg()
    return { ok = true, id = id }
end

function M.toggle_lan_host(params)
    params = type(params) == "table" and params or {}
    local id = trim(params.id or "")
    if not valid_sid(id) then return { ok = false, error = "invalid id" } end
    local c = uci.cursor()
    if c:get("homeproxy", id) ~= "lan_host" then
        return { ok = false, error = "lan_host not found" }
    end
    c:set("homeproxy", id, "enabled", norm_bool(params.enabled, "0"))
    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.delete_lan_host(params)
    params = type(params) == "table" and params or {}
    local id = trim(params.id or "")
    if not valid_sid(id) then return { ok = false, error = "invalid id" } end
    local c = uci.cursor()
    if c:get("homeproxy", id) ~= "lan_host" then
        return { ok = false, error = "lan_host not found" }
    end
    c:delete("homeproxy", id)
    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.get_logs(params)
    params = type(params) == "table" and params or {}
    local kind = (params.type == "homeproxy") and "homeproxy" or "xray-c"
    local txt = read_file("/var/run/homeproxy/" .. kind .. ".log", 65536)
    return { ok = true, content = txt }
end

function M.clean_log(params)
    params = type(params) == "table" and params or {}
    return ubus_hp("log_clean", { type = (params.type == "homeproxy") and "homeproxy" or "xray-c" })
end

return M
