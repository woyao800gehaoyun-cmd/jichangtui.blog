---
title: Mihomo / Clash Linux 配置教程：内核部署、systemd 与 Web 面板管理
seoTitle: Mihomo Linux 配置教程：Clash 内核安装、systemd 自启与 Web 面板切节点
description: 面向 Linux 用户的 Mihomo（原 Clash.Meta）完整部署指南，讲解如何在 Ubuntu/Debian 等 Linux 系统下载内核、拉取机场 Clash 订阅、配置 systemd 守护进程并通过 Web 面板管理节点。
date: 2026-12-19
updatedAt: 2026-12-19
schemaType: SoftwareApplication
appName: Mihomo (Linux)
operatingSystem: Linux (Ubuntu, Debian, Arch, Fedora)
---

# Mihomo / Clash Linux 配置教程：内核部署、systemd 与 Web 面板管理

> **版本与核对声明**：资料核对日期：2026-12-19，具体版本号以官方 GitHub Release 或 App Store 实时页面为准。

## 软件定位

**Mihomo（原 Clash.Meta）** 是当前 Clash 生态最活跃的开源内核。在 Linux 环境下，直接以命令行守护进程运行 Mihomo 内核并配合外部 Web 面板（如 Metacubexd / Yacd），既能 100% 原生加载各大机场现成的 **Clash YAML 订阅**，又避免了在服务器或轻量化桌面上安装沉重 GUI 框架的开销。

## 支持平台

- **Linux 全架构**（官方 GitHub Releases 提供 `linux-amd64`、`linux-arm64`、`linux-armv7` 等预编译二进制文件，适配 Ubuntu、Debian、CentOS/Rocky、Arch Linux 等）。

## 适用场景

- Linux 桌面工作站、开发机或家庭软路由，希望直接复用机场的 Clash 订阅链接。
- 无头 Linux 服务器（无显示器/无桌面），希望通过局域网浏览器打开 Web 控制面板随时测速与切换节点。
- 替代早已停止维护的原版 Clash Linux 二进制文件，获得 VLESS Reality、Hysteria2 与 TUIC 支持。

## 安装前准备

1. 执行 `uname -m` 确认架构（普通 PC/服务器多为 `amd64`，树莓派/ARM 服务器多为 `arm64`）。
2. 从机场后台复制 **Clash / Clash.Meta 专用订阅链接**。
3. 具备 `sudo` 权限以配置 `/etc/mihomo` 目录与 `systemd` 服务。

## 操作步骤

### 步骤一：下载并安装 Mihomo 二进制文件
前往 Mihomo 官方 GitHub Releases 页面下载对应架构的 `.gz` 压缩包（例如 `mihomo-linux-amd64-compatible-...gz`），解压并赋予执行权限：
```bash
gunzip mihomo-linux-amd64-*.gz
sudo mv mihomo-linux-amd64-* /usr/local/bin/mihomo
sudo chmod +x /usr/local/bin/mihomo
mihomo -v
```

### 步骤二：下载机场 Clash 订阅配置
1. 创建配置工作目录：
   ```bash
   sudo mkdir -p /etc/mihomo
   ```
2. 下载机场订阅保存为 `config.yaml`：
   ```bash
   sudo curl -L -A "clash-verge" -o /etc/mihomo/config.yaml "你的机场Clash订阅链接"
   ```
3. 测试配置文件有效性：
   ```bash
   sudo mihomo -t -d /etc/mihomo
   ```
   看到 `configuration file /etc/mihomo/config.yaml test is successful` 即表示配置无误。

### 步骤三：创建 systemd 服务实现开机自启
创建 `/etc/systemd/system/mihomo.service`：
```ini
[Unit]
Description=Mihomo Daemon
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE
ExecStart=/usr/local/bin/mihomo -d /etc/mihomo
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=5s

[Install]
WantedBy=multi-user.target
```
启用并启动服务：
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now mihomo
sudo systemctl status mihomo
```

## 配置说明

- **本地代理端口**：查看 `/etc/mihomo/config.yaml` 顶部的 `mixed-port`（常见为 `7890` 或 `7897`），即可在系统设置或终端环境变量中调用。
- **Web 面板管理（External Controller）**：
  - 确保 `config.yaml` 中包含 `external-controller: 127.0.0.1:9090` 以及 `secret: "你的高强度密码"`；
  - 本机或通过 SSH 端口转发后，即可使用 Metacubexd / Yacd 面板可视化切换节点、查看实时连接与测速。
- **安全警告**：切勿在具有公网 IP 的服务器上将 `external-controller` 设为 `0.0.0.0:9090` 且不设 `secret`，否则任何人都可以接管你的代理配置。
- **GeoIP / GeoSite 数据库**：首次启动时 Mihomo 若检测到目录中缺少 `geoip.metadb` / `geosite.dat`，会尝试自动下载；若网络受限，可手动提前下载放入 `/etc/mihomo/` 目录。

## 常见错误

1. **下载订阅时得到 HTML 网页而不是 YAML**：部分机场对默认 `curl` 的 User-Agent 有限制，下载时加上 `-A "clash-verge"` 或 `-A "mihomo"` 参数即可正常拉取 YAML。
2. **`amd64` 指令集不兼容导致 `Illegal instruction`**：老款 CPU 不支持 AVX2 指令集时，请在 Releases 中选择带 `compatible` 标识的 `amd64` 二进制包。
3. **首次启动一直卡在下载 `Country.mmdb` 或 `geoip.dat`**：国内服务器直连 GitHub 较慢，可先手动下载相关规则库文件放入 `/etc/mihomo/` 目录再重启服务。

## 故障排查

- **实时查看 Mihomo 日志**：
  ```bash
  sudo journalctl -u mihomo -f
  ```
- **检查端口是否正常监听**：
  ```bash
  ss -tlnp | grep mihomo
  ```
- **订阅拉取失败或节点全部超时**：参考 [机场订阅失效怎么办？排查指南](/guides/subscription-failed) 与 [机场节点连接失败排查手册](/knowledge/connection-troubleshooting)。

## FAQ

**Q1：Linux 桌面用户不想敲命令，有图形界面的 Mihomo 客户端吗？**
有。可直接下载 Clash Verge Rev 官方发布的 `.deb`（Ubuntu/Debian）或 `.AppImage` 安装包，内置 Mihomo 内核，图形界面操作与 Windows/Mac 版一致。

**Q2：如何定期自动更新 `/etc/mihomo/config.yaml`？**
建议写一个定时脚本：先下载到临时文件 `/tmp/config.yaml`，运行 `mihomo -t -f /tmp/config.yaml` 校验通过后再覆盖 `/etc/mihomo/config.yaml` 并执行 `systemctl restart mihomo`。

**Q3：Mihomo 和 sing-box 在 Linux 上怎么选？**
直接用机场 Clash 订阅选 Mihomo 最省心；追求极致轻量化或使用原生 JSON 架构选 [sing-box Linux](/clients/linux/sing-box)。详见 [sing-box 与 Mihomo 区别](/protocols/sing-box-vs-mihomo)。

## 关联机场选择指南

选择原生提供稳定 Clash/Mihomo 订阅的机场，能让 Linux 开发环境长期免维护运行：
- 查看综合推荐榜：[2026—2027 机场推荐排行榜](/ranking/)
- 浏览全部核验品牌档案：[全部机场数据库](/airport/)
- 了解系统与终端代理联动：[Ubuntu 网络代理使用指南](/clients/linux/ubuntu-proxy)
