---
title: Clash Verge Rev Windows 完整使用教程：安装、订阅导入与 TUN 配置
seoTitle: Clash Verge Rev Windows 教程：下载安装、机场订阅导入与分流设置
description: 详尽的 Windows 平台 Clash Verge Rev 使用指南，涵盖软件定位、安装前准备、Mihomo 内核配置、机场订阅导入、系统代理与 TUN 服务模式设置及常见故障排查。
date: 2026-12-19
updatedAt: 2026-12-19
schemaType: SoftwareApplication
appName: Clash Verge Rev
operatingSystem: Windows 10, Windows 11
---

# Clash Verge Rev Windows 完整使用教程：安装、订阅导入与 TUN 配置

> **版本与核对声明**：资料核对日期：2026-12-19，具体版本号以官方 GitHub Release 或 App Store 实时页面为准。

## 软件定位

**Clash Verge Rev** 是基于 Tauri 框架构建、内置 **Mihomo（Clash.Meta）** 核心的开源跨平台代理客户端，也是目前 Windows 平台上公认最主流的 Clash for Windows 继任者。它兼具轻量资源占用、现代图形界面与完整的现代代理协议支持。

## 支持平台

- **Windows 10 / Windows 11**（支持 `x64` 与 `arm64` 架构，提供 `.exe` 安装包与便携压缩包）
- 同时原生支持 [macOS](/clients/macos/clash-verge-rev-mac) 与 Linux 桌面环境。

## 适用场景

- Windows 日常网页浏览、科研查资料、远程办公与 AI 工具访问。
- 需要导入机场 Clash YAML 订阅并自动执行国内外分流的个人用户。
- 需要通过 TUN 虚拟网卡让 Git、WSL2、Python/Node 包管理器或独立桌面客户端走代理的开发者。

## 安装前准备

1. 确认系统为 Windows 10 1809 及以上或 Windows 11，且已安装 WebView2 运行时（Windows 11 默认自带）。
2. 提前卸载或彻底关闭旧版代理软件（如 Clash for Windows、v2rayN），防止默认混合端口（如 `7897`）冲突。
3. 登录已购买的机场后台，复制 **Clash / Clash.Meta 订阅链接**。

## 操作步骤

1. **获取官方安装包**：前往 Clash Verge Rev 官方 GitHub Release 页面，根据 CPU 架构选择 `x64-setup.exe`（主流 Intel/AMD 电脑）或 `arm64-setup.exe`。
2. **完成安装与启动**：双击安装包按向导完成安装；若 Windows Defender SmartScreen 弹出未知发布者提示，核对来自官方仓库后点击“更多信息 -> 仍要运行”。
3. **导入机场订阅**：
   - 点击左侧导航栏的 **订阅（Profiles）**；
   - 将机场 Clash 订阅链接粘贴到顶部输入框，点击 **导入（Import）**；
   - 导入成功后，点击新生成的订阅卡片使其高亮激活。
4. **选择代理节点与模式**：
   - 切换至左侧 **代理（Proxies）** 页面；
   - 顶部代理模式保持默认的 **规则（Rule）**；
   - 在策略组中选择“自动选择”或手动点击某个延迟较低的节点（可点击测速图标测试连通性）。
5. **开启代理开关**：
   - 进入左侧 **设置（Settings）** 页面；
   - 打开 **系统代理（System Proxy）** 开关即可让浏览器和遵循系统代理的应用开始工作。

## 配置说明

- **混合端口（Mixed Port）**：默认监听本机端口（常见为 `7897`，可在设置中查看或修改），同时提供 HTTP 与 SOCKS5 代理协议。
- **服务模式（Service Mode）与 TUN 模式**：
  - 若需要接管终端命令行、游戏或不支持系统代理的软件，先在设置中安装并启用 **服务模式（Service Mode）**（会触发一次 UAC 管理员授权）；
  - 随后打开 **TUN 模式** 开关。普通浏览器上网仅需系统代理，无需常驻开启 TUN。
- **订阅自动更新**：右键点击已导入的订阅卡片 -> 编辑信息 -> 设置更新间隔（如 `1440` 分钟，即每 24 小时自动拉取一次最新节点）。
- **开机自启与静默启动**：可在设置页开启“开机自启”与“静默启动”，减少每次开机手动操作的繁琐。

## 常见错误

1. **导入订阅时报错 `Failed to fetch` 或 `timeout`**：通常是本地网络无法直接访问机场默认订阅域，或系统里残留了无效的旧代理端口。可先确认“系统代理”处于关闭状态再重试导入。
2. **导入提示 YAML 语法错误**：检查是否误复制了通用 Base64 订阅链接或网页登录链接，而非 Clash 专用订阅链接。
3. **开启 TUN 模式失败或开关自动弹回**：未安装服务模式、未以管理员权限授权，或系统内存在其他 VPN 客户端的虚拟网卡冲突。

## 故障排查

- **开启代理后所有网页打不开**：
  1. 检查顶部模式是否为 `Rule`，以及对应策略组是否误选了 `REJECT` 或已失效节点；
  2. 点击测速图标，若所有节点均为超时，检查电脑系统时间是否与北京时间同步；
  3. 临时关闭系统防火墙或第三方安全卫士测试是否拦截了 `mihomo.exe`。
- **国内网站变慢**：确认处于 **规则（Rule）** 模式而非 **全局（Global）** 模式，且在系统代理绕过列表（System Proxy Bypass）中保留了局域网与本地地址。
- 更多通用排错思路请参考 [机场节点连接失败排查手册](/knowledge/connection-troubleshooting) 与 [Windows 订阅配置与分流](/clients/windows/subscription-guide)。

## FAQ

**Q1：Clash Verge Rev 和早年的 Clash Verge 有什么区别？**
原版 Clash Verge 已停止更新，Clash Verge Rev 是社区接手并持续演进的分支，修复了大量高版本 Windows 兼容性问题并持续同步最新 Mihomo 内核。

**Q2：系统代理和 TUN 模式需要同时打开吗？**
一般不需要。日常浏览网页只需开启 **系统代理**；当开启 **TUN 模式** 时，所有三层网络流量都会被虚拟网卡接管，此时关闭系统代理反而能减少部分应用的重复代理冲突。

**Q3：更新订阅后我之前选好的节点会变吗？**
若订阅配置未更改策略组名称，客户端通常会记住上次选择；若机场重构了节点命名，重新在代理页选择一次即可。

## 关联机场选择指南

想为 Clash Verge Rev 挑选稳定兼容 Clash/Mihomo 订阅的机场，可以参考本站核验数据：
- 查看综合榜单与推荐理由：[2026—2027 机场推荐排行榜](/ranking/)
- 对比六家初始收录品牌的套餐与价格：[全部机场数据库](/airport/)
- 不确定买月付还是年付？阅读 [机场月付还是年付更划算？](/guides/monthly-vs-yearly)
