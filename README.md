# LuCI App HomeProxy (Xray-Core)

[English](README.md) | [简体中文](docs/README.zh-CN.md) | [فارسی](docs/README.fa.md) | [Русский](docs/README.ru.md) | [Türkmençe](docs/README.tk.md) | [Türkçe](docs/README.tr.md) | [Bahasa Indonesia](docs/README.id.md) | [Tiếng Việt](docs/README.vi.md) | [Беларуская](docs/README.be.md)

A modern, lightweight OpenWrt LuCI transparent proxy platform built natively for **Xray-Core 26.x** (`aarch64` / `x86_64`) and **firewall4 (nftables)**.

---

## Key Features

- **Native Xray-Core 26.x Engine**: Supports VLESS (REALITY / Vision / XHTTP / gRPC / WS / HTTPUpgrade), VMess, Trojan, Shadowsocks (AEAD / 2022 / UoT), Hysteria2, WireGuard, SOCKS5, HTTP(S), multi-hop Chain Proxy (`dialer_proxy`), TLS Fragment (Anti-DPI), and multi-node Load Balancing (`leastPing` / `roundRobin` / `random`).
- **Kernel-Level nftables Offloading**: Standalone `table inet homeproxy` with TProxy fast-path and `dnsmasq nftset` dynamic force-proxy. All regional GeoIP sets (including `CN`, `IR`, `RU`, `TR`, `TM`, `ID`, `VN`, `BY`) are decoded directly from `geoip.dat` and cached in `tmpfs` with zero external IP list files.
- **3-Tier Anti-Pollution DNS**:
  - **Direct DNS (with ECS)** for domestic domains and node hostnames (auto ISP WAN DNS or custom DoH/UDP).
  - **Proxy DNS (strictly No ECS)** for explicit proxy domains to protect your real IP.
  - **Fallback DNS (with ECS)** for unmatched domains — switch seamlessly between Whitelist (overseas fallback) and Blacklist (domestic fallback) behavior.
  - Built-in **FakeDNS** and **DNS-Guard** leak protection.
- **8 Built-in Regional Presets & Auto-Detection**: Ready-to-use routing and DNS templates for `🇨🇳 中国大陆`, `🇨🇳 中国大陆 (回国)`, `🇮🇷 ایران`, `🇷🇺 Россия`, `🇹🇲 Türkmenistan`, `🇹🇷 Türkiye`, `🇮🇩 Indonesia`, `🇻🇳 Việt Nam`, and `🇧🇾 Беларусь` (with Ad-blocking enabled by default). After downloading `GeoIP` and `GeoSite` in initial Global Mode, the matching region is automatically detected from your language or router timezone.
- **Modern 2×2 Dashboard & Node Management**:
  - Live Xray status, RAM/PID/sandbox user, one-click transparent proxy toggle, mode & region switching, GeoIP/GeoSite updater, Baidu/Google latency check, and live Proxy Exit IP lookup.
  - Subscription manager (Base64 / SIP008 / Clash YAML) with scheduled auto-updates, search filter, 6-concurrent `SO_MARK` batch TCPing, and **zero-dependency offline QR code sharing** for both individual nodes and subscription URLs.
- **Routing & IP Lookup**: Test any URL, domain, or IP against your active rules (`Match Rules`) and independently inspect **Direct DNS** and **Proxy DNS** resolutions.
- **LAN Access Control**: Per-device policies (Default / Global / Direct / Reject / Dedicated Proxy Node) with one-click DHCP static lease binding.
- **Non-Root Sandbox Security**: Runs Xray under dedicated unprivileged user `homeproxy` (`uid:533`) via OpenWrt `ujail` with minimal capabilities (`CAP_NET_ADMIN`, `CAP_NET_BIND_SERVICE`, `CAP_NET_RAW`).
- **9 Built-in UI Languages**: English (default) plus 简体中文, فارسی, Русский, Türkmençe, Türkçe, Bahasa Indonesia, Tiếng Việt, and Беларуская.

---

## Requirements

- OpenWrt 23.05+ / 24.10+ / 25.12+ with `firewall4` (`nftables`)
- Packages: `xray-core`, `kmod-nft-tproxy`, `ucode-mod-digest`, `ucode-mod-socket` (and optional `conntrack` for instant connection flushing)

---

## Installation

Download the latest `.apk` (OpenWrt 25.12+) or `.ipk` (OpenWrt 23.05 / 24.10) package from the **Releases** page and upload it to `/tmp/` on your router.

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

Refresh LuCI in your browser and open **Services → HomeProxy**.

---

## Quick Start

1. **Add Nodes or Subscriptions**
   - Open **Home → Nodes & Subscriptions → Subscription Settings**, paste your subscription URL(s), click **Save current settings**, then click **Update subscriptions**.
   - Alternatively, go to **Default Nodes** and click **Import share links** (supports `vless://`, `vmess://`, `trojan://`, `ss://`, `hysteria2://`, `socks5://`, `http(s)://`).
   - Click **Activate** on a node (or select multiple nodes in **Proxy & Node Options** for load balancing).

2. **Start & Download GeoData**
   - On a fresh install without `geoip.dat` / `geosite.dat`, the service starts in **Global Mode** automatically.
   - Check **Transparent Proxy** to start Xray, then click **Update** on **GeoIP** and **GeoSite** in the bottom-right card.
   - Once both files finish downloading, the plugin automatically detects your region from your LuCI language or router timezone and switches to **Proxy Mode**.

3. **Customize Routing & DNS (Optional)**
   - Go to **Routing Settings** to adjust Direct / Proxy / Fallback DNS, enable **FakeDNS**, or add custom domain rules (new custom rules are automatically inserted right above **Block Ads** so they take priority over preset rules).
   - Use **Routing & IP Lookup** at the bottom of the Routing page to verify rule matches and compare Direct vs. Proxy DNS resolution.

4. **Per-Device Control (Optional)**
   - Go to **Access Control** to set Bypass, Global Proxy, Reject, or a Dedicated Proxy Node for specific LAN devices by MAC/IP.

---

## License

[GPL-2.0-only](LICENSE)
