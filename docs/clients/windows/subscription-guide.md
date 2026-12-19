---
title: Windows 订阅配置与分流设置指南：系统代理、TUN 与命令行代理
seoTitle: Windows 机场订阅配置与分流指南：系统代理、TUN 模式与 Git/终端代理
description: 面向 Windows 10/11 用户的代理进阶配置教程，详解机场订阅导入规范、系统代理绕过列表、TUN 虚拟网卡适用边界，以及 PowerShell、Git、WSL2 走代理的正确做法。
date: 2026-12-19
updatedAt: 2026-12-19
schemaType: SoftwareApplication
appName: Windows 代理订阅与分流配置
operatingSystem: Windows 10, Windows 11
---

# Windows 订阅配置与分流设置指南：系统代理、TUN 与命令行代理

> **版本与核对声明**：资料核对日期：2026-12-19，具体版本号以官方 GitHub Release 或 App Store 实时页面为准。

## 软件定位

本篇并非单一软件的安装手册，而是面向 Windows 平台所有主流客户端（如 [Clash Verge Rev](/clients/windows/clash-verge-rev)、[v2rayN](/clients/windows/v2rayn)）的**通用订阅配置、分流策略与系统级网络接管指南**，帮助解决“浏览器能开但终端连不上”“开了代理国内网站变慢”等高频实操问题。

## 支持平台

- **Windows 10 / Windows 11**（适用于 Clash/Mihomo 生态、Xray 生态及 sing-box 生态全部桌面端）。

## 适用场景

- 同时使用浏览器、IDE（VS Code / JetBrains）、Git、Python pip、npm、Docker 或 WSL2 的开发者。
- 需要在公司局域网内访问内网 OA、本地开发服务器（`localhost` / `192.168.x.x`）同时保持外网代理通畅的办公用户。
- 希望合理控制机场流量消耗、避免国内视频或云盘误走代理的个人用户。

## 安装前准备

1. 已在 Windows 上安装至少一款活跃客户端（参考 [Windows 机场客户端选择指南](/clients/windows/)）。
2. 已从机场面板获取对应格式的订阅链接，并确认至少有一个节点可正常测速连通。
3. 记下当前客户端的**本地混合代理端口**（例如 Clash Verge Rev 默认常见为 `7897`，v2rayN 默认常见为 `10808`）。

## 操作步骤

### 步骤一：区分并正确开启“系统代理”
1. 在客户端主界面选择 **规则模式（Rule / 绕过大陆）**。
2. 开启 **系统代理（System Proxy）**。
3. 打开 Edge 或 Chrome 浏览器，分别访问国内站点与海外站点，确认国内直连、海外正常打开。

### 步骤二：配置局域网与本地绕过列表
在客户端的“系统代理绕过（Bypass）”设置中，确保包含以下条目，防止本地开发服务或内网系统被误劫持：
```text
localhost;127.*;10.*;172.16.*;172.17.*;172.18.*;172.19.*;172.20.*;172.21.*;172.22.*;172.23.*;172.24.*;172.25.*;172.26.*;172.27.*;172.28.*;172.29.*;172.30.*;172.31.*;192.168.*;<local>
```

### 步骤三：让 PowerShell 与 Git 走代理（不开 TUN 时）
在 PowerShell 当前会话中临时设置环境变量（将 `7897` 替换为你的实际端口）：
```powershell
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"
```
若仅需 Git 走代理，可执行：
```powershell
git config --global http.proxy http://127.0.0.1:7897
git config --global https.proxy http://127.0.0.1:7897
```
（不用时用 `git config --global --unset http.proxy` 取消。）

### 步骤四：按需启用 TUN 虚拟网卡模式
若需要接管所有不读取系统代理的桌面软件、游戏或命令行工具，在客户端中安装服务模式并打开 **TUN 模式**。开启 TUN 后，通常无需再手动配置环境变量。

## 配置说明

- **规则分流的核心逻辑**：客户端会按顺序匹配域名规则（Domain）、关键字（Keyword）与 IP 段（GeoIP）。未命中明确规则的流量将落入 `MATCH` 兜底策略（通常指向代理组或直连）。
- **WSL2 网络联动**：在 Windows 11 上，推荐在 `%UserProfile%\.wslconfig` 中开启 `networkingMode=mirrored` 与 `autoProxy=true`，使 WSL2 自动继承 Windows 代理设置，省去复杂的宿主机 IP 防火墙放行。
- **DNS 防泄漏与国内解析优化**：保持机场预设的 Fake-IP 或 Redir-Host 分流 DNS 配置，避免国内域名被解析到海外 CDN 导致网速骤降。

## 常见错误

1. **浏览器插件与系统代理双重接管**：例如浏览器里装了 SwitchyOmega 并指向了旧端口，覆盖了 Windows 系统代理，导致切换节点无效。建议非专业分流需求直接停用多余的浏览器代理扩展。
2. **开启 TUN 后国内网银、校园网认证或公司 VPN 断连**：TUN 会修改系统路由表。使用公司 VPN 或校园网认证前，务必先关闭 TUN 模式。
3. **长期开着全局模式看国内视频/下大文件**：不仅速度慢，还会白白消耗机场月流量。详见 [机场流量倍率是什么意思？](/guides/traffic-multiplier)。

## 故障排查

- **Git Clone 报错 `Failed to connect to 127.0.0.1 port xxxx`**：检查 Git 全局配置里是否残留了旧客户端的端口号，运行 `git config --global --list` 核对。
- **开启代理后微软商店（Microsoft Store）无法联网**：UWP 应用默认存在回环隔离限制，可在客户端设置中点击“UWP 回环豁免（Loopback Exemption）”一键放行。
- 更多系统级故障定位请参阅 [机场节点连接失败排查手册](/knowledge/connection-troubleshooting)。

## FAQ

**Q1：日常使用到底该开“系统代理”还是“TUN 模式”？**
普通网页浏览与办公软件开 **系统代理** 即可，兼容性最好且不干扰局域网与企业 VPN；仅当遇到不吃系统代理的命令行工具、桌面客户端或联机程序时再开启 **TUN 模式**。

**Q2：可以同时运行 Clash Verge Rev 和 v2rayN 吗？**
不建议同时开启两者的系统代理或 TUN 模式，极易引发端口争抢和路由混乱。同一时刻只启用一款客户端作为主代理。

**Q3：机场订阅链接可以分享给朋友一起导入吗？**
切勿随意分享。机场订阅链接包含你的专属鉴权凭据，多人共享不仅可能触发同时在线 IP/设备风控，还会消耗你的套餐流量。参考 [多设备同时使用与防封说明](/guides/multi-device-usage)。

## 关联机场选择指南

合理的 Windows 分流配置配合稳定的订阅源才能发挥最佳效率：
- 查看 2026—2027 综合推荐榜单：[2026—2027 机场推荐排行榜](/ranking/)
- 对比各品牌月付、年付与不限时流量包：[全部机场数据库](/airport/)
- 全平台通用导入方法汇总：[机场订阅怎么导入全攻略](/guides/subscription-import)
