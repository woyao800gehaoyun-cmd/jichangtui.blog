---
title: macOS 订阅导入与 Stash Mac 使用指南：原生体验与 iCloud 同步
seoTitle: Stash Mac 使用教程：macOS 机场订阅导入、分流规则与 iCloud 同步配置
description: 详细介绍 macOS 平台付费原生客户端 Stash 的软件定位、机场 Clash 订阅导入步骤、增强模式配置、与 iOS 设备 iCloud 同步技巧及常见问题排查。
date: 2026-12-19
updatedAt: 2026-12-19
schemaType: SoftwareApplication
appName: Stash for macOS
operatingSystem: macOS
---

# macOS 订阅导入与 Stash Mac 使用指南：原生体验与 iCloud 同步

> **版本与核对声明**：资料核对日期：2026-12-19，具体版本号以官方 GitHub Release 或 App Store 实时页面为准。

## 软件定位

**Stash for macOS** 是一款专为苹果生态打造的原生网络调试与代理客户端，完整兼容 **Clash YAML 配置语法**，并支持现代主流代理协议与 HTTP/HTTPS 抓包重写（Rewrite / Script）。与跨平台开源客户端相比，Stash 的优势在于极佳的 macOS 原生 UI 质感、系统级 Network Extension 稳定性以及与 [iOS 端 Stash](/clients/ios/stash) 的 iCloud 无缝同步。

## 支持平台

- **macOS**（支持 Apple Silicon 与 Intel，通过官方渠道或外区 App Store 获取；注意 macOS 版与 iOS 版通常分开授权或按官方商店政策计费，购买前请核对当前官方说明）。

## 适用场景

- 深度苹果生态用户，希望在 iPhone、iPad 与 Mac 之间通过 iCloud 自动同步机场订阅、策略组与分流覆写规则。
- 偏爱 macOS 原生菜单栏交互、低功耗后台常驻的办公与设计人群。
- 需要偶尔使用请求重写（Rewrite）、脚本调试或可视化流量仪表盘的进阶用户。

## 安装前准备

1. 通过官方渠道完成 Stash for macOS 的下载与授权激活。
2. 登录机场用户中心，复制 **Clash 专用订阅链接**。
3. 如需开启 iCloud 同步，确保 Mac 与 iOS 设备登录了同一个主 Apple ID 并已开启 iCloud Drive。

## 操作步骤

1. **启动并授予网络权限**：首次打开 Stash 时，系统会提示添加 VPN / Network Extension 配置，点击“允许”并输入开机密码授权。
2. **导入机场订阅**：
   - 打开 Stash 主界面，进入 **配置文件（Profiles）** 标签页；
   - 点击右上角添加按钮，选择 **从 URL 下载**；
   - 粘贴机场提供的 Clash 订阅链接，填写便于识别的名称并保存。
3. **激活配置**：在配置文件列表中选中刚刚导入的订阅，确认解析无报错。
4. **选择出站模式与节点**：
   - 出站模式保持默认的 **规则模式（Rule）**；
   - 在策略组列表中点击测速，选择延迟较低、负载正常的地区节点或保留“自动选择”。
5. **启动代理接管**：打开顶部总开关（可按需启用系统代理或增强模式），点击顶部菜单栏 Stash 图标即可随时查看实时网速与连接状态。

## 配置说明

- **增强模式（Enhanced Mode）**：利用 macOS 原生虚拟网卡接管系统内所有符合条件的流量（含终端、不支持系统代理的软件），比传统手动配置环境变量更省心。
- **覆写（Override）功能**：在不修改机场原始订阅的前提下，可通过覆写文件为特定域名强制指定直连（`DIRECT`）或特定地区节点（如开发文档、AI 工具），且订阅更新后覆写规则依然保留。
- **自动更新间隔**：在配置文件详情中开启定时自动更新，确保机场更换中转入口或新增节点后能够自动同步。

## 常见错误

1. **导入后提示配置解析错误**：检查复制的是否为 Clash YAML 链接；若机场订阅中含有不规范缩进或已废弃字段，可联系机场更新订阅模板，或在 Stash 报错行定位具体字段。
2. **iCloud 同步后节点选中的是旧配置**：多设备同步偶尔存在延迟，修改配置后稍等片刻并在另一端下拉刷新配置文件即可。
3. **开启增强模式后本地开发端口或公司内网不通**：在 Stash 的绕过设置（Skip Proxy）中检查是否已排除局域网 IP 段及公司内网域名。

## 故障排查

- **显示已连接但网页无法打开**：打开 Stash 的 **请求记录（Requests）** 面板，查看目标域名命中的是哪一条规则与哪一个节点；若节点显示连接超时，切换备用节点并测试。
- **订阅拉取失败**：可先关闭代理总开关直连拉取，或参考 [机场订阅失效怎么办？排查指南](/guides/subscription-failed)。
- 更多通用排错请见 [机场节点连接失败排查手册](/knowledge/connection-troubleshooting)。

## FAQ

**Q1：Stash Mac 是免费的吗？和 Clash Verge Rev 怎么选？**
Stash 属于付费商业软件，胜在苹果原生交互、系统融合度与 iOS iCloud 同步；如果希望完全免费开源，推荐直接使用 [Clash Verge Rev Mac](/clients/macos/clash-verge-rev-mac)。

**Q2：机场标注支持 Clash 订阅，就一定能直接导入 Stash 吗？**
绝大多数标准 Clash / Mihomo 订阅均可直接导入 Stash；极少数仅针对特定内核私有扩展参数的订阅可能需要微调或使用机场提供的 Stash 专属参数链接。

**Q3：Stash 能否导入通用 V2Ray Base64 订阅？**
Stash 以 Clash YAML 为核心格式，若机场仅提供通用 Base64 订阅，建议在机场面板查看是否支持一键转换为 Clash 格式，或在 Mac 上配合 [sing-box Mac](/clients/macos/sing-box-mac) 使用。

## 关联机场选择指南

搭配支持标准 Clash 订阅的机场，能让 Stash 在 Mac 与 iOS 上发挥最大效率：
- 查看综合推荐榜：[2026—2027 机场推荐排行榜](/ranking/)
- 浏览全部已收录品牌及套餐：[全部机场数据库](/airport/)
- 查看 iOS 端联动教程：[Stash iOS 订阅导入教程](/clients/ios/stash)
