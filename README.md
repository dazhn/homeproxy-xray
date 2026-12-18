# LuCI App XRoute (Xray-Core)

[English](README.md) | [简体中文](docs/README.zh-CN.md) | [فارسی](docs/README.fa.md) | [Русский](docs/README.ru.md) | [Türkmençe](docs/README.tk.md) | [Türkçe](docs/README.tr.md) | [Bahasa Indonesia](docs/README.id.md) | [Tiếng Việt](docs/README.vi.md) | [Беларуская](docs/README.be.md)

A modern, lightweight OpenWrt LuCI transparent proxy platform built natively for **Xray-Core 26.x** (`aarch64` / `x86_64`) and **firewall4 (nftables)**.

---

## Screenshots

| Home — Dashboard & Nodes | Routing Settings — DNS & Dual-Engine Rules |
| :---: | :---: |
| ![Home](docs/images/home.png) | ![Routing Settings](docs/images/routing.png) |

| Access Control — Per-Device Policies | Runtime Logs — Live DNS Log & Quick Route |
| :---: | :---: |
| ![Access Control](docs/images/control.png) | ![Runtime Logs](docs/images/logs.png) |

---

## Key Features

- **Native Xray-Core 26.x Engine**: Supports VLESS (REALITY / Vision / XHTTP / gRPC / WS / HTTPUpgrade), VMess, Trojan, Shadowsocks (AEAD / 2022 / UoT), Hysteria2, WireGuard, SOCKS5, HTTP(S), multi-hop Chain Proxy (`dialer_proxy`), TLS Fragment (Anti-DPI), and multi-node Load Balancing (`leastPing` / `roundRobin` / `random`).
- **Kernel-Level nftables Offloading**: Standalone `table inet xroute` with TProxy fast-path and `dnsmasq nftset` dynamic force-proxy. All regional GeoIP sets (including `CN`, `IR`, `RU`, `TR`, `TM`, `ID`, `VN`, `BY`) are decoded directly from `geoip.dat` and cached in `tmpfs` with zero external IP list files.
- **3-Tier Anti-Pollution DNS**:
  - **Direct DNS (with ECS)** for domestic domains and node hostnames (auto ISP WAN DNS or custom DoH/UDP).
  - **Proxy DNS (strictly No ECS)** for explicit proxy domains to protect your real IP.
  - **Fallback DNS (with ECS)** for unmatched domains — switch seamlessly between Whitelist (overseas fallback) and Blacklist (domestic fallback) behavior.
  - Built-in **FakeDNS** and **DNS-Guard** leak protection.
- **8 Built-in Regional Presets & Auto-Detection**: Ready-to-use routing and DNS templates for `🇨🇳 中国大陆`, `🇨🇳 中国大陆 (回国)`, `🇮🇷 ایران`, `🇷🇺 Россия`, `🇹🇲 Türkmenistan`, `🇹🇷 Türkiye`, `🇮🇩 Indonesia`, `🇻🇳 Việt Nam`, and `🇧🇾 Беларусь` (with Ad-blocking enabled by default). After downloading `GeoIP` and `GeoSite` in initial Global Mode, the matching region is automatically detected from your language or router timezone.
- **Compact Dashboard & Node Management**:
  - Live Xray status, RAM/version/DNS-Guard, one-click transparent proxy toggle, mode & region switching, non-blocking GeoIP/GeoSite updater, Baidu/Google latency check, and live Proxy Exit IP lookup.
  - Subscription manager (Base64 / SIP008 / Clash YAML) with scheduled auto-updates, search filter, 6-concurrent `SO_MARK` batch TCPing, and **zero-dependency offline QR code sharing** for both individual nodes and subscription URLs.
- **Routing & IP Lookup**: Test any URL, domain, or IP against your active rules (`Match Rules`) and independently inspect **Direct DNS** and **Proxy DNS** resolutions.
- **LAN Access Control**: Per-device policies (Default / Global / Direct / Reject / Dedicated Proxy Node) with one-click DHCP static lease binding.
- **Mobile Battery Optimization**: Configures `tcpKeepAliveIdle: 600` & `tcpKeepAliveInterval: 15` on TProxy sockets to prevent aggressive 15-second radio wakeups on sleeping iOS/mobile devices.
- **Non-Root Sandbox Security**: Runs Xray under dedicated unprivileged user `xroute` (`uid:534`) via OpenWrt `ujail` with minimal capabilities (`CAP_NET_ADMIN`, `CAP_NET_BIND_SERVICE`, `CAP_NET_RAW`).
- **Low Footprint & Anti-OOM Protection**: Plugin daemons use only **~3.6 MB RAM** and `xray-core` uses **~45–60 MB** in typical proxy mode. On `<=128 MB` RAM routers, heavy `geosite:category-ads-all` is disabled by default, `GOMEMLIMIT=48MiB` + `GOGC=50` (`96MiB` + `75` on `<=256 MB`) are enforced for both runtime and pre-flight validation, and low-memory reloads use stop-before-validate with automatic rollback.
- **Zero-Restart Hot Reload & Live DNS Log**: Powered by local Xray gRPC API (`127.0.0.1:5329`) for sub-second primary node switching, L1/L2/L3 smart reload, and hot node add/edit/delete. Dedicated **Runtime Logs** tab (`Xray Log`, `XRoute Log`, and `DNS Log`) retains the last 5 minutes of DNS queries in `tmpfs` (zero flash wear), grouped by **Fallback / Proxy / Direct DNS** with **`FakeIP`** badge highlights and one-click **Direct / Proxy / Block** hot routing rules.
- **GL.iNet 4.x Native Web UI (Optional)**: Standalone single-script installer for GL.iNet SDK4 (**Applications → XRoute**).
- **9 Built-in UI Languages**: English (default) plus 简体中文, فارسی, Русский, Türkmençe, Türkçe, Bahasa Indonesia, Tiếng Việt, and Беларуская.

---

## Requirements

- OpenWrt 23.05+ / 24.10+ / 25.12+ with `firewall4` (`nftables`)
- Packages: `xray-core`, `kmod-nft-tproxy`, `kmod-nft-socket`, `ucode-mod-digest`, `ucode-mod-socket` (and optional `conntrack` for instant connection flushing)

---

## Installation

Download the latest `.apk` (OpenWrt 25.12+) or `.ipk` (OpenWrt 23.05 / 24.10) package from the **Releases** page and upload it to `/tmp/` on your router.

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

Refresh LuCI in your browser and open **Services → XRoute**.

### GL.iNet 4.x Native Web UI (Optional)

The `.apk` / `.ipk` packages install LuCI only. For GL.iNet 4.x (SDK4) routers, install the optional native Admin Panel UI with a single script — either download `xroute-glinet-ui_*.sh` from **Releases** and run it offline:

```sh
sh /tmp/xroute-glinet-ui_*.sh
```

Or install directly online in one command:

```sh
curl -fsSL https://raw.githubusercontent.com/dazhn/xroute/main/glinet/install.sh | sh
```

Refresh the GL.iNet Admin Panel and open **Applications → XRoute**. To uninstall:

```sh
sh /tmp/xroute-glinet-ui_*.sh uninstall
```

---

## Quick Start

1. **Add Nodes or Subscriptions**
   - Open **Home → Nodes & Subscriptions → Subscription Settings**, paste your subscription URL(s), click **Save current settings**, then click **Update subscriptions**.
   - Alternatively, go to **Default Nodes** and click **Import share links** (supports `vless://`, `vmess://`, `trojan://`, `ss://`, `hysteria2://`, `socks5://`, `http(s)://`).
   - Click **Activate** on a node (or select multiple nodes in **Load Balancing**).

2. **Start & Download GeoData**
   - On a fresh install without `geoip.dat` / `geosite.dat`, the service starts in **Global Mode** automatically.
   - Start XRoute, then click **Update** on **GeoIP** and **GeoSite** in the top-right card.
   - Once both files finish downloading, the plugin automatically detects your region from your LuCI language or router timezone and switches to **Proxy Mode**.

3. **Customize Routing & DNS (Optional)**
   - Go to **Routing Settings** to adjust Direct / Proxy / Fallback DNS, enable **FakeDNS**, or add custom domain/IP rules.
   - Use **Routing & IP Lookup** at the top of the Routing page to verify rule matches and compare Direct vs. Proxy DNS resolution.

4. **Per-Device Control (Optional)**
   - Go to **Access Control** to set Bypass, Global Proxy, Reject, or a Dedicated Proxy Node for specific LAN devices by MAC/IP.

---

## License

[GPL-2.0-only](LICENSE)
