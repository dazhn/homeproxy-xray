# LuCI App HomeProxy (Xray-Core)

[English](../README.md) | [简体中文](README.zh-CN.md) | [فارسی](README.fa.md) | [Русский](README.ru.md) | [Türkmençe](README.tk.md) | [Türkçe](README.tr.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [Беларуская](README.be.md)

一款专为 **Xray-Core 26.x**（`aarch64` / `x86_64`）与 **firewall4 (nftables)** 打造的现代化、轻量级 OpenWrt LuCI 透明代理平台。

---

## 核心特性

- **原生 Xray-Core 26.x 引擎**：支持 VLESS（REALITY / Vision / XHTTP / gRPC / WS / HTTPUpgrade）、VMess、Trojan、Shadowsocks（AEAD / 2022 / UoT）、Hysteria2、WireGuard、SOCKS5、HTTP(S)，支持多跳链式代理（`dialer_proxy`）、TLS 分片（防 DPI）以及多节点负载均衡（`leastPing` / `roundRobin` / `random`）。
- **内核级 nftables 卸载**：独立 `table inet homeproxy` + TProxy 快速路径 + `dnsmasq nftset` 动态强制代理。所有国家/地区的 GeoIP 集合（含 `CN`、`IR`、`RU`、`TR`、`TM`、`ID`、`VN`、`BY`）均直接从 `geoip.dat` 解析并缓存到 `tmpfs`，无需额外的 IP 文本列表。
- **三层防污染 DNS 架构**：
  - **直连 DNS（携带 ECS）**：解析国内/直连域名与节点域名（支持自动运营商 WAN DNS 或自定义 DoH/UDP）。
  - **代理 DNS（严格无 ECS）**：解析代理规则域名，避免泄露真实公网 IP。
  - **兜底 DNS（携带 ECS）**：解析未匹配域名，通过切换海外/国内兜底 DNS 无缝在白名单与黑名单模式间切换。
  - 内置 **FakeDNS** 与 **DNS-Guard** 防泄露守护。
- **内置 8 国地区预设 & 自动识别**：开箱即用的分流与 DNS 模板，覆盖 `🇨🇳 中国大陆`、`🇨🇳 中国大陆 (回国)`、`🇮🇷 ایران`、`🇷🇺 Россия`、`🇹🇲 Türkmenistan`、`🇹🇷 Türkiye`、`🇮🇩 Indonesia`、`🇻🇳 Việt Nam`、`🇧🇾 Беларусь`（默认启用广告拦截）。首次全局模式下下载完 `GeoIP` 与 `GeoSite` 后，自动根据界面语言或路由器时区切换至对应地区。
- **现代化 2×2 首页仪表盘与节点管理**：
  - 实时显示 Xray 状态、内存/PID/沙箱权限，支持一键透明代理开关、运行模式与地区切换、GeoIP/GeoSite 一键更新、百度/Google 延迟测试以及代理出口 IP 查询。
  - 支持 Base64 / SIP008 / Clash YAML 订阅、定时自动更新、节点搜索过滤、6 并发 `SO_MARK` 批量 TCPing，以及**零依赖离线二维码生成**（支持单个节点和订阅链接本身扫码分享）。
- **分流与 IP 查询**：输入任意网址、域名或 IP，可分别点击 **匹配规则**、**直连 DNS 查询 IP**、**代理 DNS 查询 IP** 直观排查分流与解析结果。
- **局域网设备访问控制**：按 MAC/IP 单独设置默认分流、全局代理、直连绕过、阻断或指定专属出口节点，并支持一键绑定 DHCP 静态租约。
- **非 Root 沙箱安全运行**：通过 OpenWrt `ujail` 以独立低权限用户 `homeproxy`（`uid:533`）运行 Xray，仅授予最小网络权限（`CAP_NET_ADMIN`、`CAP_NET_BIND_SERVICE`、`CAP_NET_RAW`）。
- **内置 9 国语言界面**：默认英文，内置 简体中文、فارسی、Русский、Türkmençe、Türkçe、Bahasa Indonesia、Tiếng Việt、Беларуская。

---

## 环境要求

- OpenWrt 23.05+ / 24.10+ / 25.12+（使用 `firewall4` / `nftables`）
- 依赖包：`xray-core`、`kmod-nft-tproxy`、`ucode-mod-digest`、`ucode-mod-socket`（可选安装 `conntrack` 支持一键清空连接跟踪表）

---

## 安装方法

前往 **Releases** 页面下载最新的 `.apk`（OpenWrt 25.12+）或 `.ipk`（OpenWrt 23.05 / 24.10）安装包并上传至路由器 `/tmp/` 目录。

### OpenWrt 25.12+ (`apk`)

```sh
apk update
apk add xray-core kmod-nft-tproxy ucode-mod-digest ucode-mod-socket
apk add --allow-untrusted /tmp/luci-app-homeproxy-xray_*.apk
```

### OpenWrt 23.05 / 24.10 (`opkg`)

```sh
opkg update
opkg install xray-core kmod-nft-tproxy ucode-mod-digest ucode-mod-socket
opkg install /tmp/luci-app-homeproxy-xray_*.ipk
```

安装完成后刷新浏览器，进入 **服务 → HomeProxy**。

---

## 快速上手

1. **添加节点或订阅**
   - 进入 **首页 → 节点与订阅 → 订阅设置**，填入订阅链接，点击 **保存当前设置** 后再点击 **更新订阅**。
   - 也可以在 **默认节点** 标签页点击 **导入分享链接**（支持 `vless://`、`vmess://`、`trojan://`、`ss://`、`hysteria2://`、`socks5://`、`http(s)://`）。
   - 在节点列表中点击 **启用**（或在 **节点与代理选项** 中多选节点开启负载均衡）。

2. **启动并下载 GeoData**
   - 首次安装未下载 `geoip.dat` / `geosite.dat` 时，插件会自动以 **全局模式** 启动。
   - 勾选 **透明代理** 启动 Xray，然后点击右下角方块的 **GeoIP** 与 **GeoSite** 的 **更新** 按钮。
   - 两个文件下载完成后，插件会自动根据当前语言或路由器时区识别地区，并自动切换为 **代理模式**。

3. **自定义分流与 DNS（可选）**
   - 进入 **路由设置** 可调整直连 / 代理 / 兜底 DNS、开启 **FakeDNS**，或在分流规则表中新增自定义域名规则（新增规则会自动插入到 **拦截广告** 之前，优先于预设规则生效）。
   - 页面底部的 **分流与 IP 查询** 可随时验证网址命中规则并对比直连/代理 DNS 解析结果。

4. **局域网设备分流（可选）**
   - 进入 **访问控制** 可按设备 MAC/IP 设置直连绕过、全局代理、阻断或指定独立出口节点。

---

## 开源协议

[GPL-2.0-only](../LICENSE)
