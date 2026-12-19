---
title: sing-box Linux 客户端配置教程：systemd 守护进程、TUN 与订阅管理
seoTitle: sing-box Linux 配置教程：Ubuntu/Debian 安装、systemd 服务与 TUN 路由
description: 面向 Linux 用户的 sing-box 完整部署指南，涵盖软件定位、官方软件源与二进制安装、config.json 校验、systemd 服务托管与权限配置、TUN 接管与 Docker 冲突规避、定时安全更新订阅及故障排查。
date: 2026-12-19
updatedAt: 2026-12-19
schemaType: SoftwareApplication
appName: sing-box (Linux)
operatingSystem: Linux (Ubuntu, Debian, Arch, Fedora)
---

# sing-box Linux 客户端配置教程：systemd 守护进程、TUN 与订阅管理

> **版本与核对声明**：资料核对日期：2026-12-19，具体版本号以官方 Release 或 App Store 为准。

## 软件定位

**sing-box for Linux** 是目前 Linux 平台上架构最现代、资源占用最克制的通用代理内核。它用 Go 语言编写，单二进制无杂乱运行时依赖，官方直接维护了适配 Debian / Ubuntu、Fedora / RHEL 和 Arch Linux 的原生软件源与标准 `systemd` 服务单元。

相比在 Linux 桌面安装动辄占用几百 MB 内存的 Electron/WebView 图形客户端，直接用 `systemd` 托管 sing-box 后台守护进程，内存占用往往只有几十 MB，CPU 开销几乎可以忽略不计；而且它把 **VLESS Reality、Hysteria2、TUIC、WireGuard、Shadowsocks、Trojan、VMess** 以及新一代二进制规则集（`.srs`）全部做成了一等原生支持，非常适合 Ubuntu/Debian 开发工作站、无头 Linux 服务器、树莓派和家庭 N100 软路由宿主机。

唯一需要提前确认的前提是：**sing-box 只认规范的 JSON 配置文件**。如果你的机场后台直接提供原生 **sing-box 订阅链接**，或者你自己维护 JSON 路由配置，按照下面这套流程十分钟就能搭出一套生产级稳定的后台代理服务；如果你的机场只提供 Clash YAML 订阅，建议直接看 [Mihomo / Clash Linux 配置教程](/clients/linux/mihomo-linux)，不必为了用 sing-box 而到处找不安全的在线转换工具。

## 支持平台

- **全主流 Linux 发行版**：Ubuntu、Debian、Fedora、CentOS / Rocky Linux、Arch Linux、Manjaro、Alpine Linux、OpenWrt 等。
- **全架构支持**：`amd64`（`x86_64`）、`arm64`（`aarch64`，如树莓派 4/5 与 ARM 服务器）、`armv7` 等。

## 适用场景

- **Ubuntu / Debian 开发机长期常驻后台代理**：开机由 `systemd` 自动拉起，稳定为终端、`git`、`pip`、`npm`、`cargo`、`apt` 与 `docker` 提供外网加速。
- **无头服务器 / 树莓派 / 迷你主机透明分流或局域网代理网关**：零图形桌面开销，配合 `tun` 虚拟网卡或本地 `mixed` 端口实现干净的国内外分流。
- **需要严格配置校验与自动化定时更新订阅的工程师**：利用 `sing-box check` 实现“先验后换”，彻底杜绝坏配置把后台服务搞崩。

## 安装前准备

动手敲命令之前，先花一分钟确认好这四件事：

1. **确认当前 Linux 系统架构**：打开终端运行 `uname -m`。看到 `x86_64` 说明你需要 `amd64` 版本；看到 `aarch64` 说明你需要 `arm64` 版本。
2. **获取机场的 sing-box 订阅链接（JSON 格式）**：登录你的机场官网后台，确认并复制 **sing-box 专用订阅链接**。
3. **确认具备 `sudo` 权限与系统时间准确**：运行 `timedatectl` 看一眼 `System clock synchronized: yes`。如果时间漂移超过 1—2 分钟，开启 NTP 自动同步（`sudo timedatectl set-ntp true`），防止 TLS 和现代协议握手失败。
4. **提前想好是用“本地端口模式”还是“TUN 透明接管模式”**：如果这台机器是远程云主机、或者上面跑着复杂的 Docker 容器网络，建议优先使用**本地 `mixed` 端口模式（绑定 `127.0.0.1`）**，最安全、绝不把 SSH 搞失联；如果是你手边的本地 Ubuntu 开发机，按需开启 TUN 会更省事。

## 操作步骤

### 步骤一：安装 sing-box（两种官方推荐方式）

#### 方式 A：通过官方发行版软件源安装（推荐 Ubuntu / Debian / Arch / Fedora）
官方软件源的好处是装完自动给你配好标准 `/etc/sing-box/` 目录和 `sing-box.service` 服务单元，后续也能跟着 `apt upgrade` 或 `pacman -Syu` 顺滑升级。请参照 sing-box 官方文档添加对应发行版的软件源（Debian/Ubuntu 使用 APT 仓库，Arch Linux 可直接从社区仓库安装）。

#### 方式 B：手动下载官方 GitHub Releases 预编译二进制（通用所有 Linux）
如果服务器所在环境不方便配第三方软件源，直接下官方压缩包同样干净利落（下面以 `amd64` 为例，请到官方 GitHub Releases 页面复制最新稳定版文件名）：

```bash
# 1. 下载并解压（将文件名替换为官方 Release 最新版本）
tar -xzf sing-box-*-linux-amd64.tar.gz

# 2. 将二进制文件移动到系统路径并赋予执行权限
sudo mv sing-box-*-linux-amd64/sing-box /usr/local/bin/sing-box
sudo chmod +x /usr/local/bin/sing-box

# 3. 验证安装是否成功
sing-box version
```

看到终端正常打印出 sing-box 版本号、Go 编译环境和已启用的特性标签（如 `with_gvisor`、`with_quic`、`with_utls`、`with_clash_api`），说明二进制文件已经就绪。

### 步骤二：拉取机场配置并执行严格语法校验

1. 创建规范的配置存放目录与工作目录：
   ```bash
   sudo mkdir -p /etc/sing-box /var/lib/sing-box
   ```
2. 使用 `curl` 拉取你的机场 sing-box 订阅并保存为 `/etc/sing-box/config.json`（**务必用双引号把 URL 括起来**，防止链接里的 `&` 符号被 Shell 当成后台运行符截断！）：
   ```bash
   sudo curl -fL -A "sing-box" -o /etc/sing-box/config.json "你的机场sing-box订阅链接"
   ```
   > **为什么要加 `-fL -A "sing-box"`？** `-f` 能在服务器返回 403/404/502 时直接报错而不是把错误 HTML 写进配置文件；`-L` 自动跟随重定向；`-A "sing-box"` 明确告诉机场后端“我是 sing-box 客户端”，防止某些多合一订阅接口把你当成普通浏览器吐出 Base64 或网页。
3. **关键一步：启动前必须先校验 JSON 配置语法**：
   ```bash
   sudo sing-box check -c /etc/sing-box/config.json
   ```
   - 如果终端**没有任何报错输出**且退出码为 0，说明这份配置与你当前安装的 sing-box 内核版本 100% 兼容，可以放心启动。
   - 如果报出 `unknown field` 或 `deprecated` 提示，请对照下文“常见错误”一节处理，千万不要带着语法错误强行拉起服务。

### 步骤三：配置 `systemd` 守护进程并设置开机自启

如果你是通过官方 `.deb` / `.rpm` 包安装的，系统通常已经自带 `/usr/lib/systemd/system/sing-box.service`，可以直接跳过建文件步骤；如果是手动放进 `/usr/local/bin/sing-box` 的，创建 `/etc/systemd/system/sing-box.service`：

```ini
[Unit]
Description=sing-box service
Documentation=https://sing-box.sagernet.org
After=network.target nss-lookup.target network-online.target

[Service]
WorkingDirectory=/var/lib/sing-box
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_SYS_PTRACE CAP_DAC_READ_SEARCH
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_SYS_PTRACE CAP_DAC_READ_SEARCH
ExecStart=/usr/local/bin/sing-box -D /var/lib/sing-box -C /etc/sing-box run
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=10s
LimitNOFILE=infinity

[Install]
WantedBy=multi-user.target
```

这里有三个值得留意的细节：
- **`CapabilityBoundingSet` 与 `AmbientCapabilities`**：授予 `CAP_NET_ADMIN` 权限，让内核能够合法创建 TUN 虚拟网卡和调整路由表；
- **`WorkingDirectory=/var/lib/sing-box` 配合 `-D /var/lib/sing-box`**：把运行期下载缓存的 `.srs` 规则集和 `cache.db`（记录你上次选的节点）统一存放在 `/var/lib/sing-box`，保持 `/etc/sing-box` 配置目录干干净净；
- **`LimitNOFILE=infinity`**：解除 Linux 默认 1024 文件描述符上限，防止高并发下载或开几十个浏览器标签页时出现 `too many open files` 断流。

写好服务文件后，重载 systemd 并启动开机自启：
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now sing-box
sudo systemctl status sing-box
```
看到绿色的 `active (running)`，说明 sing-box 已经在 Linux 后台稳稳跑起来了。

### 步骤四：验证代理是否真正生效

不要只看 `active (running)` 就以为万事大吉，一定要亲手测一下数据通道有没有打通：
- 如果你的 `config.json` 开启了本地 `mixed` 端口（假设是 `127.0.0.1:2080`，请用 `ss -tlnp | grep sing-box` 确认实际端口）：
  ```bash
  curl -I -x http://127.0.0.1:2080 https://www.google.com
  ```
- 如果你开启了 TUN 虚拟网卡接管（`auto_route: true`），可以直接不带 `-x` 参数测试：
  ```bash
  curl -I https://www.google.com
  ```
看到返回 `HTTP/2 200` 或 `301` 响应头，同时顺手测一下国内站点（如 `curl -I https://www.baidu.com`）确认毫秒级直连，整套部署就大功告成了。

## 配置说明

跑通基础服务后，下面这五项 Linux 生产级进阶调优能让你的 sing-box 真正做到“配完忘掉它，常年不掉链子”。

### 1. 本地 `mixed` 端口 vs TUN 虚拟网卡怎么配不踩坑？
打开 `/etc/sing-box/config.json` 看看 `inbounds` 区块：
- **安全保守派（推荐服务器与多容器开发机）**：只保留一个 `type: "mixed"` 入站，把 `listen` 死锁为 **`"127.0.0.1"`**，端口例如 `2080` 或 `7897`。这样浏览器、终端、Git、APT、Docker 按需走代理，绝对不会干扰 Docker 网桥和远程 SSH。具体各工具怎么接这个端口，请直接看 [Ubuntu 网络代理使用指南](/clients/linux/ubuntu-proxy)。
- **全透明省心派（推荐本地 Ubuntu 桌面工作站）**：在 `inbounds` 里启用 `type: "tun"`，通常开启 `auto_route: true` 和 `strict_route: true`，协议栈（`stack`）在 Linux 上推荐使用 `system` 或 `mixed`（性能极佳）。
- **TUN 与 Docker 网桥冲突避坑**：如果你在开了 TUN 的 Linux 机器上同时运行 Docker，可能会发现容器内部访问不了宿主机，或者容器外网断了。解决办法是在 `tun` 入站配置里把 Docker 的默认网段（如 `172.16.0.0/12`）以及局域网私有网段（`192.168.0.0/16`、`10.0.0.0/8`）加入 `route_exclude_address`，让 TUN 主动绕开容器网络和内网流量。

### 2. 开启 Clash API 与 Web 面板，在命令行 Linux 上也能图形化切节点
很多人以为在 Linux 跑 sing-box 每次换节点都得去手改 `config.json`，其实完全不用！sing-box 原生内置了兼容 Clash RESTful API 的控制接口。
只要在 `config.json` 的 `experimental` 区块里启用 `clash_api`：
- 把 `external_controller` 设为 `127.0.0.1:9090`（若需局域网其他电脑访问，务必配合防火墙白名单）；
- **一定要设置一个复杂的 `secret` 访问密码**；
- 建议开启 `cache_file`（`enabled: true`），这样每次你通过 Web 面板切换了节点，就算重启 `sing-box` 服务，它依然记得你上次选中的地区节点，不会重置回默认第一项。
配置好后，在本地浏览器打开 Metacubexd 或 Yacd 面板，填入 `http://127.0.0.1:9090` 和你的 `secret`，就能像图形客户端一样测延迟、点选切换地区节点、实时查看每条连接的命中规则。

### 3. 编写“先校验、再覆盖、后重载”的定时安全更新订阅脚本
机场隔段时间会换中转 IP 或增删节点，在 Linux 上最优雅的维护方式是写一个十几行的安全更新脚本（比如 `/usr/local/bin/update-singbox-sub.sh`），再交给 `systemd timer` 或 `crontab` 每周自动跑一次：
```bash
#!/usr/bin/env bash
set -euo pipefail

SUB_URL="你的机场sing-box订阅链接"
TMP_FILE="/tmp/sing-box-config.new.json"
TARGET_FILE="/etc/sing-box/config.json"

# 1. 下载到临时文件（若本机已跑代理，可按需通过环境变量或直连拉取）
curl -fL -A "sing-box" -o "$TMP_FILE" "$SUB_URL"

# 2. 用 sing-box check 严格校验新配置，不通过直接退出，绝不破坏现有配置
sing-box check -c "$TMP_FILE"

# 3. 校验通过后备份旧配置并原子替换
cp "$TARGET_FILE" "${TARGET_FILE}.bak" 2>/dev/null || true
mv "$TMP_FILE" "$TARGET_FILE"
chmod 644 "$TARGET_FILE"

# 4. 重载或重启服务生效
systemctl restart sing-box
echo "sing-box subscription updated and restarted successfully."
```
这种“先下载到 `/tmp` -> `check` 校验 -> 备份 -> 替换 -> 重启”的流水线，能 100% 避免半夜定时更新拉到一个 502 错误页面把整台机器代理搞挂的惨剧。

### 4. `systemd-resolved` 与 DNS 防冲突
如果你的机场 sing-box 模板里没有配置本地 53 端口 DNS 入站，那就无需担心；如果配置了自定义 DNS 劫持入站且报错 `bind: address already in use`，把 DNS 入站端口避开 53 改到高位端口（或检查 `/etc/systemd/resolved.conf`），切勿在没摸清网络结构的情况下盲目暴力停掉 `systemd-resolved` 导致整个系统域名解析全挂。

### 5. 公网与防火墙安全底线
再次强调：在带有公网 IP 的云主机或家庭宽带 Linux 主机上，**`inbounds` 的 `listen` 与 `clash_api` 的 `external_controller` 永远默认绑定 `127.0.0.1`**。若确需通过局域网访问 Web 面板，可以使用 SSH 本地端口转发（`ssh -L 9090:127.0.0.1:9090 user@你的Linux主机IP`）——既不用在防火墙上开任何额外端口，又能直接在本机浏览器安全管理远端 Linux 的 sing-box 节点。

## 常见错误

1. **`sing-box check` 报错提示 `unknown field`、`deprecated` 或配置结构不匹配**：
   - sing-box 内核大版本迭代节奏较快，部分旧字段（如早期 `geoip`/`geosite` 本地文件配置或旧式 `dns` 字段）在新版中已被 `rule_set` 取代。
   - 排查方法：先确认机场后台有没有提供适配新版 sing-box 的订阅开关；如果机场的 sing-box 模板长期滞后，要么安装对应旧版稳定二进制，要么在 Linux 上直接换用原生吃 Clash YAML 的 [Mihomo / Clash Linux](/clients/linux/mihomo-linux)。
2. **启动 TUN 模式报错 `operation not permitted`**：
   - 忘记在 `systemd` 服务单元里添加 `CAP_NET_ADMIN` 能力，或者直接用普通用户身份在终端里手敲 `sing-box run` 而没加 `sudo`。请使用上面标准的 `systemd` unit 启动。
3. **`curl` 拉取订阅时链接没加双引号，结果下载下来的是残缺文件**：
   - 机场订阅链接里经常带有 `?token=xxx&flag=singbox` 里的 `&` 符号。在 Bash/Zsh 里不加引号，`&` 会被解释成后台执行，导致 URL 被拦腰截断。任何时候用 `curl` 拉订阅都务必给 URL 加上双引号。
4. **把 `listen` 设成了 `0.0.0.0` 且没配防火墙和鉴权**：
   - 公网扫描器会迅速发现开放代理端口并疯狂刷流量，轻则流量清零、重则账号被机场风控封禁。默认死锁 `127.0.0.1`。
5. **配置里的远程 `.srs` 规则集在首次启动时拉取失败**：
   - 如果 `.srs` 托管在境外 GitHub 地址上，且模板里没有为 `rule_set` 指定 `download_detour`（走代理出站下载），本地直连打不开 GitHub 就会启动报错或分流失效。检查日志里具体的 URL，必要时为规则集配置代理下载出站或镜像地址。

## 故障排查

### 1. 实时盯住 `journalctl` 日志（最直接的排错手段）
```bash
sudo journalctl -u sing-box -f --no-pager
```
保持这个窗口开着，另开一个终端跑一次 `curl` 测试，根据实时刷出来的日志一眼定位：
- `connection reset by peer` / `EOF`：节点入口被挡或节点维护，通过 Web 面板切一个节点测试；
- `context deadline exceeded` / `i/o timeout`：网络超时，检查本地网络、防火墙或机场套餐是否到期；
- `no such host`：检查 `config.json` 里的 `dns` 服务器在当前网络是否可达（比如把国外 DoH 误设成了直连解析）。

### 2. 检查端口监听与进程状态
```bash
sudo systemctl status sing-box
ss -tlnp | grep sing-box
```
确认监听的 IP 和端口和你终端环境变量或浏览器里填的完全一致。

### 3. 排查订阅拉取失败与节点大面积超时
- 先临时停止 `sing-box` 服务，测试本地直连能否访问机场官网；
- 核对系统时间 `timedatectl`；
- 登录机场用户中心查看套餐有效期与剩余流量。更完整的排查清单请参考 [机场订阅失效怎么办？排查指南](/guides/subscription-failed) 和 [机场节点连接失败排查手册](/knowledge/connection-troubleshooting)。

## FAQ

**Q1：如果我的机场只提供 Clash YAML 订阅，没有 sing-box 订阅怎么办？**
在 Linux 上最省心、最安全的方案是直接改用 [Mihomo / Clash Linux 配置](/clients/linux/mihomo-linux)，原生加载 Clash YAML，不需要把自己的订阅链接交给来路不明的第三方在线转换网站。

**Q2：`systemd` 服务显示 `active (running)`，为什么我在终端直接敲 `curl https://www.google.com` 还是连不上？**
先看你的 `config.json` 有没有启用 `tun` 入站：
- 如果只配置了本地 `mixed` 端口（没开 TUN），Linux 终端默认**不会**自动走本地端口，你必须在 Shell 里导出 `http_proxy` / `https_proxy` 环境变量，或者给 `git` / `apt` / `docker` 分别配置代理，详细步骤见 [Ubuntu 网络代理使用指南](/clients/linux/ubuntu-proxy)。
- 如果开了 TUN 依然不通，运行 `ip addr show` 看看有没有出现 `tun0` 虚拟网卡，再查 `journalctl -u sing-box` 里的报错信息。

**Q3：如何在没有图形界面的 Linux 命令行下切换 sing-box 节点？**
最方便的方法是上面介绍的：在配置里启用 `experimental.clash_api`，然后在主力电脑上通过 `ssh -L 9090:127.0.0.1:9090 user@服务器IP` 做一条加密端口转发，直接用主力电脑的浏览器打开 Metacubexd 面板可视化测速和切换节点；纯命令行也可以直接用 `curl` 调用 Clash API 的 `PUT /proxies/策略组名` 接口完成切换。

**Q4：Ubuntu 桌面版用 sing-box，每次开机都会自动连上吗？**
只要执行过 `sudo systemctl enable --now sing-box`，每次开机在进入登录界面前后台守护进程就会自动启动，完全不依赖图形桌面登录。

**Q5：sing-box 和 Mihomo 在 Linux 上性能差距大吗？**
两者都是 Go 语言编写的高性能现代内核，在千兆以内的日常宽带下都能轻松跑满，体感速度主要取决于机场线路质量而非内核差距。sing-box 的优势在于内存占用通常更低、二进制规则集极其轻量、对新协议的原生支持更快；Mihomo 的优势在于直接吃透全网现成的 Clash YAML 机场订阅，零格式转换烦恼。

## 进阶实战：多用户开发机共享、Docker 容器接入与 systemd 日志排错清单

sing-box 内存占用极低、二进制规则集加载极快，非常契合长期不关机的 Linux 开发机、编译节点和家庭小主机。想让它在这类环境里常年免维护稳跑，下面三个进阶场景的避坑经验非常实用。

### 1. 多用户开发机如何安全共享 sing-box？
在团队或实验室共用的 Linux 服务器上，不建议每个用户各自启一份 sing-box 进程抢端口。最规范的做法是由管理员用 `systemd` 统一托管一个单实例守护进程，在 `inbounds` 里只监听 `127.0.0.1:2080`（默认不对外暴露），并在 `/etc/profile.d/singbox-proxy.sh` 里封装好 `proxy_on` 与 `proxy_off` 函数，成对导出大小写 `http_proxy` / `https_proxy` / `no_proxy`（确保把 `127.0.0.1,localhost,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16` 排除掉）。
这样做有两个明显好处：一是普通成员无需提权就能随时接入同一条稳定代理，不会干扰彼此正在跑的本地 Web 服务和数据库；二是所有出站流量集中走一份规则集和连接池，既省内存又方便管理员在 Clash API 面板里统一监控节点健康状态。

### 2. Docker 容器接入 sing-box 的精准安全写法
在 Linux 上配合 Docker 使用 sing-box 时，务必把“宿主机拉镜像”和“容器内访问外网”分开处理：宿主机执行 `docker pull` 走的是 `/etc/systemd/system/docker.service.d/http-proxy.conf`；而 `docker build` 里的依赖下载和容器内运行期的网络请求，在默认桥接模式下是看不到宿主机 `127.0.0.1` 的。
sing-box 在这里有一个非常优雅的优势——它支持在 `inbounds` 数组里声明多个独立监听地址。比起粗暴地把监听改成 `0.0.0.0` 暴露给整个局域网或公网，你可以保留 `127.0.0.1:2080` 给宿主机本地用，同时**专门新增一条仅绑定在 `docker0` 网桥 IP（如 `172.17.0.1:2081`）的 `mixed` 入站**，再配合 `ufw` 仅放行 `172.17.0.0/16` 访问 `2081` 端口。容器构建或启动时把代理指向 `http://172.17.0.1:2081` 即可，物理网卡完全不暴露端口，安全性拉满；如果只是临时构建镜像，也可以直接加 `--network=host` 复用 `127.0.0.1:2080`。

### 3. `systemd` 日志排错清单与版本升级防翻车习惯
sing-box 的迭代节奏非常快，新版本对旧配置语法的严格校验经常让自动更新的机器突然起不来。养成下面四条排错和运维习惯，能把故障率降到最低：
- **改动前后必跑 `sing-box check`**：无论是手改了分流规则还是脚本拉取了新订阅，重启服务前务必先执行 `sudo sing-box check -c /etc/sing-box/config.json`。它不仅能抓出 JSON 少逗号、多括号的低级失误，还会提前打印 `deprecated` 弃用警告，帮你避开大版本升级后直接启动失败的坑。
- **用 `journalctl` 精准抓错**：服务反复重启时，运行 `sudo journalctl -u sing-box -p err -n 40 --no-pager` 或按时间窗查 `sudo journalctl -u sing-box --since "15 minutes ago"`。重点留意三类关键字：出现 `address already in use` 通常是端口或 53 端口撞上了 `systemd-resolved`；出现 `operation not permitted` 说明开了 TUN 但 `systemd` 单元里缺少 `CAP_NET_ADMIN` 能力；出现 `dns` 循环解析则检查是否误把代理节点域名送进了未走代理的海外 DoH。
- **订阅自动更新必须带回滚保护**：定时拉取机场 sing-box 订阅的脚本，一定要先保存到 `/tmp/sing-box.new.json`，跑通 `sing-box check -c /tmp/sing-box.new.json` 后再原子替换 `/etc/sing-box/config.json` 并 `systemctl reload-or-restart sing-box`，切忌直接 `curl -o` 覆盖线上配置。
- **新榜单双机场场景搭配**：在 Linux 服务器和开发机上，推荐用最新榜单 **#1 [光年梯](/airport/guangnianti)**（月付 ¥18/120G 起，优惠码 `GNT80`，另有 ¥89/200G 不限时包）作为日常主力或备用容灾，写代码、查文档、跑轻量自动化脚本极稳；若机器需要高频拉取大型 Docker 镜像、HuggingFace 模型文件或海量依赖包，直接搭配 **#2 [极连云](/airport/jilianyun)**（优惠码 `JLY888`，500G/月 ¥60、1T/月 ¥122），把高流量消耗场景和日常主力分开，整体成本可控得多。

### 4. `.srs` 规则集瘦身与低配 ARM 小主机守护调优
很多玩家选择 sing-box，看中的正是它在树莓派、Orange Pi 或 512MB—1GB 内存入门小主机上的极低开销。新版 sing-box 已经全面转向 **`.srs` 二进制规则集（Rule Set）**，不再推荐加载笨重的旧式 `geoip.db` / `geosite.db`。使用按需拉取的 `.srs` 规则集后，常驻内存往往能压在 20MB—40MB 左右，也不会在开机瞬间把单核小板子的 CPU 打满。此外，建议在 `/etc/systemd/system/sing-box.service` 的 `[Service]` 段里加上 `Restart=on-failure`、`RestartSec=5s` 以及合理的 `LimitNOFILE=65535`，既能防止高并发拉取依赖时触发系统默认的文件描述符上限报错（`too many open files`），又能在极端网络波动后自动拉起恢复，真正做到无人值守稳跑。

## 关联机场选择指南

在 Linux 上用 sing-box，建议优先确认机场后台是否提供原生 sing-box 订阅（或结合自身需求决定用 sing-box 还是 Mihomo）。按本站截至 **2026-12-19** 核对的最新品牌排序（价格均为打折前标价，结算可用对应优惠码），六家收录品牌适配建议如下：

- **#1 [光年梯](/airport/guangnianti)**（综合首选 · 全周期覆盖）：月付 **¥18/月（120G）** 起步，另提供 **¥89/年（50G/月）** 和 **¥89/200G 不限时流量包**，优惠码 `GNT80`。开发机跑主力月付，备用 Linux 小主机或应急容器挂一份不限时流量包，组合非常灵活。详见 [光年梯深度评测](/review/guangnianti)。
- **#2 [极连云](/airport/jilianyun)**（大流量重度开发首选）：月付 ¥18/月（100G）起步，高流量档单价优势明显——旗舰 **500G/月 ¥60**、尊享 **1T/月 ¥122**，同时覆盖年付（¥96/年，60G/月）与不限时（¥399/600G），优惠码 `JLY888`。适合频繁拉取 Docker 镜像和大型依赖包的重度 Linux 用户。详见 [极连云深度评测](/review/jilianyun)。
- **#3 [快狸](/airport/kuaili)**（低门槛试水 + 中档甜点）：入门只要 **¥15/月（50G）**，中档 **灵狸 ¥35/月（250G）** 折合每 100G 仅 ¥14，适合 150G—250G 月消耗人群，优惠码 `kl888`。详见 [快狸深度评测](/review/kuaili)。
- **#4 [速界](/airport/sujie)**（冗余流量设计）：¥15/月（50G）起步，中高端提供 **130G（¥25）**、**260G（¥50）**、**550G（¥99）** 等非整数冗余流量档位，月底不容易爆流量，优惠码 `sujie888`。详见 [速界深度评测](/review/sujie)。
- **#5 [边缘节点](/airport/bianyuanjiedian)**（极简固定月付）：公开主档为 **¥25/月（100G，30 天每月重置）**，优惠码 `xk808`，没有复杂套路，适合固定月消耗 60G—100G 的 Linux 工程师。详见 [边缘节点深度评测](/review/bianyuanjiedian)。
- **#6 [可信云](/airport/kexinyun)**（规整等比 · 超大月付）：¥15 入门即给 **60G/月**，基础版 **¥25/月（150G）**，最高支持至 **1.2T/月（¥200）**，优惠码 `kxy80`。详见 [可信云深度评测](/review/kexinyun)。

延伸阅读：
- 综合推荐榜：[2026—2027 机场推荐排行榜](/ranking/)
- 对比全部收录品牌：[全部机场数据库](/airport/)
- 返回 Linux 端总览：[Linux 机场使用指南](/clients/linux/)
- 配置终端、APT 与 Docker 走代理：[Ubuntu 网络代理使用指南](/clients/linux/ubuntu-proxy)
