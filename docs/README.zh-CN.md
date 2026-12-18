# LuCI App XRoute (Xray-Core)

[English](../README.md) | [简体中文](README.zh-CN.md) | [فارسی](README.fa.md) | [Русский](README.ru.md) | [Türkmençe](README.tk.md) | [Türkçe](README.tr.md) | [Bahasa Indonesia](README.id.md) | [Tiếng Việt](README.vi.md) | [Беларуская](README.be.md)

一款专为 **Xray-Core 26.x**（`aarch64` / `x86_64`）与 **firewall4 (nftables)** 打造的现代化、轻量级 OpenWrt LuCI 透明代理平台。

---

## 界面预览

| 首页 — 状态仪表盘与节点订阅 | 路由设置 — 三层 DNS 与双引擎分流规则 |
| :---: | :---: |
| ![首页](images/home.png) | ![路由设置](images/routing.png) |

| 访问控制 — 局域网设备分流策略 | 运行日志 — 实时 DNS 日志与一键快捷分流 |
| :---: | :---: |
| ![访问控制](images/control.png) | ![运行日志](images/logs.png) |

---

## 核心特性

- **原生 Xray-Core 26.x 引擎**：支持 VLESS（REALITY / Vision / XHTTP / gRPC / WS / HTTPUpgrade）、VMess、Trojan、Shadowsocks（AEAD / 2022 / UoT）、Hysteria2、WireGuard、SOCKS5、HTTP(S)，支持多跳链式代理（`dialer_proxy` / 链式组合节点）、TLS 分片（防 DPI）以及多节点负载均衡（`leastPing` / `roundRobin` / `random`）。
- **内核级 nftables 卸载**：独立 `table inet xroute` + TProxy 快速路径 + `dnsmasq nftset` 动态强制代理。所有国家/地区的 GeoIP 集合（含 `CN`、`IR`、`RU`、`TR`、`TM`、`ID`、`VN`、`BY`）均直接从 `geoip.dat` 解析并缓存到 `tmpfs`，无需额外的 IP 文本列表。
- **三层防污染 DNS 架构**：
  - **直连 DNS（携带 ECS）**：解析国内/直连域名与节点域名（支持自动运营商 WAN DNS 或自定义 DoH/UDP）。
  - **代理 DNS（严格无 ECS）**：解析代理规则域名，避免泄露真实公网 IP。
  - **兜底 DNS（携带 ECS）**：解析未匹配域名，通过切换海外/国内兜底 DNS 无缝在白名单与黑名单模式间切换。
  - 内置 **FakeDNS** 与 **DNS-Guard** 防泄露守护。
- **内置 8 国地区预设 & 自动识别**：开箱即用的分流与 DNS 模板，覆盖 `🇨🇳 中国大陆`、`🇨🇳 中国大陆 (回国)`、`🇮🇷 ایران`、`🇷🇺 Россия`、`🇹🇲 Türkmenistan`、`🇹🇷 Türkiye`、`🇮🇩 Indonesia`、`🇻🇳 Việt Nam`、`🇧🇾 Беларусь`（默认启用广告拦截）。首次全局模式下下载完 `GeoIP` 与 `GeoSite` 后，自动根据界面语言或路由器时区切换至对应地区。
- **紧凑仪表盘与节点管理**：
  - 实时显示 Xray 状态、内存/版本/DNS-Guard，支持一键启停/重启/清连接、运行模式与地区切换、非阻塞 GeoIP/GeoSite 更新、百度/Google 延迟测试以及代理出口 IP 查询。
  - 支持 Base64 / SIP008 / Clash YAML 订阅、定时自动更新、节点搜索过滤、6 并发 `SO_MARK` 批量 TCPing，以及**零依赖离线二维码生成**（支持单个节点和订阅链接本身扫码分享）。
- **分流与 IP 查询**：输入任意网址、域名或 IP，可分别点击 **匹配规则**、**直连 DNS 查询 IP**、**代理 DNS 查询 IP** 直观排查分流与解析结果。
- **局域网设备访问控制**：按 MAC/IP 单独设置默认分流、全局代理、直连绕过、阻断或指定专属出口节点，并支持一键绑定 DHCP 静态租约。
- **移动端省电优化**：TProxy 入站与出站默认配置 `tcpKeepAliveIdle: 600`、`tcpKeepAliveInterval: 15`，避免 Go 默认 15 秒 Keep-Alive 探活频繁唤醒息屏手机的 Wi-Fi 射频。
- **非 Root 沙箱安全运行**：通过 OpenWrt `ujail` 以独立低权限用户 `xroute`（`uid:534`）运行 Xray，仅授予最小网络权限（`CAP_NET_ADMIN`、`CAP_NET_BIND_SERVICE`、`CAP_NET_RAW`）。
- **低内存开销与防 OOM 保护**：插件自身常驻仅占用约 **3.6 MB**，`xray-core` 常规代理模式实测约 **45–60 MB**；总内存 `<= 128 MB` 时默认禁用 10 万+ 条 `category-ads-all` 广告规则，运行与校验阶段同步启用 `GOMEMLIMIT=48MiB` + `GOGC=50`（`<= 256 MB` 为 `96MiB` + `75`），并自动采用低内存先停后校+失败回滚重载策略。
- **免重启热切换 & 实时 DNS 日志**：通过本地 Xray gRPC API（`127.0.0.1:5329`）支持 **0.2 秒级 L1 热切主节点/热改规则、L2 仅重载 Xray**；提供独立 **运行日志** 标签页（`Xray 日志`、`XRoute 日志`、`DNS 日志`），默认零闪存写入自动保留最近 5 分钟 DNS 查询，按 **兜底 DNS / 代理 DNS / 直连 DNS** 分类展示域名、解析 IP（高亮标注 **`FakeIP`**）及一键 **直连 / 代理 / 阻断** 免重启热分流。
- **GL.iNet 4.x 原生 Web UI（可选）**：提供独立单文件 `.sh` 安装脚本，一键集成至 GL.iNet 管理面板（**应用程序 → XRoute**）。
- **内置 9 国语言界面**：默认英文，内置 简体中文、فارسی、Русский、Türkmençe、Türkçe、Bahasa Indonesia、Tiếng Việt、Беларуская。

---

## 环境要求

- OpenWrt 23.05+ / 24.10+ / 25.12+（使用 `firewall4` / `nftables`）
- 依赖包：`xray-core`、`kmod-nft-tproxy`、`kmod-nft-socket`、`ucode-mod-digest`、`ucode-mod-socket`（可选安装 `conntrack` 支持一键清空连接跟踪表）

---

## 安装方法

前往 **Releases** 页面下载最新的 `.apk`（OpenWrt 25.12+）或 `.ipk`（OpenWrt 23.05 / 24.10）安装包并上传至路由器 `/tmp/` 目录。

### OpenWrt 25.12+ (`apk`)

```sh
apk update
apk add xray-core kmod-nft-tproxy kmod-nft-socket ucode-mod-digest ucode-mod-socket
apk add --allow-untrusted /tmp/luci-app-xroute_*.apk
```

### OpenWrt 23.05 / 24.10 (`opkg`)

```sh
opkg update
opkg install xray-core kmod-nft-tproxy kmod-nft-socket ucode-mod-digest ucode-mod-socket
opkg install /tmp/luci-app-xroute_*.ipk
```

安装完成后刷新浏览器，进入 **服务 → XRoute**。

### GL.iNet 4.x 原生 Web UI（可选）

Release 中的 `.apk` / `.ipk` 主包仅安装 LuCI 界面。针对 GL.iNet 4.x（SDK4）路由器，只需单独运行一个 `.sh` 脚本即可安装原生管理面板适配——从 **Releases** 下载 `xroute-glinet-ui_*.sh` 离线执行：

```sh
sh /tmp/xroute-glinet-ui_*.sh
```

或直接在线一键安装：

```sh
curl -fsSL https://raw.githubusercontent.com/dazhn/xroute/main/glinet/install.sh | sh
```

刷新 GL.iNet 管理面板，进入 **应用程序 → XRoute**。如需卸载：

```sh
sh /tmp/xroute-glinet-ui_*.sh uninstall
```

---

## 快速上手

1. **添加节点或订阅**
   - 进入 **首页 → 节点与订阅 → 订阅设置**，填入订阅链接，点击 **保存当前设置** 后再点击 **更新订阅**。
   - 也可以在 **默认节点** 标签页点击 **导入分享链接**（支持 `vless://`、`vmess://`、`trojan://`、`ss://`、`hysteria2://`、`socks5://`、`http(s)://`）。
   - 在节点列表中点击 **启用**（或在 **负载均衡** 中多选节点开启负载均衡）。

2. **启动并下载 GeoData**
   - 首次安装未下载 `geoip.dat` / `geosite.dat` 时，插件会自动以 **全局模式** 启动。
   - 启动服务后，点击右上角卡片中的 **GeoIP** 与 **GeoSite** 的 **更新** 按钮。
   - 两个文件下载完成后，插件会自动根据当前语言或路由器时区识别地区，并自动切换为 **代理模式**。

3. **自定义分流与 DNS（可选）**
   - 进入 **路由设置** 可调整直连 / 代理 / 兜底 DNS、开启 **FakeDNS**，或在分流规则表中新增自定义域名/IP 规则。
   - 页面顶部的 **分流与 IP 查询** 可随时验证网址命中规则并对比直连/代理 DNS 解析结果。

4. **局域网设备分流（可选）**
   - 进入 **访问控制** 可按设备 MAC/IP 设置直连绕过、全局代理、阻断或指定独立出口节点。

---

## 开源协议

[GPL-2.0-only](../LICENSE)
