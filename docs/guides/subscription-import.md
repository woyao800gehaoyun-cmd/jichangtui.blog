---
title: 机场订阅怎么导入全攻略：Clash、V2Ray 通用与 sing-box 格式对照
seoTitle: 机场订阅怎么导入？Windows/Mac/Android/iOS/Linux 全平台导入攻略
description: 一篇搞懂机场订阅链接的三种主流格式（Clash YAML、通用 Base64、sing-box JSON），提供全平台客户端对应导入步骤与防错清单。
date: 2026-12-19
updatedAt: 2026-12-19
---

# 机场订阅怎么导入全攻略：Clash、V2Ray 通用与 sing-box 格式对照

购买机场套餐后，用户在后台拿到的是一条以 `https://` 开头的**订阅链接（Subscription URL）**。超过一半的新手导入报错，原因都只有一个：**把一种格式的订阅链接贴进了要求另一种格式的客户端里**。

## 一、先认清三种主流订阅格式与客户端对应表

| 订阅格式 | 文件特征 | 适配客户端 |
| :--- | :--- | :--- |
| **Clash / Mihomo 订阅** | YAML 文本，内含节点、策略组与完整分流规则 | [Clash Verge Rev (Win)](/clients/windows/clash-verge-rev)、[Clash Verge Rev (Mac)](/clients/macos/clash-verge-rev-mac)、[Stash (Mac)](/clients/macos/stash-mac)、[Stash (iOS)](/clients/ios/stash)、[FlClash / Clash Meta (Android)](/clients/android/clash-meta)、[Mihomo (Linux)](/clients/linux/mihomo-linux) |
| **通用订阅（V2Ray / Base64）** | Base64 编码的节点链接列表（`ss://`、`vmess://`、`vless://`、`trojan://` 等） | [v2rayN (Win)](/clients/windows/v2rayn)、[v2rayNG (Android)](/clients/android/v2rayng)、[Shadowrocket (iOS)](/clients/ios/shadowrocket) |
| **sing-box 订阅** | 结构化 JSON 配置文件 | [sing-box (Mac)](/clients/macos/sing-box-mac)、[sing-box (Android)](/clients/android/sing-box-android)、[sing-box (Linux)](/clients/linux/sing-box) |

> **小提示**：现代机场面板（如 V2Board / Xboard 等）大多已经支持 **自动识别客户端 User-Agent（自适应订阅）**——也就是只给一条通用链接，当你用 Clash Verge Rev 拉取时它自动返回 YAML，当你用 Shadowrocket 拉取时它自动返回节点列表。但如果在命令行用 `curl` 拉取，或面板明确分开了按钮，仍需按上表精准选择。

## 二、五大平台快速导入入口

1. **Windows**：
   - 使用 Clash Verge Rev：左侧 **订阅 -> 粘贴链接 -> 导入 -> 选中卡片 -> 设置中打开系统代理**。详见 [Clash Verge Rev 完整教程](/clients/windows/clash-verge-rev)。
   - 使用 v2rayN：**订阅分组 -> 订阅分组设置 -> 添加 -> 更新全部订阅（不通过代理）-> 设为活动服务器 -> 自动配置系统代理**。详见 [v2rayN 订阅导入教程](/clients/windows/v2rayn)。
2. **macOS**：
   - Clash Verge Rev Mac 与 Windows 步骤一致，详见 [Clash Verge Rev Mac 教程](/clients/macos/clash-verge-rev-mac)；
   - Stash 用户在 **配置文件 -> 从 URL 下载** 导入，详见 [Stash Mac 指南](/clients/macos/stash-mac)。
3. **Android**：
   - v2rayNG：左上角菜单 -> **订阅分组设置 -> `+` 号保存 -> 返回主界面点右上角更新订阅**。详见 [v2rayNG 教程](/clients/android/v2rayng)。
   - FlClash / Clash Meta：**配置 -> `+` 号 -> 从 URL 导入 -> 激活卡片 -> 返回主页启动**。详见 [Clash Meta 安卓教程](/clients/android/clash-meta)。
4. **iOS / iPadOS**：
   - Shadowrocket：直接用 Safari 点击机场面板“一键导入 Shadowrocket”，或手动点右上角 `+` -> 类型改为 `Subscribe` -> 填 URL。详见 [Shadowrocket 教程](/clients/ios/shadowrocket)。
   - Stash：顶部配置文件 -> 从 URL 下载 -> 选中并启动。详见 [Stash iOS 教程](/clients/ios/stash)。
5. **Linux**：
   - 使用 `curl -L -A "clash-verge" -o config.yaml "订阅链接"` 下载后配合 `mihomo -t` 或 `sing-box check` 校验。详见 [Mihomo Linux 配置](/clients/linux/mihomo-linux) 与 [sing-box Linux 配置](/clients/linux/sing-box)。

## 三、导入时的 4 条关键安全与防错习惯

1. **首次导入请先关闭旧代理**：如果设备上原本开着已失效的代理端口，新客户端尝试走失效代理去拉取订阅必然超时。
2. **复制完整链接，不带前后空格或中文**：从微信/聊天工具转传订阅链接时，注意不要误把“点击复制：”等前缀汉字一起粘进 URL 框。
3. **导入后立即设置自动更新**：建议将自动更新间隔设为 24 小时，机场更换入口 IP 时无需手动折腾。详见 [Clash 机场订阅更新与规则维护](/knowledge/clash-subscription-update)。
4. **切勿使用来路不明的在线第三方“订阅转换网站”**：把含个人鉴权 Token 的原始订阅链接交给陌生在线后端，存在订阅被记录窃取的风险；优先使用机场官方自带的订阅格式输出。

## 四、导入失败怎么办？

如果提示 `timeout`、`403`、`YAML parse error` 或导入后 0 节点，请直接按步骤对照 [机场订阅失效怎么办？排查指南](/guides/subscription-failed) 定位。尚未选购机场可查看 [2026—2027 机场推荐排行榜](/ranking/) 与 [全部机场数据库](/airport/)。
