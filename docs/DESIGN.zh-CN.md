# HomeProxy-Xray 架构与交互设计文档（v2.9.2）

[English](DESIGN.md) | [简体中文](DESIGN.zh-CN.md)

> **项目仓库**：`dazhn/homeproxy-xray`（`luci-app-homeproxy-xray`，v2.9.2）  
> **目标环境**：OpenWrt 23.05 / 24.10 / **25.12+**（`firewall4` + `nftables` + `ucode` + `LuCI JS`）  
> **核心内核**：单内核 **Xray-Core >= 26.x**（`aarch64` / `x86_64`）  
> **开源协议**：GPL-2.0-only

---

## 1. 系统定位与核心设计原则

HomeProxy-Xray 是面向现代 OpenWrt 路由器的单内核 Xray-Core 透明代理平台，围绕四项核心原则设计：

1. **双引擎分流卸载（`nft` + `xray`）**：IP/CIDR、GeoIP、TCP/UDP 协议与端口规则在 Linux 内核 `nftables`（独立 `table inet homeproxy`）直接执行，境内/直连流量完全绕过用户态；域名、GeoSite、DNS 与应用层嗅探规则交给 Xray-Core 处理。
2. **纯 `ucode` 后端 + 现代 LuCI JS 前端**：零 Lua 运行时依赖；配置编译、防火墙模板、RPC 接口与守护脚本全部采用 OpenWrt 原生 `ucode` / `utpl`，前端为纯客户端 LuCI JS。
3. **三层防污染 DNS 架构**：严格区分 **直连 DNS（携带 ECS）**、**代理 DNS（严格无 ECS）** 与 **兜底 DNS（携带 ECS）**，配合 `dnsmasq` 入口、`DNS-Guard` 防断网守护与可选 **FakeDNS**。
4. **最小权限沙箱隔离**：Xray 通过 OpenWrt `ujail` 运行在独立低权限用户 `homeproxy`（`uid/gid 533:533`）下，仅授予最小网络能力（`CAP_NET_ADMIN`、`CAP_NET_BIND_SERVICE`、`CAP_NET_RAW`）。

---

## 2. 整体分层架构

```mermaid
flowchart TB
    subgraph UI["1. LuCI JS 表现层（零 Lua，内置 9 国语言）"]
        HOME["首页 2×2 仪表盘 / 节点 / 订阅<br/>view/homeproxy/home.js"]
        ROUTE["路由 / DNS / FakeDNS / 分流与 IP 查询<br/>view/homeproxy/routing.js"]
        CTRL["局域网设备访问控制<br/>view/homeproxy/control.js"]
        QR["零依赖离线 SVG 二维码<br/>hp_qrcode.js"]
        UILIB["共享 RPC 与预设弹窗库<br/>homeproxy_ui.js + homeproxy.js"]
    end

    subgraph CTRL_PLANE["2. 控制与 RPC 平面（ubus / rpcd / UCI）"]
        UCI["唯一事实来源<br/>/etc/config/homeproxy"]
        RPCD["ucode RPC 服务<br/>luci.homeproxy"]
        PRESET["8 国地区预设引擎<br/>apply_preset.uc"]
        SUB["订阅与 GeoData 更新<br/>update_subscriptions.uc / update_resources.sh"]
    end

    subgraph COMPILE["3. 编译与服务编排层（procd + ujail）"]
        INIT["服务生命周期编排<br/>/etc/init.d/homeproxy"]
        GEN["配置编译器<br/>generate_client.uc -> xray-c.json + plan.json"]
        FWGEN["防火墙编译器<br/>firewall_post.ut -> table inet homeproxy"]
        GUARD["运行时守护<br/>dns_guard.uc + wan_check.uc"]
    end

    subgraph DATA["4. 数据平面（内核态 + 用户态）"]
        NFT["nftables: table inet homeproxy<br/>TProxy + GeoIP 集合 + 设备 ACL + K1 nftset"]
        DM["dnsmasq<br/>53 端口统一入口 + nftset + 局域网本地域名"]
        XRAY["Xray-Core 26.x（uid:533 ujail）<br/>dns-in :5333 / tproxy :5332 / fake :5331 / http :5334"]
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

## 3. 核心模块职责清单

| 层级 | 文件路径 | 核心职责 |
|---|---|---|
| **前端视图** | `htdocs/luci-static/resources/view/homeproxy/home.js` | 2×2 首页仪表盘（代理状态、透明代理+运行模式+地区设置、IPv6/节点/负载均衡、GeoIP/GeoSite+百度/Google 延迟与出口 IP）、订阅与默认节点标签页、搜索筛选、6 并发批量 TCPing、二维码分享弹窗、实时日志 |
| **前端视图** | `htdocs/luci-static/resources/view/homeproxy/routing.js` | DNS / FakeDNS / 高级设置标签页、统一 `nft`+`xray` 分流规则表（预设规则仅编辑禁删禁排，自定义规则自动插入拦截广告前）、分流与 IP 查询（匹配规则 / 直连 DNS / 代理 DNS） |
| **前端视图** | `htdocs/luci-static/resources/view/homeproxy/control.js` | 监听与绑定接口配置、按设备 MAC/IP 的独立策略（默认/全局/直连/阻断/专属出口节点）、一键绑定 DHCP 静态租约 |
| **前端公共库** | `htdocs/luci-static/resources/homeproxy_ui.js` | ubus RPC 封装、8 国原始母语名称映射、地区预设应用弹窗、分流条件摘要、兜底 DNS 走向检测 |
| **前端公共库** | `htdocs/luci-static/resources/hp_qrcode.js` | 零依赖纯前端 ISO/IEC 18004 二维码（UTF-8 字节模式 V1–V20，EC-L）内联 `<svg>` 渲染器 |
| **前端公共库** | `htdocs/luci-static/resources/homeproxy.js` | Base64/MD5 工具、UCI 校验器、加密算法与 TLS 常量 |
| **RPC 后端** | `root/usr/share/rpcd/ucode/luci.homeproxy` | `mode_status`、`set_mode`、`service_action`、`runtime_status`、`set_main_node`、`preset_apply`、`resources_get_version`、`resources_update`（含自动识别地区）、`latency_check`、`egress_ip`、`node_tcping`（`SO_MARK` 直连测速）、`geo_lookup`（C 级 `geosite.dat` 直搜 + nft + 双 DNS）、`bind_dhcp_lease`、`conntrack_flush`、`log_clean` |
| **配置编译器** | `root/etc/homeproxy/scripts/generate_client.uc` | 将 UCI 编译为 `/var/run/homeproxy/xray-c.json` 以及供防火墙复用的中间表示 `/var/run/homeproxy/plan.json` |
| **防火墙编译** | `root/etc/homeproxy/scripts/firewall_post.ut` | 生成独立 `table inet homeproxy`，直接解包 `geoip.dat` 并将提取结果缓存至 `/var/run/homeproxy/geoip_cache_*.json`（`tmpfs`），生成 TProxy、设备 ACL 与 K1 集合 |
| **预设引擎** | `root/etc/homeproxy/scripts/apply_preset.uc` | 写入 8 国（+ 海外回国 + 全局）的规范英文路由与 DNS 规则（默认启用广告拦截） |
| **订阅更新** | `root/etc/homeproxy/scripts/update_subscriptions.uc` | 拉取并解析 Base64、SIP008 JSON、Clash YAML 订阅，更新时保留单节点手动配置（链式代理、TLS 分片、TFO/MPTCP） |
| **服务编排** | `root/etc/init.d/homeproxy` | `procd` + `ujail` 启停、`xray run -test` 启动前校验、策略路由（`fwmark 101 -> table 100`）、`dnsmasq` 接管与定时更新计划 |
| **守护脚本** | `root/etc/homeproxy/scripts/dns_guard.uc` & `wan_check.uc` | Xray 异常退出时自动恢复 DNS 避免全网断网；监听 WAN IP 变更自动刷新 ECS 网段 |
| **国际化** | `po/{zh_Hans,fa,ru,tk,tr,id,vi,be}/homeproxy.po` | 465 条规范英文词条对应 8 国语言翻译，构建时由 `po2lmo` 自动编译全部 `.lmo` |

---

## 4. 数据平面：流量与 DNS 完整链路

### 4.1 端口与防火墙标记分配

| 名称 | 默认值 | 用途 |
|---|---|---|
| `mixed_port` | `5330` | 本机 SOCKS5 / HTTP 混合入站 |
| `tproxy_fake_port` | `5331` | FakeDNS 专用 TProxy 入站（`routeOnly: false`） |
| `tproxy_port` | `5332` | 主透明代理 TProxy 入站（`routeOnly: true`） |
| `dns_port` | `5333` | Xray DNS 入站（`dns-in` → `dns-out`） |
| `http_port` | `5334` | 本机 HTTP 代理入站（供出口 IP 与代理 DNS 查询复用） |
| `tproxy_port + 3` | `5335` | 内核 `engine=nft` 代理规则专用入站（`tproxy-nft-proxy`） |
| `tproxy_port + 4..17` | `5336+` | `engine=nft` 指定节点规则及局域网设备专属出口专用入站 |
| `self_mark` / `table_mark` | `100` | Xray 出站 `so_mark`（防回环直出）与策略路由表号 |
| `tproxy_mark` | `101` | 策略路由 `fwmark`，将命中的数据包路由至 `lo` 交给 TProxy |

### 4.2 数据包与 DNS 交互时序

```mermaid
sequenceDiagram
    participant LAN as 局域网设备
    participant NFT as nftables (table inet homeproxy)
    participant DM as dnsmasq (:53)
    participant XRAY as Xray-Core (uid:533)
    participant WAN as 直连 WAN / 代理节点

    Note over LAN,WAN: 1. DNS 解析链路
    LAN->>NFT: UDP/TCP :53（任意目标 DNS）
    NFT->>DM: DNAT 劫持至本机 dnsmasq
    DM->>XRAY: 非局域网域名转发至 127.0.0.1:5333
    XRAY->>XRAY: 匹配域名规则 -> 直连 DNS (ECS) / 代理 DNS (无 ECS) / 兜底 DNS (ECS)
    XRAY-->>DM: 返回真实 IP（或 Fake-IP）
    DM-->>LAN: 返回 DNS 应答（强制代理域名同步写入 K1 nftset）

    Note over LAN,WAN: 2. 数据连接链路
    LAN->>NFT: TCP / UDP 数据包
    NFT->>NFT: 放行 self_mark=100、局域网/私有段、代理服务器 WAN IP
    NFT->>NFT: 匹配设备 ACL（直连绕过 / 阻断 / 全局 / 专属节点）
    alt 命中 FakeDNS 网段
        NFT->>XRAY: TProxy -> :5331 (tproxy-fake)
    else 命中 K1 强制代理集合
        NFT->>XRAY: TProxy -> :5332 (tproxy-in)
    else engine=nft 直连（如 geoip.dat 解析出的 CN/IR/RU IP）
        NFT->>WAN: 内核直接转发（不进用户态，零开销）
    else engine=nft 阻断（如 QUIC UDP 443 / DoT 853）
        NFT-->>LAN: 内核直接丢弃
    else engine=nft 代理 / 指定节点
        NFT->>XRAY: TProxy -> :5335 / :5336+
    else 未匹配内核规则
        NFT->>XRAY: TProxy -> :5332（嗅探 + engine=xray 规则匹配）
    end
    XRAY->>WAN: 按直连 / 主代理 / 负载均衡 / 自定义节点出站（带 so_mark=100）
```

---

## 5. 关键业务交互流程

### 5.1 首次启动全局模式 → 下载 GeoData 后自动切换地区

```mermaid
flowchart LR
    A["全新安装<br/>缺少 geoip.dat / geosite.dat"] --> B["mode_status()<br/>forced_global = true"]
    B --> C["首页右上卡片：<br/>锁定仅允许全局模式<br/>地区位置提示先更新 GeoData"]
    C --> D["用户勾选透明代理<br/>并更新 GeoIP + GeoSite"]
    D --> E["resources_update() 检测到<br/>was_forced -> !forced_global"]
    E --> F["detect_region_from_env()<br/>1. 优先识别 LuCI/浏览器语言<br/>2. 其次识别路由器时区"]
    F -->|命中 8 国之一| G["自动执行 apply_preset.uc<br/>切换为代理模式并重载服务"]
    F -->|未命中特定国家| H["解锁代理模式<br/>由用户自由选择"]
```

### 5.2 分流规则保护与自定义规则自动插队
- **模板内置规则**（`rule_nft_*`、`rule_xray_*`）：表格禁用拖拽排序（`sortable = false`）并移除删除按钮，只保留「编辑」，防止误删导致回环或 DNS 泄露。
- **用户自定义规则**（`rule_<hex>`）：默认 `enabled = 1`、`engine = xray`，新增时自动调用 `uci.move(cfg, sid, 'rule_xray_ads', false)` 插入到 **「阻断浏览器/iCloud 探测」** 与 **「拦截广告」** 之间，确保自定义域名与自定义出口节点优先于拦截广告、境外域名、境内域名和未匹配兜底生效。

### 5.3 分流与 IP 查询（`geo_lookup`）
- 自动清洗用户粘贴的完整网址（去除 `https://`、路径、查询参数、端口、IPv6 方括号及末尾点号，如 `https://www.google.com/` → `www.google.com`）。
- 三个独立按钮按需触发后端 `action`，互不阻塞：
  - **匹配规则（`match`）**：使用 C 级字节串搜索（`\x12<len><suffix>`）扫描 `geosite.dat`，即便开启 10 万+ 条 `category-ads-all` 广告域名也仅需 **~250 ms**；查询 IP 时直接调用 `nft get element` 检测所有 `homeproxy_nft_r*` 内核集合。
  - **直连 DNS 查询 IP（`direct_dns`）**：调用 `nslookup` 向当前直连 DNS（或运营商 WAN DNS）发起查询。
  - **代理 DNS 查询 IP（`proxy_dns`）**：通过本机 `http_port`（`5334`）经代理向 `1.1.1.1/dns-query` 发起 DoH JSON 查询。

### 5.4 统一 `geoip.dat` 内核缓存与 IPv6 开关联动
- 所有国家的内核 GeoIP 集合（含 `CN`、`IR`、`RU`、`TM`、`TR`、`ID`、`VN`、`BY` 以及 `GOOGLE`、`NETFLIX` 等）统一由 `firewall_post.ut` 中的 `load_geoip_cidrs_by_tag(tags, ipv6_support === '1')` 从 `geoip.dat` 解析。
- 默认关闭 `IPv6 支持`（`ipv6_support = 0`）时，解析阶段直接跳过全部 16 字节 IPv6 CIDR，不生成 `_v6` nft 集合，防火墙仅挂接 `ipv4`，Xray DNS 策略降级为 `UseIPv4`。
- 解析结果以 `(路径, mtime, 大小, IPv6开关, 标签列表)` 的 MD5 缓存在内存盘 `/var/run/homeproxy/geoip_cache_*.json`，日常改节点/改规则重载毫秒级读取。

---

## 6. 国际化（i18n）设计

- **默认纯英文**：所有前端视图、UCI 默认配置、`apply_preset.uc` 均以标准英文作为基准词条，零语言穿插。
- **8 国语言全覆盖**：内置 `zh_Hans`（`zh-cn`）、`fa`、`ru`、`tk`、`tr`、`id`、`vi`、`be` 共 8 套语言包（各 465 条有效词条），由 [.github/build-ipk.sh](../.github/build-ipk.sh) 在构建时自动全量编译为 `.lmo`。
- **8 国原始母语名称不翻译**：地区下拉菜单（`🇨🇳 中国大陆`、`🇨🇳 中国大陆 (回国)`、`🇮🇷 ایران`、`🇷🇺 Россия`、`🇹🇲 Türkmenistan`、`🇹🇷 Türkiye`、`🇮🇩 Indonesia`、`🇻🇳 Việt Nam`、`🇧🇾 Беларусь`）及 README 顶部语言切换栏始终显示原始母语。
- **规则名称动态本地化**：`routing.js` 渲染分流规则列表与查询结果时，会将标准英文预设规则名（同时向后兼容老配置中的旧中文标签）通过 `_()` 自动映射为当前 LuCI 界面语言。
