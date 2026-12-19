---
title: sing-box Linux 客户端配置教程：systemd 守护进程、TUN 与订阅管理
seoTitle: sing-box Linux 配置教程：Ubuntu/Debian 安装、systemd 服务与 TUN 路由
description: 面向 Linux 用户的 sing-box 完整部署指南，涵盖软件定位、官方仓库/二进制安装、config.json 校验、systemd 服务托管、TUN 接管与常见故障排查。
date: 2026-12-19
updatedAt: 2026-12-19
schemaType: SoftwareApplication
appName: sing-box (Linux)
operatingSystem: Linux (Ubuntu, Debian, Arch, Fedora)
---

# sing-box Linux 客户端配置教程：systemd 守护进程、TUN 与订阅管理

> **版本与核对声明**：资料核对日期：2026-12-19，具体版本号以官方 GitHub Release 或 App Store 实时页面为准。

## 软件定位

**sing-box for Linux** 是一款用 Go 编写的现代化通用代理内核，原生提供 Linux 官方软件源（DEB/RPM/Arch 包）与 systemd 服务单元。它在 Linux 桌面工作站、开发容器宿主机与软路由环境下拥有极低的 CPU/内存开销，全面支持 VLESS Reality、Hysteria2、TUIC、Shadowsocks、Trojan 与 VMess。

## 支持平台

- **Linux 全主流发行版**（Ubuntu、Debian、Fedora、RHEL、Arch Linux、OpenWrt 等，支持 `amd64` / `arm64` / `armv7` 架构）。

## 适用场景

- Ubuntu/Debian 开发者工作站需要通过 systemd 开机自启后台代理，为 Git、Docker、pip、npm 与终端工具提供稳定外网加速。
- 机场原生提供 sing-box JSON 订阅，或开发者自行维护 `config.json` 路由与出站规则。
- 需要在无图形界面的 Linux 主机上通过 TUN 透明接管流量或开放本地 `mixed` 代理端口。

## 安装前准备

1. 确认 Linux 系统架构（执行 `uname -m`，常见 `x86_64` 对应 `amd64`，`aarch64` 对应 `arm64`）。
2. 从机场后台获取 **sing-box 专用订阅链接**（JSON 格式）。
3. 具备 `sudo` 权限以便安装软件包与管理 `systemd` 服务。

## 操作步骤

### 步骤一：安装 sing-box
推荐优先通过官方文档提供的发行版软件源（APT / DNF / Pacman）安装，或从官方 GitHub Releases 下载对应架构的压缩包并解压二进制文件到 `/usr/local/bin/sing-box`：
```bash
# 验证安装是否成功
sing-box version
```

### 步骤二：获取并校验配置文件
1. 创建配置目录：
   ```bash
   sudo mkdir -p /etc/sing-box
   ```
2. 将机场的 sing-box 订阅下载保存为 `/etc/sing-box/config.json`（注意给 URL 加引号）：
   ```bash
   sudo curl -L -o /etc/sing-box/config.json "你的机场sing-box订阅链接"
   ```
3. 校验配置语法（关键步骤）：
   ```bash
   sudo sing-box check -c /etc/sing-box/config.json
   ```
   若无任何报错输出，说明配置格式与当前内核完全匹配。

### 步骤三：配置 systemd 后台服务并开机自启
如果使用官方 `.deb` / `.rpm` 包安装，通常已自带 `sing-box.service`；手动二进制安装可创建 `/etc/systemd/system/sing-box.service`：
```ini
[Unit]
Description=sing-box service
Documentation=https://sing-box.sagernet.org
After=network.target nss-lookup.target network-online.target

[Service]
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_SYS_PTRACE CAP_DAC_READ_SEARCH
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_SYS_PTRACE CAP_DAC_READ_SEARCH
ExecStart=/usr/local/bin/sing-box run -c /etc/sing-box/config.json
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=10s
LimitNOFILE=infinity

[Install]
WantedBy=multi-user.target
```
重载并启动服务：
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now sing-box
sudo systemctl status sing-box
```

## 配置说明

- **混合监听端口（`mixed`）**：若配置中包含 `127.0.0.1:2080` 之类的 `mixed` 入站，终端与浏览器即可通过 HTTP/SOCKS5 接入。
- **TUN 虚拟网卡接管**：在 `inbounds` 中启用 `tun`（配合 `auto_route: true` 与 `strict_route: true`）后，无需逐一给终端或软件配环境变量，系统流量将由内核自动路由分流。
- **定时更新订阅**：可编写简单的 shell 脚本结合 `crontab` 或 `systemd timer`，拉取新 JSON 后先执行 `sing-box check` 校验通过再覆盖配置并 `systemctl reload sing-box`，避免坏配置导致断网。

## 常见错误

1. **`sing-box check` 报错提示字段废弃或未知**：sing-box 迭代较快，检查机场生成的 JSON 模板是否落后于你安装的内核版本。
2. **忘记加 `CAP_NET_ADMIN` 导致开启 TUN 失败**：普通非 root 用户运行无法创建虚拟网卡，必须通过上述 systemd Capabilities 或 root 权限启动。
3. **在 `inbounds` 中将 `listen` 设为 `0.0.0.0` 且未设防火墙**：如果机器有公网 IP，会迅速成为开放代理并耗尽机场流量，务必默认绑定 `127.0.0.1`。

## 故障排查

- **查看实时运行日志**：
  ```bash
  sudo journalctl -u sing-box -f --no-pager
  ```
- **验证代理端口连通性**：
  ```bash
  curl -I -x http://127.0.0.1:2080 https://www.google.com
  ```
- **订阅拉取失败**：检查 `curl` 是否需要指定 User-Agent，或排查本地网络是否阻断订阅域。参考 [机场订阅失效怎么办？排查指南](/guides/subscription-failed)。
- 更多系统级排错请见 [机场节点连接失败排查手册](/knowledge/connection-troubleshooting)。

## FAQ

**Q1：如果我的机场只提供 Clash 订阅，没有 sing-box 订阅怎么办？**
在 Linux 上可以直接改用 [Mihomo / Clash Linux 配置](/clients/linux/mihomo-linux)，直接原生加载 Clash YAML，省去格式转换的麻烦。

**Q2：systemd 启动正常，但 `curl` 还是连不上网？**
检查你的配置是纯 TUN 模式还是监听了本地端口；若使用本地端口，确认终端已导出 `http_proxy` / `https_proxy`，详见 [Ubuntu 网络代理使用指南](/clients/linux/ubuntu-proxy)。

**Q3：如何在 Linux 命令行下切换 sing-box 的节点？**
在 `config.json` 中开启 `experimental.clash_api`（监听 `127.0.0.1:9090`），即可通过浏览器打开外部面板（如 Metacubexd / Yacd）可视化切换节点与测速。

## 关联机场选择指南

挑选支持多协议与稳定订阅输出的机场，可参考本站核验数据：
- 查看综合推荐榜：[2026—2027 机场推荐排行榜](/ranking/)
- 浏览全部核验品牌档案：[全部机场数据库](/airport/)
- 对比两大现代内核：[sing-box 与 Mihomo 区别](/protocols/sing-box-vs-mihomo)
