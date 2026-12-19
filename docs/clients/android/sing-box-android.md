---
title: sing-box 安卓配置指南（SFA）：安装、JSON 订阅导入与新协议支持
seoTitle: sing-box 安卓教程（SFA）：APK 安装、sing-box 订阅配置与分流排错
description: 面向 Android 用户的官方 sing-box for Android（SFA）客户端使用教程，覆盖软件定位、远程 JSON 订阅导入、规则集、分应用代理及常见报错排查。
date: 2026-12-19
updatedAt: 2026-12-19
schemaType: SoftwareApplication
appName: sing-box for Android (SFA)
operatingSystem: Android
---

# sing-box 安卓配置指南（SFA）：安装、JSON 订阅导入与新协议支持

> **版本与核对声明**：资料核对日期：2026-12-19，具体版本号以官方 GitHub Release 或 App Store 实时页面为准。

## 软件定位

**sing-box for Android（简称 SFA）** 是 sing-box 官方团队维护的原生 Android 客户端。它直接运行高性能的 sing-box 通用代理内核，内存占用极低，原生支持 VLESS Reality、Hysteria2、TUIC、Shadowsocks、Trojan、VMess 等主流与新兴协议，适合机场已提供原生 sing-box 订阅的安卓用户。

## 支持平台

- **Android**（可通过官方 GitHub Releases 下载 APK，或通过 Google Play / F-Droid 官方通道安装）。

## 适用场景

- 机场面板直接提供 **sing-box 订阅链接（JSON 格式）** 的用户。
- 经常使用基于 UDP 的 Hysteria2 / TUIC 协议节点、追求低延迟与高弱网抗丢包能力的移动网络用户。
- 同时在 [macOS](/clients/macos/sing-box-mac) 或 [Linux](/clients/linux/sing-box) 使用 sing-box，希望全平台保持同一套 JSON 路由思维的开发者。

## 安装前准备

1. 在机场用户后台确认是否存在 **sing-box 专用订阅链接**。
2. 若手机上已有其他正在连接的 VPN 软件，请先断开连接。
3. 确认手机系统时间自动同步。

## 操作步骤

1. **下载安装 SFA**：从 sing-box 官方 GitHub Releases 页面下载 `SFA-...-arm64-v8a.apk`（或 `universal.apk`）并安装。
2. **新建远程订阅配置**：
   - 打开 SFA，切换到底部 **Profiles（配置）** 标签页；
   - 点击 **New Profile（新建配置）**；
   - `Name` 填写机场名称，`Type` 选择 **Remote（远程）**；
   - 在 `URL` 栏粘贴机场提供的 sing-box 订阅地址；
   - 开启 **Auto Update（自动更新）**，点击右上角保存/创建。
3. **启动代理**：
   - 返回底部 **Dashboard（仪表盘）** 标签页；
   - 选中刚创建的 Profile，点击右下角启动按钮；
   - 同意 Android 系统弹出的 VPN 授权确认。
4. **选择出站节点**：
   - 启动后切换至 **Groups（策略组）** 标签页，点击测速并选择目标节点或自动选择组。

## 配置说明

- **分应用代理（Per-App Proxy）**：在 **Settings -> Service -> Per-App Proxy** 中可配置排除模式（Exclude），将国内银行、支付与本地生活类 App 排除出 VPN 通道。
- **二进制规则集（`.srs`）**：现代 sing-box 订阅会自动拉取轻量的 `.srs` 规则集文件实现中外分流，首次启动时可能需要几秒钟下载规则缓存，请保持网络畅通。
- **后台保活**：在安卓系统电池设置中将 SFA 设为“无限制”省电策略，防止锁屏后系统回收后台进程。

## 常见错误

1. **粘贴 Clash YAML 或通用 Base64 链接报错 `invalid character`**：SFA 只接受符合 sing-box 规范的 JSON 配置文件，无法直接解析 Clash YAML。
2. **提示配置字段已废弃或不支持**：因 sing-box 内核版本演进较快，若机场侧尚未同步新模板语法，可能出现解析报错；可向机场反馈更新 sing-box 模板，或临时改用 [v2rayNG](/clients/android/v2rayng) / [Clash Meta](/clients/android/clash-meta)。
3. **首次开启后前几秒打不开网页**：正在后台下载 `.srs` 远程规则集缓存，等待数秒刷新页面即可。

## 故障排查

- **启动瞬间自动断开**：立即切换到底部 **Logs（日志）** 标签页，查看红色报错信息（常见为 JSON 语法错误、DNS 配置缺失或端口冲突）。
- **订阅拉取失败**：确认手机处于直连网络或切换 5G/Wi-Fi 重试，排查步骤见 [机场订阅失效怎么办？排查指南](/guides/subscription-failed)。
- 更多通用排错请查阅 [机场节点连接失败排查手册](/knowledge/connection-troubleshooting)。

## FAQ

**Q1：新手安卓用户应该先装 SFA 还是 v2rayNG？**
如果你不确定机场是否维护了最新格式的 sing-box 订阅，新手更推荐直接装 [v2rayNG](/clients/android/v2rayng) 或 [FlClash](/clients/android/clash-meta)，容错率更高。

**Q2：Hysteria2 / TUIC 在移动 5G 网络下体验更好吗？**
在弱网和跨网丢包场景下，基于 QUIC/UDP 的协议往往具备更好的抗抖动能力，但具体表现仍取决于运营商对 UDP 的 QOS 策略与机场线路质量。详见 [Hysteria2 协议介绍](/protocols/hysteria2) 与 [TUIC 协议介绍](/protocols/tuic)。

**Q3：SFA 会消耗很多手机内存吗？**
sing-box 采用 Go 语言编写并配合 `.srs` 规则集，内存占用在安卓同类代理软件中处于较低水平。

## 关联机场选择指南

挑选支持现代协议与多格式订阅的机场服务，可参考本站核验数据：
- 查看综合推荐榜：[2026—2027 机场推荐排行榜](/ranking/)
- 对比全部收录品牌套餐：[全部机场数据库](/airport/)
- 了解更多协议差异：[sing-box 通用内核指南](/protocols/sing-box)
