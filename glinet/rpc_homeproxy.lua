-- /usr/lib/oui-httpd/rpc/homeproxy
-- GL.iNet SDK4 RPC bridge for HomeProxy-Xray (Lua 5.1 / ngx_lua -> ubus luci.homeproxy + UCI)

local uci = require "uci"
local ubus = require "oui.ubus"
local cjson = require "cjson"

local M = {}

local function trim(s)
    if type(s) ~= "string" then return "" end
    return (s:gsub("^%s+", ""):gsub("%s+$", ""))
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
            if type(item) == "string" and item ~= "" then
                out[#out + 1] = item
            end
        end
        return out
    elseif type(v) == "string" and v ~= "" then
        return { v }
    end
    return {}
end

local function ubus_hp(method, params)
    local ok, res = pcall(ubus.call, "luci.homeproxy", method, params or {})
    if not ok or type(res) ~= "table" then
        return { ok = false, error = tostring(res or "ubus call failed") }
    end
    return res
end

local function spawn_cmd(cmd, timeout_ms)
    if ngx and ngx.pipe and ngx.pipe.spawn then
        local ok, proc = pcall(ngx.pipe.spawn, cmd, {
            stdout_read_timeout = timeout_ms or 30000
        })
        if ok and proc then
            local out = proc:stdout_read_all() or ""
            pcall(function() proc:wait() end)
            return out
        end
    end
    local parts = {}
    for _, a in ipairs(cmd) do
        parts[#parts + 1] = "'" .. tostring(a):gsub("'", "'\\''") .. "'"
    end
    local f = io.popen(table.concat(parts, " "))
    local out = f and f:read("*a") or ""
    if f then f:close() end
    return out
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
    local dns = c:get_all("homeproxy", "dns") or {}
    local sub = c:get_all("homeproxy", "subscription") or {}
    local ctrl = c:get_all("homeproxy", "control") or {}

    local nodes = {}
    c:foreach("homeproxy", "node", function(s)
        nodes[#nodes + 1] = {
            id = s[".name"],
            label = s.label or ((s.address or "") .. ":" .. (s.port or "")),
            type = s.type or "",
            address = s.address or "",
            port = s.port or "",
            grouphash = s.grouphash or "",
            uuid = s.uuid or "",
            password = s.password or "",
            username = s.username or "",
            shadowsocks_encrypt_method = s.shadowsocks_encrypt_method or "",
            vmess_encrypt = s.vmess_encrypt or "",
            vless_flow = s.vless_flow or "",
            transport = s.transport or "",
            ws_host = s.ws_host or "",
            ws_path = s.ws_path or "",
            grpc_servicename = s.grpc_servicename or "",
            httpupgrade_host = s.httpupgrade_host or "",
            http_path = s.http_path or "",
            xhttp_mode = s.xhttp_mode or "",
            xhttp_host = s.xhttp_host or "",
            xhttp_path = s.xhttp_path or "",
            xhttp_extra = s.xhttp_extra or "",
            tls = s.tls or "0",
            tls_sni = s.tls_sni or "",
            tls_utls = s.tls_utls or "",
            tls_alpn = to_list(s.tls_alpn),
            tls_reality = s.tls_reality or "0",
            tls_reality_public_key = s.tls_reality_public_key or "",
            tls_reality_short_id = s.tls_reality_short_id or "",
            hysteria_obfs_type = s.hysteria_obfs_type or "",
            hysteria_obfs_password = s.hysteria_obfs_password or "",
            hysteria_hopping_port = to_list(s.hysteria_hopping_port)
        }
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
            domains = to_list(s.domains),
            geosite = to_list(s.geosite),
            geoip = to_list(s.geoip),
            ip_cidr = to_list(s.ip_cidr),
            port = to_list(s.port),
            network = s.network or "",
            protocol = to_list(s.protocol)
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
            log_level = cfg.log_level or "warn"
        },
        dns = {
            dns_redirect = infra.dns_redirect or "1",
            direct_dns = format_dns_sec(d_direct),
            proxy_dns = format_dns_sec(d_proxy) ~= "" and format_dns_sec(d_proxy) or "https://1.1.1.1/dns-query",
            fallback_dns = format_dns_sec(d_fallback),
            fakedns_enabled = dns.fakedns_enabled or "0"
        },
        subscription = {
            auto_update = sub.auto_update or "0",
            auto_update_time = sub.auto_update_time or "2",
            update_via_proxy = sub.update_via_proxy or "0",
            subscription_url = to_list(sub.subscription_url),
            filter_nodes = sub.filter_nodes or "disabled",
            filter_keywords = to_list(sub.filter_keywords),
            user_agent = sub.user_agent or ""
        },
        control = {
            lan_proxy_mode = ctrl.lan_proxy_mode or "disabled"
        },
        nodes = nodes,
        rules = rules,
        lan_hosts = lan_hosts,
        dhcp_leases = read_dhcp_leases()
    }
end

function M.save_basic(params)
    local c = uci.cursor()
    if params.ipv6_support ~= nil then
        c:set("homeproxy", "config", "ipv6_support", tostring(params.ipv6_support))
    end
    if type(params.proxy_nodes) == "table" then
        local clean = to_list(params.proxy_nodes)
        if #clean > 0 then
            c:set("homeproxy", "config", "proxy_nodes", clean)
            c:set("homeproxy", "config", "main_node", clean[1])
            if c:get("homeproxy", "preset_main") then
                c:set("homeproxy", "preset_main", "node", clean[1])
            end
        else
            c:delete("homeproxy", "config", "proxy_nodes")
            c:delete("homeproxy", "config", "main_node")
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
    return ubus_hp("service_action", { action = params.action })
end

function M.set_mode(params)
    return ubus_hp("set_mode", { mode = params.mode })
end

function M.preset_apply(params)
    return ubus_hp("preset_apply", { preset = params.preset, node = params.node or "-", reload = "1" })
end

function M.set_main_node(params)
    return ubus_hp("set_main_node", { node = params.node, reload = "1" })
end

function M.res_update(params)
    return ubus_hp("resources_update", { type = params.type, lang = params.lang or "" })
end

function M.latency_check(params)
    return ubus_hp("latency_check", { site = params.site })
end

function M.egress_ip()
    return ubus_hp("egress_ip", {})
end

function M.node_tcping(params)
    return ubus_hp("node_tcping", { node = params.node })
end

function M.geo_lookup(params)
    return ubus_hp("geo_lookup", { query = params.query, action = params.action or "match" })
end

function M.conntrack_flush()
    return ubus_hp("conntrack_flush", {})
end

function M.bind_dhcp_lease(params)
    return ubus_hp("bind_dhcp_lease", { mac = params.mac, ip = params.ip, name = params.name or "" })
end

function M.save_subscription(params)
    local c = uci.cursor()
    if not c:get("homeproxy", "subscription") then
        c:set("homeproxy", "subscription", "homeproxy")
    end
    c:set("homeproxy", "subscription", "auto_update", tostring(params.auto_update or "0"))
    c:set("homeproxy", "subscription", "auto_update_time", tostring(params.auto_update_time or "2"))
    c:set("homeproxy", "subscription", "update_via_proxy", tostring(params.update_via_proxy or "0"))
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
    c:commit("homeproxy")
    return { ok = true }
end

function M.update_subscriptions()
    spawn_cmd({ "/etc/homeproxy/scripts/update_subscriptions.uc" }, 60000)
    return { ok = true }
end

function M.remove_sub_nodes()
    local c = uci.cursor()
    local removed = 0
    local to_del = {}
    c:foreach("homeproxy", "node", function(s)
        if s.grouphash and s.grouphash ~= "" then
            to_del[#to_del + 1] = s[".name"]
        end
    end)
    for _, id in ipairs(to_del) do
        c:delete("homeproxy", id)
        removed = removed + 1
    end
    c:commit("homeproxy")
    reload_bg()
    return { ok = true, removed = removed }
end

function M.import_links(params)
    local items = params.nodes
    if type(items) ~= "table" or #items == 0 then
        return { ok = false, error = "no valid nodes" }
    end
    local c = uci.cursor()
    local pe = c:get("homeproxy", "subscription", "packet_encoding") or "xudp"
    local count = 0
    for _, n in ipairs(items) do
        if type(n) == "table" and n.type and n.address and n.port then
            local sid = n.id or ("node_" .. tostring(os.time()) .. "_" .. tostring(count))
            c:set("homeproxy", sid, "node")
            for k, v in pairs(n) do
                if k ~= "id" and v ~= nil and v ~= "" and v ~= cjson.null then
                    c:set("homeproxy", sid, k, v)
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
    local id = trim(params.id or "")
    if id == "" then return { ok = false, error = "missing id" } end
    local c = uci.cursor()
    c:delete("homeproxy", id)
    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.save_dns(params)
    local c = uci.cursor()
    if params.dns_redirect ~= nil then
        c:set("homeproxy", "infra", "dns_redirect", tostring(params.dns_redirect))
    end
    if not c:get("homeproxy", "dns") then
        c:set("homeproxy", "dns", "homeproxy")
    end
    if params.fakedns_enabled ~= nil then
        c:set("homeproxy", "dns", "fakedns_enabled", tostring(params.fakedns_enabled))
    end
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
        c:set("homeproxy", "dns", "default_server", "preset_dns_fallback")
    end
    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.toggle_rule(params)
    local id = trim(params.id or "")
    if id == "" then return { ok = false, error = "missing id" } end
    local c = uci.cursor()
    c:set("homeproxy", id, "enabled", tostring(params.enabled or "0"))
    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.save_rule(params)
    local c = uci.cursor()
    local is_new = (not params.id or params.id == "")
    local id = is_new and ("rule_" .. string.format("%04x%04x", os.time() % 65536, math.random(0, 65535))) or params.id
    if is_new then
        c:set("homeproxy", id, "routing_rule")
    end
    c:set("homeproxy", id, "label", trim(params.label or id))
    c:set("homeproxy", id, "enabled", tostring(params.enabled or "1"))
    c:set("homeproxy", id, "engine", tostring(params.engine or "xray"))
    local out = tostring(params.outbound or "proxy-out")
    if out == "block-out" then
        c:set("homeproxy", id, "action", "reject")
        c:set("homeproxy", id, "outbound", "block-out")
    else
        c:set("homeproxy", id, "action", "route")
        c:set("homeproxy", id, "outbound", out)
    end
    local function set_list_field(field, val)
        local arr = to_list(val)
        if #arr > 0 then c:set("homeproxy", id, field, arr) else c:delete("homeproxy", id, field) end
    end
    set_list_field("domains", params.domains)
    set_list_field("geosite", params.geosite)
    set_list_field("geoip", params.geoip)
    set_list_field("ip_cidr", params.ip_cidr)
    set_list_field("port", params.port)
    if params.network and params.network ~= "" then c:set("homeproxy", id, "network", params.network) else c:delete("homeproxy", id, "network") end

    if is_new then
        -- Insert right before rule_xray_ads (same as LuCI UI)
        local order = {}
        local ads_idx = nil
        c:foreach("homeproxy", "routing_rule", function(s)
            if s[".name"] ~= id then
                order[#order + 1] = s[".name"]
                if s[".name"] == "rule_xray_ads" then ads_idx = #order end
            end
        end)
        if ads_idx then
            c:reorder("homeproxy", id, ads_idx - 1)
        end
    end
    c:commit("homeproxy")
    reload_bg()
    return { ok = true, id = id }
end

function M.delete_rule(params)
    local id = trim(params.id or "")
    if id == "" or id:match("^rule_nft_") or id:match("^rule_xray_") then
        return { ok = false, error = "preset rules cannot be deleted" }
    end
    local c = uci.cursor()
    c:delete("homeproxy", id)
    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.save_lan_host(params)
    local c = uci.cursor()
    if params.lan_proxy_mode ~= nil then
        c:set("homeproxy", "control", "lan_proxy_mode", tostring(params.lan_proxy_mode))
    end
    if params.target and trim(params.target) ~= "" then
        local id = (params.id and params.id ~= "") and params.id or c:add("homeproxy", "lan_host")
        c:set("homeproxy", id, "label", trim(params.label or ""))
        c:set("homeproxy", id, "enabled", tostring(params.enabled or "1"))
        c:set("homeproxy", id, "target", trim(params.target))
        c:set("homeproxy", id, "mode", tostring(params.mode or "proxy"))
        if params.mode == "outbound" and params.outbound and params.outbound ~= "" then
            c:set("homeproxy", id, "outbound", tostring(params.outbound))
            c:set("homeproxy", id, "outbound_global", tostring(params.outbound_global or "0"))
        else
            c:delete("homeproxy", id, "outbound")
            c:delete("homeproxy", id, "outbound_global")
        end
    end
    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.delete_lan_host(params)
    local id = trim(params.id or "")
    if id == "" then return { ok = false, error = "missing id" } end
    local c = uci.cursor()
    c:delete("homeproxy", id)
    c:commit("homeproxy")
    reload_bg()
    return { ok = true }
end

function M.get_logs(params)
    local kind = (params.type == "homeproxy") and "homeproxy" or "xray-c"
    local txt = read_file("/var/run/homeproxy/" .. kind .. ".log", 65536)
    return { ok = true, content = txt }
end

function M.clean_log(params)
    return ubus_hp("log_clean", { type = (params.type == "homeproxy") and "homeproxy" or "xray-c" })
end

return M
