---
title: 2026—2027 机场客户端中心：全平台代理软件选择与配置总览
seoTitle: 机场客户端下载与配置指南：Windows/Mac/Android/iOS/Linux 全平台
description: 汇总 Windows、macOS、Android、iOS 与 Linux 五大平台主流机场客户端，覆盖 Clash Verge Rev、v2rayN、Shadowrocket、Stash、v2rayNG、sing-box 与 Mihomo 选型与教程入口。
date: 2026-12-19
updatedAt: 2026-12-19
---

# 2026—2027 机场客户端中心：全平台代理软件选择与配置总览

> **核对说明**：资料核对日期：2026-12-19，具体版本号以官方 GitHub Release 或 App Store 实时页面为准。本中心只收录开源可查或主流官方应用商店发行的客户端，不提供第三方修改版安装包。

选择稳定的机场服务只是第一步，**客户端内核是否仍在维护、是否兼容现代协议（如 VLESS Reality、Hysteria2、TUIC）以及分流规则是否合理**，直接决定了日常使用体验。2026—2027 年，代理客户端生态已基本收敛到 **Mihomo（原 Clash.Meta）** 与 **sing-box** 两大现代内核，以及 Xray-core 生态。

## 一、全平台主力客户端推荐速查表

| 操作系统 | 新手首选 | 进阶 / 极客首选 | 核心协议兼容 | 专题入口 |
| :--- | :--- | :--- | :--- | :--- |
| **Windows** | [Clash Verge Rev](/clients/windows/clash-verge-rev) | [v2rayN](/clients/windows/v2rayn) | SS / VMess / VLESS / Trojan / Hysteria2 / TUIC | [Windows 指南](/clients/windows/) |
| **macOS** | [Clash Verge Rev Mac](/clients/macos/clash-verge-rev-mac) | [Stash](/clients/macos/stash-mac) / [sing-box](/clients/macos/sing-box-mac) | 全面支持 Clash YAML 与 sing-box JSON | [macOS 指南](/clients/macos/) |
| **Android** | [v2rayNG](/clients/android/v2rayng) | [Clash Meta / FlClash](/clients/android/clash-meta) / [sing-box](/clients/android/sing-box-android) | 主流通用订阅与 Clash 订阅 | [Android 指南](/clients/android/) |
| **iOS / iPadOS** | [Shadowrocket 小火箭](/clients/ios/shadowrocket) | [Stash](/clients/ios/stash) / [Quantumult X](/clients/ios/quantumult-x) | 全协议兼容（需非国区 Apple ID） | [iOS 指南](/clients/ios/) |
| **Linux** | [Mihomo Linux](/clients/linux/mihomo-linux) | [sing-box Linux](/clients/linux/sing-box) | 原生守护进程、TUN 与透明代理 | [Linux 指南](/clients/linux/) |

## 二、按平台进入详细教程

### 1. Windows 客户端
- [Windows 机场客户端选择指南](/clients/windows/)：对比 Clash Verge Rev、v2rayN 与已归档的 Clash for Windows。
- [Clash Verge Rev 完整教程](/clients/windows/clash-verge-rev)：基于 Mihomo 内核的现代开源跨平台客户端。
- [v2rayN 订阅导入教程](/clients/windows/v2rayn)：老牌 Xray / sing-box 多核调度工具，兼容性极强。
- [Clash for Windows 现状与迁移](/clients/windows/clash-for-windows)：停更说明与安全迁移到 Clash Verge Rev 的步骤。
- [Windows 订阅配置与分流](/clients/windows/subscription-guide)：系统代理、TUN 模式与绕过局域网配置要点。

### 2. macOS 客户端
- [Mac 机场客户端使用指南](/clients/macos/)：Apple Silicon（M 系列）与 Intel Mac 选型建议。
- [Clash Verge Rev Mac 教程](/clients/macos/clash-verge-rev-mac)：免费开源、免费支持 TUN 增强模式。
- [macOS 订阅导入与 Stash 指南](/clients/macos/stash-mac)：与 iOS iCloud 配置同步的原生体验方案。
- [sing-box Mac 配置方法](/clients/macos/sing-box-mac)：原生 Apple 客户端与命令行内核部署。

### 3. Android 客户端
- [安卓机场客户端选择指南](/clients/android/)：省电策略、后台保活与分应用代理说明。
- [v2rayNG 订阅导入教程](/clients/android/v2rayng)：轻量稳定、通用订阅一键导入。
- [Clash Meta / FlClash 安卓教程](/clients/android/clash-meta)：完整兼容机场 Clash YAML 规则集。
- [sing-box 安卓配置指南](/clients/android/sing-box-android)：适合需要 Hysteria2/TUIC 与多端统一 JSON 配置的用户。

### 4. iOS 客户端
- [iOS / iPhone 机场客户端指南](/clients/ios/)：美区 Apple ID 准备、三款主流付费软件对比。
- [Shadowrocket 小火箭教程](/clients/ios/shadowrocket)：性价比最高、几乎所有机场一键适配。
- [Quantumult X 使用指南](/clients/ios/quantumult-x)：擅长分流、重写（Rewrite）与脚本扩展。
- [Stash 订阅导入教程](/clients/ios/stash)：原生兼容 Clash 规则语法，桌面到手机零迁移成本。

### 5. Linux 客户端
- [Linux 机场使用指南](/clients/linux/)：桌面发行版与无头服务器（Headless Server）的代理部署差异。
- [sing-box Linux 客户端配置](/clients/linux/sing-box)：systemd 服务化运行与 TUN 路由接管。
- [Mihomo / Clash Linux 配置](/clients/linux/mihomo-linux)：配合 Web 面板（Metacubexd / Yacd）远程管理节点。
- [Ubuntu 网络代理使用指南](/clients/linux/ubuntu-proxy)：GNOME 系统代理、终端环境变量与 apt/docker 代理设置。

## 三、核心生态与排错延伸阅读

- 想理清 Clash 原版、Clash.Meta（Mihomo）与各类 GUI 的关系，请阅读 [Clash 生态客户端中心](/clients/clash)。
- 导入订阅时遇到解析报错、节点为空或无法更新，请查阅 [机场订阅怎么导入全攻略](/guides/subscription-import) 与 [机场订阅失效怎么办？排查指南](/guides/subscription-failed)。
- 尚未选购订阅服务？可先查看 [2026—2027 机场推荐排行榜](/ranking/) 与 [全部机场数据库](/airport/)。
