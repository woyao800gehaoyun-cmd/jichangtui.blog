---
title: Clash Verge Rev Mac 使用教程：M 系列/Intel 安装、订阅与增强模式
seoTitle: Clash Verge Rev Mac 教程：macOS 安装、绕过安全拦截与机场订阅配置
description: 面向 macOS 用户的 Clash Verge Rev 详细配置指南，覆盖 Apple Silicon 与 Intel 安装包选择、Gatekeeper 安全放行、Clash 订阅导入、系统代理与 TUN 增强模式设置及常见排错。
date: 2026-12-19
updatedAt: 2026-12-19
schemaType: SoftwareApplication
appName: Clash Verge Rev (macOS)
operatingSystem: macOS
---

# Clash Verge Rev Mac 使用教程：M 系列/Intel 安装、订阅与增强模式

> **版本与核对声明**：资料核对日期：2026-12-19，具体版本号以官方 GitHub Release 或 App Store 实时页面为准。

## 软件定位

**Clash Verge Rev for macOS** 是一款免费开源、基于 Tauri 与 **Mihomo（Clash.Meta）** 内核的桌面代理客户端。它在 macOS 上提供了完整的 Clash YAML 订阅解析、可视化策略组切换以及免费可用的 TUN 虚拟网卡模式，是预算敏感用户与跨平台办公用户的首选方案。

## 支持平台

- **macOS（Apple Silicon `aarch64` / Intel `x64`）**
- 同时覆盖 [Windows](/clients/windows/clash-verge-rev) 与 Linux 桌面端。

## 适用场景

- MacBook / iMac 日常科研检索、开发者访问 GitHub/Homebrew/npm、跨境远程办公。
- 同时使用 Windows 台式机与 Mac 笔记本，希望两端界面和操作逻辑完全一致的用户。
- 需要免费使用 TUN 模式接管终端（Terminal / iTerm2）与独立应用流量的用户。

## 安装前准备

1. 点击屏幕左上角苹果图标 ->“关于本机”，确认芯片类型是 **Apple M 系列**（下载 `aarch64.dmg`）还是 **Intel**（下载 `x64.dmg`）。
2. 从机场后台复制 **Clash / Clash.Meta 专用订阅链接**。
3. 关闭此前正在运行的其他代理软件（如 ClashX、Surge、Stash）的系统代理与增强模式。

## 操作步骤

1. **下载并拖入应用程序**：从 Clash Verge Rev 官方 GitHub Releases 下载对应架构的 `.dmg` 文件，双击挂载后将图标拖入 `Applications`（应用程序）文件夹。
2. **首次启动与安全放行**：
   - 若 macOS 提示“无法验证开发者”或“已损坏，无法打开”，先核实文件确为官方仓库下载；
   - 打开 **终端（Terminal）** 执行以下命令解除隔离标记：
     ```bash
     sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"
     ```
   - 再次双击即可正常启动。
3. **导入机场订阅**：
   - 进入左侧 **订阅（Profiles）** 页面；
   - 粘贴机场 Clash 订阅地址并点击 **导入（Import）**；
   - 点击新生成的配置卡片使其处于选中激活状态。
4. **选定模式与节点**：
   - 切换至 **代理（Proxies）**，确认顶部模式为 **规则（Rule）**；
   - 在节点组中选择“自动选择”或测速后延迟较低的节点。
5. **开启系统代理**：
   - 进入 **设置（Settings）**，打开 **系统代理（System Proxy）** 开关；
   - 顶部菜单栏图标状态变化后，打开 Safari 或 Chrome 测试海外站点连通性。

## 配置说明

- **TUN 模式（接管终端与全系统流量）**：
  - 在设置中先点击授权 **服务模式（Service Mode）**（会弹窗要求输入开机密码或指纹），随后打开 **TUN 模式**；
  - 开启 TUN 后，`brew`、`git`、`curl` 以及不遵循系统代理的桌面软件均可自动按规则分流。
- **终端临时代理（不开 TUN 时）**：
  在 Zsh 终端中可执行（假设本地混合端口为 `7897`）：
  ```bash
  export https_proxy=http://127.0.0.1:7897 http_proxy=http://127.0.0.1:7897 all_proxy=socks5://127.0.0.1:7897
  ```
- **订阅自动更新**：右键订阅卡片 -> 编辑信息，设置自动更新间隔（推荐 1440 分钟 / 每天一次）。

## 常见错误

1. **下错架构包导致闪退或性能偏低**：M 系列 Mac 误装 `x64` 会通过 Rosetta 转译运行，建议直接安装原生 `aarch64` 版本。
2. **关闭软件后 Safari/Chrome 断网**：强制杀进程（`Cmd+Option+Esc`）会导致系统网络设置中的 HTTP/HTTPS 代理未自动清除。前往“系统设置 -> 网络 -> 当前 Wi-Fi 详情 -> 代理”手动关闭勾选即可恢复。
3. **macOS 系统更新后 TUN 模式突然失效**：系统大版本升级有时会重置内核授权或后台服务权限，重新在设置中卸载并重装一次 Service Mode 即可。

## 故障排查

- **提示无法获取订阅**：检查系统网络代理是否处于残留开启状态，或参考 [机场订阅失效怎么办？排查指南](/guides/subscription-failed)。
- **AirDrop / 局域网打印机 / 随航受影响**：开启 TUN 模式时确保配置中已放行局域网网段（`192.168.0.0/16`、`10.0.0.0/8`、本地 `.local` 域名），临时排查可先关闭 TUN 仅保留系统代理。
- 更多排查流程见 [机场节点连接失败排查手册](/knowledge/connection-troubleshooting)。

## FAQ

**Q1：Clash Verge Rev 和老牌的 ClashX / ClashX Pro 有什么区别？**
原版 ClashX 与 ClashX Pro 已长期停更且不支持 Mihomo 新协议（如 VLESS Reality、Hysteria2）；Clash Verge Rev 持续更新且免费提供 TUN 增强模式。

**Q2：Mac 盒盖休眠再唤醒后需要重启客户端吗？**
正常情况下无需重启；若网络环境从公司 Wi-Fi 切换到家庭 Wi-Fi 出现短暂卡顿，点击菜单栏重新测速或重载配置即可恢复。

**Q3：能不能同时装 Stash 和 Clash Verge Rev？**
可以同时安装作为备份，但同一时间只能开启其中一款的系统代理或 TUN 模式。

## 关联机场选择指南

配置好 Clash Verge Rev Mac 后，可结合自身月流量与计费偏好挑选服务商：
- 查看综合推荐榜：[2026—2027 机场推荐排行榜](/ranking/)
- 对比各家套餐与价格：[全部机场数据库](/airport/)
- 查看更多 Mac 客户端对比：[Mac 机场客户端使用指南](/clients/macos/)
