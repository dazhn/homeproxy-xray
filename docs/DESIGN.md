# HomeProxy-Xray Architecture & Interaction Design (v2.9.2)

[English](DESIGN.md) | [简体中文](DESIGN.zh-CN.md)

> **Repository**: `dazhn/homeproxy-xray` (`luci-app-homeproxy-xray`, v2.9.2)  
> **Target Environment**: OpenWrt 23.05 / 24.10 / **25.12+** (`firewall4` + `nftables` + `ucode` + `LuCI JS`)  
> **Core Engine**: Single-core **Xray-Core >= 26.x** (`aarch64` / `x86_64`)  
> **License**: GPL-2.0-only

---

## 1. System Overview & Design Principles

HomeProxy-Xray is a native OpenWrt transparent proxy platform built around four principles:

1. **Dual-Engine Offloading (`nft` + `xray`)**: IP/CIDR, GeoIP, L4 protocol, and port rules execute in Linux kernel `nftables` (`table inet homeproxy`) so direct/domestic traffic bypasses user-space completely; domain, GeoSite, DNS, and sniffed protocol rules execute in Xray-Core.
2. **Pure `ucode` Backend & Modern LuCI JS Frontend**: Zero Lua runtime dependency; all configuration compilers, RPCs, firewall templates, and daemon guards are written in OpenWrt-native `ucode` / `utpl`.
3. **3-Tier Anti-Pollution DNS**: Strict separation of **Direct DNS (with ECS)**, **Proxy DNS (strictly No ECS)**, and **Fallback DNS (with ECS)**, backed by `dnsmasq` + `DNS-Guard` + optional `FakeDNS`.
4. **Minimal-Privilege Isolation**: Xray runs as unprivileged user `homeproxy` (`uid/gid 533:533`) inside OpenWrt `ujail` with only `CAP_NET_ADMIN`, `CAP_NET_BIND_SERVICE`, and `CAP_NET_RAW`.

---

## 2. Layered Architecture

```mermaid
flowchart TB
    subgraph UI["1. LuCI JS Presentation Layer (Zero Lua, 9 Languages)"]
        HOME["Home Dashboard (2x2 Grid)<br/>view/homeproxy/home.js"]
        ROUTE["Routing & DNS & Lookup<br/>view/homeproxy/routing.js"]
        CTRL["LAN Access Control<br/>view/homeproxy/control.js"]
        QR["Offline SVG QR Encoder<br/>hp_qrcode.js"]
        UILIB["Shared RPC & Preset Modals<br/>homeproxy_ui.js + homeproxy.js"]
    end

    subgraph CTRL_PLANE["2. Control & RPC Plane (ubus / rpcd / UCI)"]
        UCI["Single Source of Truth<br/>/etc/config/homeproxy"]
        RPCD["ucode RPC Service<br/>luci.homeproxy"]
        PRESET["Region Preset Engine<br/>apply_preset.uc"]
        SUB["Subscription & Resource Updater<br/>update_subscriptions.uc / update_resources.sh"]
    end

    subgraph COMPILE["3. Compilation & Orchestration Layer (procd + ujail)"]
        INIT["Service Orchestrator<br/>/etc/init.d/homeproxy"]
        GEN["Config Compiler<br/>generate_client.uc -> xray-c.json + plan.json"]
        FWGEN["Firewall Compiler<br/>firewall_post.ut -> table inet homeproxy"]
        GUARD["Runtime Guards<br/>dns_guard.uc + wan_check.uc"]
    end

    subgraph DATA["4. Data Plane (Kernel + User-Space)"]
        NFT["nftables: table inet homeproxy<br/>TProxy + GeoIP Sets + LAN ACL + K1 nftset"]
        DM["dnsmasq<br/>Port 53 Entry + nftset + LAN Domains"]
        XRAY["Xray-Core 26.x (uid:533 ujail)<br/>dns-in :5333 / tproxy :5332 / fake :5331 / http :5334"]
    end

    HOME & ROUTE & CTRL --> UILIB
    HOME --> QR
    UILIB <--> RPCD
    UILIB <--> UCI
    RPCD --> PRESET & SUB & INIT
    INIT --> GEN & FWGEN & GUARD
    UCI --> GEN & FWGEN & PRESET
    GEN -->|plan.json| FWGEN
    GEN -->|xray-c.json| XRAY
    FWGEN --> NFT
    DM --> XRAY
    NFT --> XRAY
```

---

## 3. Codebase Module Map

| Layer | File | Responsibility |
|---|---|---|
| **LuCI Views** | `htdocs/luci-static/resources/view/homeproxy/home.js` | 2×2 dashboard (Proxy Status, Transparent Proxy + Mode + Region, Proxy/LB/IPv6 Options, GeoIP/GeoSite + Latency/Exit IP), subscription & manual node tabs, search/batch TCPing, QR modal, live logs |
| **LuCI Views** | `htdocs/luci-static/resources/view/homeproxy/routing.js` | DNS / FakeDNS / Advanced tabs, unified `nft`+`xray` routing table (preset rules edit-only, custom rules auto-inserted before Block Ads), Routing & IP Lookup (`Match Rules` / `Direct DNS` / `Proxy DNS`) |
| **LuCI Views** | `htdocs/luci-static/resources/view/homeproxy/control.js` | WAN/LAN interface selection, per-device ACL (`proxy` / `global` / `bypass` / `reject` / `outbound`), one-click DHCP static lease binding |
| **Frontend Libs** | `htdocs/luci-static/resources/homeproxy_ui.js` | RPC declarations, native-endonym region map, preset modal, rule match summarizer, fallback DNS route detector |
| **Frontend Libs** | `htdocs/luci-static/resources/hp_qrcode.js` | Zero-dependency ISO/IEC 18004 QR Code (UTF-8 Byte mode, V1–V20, EC-L) inline SVG renderer |
| **Frontend Libs** | `htdocs/luci-static/resources/homeproxy.js` | Base64/MD5 helpers, UCI validators, cipher/TLS constants |
| **RPC Backend** | `root/usr/share/rpcd/ucode/luci.homeproxy` | `mode_status`, `set_mode`, `service_action`, `runtime_status`, `set_main_node`, `preset_apply`, `resources_get_version`, `resources_update` (with auto-region detection), `latency_check`, `egress_ip`, `node_tcping` (`SO_MARK`), `geo_lookup` (C-speed `geosite.dat` needle search + nft + dual DNS), `bind_dhcp_lease`, `conntrack_flush`, `log_clean` |
| **Compiler** | `root/etc/homeproxy/scripts/generate_client.uc` | Compiles UCI into `/var/run/homeproxy/xray-c.json` and intermediate `/var/run/homeproxy/plan.json` (shared with firewall compiler) |
| **Firewall** | `root/etc/homeproxy/scripts/firewall_post.ut` | Renders standalone `table inet homeproxy`, decodes all needed `geoip.dat` tags into `/var/run/homeproxy/geoip_cache_*.json` (`tmpfs`), generates TProxy/LAN ACL/K1 sets |
| **Presets** | `root/etc/homeproxy/scripts/apply_preset.uc` | Populates canonical English routing & DNS rules for 8 regions (+ Back to CN + Global) |
| **Subscriptions** | `root/etc/homeproxy/scripts/update_subscriptions.uc` | Fetches & parses Base64, SIP008 JSON, and Clash YAML subscriptions while preserving per-node custom options (`dialer_proxy`, `tls_fragment`, TFO/MPTCP) |
| **Lifecycle** | `root/etc/init.d/homeproxy` | `procd` + `ujail` launcher, `xray run -test` pre-flight check, policy routing (`fwmark 101 -> table 100`), `dnsmasq` redirect config, crontab scheduling |
| **Guards** | `root/etc/homeproxy/scripts/dns_guard.uc` & `wan_check.uc` | Watchdog ensuring DNS hijack recovery if Xray crashes; WAN IP change detector for automatic ECS subnet refresh |
| **i18n** | `po/{zh_Hans,fa,ru,tk,tr,id,vi,be}/homeproxy.po` | 465 canonical English strings translated into 8 languages and compiled to `.lmo` via `po2lmo` |

---

## 4. Data Plane: Traffic & DNS Flow

### 4.1 Ports & Firewall Marks

| Item | Default | Purpose |
|---|---|---|
| `mixed_port` | `5330` | Local SOCKS5/HTTP mixed inbound |
| `tproxy_fake_port` | `5331` | Dedicated FakeDNS TProxy inbound (`routeOnly: false`) |
| `tproxy_port` | `5332` | Main TProxy inbound (`routeOnly: true`) |
| `dns_port` | `5333` | Xray DNS inbound (`dns-in` → `dns-out`) |
| `http_port` | `5334` | Local HTTP proxy inbound (used by `egress_ip` & Proxy DNS lookup) |
| `tproxy_port + 3` | `5335` | Dedicated TProxy inbound for `engine=nft` proxy rules (`tproxy-nft-proxy`) |
| `tproxy_port + 4..17` | `5336+` | Dedicated per-outbound TProxy inbounds for `engine=nft` node rules & per-device dedicated nodes |
| `self_mark` / `table_mark` | `100` | Xray outbound `so_mark` (bypass loop prevention) & policy routing table ID |
| `tproxy_mark` | `101` | Policy routing `fwmark` redirecting matched packets to `lo` for TProxy |

### 4.2 Packet & DNS Routing Pipeline

```mermaid
sequenceDiagram
    participant LAN as LAN Device
    participant NFT as nftables (table inet homeproxy)
    participant DM as dnsmasq (:53)
    participant XRAY as Xray-Core (uid:533)
    participant WAN as Direct WAN / Proxy Node

    Note over LAN,WAN: 1. DNS Resolution Path
    LAN->>NFT: UDP/TCP :53 (any dest IP)
    NFT->>DM: DNAT hijack to local dnsmasq
    DM->>XRAY: Forward non-LAN queries to 127.0.0.1:5333
    XRAY->>XRAY: Match domain rule -> Direct DNS (ECS) / Proxy DNS (No ECS) / Fallback DNS (ECS)
    XRAY-->>DM: Resolved IP (or Fake-IP)
    DM-->>LAN: DNS Reply (+ K1 nftset populate if force-proxy)

    Note over LAN,WAN: 2. Data Connection Path
    LAN->>NFT: TCP/UDP packet
    NFT->>NFT: Skip self_mark=100 & LAN/private & WAN proxy server IPs
    NFT->>NFT: Evaluate LAN Device ACL (bypass / reject / global / dedicated node)
    alt FakeDNS pool IP
        NFT->>XRAY: TProxy -> :5331 (tproxy-fake)
    else K1 force-proxy set
        NFT->>XRAY: TProxy -> :5332 (tproxy-in)
    else engine=nft Direct (e.g. geoip:cn/ir/ru from geoip.dat)
        NFT->>WAN: Kernel direct forward (zero user-space overhead)
    else engine=nft Reject (e.g. QUIC UDP 443 / DoT 853)
        NFT-->>LAN: Drop in kernel
    else engine=nft Proxy / Dedicated Node
        NFT->>XRAY: TProxy -> :5335 / :5336+
    else Default unmatched
        NFT->>XRAY: TProxy -> :5332 (sniffing + engine=xray rules)
    end
    XRAY->>WAN: Route via Direct / Main Proxy / Balancer / Custom Node (so_mark=100)
```

---

## 5. Key Interaction Flows

### 5.1 First-Boot Global Mode → Auto Region Selection

```mermaid
flowchart LR
    A["Fresh Install<br/>No geoip.dat / geosite.dat"] --> B["mode_status()<br/>forced_global = true"]
    B --> C["Home Card 2:<br/>Proxy Mode disabled<br/>Region Settings shows GeoData warning"]
    C --> D["User enables Transparent Proxy<br/>& updates GeoIP + GeoSite"]
    D --> E["resources_update() detects<br/>was_forced -> !forced_global"]
    E --> F["detect_region_from_env()<br/>1. LuCI/Browser Lang<br/>2. Router Timezone"]
    F -->|Matched 1 of 8 regions| G["apply_preset.uc <region><br/>Switch to Proxy Mode + Reload"]
    F -->|No regional match| H["Unlock Proxy Mode<br/>Stay configurable"]
```

### 5.2 Routing Rules Protection & Custom Rule Insertion
- **Preset rules** (`rule_nft_*`, `rule_xray_*`) have drag-sorting disabled (`sortable = false`) and delete buttons removed (edit-only), preserving the carefully ordered kernel/anti-leak hierarchy.
- **User custom rules** (`rule_<hex>`) default to `enabled = 1`, `engine = xray`, and are automatically inserted via `uci.move(cfg, sid, 'rule_xray_ads', false)` — positioned right between **Block Browser/iCloud Canary** and **Block Ads** so custom domain/node overrides take priority over Ads, Proxy Domains, Direct Domains, and Unmatched Fallback.

### 5.3 Routing & IP Lookup (`geo_lookup`)
- Input normalization strips URL schemes, paths, queries, fragments, ports, and IPv6 brackets (`https://www.google.com/` → `www.google.com`).
- Three independent RPC actions avoid unnecessary latency:
  - `action="match"`: C-speed length-prefixed suffix needle scan (`\x12<len><suffix>`) over `geosite.dat` (~240–250 ms even with 100,000+ `category-ads-all` entries) or `nft get element` across all `homeproxy_nft_r*` kernel sets for IPs.
  - `action="direct_dns"`: `nslookup` against configured Direct DNS (or ISP WAN DNS).
  - `action="proxy_dns"`: DoH JSON query to `1.1.1.1/dns-query` routed through local `http_port` (`5334`).

### 5.4 Unified GeoIP Kernel Caching (`firewall_post.ut`)
- All GeoIP tags (including `CN`, `IR`, `RU`, `TM`, `TR`, `ID`, `VN`, `BY`, `GOOGLE`, `NETFLIX`, etc.) are decoded directly from `geoip.dat` via `load_geoip_cidrs_by_tag(tags, ipv6_support === '1')`.
- When `ipv6_support = 0` (default), 16-byte IPv6 entries are skipped during decoding and no `_v6` nft sets or hooks are emitted.
- Decoded CIDR sets are cached in `/var/run/homeproxy/geoip_cache_<md5>.json` keyed by `(path, mtime, size, ipv6_flag, sorted_tags)` so routine reloads read from RAM in milliseconds.

---

## 6. Internationalization (i18n) Architecture

- **Default Language**: Clean canonical English in all JS views, UCI defaults, and `apply_preset.uc`.
- **8 Built-in Translations**: `zh_Hans` (`zh-cn`), `fa`, `ru`, `tk`, `tr`, `id`, `vi`, `be` (465 active strings each; compiled automatically in `.github/build-ipk.sh` via `po2lmo`).
- **Native Country Endonyms**: Region selector items (`🇨🇳 中国大陆`, `🇨🇳 中国大陆 (回国)`, `🇮🇷 ایران`, `🇷🇺 Россия`, `🇹🇲 Türkmenistan`, `🇹🇷 Türkiye`, `🇮🇩 Indonesia`, `🇻🇳 Việt Nam`, `🇧🇾 Беларусь`) and README language switchers always render in their native scripts without translation.
- **Dynamic Preset Rule Localization**: `routing.js` maps canonical English preset rule labels (and legacy Chinese labels for existing upgrades) through `_()` at render time so every user sees localized rule names in their active LuCI language.
