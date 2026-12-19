---
title: Stash iOS 订阅导入教程：原生 Clash 规则体验与多端同步
seoTitle: Stash iOS 使用教程：iPhone 导入机场 Clash 订阅、策略组与覆写配置
description: 详细的 iOS / iPadOS 平台 Stash 代理客户端使用教程，涵盖软件定位、机场 Clash YAML 订阅一键导入、策略组管理、覆写规则、iCloud 同步及常见排错。
date: 2026-12-19
updatedAt: 2026-12-19
schemaType: SoftwareApplication
appName: Stash (iOS)
operatingSystem: iOS, iPadOS
---

# Stash iOS 订阅导入教程：原生 Clash 规则体验与多端同步

> **版本与核对声明**：资料核对日期：2026-12-19，具体版本号以官方 GitHub Release 或 App Store 实时页面为准。

## 软件定位

**Stash** 是 iOS 与 iPadOS 平台上原生兼容 **Clash（含 Mihomo 扩展）配置规范**的现代付费代理客户端。它把桌面端 Clash 成熟的 YAML 规则分流、策略组体系原封不动地带到了 iPhone 上，并针对苹果生态深度优化了界面交互、网络诊断面板与 iCloud 同步能力。

## 支持平台

- **iOS / iPadOS**（需通过非中国大陆区 App Store 买断下载；同时有配套的 [Stash for macOS](/clients/macos/stash-mac)）。

## 适用场景

- 电脑端使用 [Clash Verge Rev](/clients/windows/clash-verge-rev) 或 [Stash Mac](/clients/macos/stash-mac)，希望手机端直接导入同一份机场 Clash 订阅、零学习成本上手的用户。
- 不想自己拼装分流规则，希望机场下发的“流媒体”“AI 服务”“自动选择”“故障转移”策略组开箱即用的用户。
- 需要查看实时流量图表、请求日志以及使用覆写（Override）微调域名的苹果用户。

## 安装前准备

1. 使用个人专属的非国区 Apple ID 在 App Store 完成 Stash 的下载。
2. 登录机场用户面板，复制 **Clash / Stash 专用订阅链接**。
3. 确认 iPhone 系统时间设置为自动同步。

## 操作步骤

1. **导入机场 Clash 订阅**：
   - 打开 Stash，点击主界面顶部的 **配置文件（配置名称栏）** 进入配置管理页；
   - 点击 **从 URL 下载（Download from URL）**；
   - 粘贴机场的 Clash 订阅链接，点击下载并等待解析完成。
2. **选中并激活配置**：在配置文件列表中点击刚下载的订阅，确保右侧出现勾选标记。
3. **核对出站模式与策略组**：
   - 返回主界面，确认 **出站模式** 为 **规则模式（Rule）**；
   - 进入 **策略组** 页面，点击测速按钮，选择“自动选择”或手动挑选延迟较低的地区节点。
4. **启动代理**：
   - 返回首页点击 **启动** 开关；
   - 首次启动同意 iOS 添加 VPN 配置授权，状态栏出现 `VPN` 图标即开始工作。

## 配置说明

- **自动更新订阅**：在配置文件列表中点击对应订阅右侧的 `i`（信息）按钮，设置合适的更新间隔（如每 24 小时），机场维护节点后即可自动拉取。
- **覆写（Override）机制**：如果想把某个特定公司域名强制直连，或者让某个海外站点强制走日本节点，只需在 Stash 的 **覆写** 中添加简单规则，无需改动机场原始订阅，更新订阅后依然生效。
- **与 Mac 端 iCloud 同步**：在 Stash 设置中开启 iCloud 同步，可将配置文件与覆写规则同步至 [Stash Mac](/clients/macos/stash-mac)。

## 常见错误

1. **导入时报错 YAML 格式无效**：确认复制的是机场的 **Clash 订阅链接**而非通用 Base64 链接或官网首页链接。
2. **开启后国内 App 加载缓慢**：检查首页出站模式是否误切成了 `全局代理（Global）`，切换回 `规则模式（Rule）` 即可。
3. **下载订阅提示网络超时**：先关闭 Stash 主开关在直连状态下重试；若本地网络屏蔽了机场默认订阅域名，请向机场获取备用订阅地址。

## 故障排查

- **某个网页打不开但其他网页正常**：打开 Stash 底部 **请求（Requests）** 标签页，搜索该域名查看命中的规则与节点状态，快速判断是节点故障还是规则误判。
- **更新订阅失败**：参考 [机场订阅失效怎么办？排查指南](/guides/subscription-failed)。
- 更多断连排查步骤请见 [机场节点连接失败排查手册](/knowledge/connection-troubleshooting)。

## FAQ

**Q1：Stash 和 Shadowrocket 在 iPhone 上应该怎么选？**
如果预算有限且机场主要用通用订阅，选 [Shadowrocket 小火箭](/clients/ios/shadowrocket)；如果你喜欢 Clash 策略组的开箱即用体验、追求精致原生 UI 或有 Mac 联动需求，选 Stash 体验更顺手。

**Q2：Stash 支持 VLESS Reality、Hysteria2 这些新协议吗？**
Stash 持续跟进现代主流代理协议支持（具体支持清单与版本特性请以官方 App Store 更新日志实时页面为准）。

**Q3：切换 Wi-Fi 和 5G 网络时 Stash 会断流吗？**
Stash 基于 iOS 原生 Network Extension 构建，正常网络切换会自动重连；如偶遇短暂停滞，重新测速或轻点开关重启即可。

## 关联机场选择指南

为 Stash 选择原生提供规范 Clash YAML 订阅的机场，可大幅减少后期维护成本：
- 查看综合推荐榜：[2026—2027 机场推荐排行榜](/ranking/)
- 浏览全部核验品牌档案：[全部机场数据库](/airport/)
- 查看 Clash 全平台生态介绍：[Clash 生态客户端中心](/clients/clash)
