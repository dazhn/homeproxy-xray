# HomeProxy For Xray：架构设计与改进路线（v3）

> 本文基于当前代码 v2.5.0（`4e0df0c`）整理，取代早期“从零设计”版本。
> 运行环境：OpenWrt 24.10 / 25.12（fw4 + nftables）、`xray-core >= 26.11.9`。
> 文中 **【现状】** 表示代码已实现，**【待办】** 表示改进项，**【验证】** 表示已上机确认。

---

## 1. 总体架构

采用 **nftables（内核层）+ dnsmasq（局域网 DNS 入口）+ Xray-core（应用层）** 的混合架构：直连流量在内核转发，只有需要分流判断或代理的流量才进入用户态。

| 层级 | 组件 | 职责 |
|---|---|---|
| 内核转发层 | fw4 表内的 `homeproxy_*` 链与集合 | 设备访问控制；外网 53 端口劫持到 dnsmasq；`engine=nft` 的 IP 规则；大陆 IP 放行；其余流量 TPROXY 到 Xray |
| DNS 入口层 | dnsmasq | 唯一的 DNS 入口；`.lan` 等本地域名；其余请求转发到 `127.0.0.1#5333` |
| 应用分流层 | Xray-core | `dns-in -> dns-out` 拆包；每个 DNS 上游独立打 tag 并按 tag 路由；TPROXY 入站嗅探后按 `engine=xray` 规则路由 |

```mermaid
flowchart TD
    C["LAN 客户端"] -->|"DNS 发往任意地址:53"| H["fw4 dstnat：劫持到 dnsmasq"]
    H --> D["dnsmasq"]
    D -->|"其余请求"| XD["Xray dns-in :5333"]
    XD --> DO["dns-out（blockTypes 64,65）"]
    DO --> XS["Xray DNS：按 tag 选择上游"]
    XS -->|"dns-direct-nodes / 直连规则"| DD["direct-out（mark 100）"]
    XS -->|"代理规则 / 默认上游"| DP["proxy-out（mark 100）"]
    C -->|"数据流量"| L["homeproxy_mangle_lanac：设备 ACL"]
    L --> P["homeproxy_mangle_prerouting"]
    P -->|"保留地址"| R["内核直接转发"]
    P -->|"engine=nft 直连 / 大陆 IP"| R
    P -->|"engine=nft 代理"| T2["tproxy-nft-proxy :5335"]
    P -->|"engine=nft 指定节点"| T3["节点专用端口 :5336+"]
    P -->|"其余"| T1["tproxy-in :5332"]
    T1 --> XR["嗅探 + engine=xray 规则"]
    T2 --> XR
    T3 --> XR
```

### 1.1 端口与标记【现状】

| 名称 | 值 | 用途 |
|---|---|---|
| `mixed_port` | 5330 | 本机 socks/http 入站 |
| `tproxy_fake_port` | 5331 | Fake-IP 专用 TPROXY 入站 `tproxy-fake`（`routeOnly: false`） |
| `tproxy_port` | 5332 | 主 TPROXY 入站 `tproxy-in`（真实 IP，`routeOnly: true`） |
| `dns_port` | 5333 | `dns-in` |
| `http_port` | 5334 | HTTP 入站 |
| `tproxy_port + 3` | 5335 | `tproxy-nft-proxy`（内核判定为代理的流量） |
| `tproxy_port + 4 …` | 5336–5349 | `engine=nft` 指定节点规则，最多 14 个 |
| 5350 + n | — | 按设备指定节点的入站 |
| `self_mark` | 100 | Xray 所有出站的 `sockopt.mark`，用于防回环 |
| `tproxy_mark` / `table_mark` | 101 / 100 | 策略路由：`fwmark 101 -> table 100 -> local default dev lo` |

> [!NOTE]
> 5350 起的设备端口与 5330–5349 段相邻。设备和节点规则多时，需要在生成器中检查端口冲突【待办，低优先级】。

---

## 2. 内核层（`firewall_pre.uc` + `firewall_post.ut`）

### 2.1 集成方式【现状，v2.5.0】

- 规则和集合统一生成至 `/var/run/homeproxy/rules.nft`，写入独立表 **`table inet homeproxy`**，通过 `nft -f /var/run/homeproxy/rules.nft`（首行 `flush table inet homeproxy`）一次性原子热替换。日常启停或改配置**不再触发 `fw4 reload`**，且系统执行 `fw4 reload` 时不会清空 `table inet homeproxy`。
- `generate_client.uc` 统一输出中间计划 `/var/run/homeproxy/plan.json`（含 `nft_node_port_map`、`dev_outbound_port_map` 等端口映射），`firewall_post.ut` 直接消费该文件，彻底消除双端端口错位。
- 所有内核级 GeoIP 标签（含 `cn`、`ir`、`ru` 等）均由 ucode 统一解析 `geoip.dat` 并缓存至 `/var/run/homeproxy/geoip_cache_*.json`（tmpfs），避免日常改配置重复扫描 16MB 二进制文件。

### 2.2 prerouting 判定顺序【现状】

1. `homeproxy_mangle_lanac`（设备 ACL）
   - 跳过 lo（不带 tproxy_mark 的）、非监听接口、53 端口、`self_mark`、reply 方向、发往本机的流量
   - 拒绝设备 → `drop`（保留地址除外）
   - 绕过设备 → `return`
   - `listed_only` / `except_listed` 两种设备模式
2. `homeproxy_mangle_prerouting`
   1. FakeDNS 地址池 → TPROXY
   2. 保留地址 → `return`
   3. 按设备指定节点 → 设备专用端口
   4. `engine=nft` 规则按 UCI 顺序：直连 `return` / 拒绝 `drop` / 代理 → 5335 / 指定节点 → 节点端口
   5. `wan_proxy_addr` → 5335
   6. 全局代理设备 → 5332
   7. `wan_direct_addr` → `return`
   8. 大陆 IP → `return`（兼容旧配置时）
   9. 其余 → 5332
3. `homeproxy_mangle_output`（路由器本机流量）：`meta mark 100 return` 后的逻辑与上面相同，只是改为打 `tproxy_mark`。

### 2.3 DNS 劫持【现状】

`dstnat` 链把监听接口上所有 TCP/UDP 53 端口的请求 `redirect` 到 dnsmasq 端口。如果 dnsmasq 自己开启了 `dns_redirect`，这里会跳过，避免重复。

---

## 3. DNS 层

### 3.1 dnsmasq【现状】

init 脚本在 dnsmasq 实例的 confdir 下创建 `dnsmasq-homeproxy.d/redirect-dns.conf`：

```
no-poll
no-resolv
server=127.0.0.1#5333
```

`stop` 时删除该目录并重启 dnsmasq。这种做法不修改 `/etc/config/dhcp`。

### 3.2 Xray DNS【现状】

- **按上游分别打 tag**：每条 `engine=xray` 且带域名的规则，都会生成一个独立的 DNS 服务器，tag 为 `dns-rule-N-<server>`，配置 `skipFallback`/`finalQuery`，并通过 `inboundTag -> outbound` 路由到对应出站。默认上游放在最后，tag 为 `dns-default-*`。
- **不用 `+local`**：生成器会主动去掉 `+local`。在 Xray 26 中所有 DNS 查询都经过路由，经出站发出时都带 `mark 100`，所以不会回环，也不会被 `block` 误杀。
- **防死锁**：节点域名和 DNS 服务器域名统一放进 `dns-direct-nodes`（WAN DNS、`finalQuery`、`skipFallback`），走 `direct-out`。`static_hosts` 中写死了常见 DoH 服务器的 IP。
- **DNS 层拦截**：拒绝类规则的域名写入 `dns.hosts = "#3"`（返回 NXDOMAIN）。因此即使目标 IP 在大陆段、被内核直接放行，广告域名也在解析阶段就被拦掉了。
- **HTTPS/SVCB 记录**：`dns-out.blockTypes` 默认为 `64,65`，用来防止 ECH 外层 SNI 干扰嗅探，以及 ipv4hint 绕过分流。
- **防污染**：直连规则可以开启 `dns_fallback`，配合 `expectedIPs: [geoip:cn, geoip:private]` 使用。
- **ECS**：`client_subnet_mode` 支持 `off` / `manual` / `auto`，ECS 仅附加到直连 DNS 上游；自动模式只使用 ubus 获取的公网 WAN IPv4。
- **加密 DNS 防绕过**：可选拒绝 LAN 转发的 TCP/UDP 853 和已知公共 DNS IP 的 TCP/UDP 443；配置为直连 DNS 的 IP 与静态 Hosts 映射会从拦截集合排除。
- `nonIPQuery: skip`。

### 3.3 已知问题

| # | 问题 | 位置 |
|---|---|---|
| D5 | 没有屏蔽 Firefox 和 iCloud Private Relay 的探测（canary）域名 | dnsmasq 片段 |

> 阶段一 D1–D4 已实现；相关 ECS 与加密 DNS 拦截开关默认关闭，以保留旧配置行为并避免未确认前改变 DNS 隐私/可达性。

---

## 4. 应用层路由（`generate_client.uc`）【现状】

规则顺序：

1. `dns-in -> dns-out`
2. DNS 上游 tag 路由（见 §3.2）
3. 设备及 nft 专用入站规则（`tproxy-nft-proxy`、节点端口、设备端口）
4. 用户 `engine=xray` 规则：按 UCI 顺序；同一条规则同时有域名和 IP 时自动拆成两条，保证“或”的语义
5. 兜底规则（`rule_xray_final`，以及代码中额外的安全兜底）

`domainStrategy` 由 `map_routing_strategy` 根据模式和规则类型决定。`sniff_route_only` 默认对应 `routeOnly`。

### 4.1 内核放行与 Xray 规则的冲突【待办 K1】

大陆 IP 在 prerouting 第 8 步就被 `return` 了，所以 **`engine=xray` 的“代理/指定节点”规则对解析到大陆 IP 的域名不起作用**。例如在国内想通过代理访问某个国内站点，就会失效。拒绝类规则不受影响，因为已经在 DNS 层（`#3`）处理了。

---

## 5. 进程与生命周期【现状】

- procd 实例 `xray-c` 以 root 身份运行，设置 `respawn` 阈值；`XRAY_LOCATION_ASSET` 指向 resources；在 6.6 内核上设置 `QUIC_GO_DISABLE_GSO`。
- 启动流程：检查 geodata → 生成配置 → `xray run -test` 预检 → 清除可能残留的 dnsmasq 转发 → 设置策略路由 → 注册 Xray 与 `dns-guard` → 生成并加载 fw4 规则。`dns-guard` 确认本机 DNS 查询可用后才把 dnsmasq 指向 Xray。
- `dns-guard` 每 10 秒探测本机 Xray DNS，连续失败 3 次就撤销转发片段并重启 dnsmasq；恢复后重新启用。探测使用发往配置端口的 DNS 数据包，不依赖外网解析成功，也不依赖系统 `nslookup` 是否支持指定端口。
- 缺少 geodata 时强制进入全局模式。
- WAN 口 up 时触发 `reload`。

### 5.1 已知问题

| # | 问题 |
|---|---|
| P1 | `capabilities/homeproxy.json` 已存在，但 procd 没有引用（Xray 以 root 运行）。防回环只靠 `mark 100`；某些 Xray 内部连接如果不经过出站，就不会带 mark（概率低）【验证】 |
| P3 | 切换模式或规则后，已有连接（含硬件 offload 的连接）仍按旧路径转发 |
| P4 | WAN 口 up 就整体重启，PPPoE 重拨时会断开全部代理连接 |

---

## 6. 改进路线

按优先级排序，每项都标明改动的文件。

### 阶段一：安全与稳定（必须做）

| ID | 改进 | 实现要点 | 文件 |
|---|---|---|---|
| **D1** | ✅ ECS 只给直连上游 | 移除 DNS 顶层 `clientIP`；仅在 `clientIp` 的 DNS server 对象且 `outbound === 'direct-out'` 时设置，代理上游不带 ECS | `generate_client.uc` |
| **D2** | ✅ ECS 自动获取 | `client_subnet_mode`：`off` / `manual` / `auto`。自动模式从 ubus WAN 状态选择公网 IPv4；私网、CGNAT、链路本地、回环、组播及文档/测试网段均不设置。Xray 负责 ECS 前缀；未实现可选 IPv6 `/56` | `generate_client.uc`、LuCI `routing.js`、`config/homeproxy` |
| **D3** | ✅ DNS 故障回落 | 启动时先清理旧转发；Xray 启动后由 `dns-guard` 对 5333 发送 DNS 查询，健康后才生成 dnsmasq 片段；每 10 秒检查，连续失败 3 次恢复系统 DNS，上游恢复后自动切回；Xray 和 guard 均配置 respawn 阈值 | init 脚本、新增 `scripts/dns_guard.uc` |
| **D4** | ✅ 拒绝加密 DNS | UCI `block_dot` / `block_ip_doh` 开关默认关闭。853 TCP/UDP 在 prerouting 中绕过 TPROXY，并由现有 `fw4_forward.nft` 的 chain-pre 规则拒绝；常见公共 DNS resolver IP 的 TCP/UDP 443 同样拒绝。IP 集合通过 table-pre include 创建；剔除 WAN DNS、配置的直连 DNS IP，以及其 static-host 映射 | `firewall_pre.uc`、`firewall_post.ut`、init 脚本、uci-defaults、`config/homeproxy`、LuCI `routing.js` |

> [!IMPORTANT]
> D4 的 IP 拦截范围是内置公共 DNS resolver 列表，以及配置为代理出站的字面 IP / 静态 Hosts 地址；未知公共 DoH IP 不会自动识别。路由器自身发出的查询不经过 forward，因此不受影响。

### 阶段二：分流正确性

| ID | 改进 | 实现要点 | 文件 |
|---|---|---|---|
| **K1** | ✅ 动态强制代理集合 | 新增集合 `homeproxy_force_proxy_v4/v6`（`flags timeout; timeout 1h`），在 prerouting 和 output 中放在 `engine=nft` 规则之前，命中后跳到 5332。`generate_client.uc` 导出 `engine=xray` 中非直连/非拒绝的纯域名（`domain:`/`full:`，不展开 geosite）至 `/var/run/homeproxy/force_proxy_domains.txt`，由 `dns_guard.uc` 检测 `dnsmasq` 的 `nftset` 能力后写入 `nftset=/.../4#inet#fw4#homeproxy_force_proxy_v4,6#inet#fw4#homeproxy_force_proxy_v6`；缺失时降级并记日志 | `firewall_post.ut`、`dns_guard.uc`、`generate_client.uc` |
| **D5** | ✅ canary 域名 | `config.block_canary` 开关（默认关闭）；开启后 `dns_guard.uc` 在 dnsmasq 片段写入 `address=/use-application-dns.net/`、`address=/mask.icloud.com/`、`address=/mask-h2.icloud.com/` | `init.d/homeproxy`、`dns_guard.uc`、LuCI `routing.js` |
| **P3** | ✅ 切换后清理连接 | 状态页提供“Flush CT”按钮，通过 rpcd `luci.homeproxy.conntrack_flush` 执行 `conntrack -F`（可选依赖 `conntrack`） | `luci.homeproxy`、`homeproxy_ui.js`、`home.js` |
| **F1** | ✅ Real/Fake 双端口与直连设备隔离 | Fake-IP 流量独立入站 `tproxy-fake` (`:5331`, `routeOnly: false`)，真实 IP 入站 `tproxy-in` (`:5332`, `routeOnly: true`)；开启 Fake-IP 时，对 `bypass` 设备跳过 `dstnat` 53 劫持并通过 dnsmasq `bypass-dhcp.conf` 下发直连 DNS | `generate_client.uc`、`firewall_post.ut`、`init.d/homeproxy` |

> [!WARNING]
> K1 依赖 dnsmasq 先完成解析，客户端拿到 IP 后才能命中集合。如果客户端绕过 dnsmasq（D4 没开，或者使用硬编码 IP），K1 就无效。dnsmasq 重启或集合超时后，第一个连接可能仍然走直连。

### 阶段三：加固与体验

| ID | 改进 | 实现要点 |
|---|---|---|
| **P1** | ✅ 非 root 运行 | `Makefile` 新增 `USERID:=homeproxy=533:homeproxy=533`；`capabilities/homeproxy.json` 去除 `CAP_SYS_PTRACE`；`init.d/homeproxy` 检测 `homeproxy` 用户与 `ujail` 后降权运行并保证资源文件可读；`output` 链加入 `meta skgid "homeproxy" counter return` |
| **P4** | ✅ 平滑处理 WAN 变化 | `interface.*.up` 改由 `scripts/wan_check.uc` 处理，仅在公网 IPv4 `/24`（ECS 自动模式）或活跃节点域名解析结果变化时触发 `reload` |
| **R1** | ✅ 重载预检熔断 & 内部探活 | `reload_service` 先生成临时配置并 `xray run -test`，失败则中止重载保持旧服务运行；`dns-guard` 改为探测内置静态映射域名 `healthcheck.homeproxy.internal` |
| **C1** | ✅ 链式代理 DAG 校验 & TLS Fragment | `generate_client.uc` 支持 `dialer_proxy` 三色 DFS 环路检测、仅末端直连入口节点注 `mark`，并支持 `tls_fragment` 伴生 `freedom` 抗 DPI 出站 |
| **G1** | ✅ 区域预设去硬编码 & SHA256 校验 | `apply_preset.uc` 对齐 `engine=nft` + `engine=xray` 统一架构，新增 `ir_whitelist`、`ru_blacklist` 预设；`update_resources.sh` 增补 `.sha256sum` 校验与 `0644` 权限 |
| **M1** | ✅ 端口冲突检查 / `GOMEMLIMIT` / 代理 DNS IPv4 | `generate_client.uc` 校验端口冲突；支持 `config.gomemlimit`（≤128MB 状态页提示）及 `dns.proxy_dns_ipv4_only`（代理 DNS 强制 `UseIPv4`） |

---

## 7. 区域预设与规则用途详解（`apply_preset.uc`）【现状，v2.5.1】

所有预设均基于统一的 **双引擎架构**（内核 `engine=nft` + 应用 `engine=xray`），本质是**“白名单 / 黑名单 / 回国”三种模式骨架 + 不同国家的 `geoip` / `geosite` / 国家 TLD**。

### 7.1 预设矩阵（已通过 `xray run -test` 全量验证）

| 预设 ID | 模式 | 默认 DNS | `domainStrategy` | 内核直连 (`engine=nft`) | 内核代理 (`engine=nft`) | Xray 规则与最终兜底 (`engine=xray`) |
|---|---|---|---|---|---|---|
| `bypass_mainland_china` | 白名单 | 代理 DoH | `IPIfNonMatch` | 中国公共 DNS IP + `geoip:cn` | 国际公共 DNS IP + 代理 GeoIP | 私有/中国 DNS/中国域名（开 `dns_fallback`）直连；代理域名（Google/GFW/GreatFire）优先代理；BT 直连、UDP443 拒绝；**兜底代理** |
| `gfwlist` | 黑名单 | 直连 DNS | `AsIs` | 中国公共 DNS IP + `geoip:cn` | 国际公共 DNS IP + 代理 GeoIP | 私有/中国 DNS 直连；国际 DNS 与代理域名代理；BT 直连、UDP443 拒绝；**兜底直连** |
| `proxy_mainland_china` | 回国 | WAN DNS | `IPIfNonMatch` | — | `geoip:cn`（指向代理） | 私有直连；`geosite:cn` 走代理；BT 直连；**兜底直连** |
| `ir_whitelist` | 白名单 | 代理 DoH | `IPIfNonMatch` | `geoip:ir` | 国际公共 DNS IP + 代理 GeoIP | 私有与 `category-ir`/`category-gov-ir`/`domain:ir` 直连；国际服务代理；BT 直连、UDP443 拒绝；**兜底代理** |
| `ru_blacklist` | 黑名单 | WAN / `77.88.8.8` | `AsIs` | `geoip:ru` | 国际公共 DNS IP + 代理 GeoIP | 私有与 `category-ru`/`category-gov-ru`/`tld-ru` 直连；被封国际服务代理；BT 直连、UDP443 拒绝；**兜底直连** |
| `ru_whitelist` | 白名单 | 代理 DoH | `IPIfNonMatch` | `geoip:ru` | 国际公共 DNS IP + 代理 GeoIP | 同上直连，其余国际流量全部**兜底代理**（应对 RKN 扩大封锁 CDN） |
| `tm_whitelist` | 白名单 | 代理 DoH | `IPIfNonMatch` | `geoip:tm` | 国际公共 DNS IP + 代理 GeoIP | 私有与 `category-tm`/`domain:tm` 直连；**兜底代理** |
| `tr_whitelist` | 白名单 | 代理 DoH | `IPIfNonMatch` | `geoip:tr` | 国际公共 DNS IP + 代理 GeoIP | 私有与 `domain:tr` 直连；Discord/社媒代理；**兜底代理** |
| `id_whitelist` | 白名单 | 代理 DoH | `IPIfNonMatch` | `geoip:id` | 国际公共 DNS IP + 代理 GeoIP | 私有与 `domain:id` 直连；Reddit/TG 代理；**兜底代理** |
| `vn_whitelist` | 白名单 | 代理 DoH | `IPIfNonMatch` | `geoip:vn` | 国际公共 DNS IP + 代理 GeoIP | 私有与 `domain:vn` 直连；TG/社媒代理；**兜底代理** |
| `by_blacklist` | 黑名单 | WAN / `77.88.8.8` | `AsIs` | `geoip:by` | 国际公共 DNS IP + 代理 GeoIP | 私有与 `category-ru`/`tld-ru`/`domain:by` 直连；被封国际服务代理；**兜底直连** |
| `global` | 全局 | 代理 DoH | `AsIs` | — | — | 不可变全局模式：仅局域网/私网与节点域名直连，其余全部走代理 |

### 7.2 每一类规则的具体用途与顺序意义

| 规则 ID / 类别 | 引擎 | 用途与解决的问题 |
|---|---|---|
| `rule_nft_proxy_dns_ip`（国际公共 DNS IP） | `nft` | 把 `1.1.1.1` / `8.8.8.8` / `9.9.9.9` 等国际公共 DNS IP 在内核层直接送入 `:5335` 走代理，防止被本地运营商拦截或污染 |
| `rule_nft_proxy_ip`（代理 GeoIP） | `nft` | 把 Telegram / Google / Netflix / Facebook / Twitter / Fastly 等已知海外 IP 段直接送入 `:5335` 走代理，无需进入 Xray 再次做域名嗅探（尤其解决 Telegram 纯 IP 直连协议） |
| `rule_nft_cn_dns_ip`（本地公共 DNS IP） | `nft` | 让本地公共 DNS（如阿里 `223.5.5.5`、DNSPod `119.29.29.29`）在内核层直接放行，避免误走代理导致解析变慢或返回海外 CDN |
| `rule_nft_direct_ip`（本国 IP 内核直连） | `nft` | **性能核心**：把本国 IP 段（`cn`/`ir`/`ru`/`tm`/`tr`/`id`/`vn`/`by`）直接在内核态 `return` 零拷贝放行（配合硬件/软件 Flow Offloading 跑满物理带宽），不经过用户态 Xray，大幅降低路由器 CPU 与内存占用 |
| `rule_xray_lan`（局域网与私有地址） | `xray` | 最高优先级放行 `geosite:private` 与 `geoip:private`，防止局域网设备互访、NAS、打印机与 `.lan` 域名误入代理 |
| `rule_xray_cn_dns_dom` / `rule_xray_proxy_dns_dom` | `xray` | 确保本地 DoH 域名走直连、国际 DoH 域名走代理，并联动生成对应出站的 Xray DNS 上游规则，防解析死锁 |
| `rule_xray_proxy_dom`（代理优先域名） | `xray` | **必须排在本国直连域名之前**：解决类似 `gstatic.com` / `google` 等域名同时出现在代理与国内列表中的冲突（避免 Gemini 锁区或 Google 服务异常）；对应 PassWall2 的 `ProxyFront` |
| `rule_xray_direct_dom`（本国直连域名） | `xray` | 匹配本国 `geosite` 与国家 TLD（如 `cn`、`category-ir`、`category-ru`、`tld-ru`）走直连；所有白名单预设均开启 `dns_fallback` 并按国家动态写入 `dns_expected_geoip`（`expectedIPs: [geoip:<本国>, geoip:private]`），彻底去硬编码防 DNS 污染 |
| `rule_xray_bt`（BitTorrent 直连） | `xray` | 嗅探到 BT 流量强制直连，避免 P2P 大流量占满代理节点带宽或触发机场封号 |
| `rule_xray_quic`（阻断 UDP 443） | `xray` | 拦截代理流量的 QUIC（HTTP/3），强制浏览器/YouTube 降级为 TCP 443，解决 UDP 丢包/限速与代理隧道套娃性能劣化（回国模式不启用） |
| `rule_xray_final`（最终兜底规则） | `xray` | 决定白名单还是黑名单：白名单指向 `proxy-out`（未命中即代理），黑名单与回国模式指向 `direct-out`（未命中即直连） |

### 7.3 与 PassWall2 规则编排的对比

- **PassWall2 的做法**（见 `0_default_config`）：内置 `CN`、`IR`、`RU` 三个 `shunt_group`，在每个分组下预置 `DirectFront`（前置直连）、`ProxyFront`（前置代理，如 `gstatic.com`）、`DirectGame`/`ProxyGame`（Steam 下载 CDN 与商店分离）、`CN`/`Iran`/`Russia`（区域直连）、`Russia_Block`（俄区被封黑名单），再通过 `_shunt` 虚拟节点的 `default_node` 决定白名单或黑名单；其 `IR`/`RU` 规则还常依赖第三方社区 `.dat`/`.srs`（如 `Chocolate4U/Iran-v2ray-rules`、`runetfreedom/russia-v2ray-rules-dat`）。
- **HomeProxy 的做法**：默认开箱即用 `Loyalsoldier/v2ray-rules-dat` 官方通用包（无需替换 dat 文件即可一键切换 12 套国家预设），同时把 IP 规则显式下沉到内核 `engine=nft` 层实现零拷贝直通；若伊朗/俄罗斯重度用户希望使用 `Chocolate4U` 或 `runetfreedom` 的第三方 `.dat`，可直接在「路由设置 → 规则集 (Rule Set)」中添加本地 `.dat` 文件并指定标签挂载。

---

## 8. 依赖

- 必需：`firewall4`、`kmod-nft-tproxy`、`ucode-mod-digest`、`ucode-mod-socket`、`xray-core >= 26.11.9`
- K1：`dnsmasq-full`
- P3：`conntrack`（可选）

## 9. 验证记录（GL-MT3000 / OpenWrt 25.12.6 / Xray 26.11.9）

| 项 | 结果 |
|---|---|
| Xray 内部是否存在不经出站、因而不带 mark 的连接 | ✅ 实测确认：开启非 root (`uid/gid=533`, `CapEff=0x3400`) 后，`meta mark 0x64` 与 `meta skgid 533` 均命中数据包，证实 `skgid` 第二道防回环必要且生效 |
| `dns-out` 阻断类型 64/65 对 TCP DNS 是否生效 | ✅ 已迁移至 Xray 26 `dns-out.settings.rules`（零废弃警告），实测 TCP DNS `TYPE=65 (HTTPS)` 查询已成功拦截 |
| dnsmasq `nftset` 与 `fw4 reload` 兼容性 | ✅ 实测 `homeproxy_force_proxy_v4` (`timeout 1h`) 动态写入与 `fw4 reload` 均无报错 |
| D4 的 `reject` 注入点是否早于 fw4 自身的 accept | ✅ `fw4 print` 确认 `fw4_forward.nft` 位于 `ct state established/related accept` 之前 |
| WAN 变更平滑处理与 ECS 自动刷新（含 IPv6 `/56`） | ✅ `wan_check.uc` 实测无变化时跳过重载（PID 不变），并支持公网 IPv4 `/24` 与 IPv6 `/56` 自动 ECS |
