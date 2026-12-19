---
title: 代理协议与内核专题总览：SS、Trojan、VLESS、Hysteria2 与 sing-box 全解析
seoTitle: 2026—2027代理协议与内核专题：SS/V2Ray/Trojan/VLESS/Hysteria2/TUIC/sing-box
description: 系统梳理 2026—2027 年主流代理协议与代理内核的技术架构、加密与传输层设计、客户端兼容性及选型方法，涵盖 Shadowsocks、SSR、V2Ray、VMess、VLESS、Trojan、Hysteria2、TUIC、sing-box 与 Mihomo。
date: 2026-12-19
updatedAt: 2026-12-19
---

# 代理协议与内核专题总览

> **先说大白话结论**：买机场、用代理，真正决定你刷油管卡不卡、看代码文档顺不顺、手机切 5G 掉不掉线的，其实是两件完全不同的事——**底层物理线路**（直连、国内中转、BGP 还是 IEPL/IPLC 专线）和**代理协议与客户端内核**。线路就像你走的是乡间小路还是双向八车道的高速公路，协议就像你在路上开的是小排量代步车、伪装成普通厢式货车的专线车，还是专门跑烂路的越野车；而客户端内核（比如 Mihomo、sing-box、Xray）则是能把这些车都开起来的“老司机”。这篇总览不玩虚的参数堆砌，也不替任何机场吹嘘没公开的技术栈，只用普通买家听得懂的语言，把 2026—2027 年你能见到的所有主流协议、内核和客户端关系一次讲透。

## 一、普通用户为什么总被“协议名词”绕晕？

逛机场评测或者看教程的时候，满屏幕都是 SS、SSR、V2Ray、VMess、VLESS、Trojan、Hysteria2、TUIC、Reality、Mihomo、sing-box……新手最容易犯的两个错误，几乎人人都踩过坑：

第一个误区，是把**“协议”当成“速度保证”**。经常有人问：“听说 Hysteria2 很快，是不是买个支持 Hy2 的机场就稳了？”或者“这家机场还在用 SS，是不是很落后、很容易被封？”其实完全不是这么回事。很多老牌专线机场（IEPL/IPLC）至今主力节点都是 Shadowsocks（AEAD 或 SS 2022），照样晚高峰跑满千兆、稳如老狗；反过来，有些超低价海外直连机场哪怕给你上了最新潮的 VLESS Reality 或 Hysteria2，晚高峰国际出口堵成停车场，照样打开个谷歌都要转圈。

第二个误区，是把**“平台/内核”和“具体协议”混为一谈**。最典型的就是“V2Ray 协议”这个叫法——严格来说根本没有叫“V2Ray”的传输协议，V2Ray 是一个模块化代理平台，它下面跑的具体协议叫 VMess 或 VLESS；同样，Clash 和 sing-box 也不是协议，而是运行在你电脑或手机上的**客户端内核**，负责把机场下发的 SS、Trojan、VLESS、Hysteria2 节点统一接管起来，再按照分流规则决定国内网站直连、海外流量走代理。

弄清这两个概念之后，再看下面这张 2026—2027 年主流代理协议全景表，你会瞬间觉得清爽很多：

| 协议 / 框架 | 底层传输 | 加密与伪装思路 | 2026—2027 真实生态状态 | 最适合什么场景 |
| :--- | :--- | :--- | :--- | :--- |
| **[Shadowsocks (SS)](/protocols/shadowsocks)** | TCP / UDP | AEAD / Shadowsocks 2022 轻量对称加密 | 商业中转与专线机场的绝对主力 | 国内中转、BGP、IEPL/IPLC 专线，追求低耗电、高吞吐、全设备通吃 |
| **[SSR (ShadowsocksR)](/protocols/ssr)** | TCP / UDP | 早期流加密 + 自定义静态混淆插件 | **停更多年，已进入淘汰尾声** | 仅剩极少数历史遗留节点，普通用户建议直接远离并迁移 |
| **[VMess](/protocols/vmess)** | TCP / WS / gRPC 等 | UUID 身份验证 + UTC 时间戳动态认证 | 存量老机场仍常见，新部署已大幅减少 | 兼容老客户端、搭配 WS+TLS 套 CDN 应急的保守场景 |
| **[VLESS](/protocols/vless)** | TCP / WS / gRPC / Vision | 去掉协议层冗余加密，全权交给 TLS 1.3 或 XTLS Reality | **当前直连与现代框架的头号主力** | 公网直连抗主动探测、免域名免证书部署、现代机场高性能节点 |
| **[Trojan](/protocols/trojan)** | TCP (TLS) | 直接伪装成最普通的 HTTPS 网页流量 + 真实站点回落 | 极度成熟稳健，新老客户端几乎零门槛 | 跨平台多设备日常主力、不爱折腾前沿参数、中转直连两相宜 |
| **[Hysteria2](/protocols/hysteria2)** | UDP (QUIC) | 基于 QUIC + Brutal 暴力发包拥塞控制 + HTTP/3 伪装 | **弱网与高丢包直连链路的救星** | 跨国直连高丢包、晚高峰 TCP 跑不动、移动弱网环境（但怕运营商限速 UDP） |
| **[TUIC](/protocols/tuic)** | UDP (QUIC) | 标准 QUIC + 0-RTT 握手 + BBR 温和拥塞控制 | 现代轻量新秀，sing-box 与 Mihomo 原生支持 | 追求极低首包延迟、对 UDP 友好的宽带环境、不喜欢 Brutal 激进发包的场景 |

> **配合阅读建议**：协议只是半壁江山，想搞懂另一半“物理线路”到底怎么决定延迟和晚高峰稳不稳，可以顺手看一眼 [机场线路总览](/routes/) 和 [机场线路如何选择](/routes/route-selection)。

## 二、老用户视角：不同协议在手机和电脑上的真实体感差异

技术文档总喜欢讲一大堆密码学名词，但对普通消费者来说，你真正在意的其实是日常点开 App、刷视频、切 Wi-Fi/5G 时的“手感”。把几种主流协议放到真实生活场景里对比，差别其实非常直观：

### 1. 为什么在手机上，SS 和 Trojan 往往感觉最“轻快省电”？
智能手机的处理器虽然越来越强，但电池和散热永远是紧箍咒。如果你开着代理在后台挂一整天微信、Telegram、X（Twitter）和邮件推送，协议的“加解密复杂度”和“握手成本”就会直接体现在手机发不发热、掉电快不快上。

- **Shadowsocks（AEAD / 2022）** 的设计哲学就是极致精简：数据来了直接用硬件加速的 AES-GCM（或软件友好的 ChaCha20）包一层密文就发出去，几乎没有多余的协议头，也没有反复的 TLS 握手开销。只要机场后端走了国内中转或专线，你在手机上用 SS 节点，会明显觉得后台挂机特别凉快、切网页响应干脆。
- **Trojan** 虽然多了一层标准 TLS 握手，但它在 TLS 隧道建立之后**不再做二次加密**，数据直接透传，所以同样非常省资源。加上几乎所有 iOS 和 Android 客户端对 Trojan 的优化都打磨了七八年，日常体感和 SS 一样顺滑。
- 相比之下，如果你用的是老式 `VMess + WS + TLS` 且没关闭协议层加密，手机等于要对同一份流量加密两遍（VMess 一遍、TLS 又一遍），还要维护 WebSocket 帧封装，在低端安卓机或者老款 iPhone 上长时间看 4K 视频，机身温度和耗电确实会高出一截。

### 2. 为什么同样是看网页，有的协议切网络卡半天，有的秒恢复？
很多通勤族都有这种经历：出门从家里 Wi-Fi 切到地铁 5G，或者进出电梯信号断了一秒，某些节点就要转圈转个十几秒甚至必须手动开关一次客户端才能恢复，而另一些节点几乎无缝衔接。

这背后既有客户端内核断线重连策略的功劳，也和协议传输层直接相关：
- **基于 TCP 的传统协议（SS、Trojan、VMess、VLESS）**：TCP 连接是严格绑定“源 IP + 源端口 + 目标 IP + 目标端口”四元组的。你的手机从 Wi-Fi 切到 5G，本地 IP 瞬间变了，旧的 TCP 连接就彻底废了，必须等客户端察觉超时，再重新走一遍 TCP 三次握手（如果是 TLS 还得再走 TLS 握手），一来二去首包就慢了。
- **基于 QUIC（UDP）的现代协议（Hysteria2、TUIC）**：QUIC 在协议底层原生设计了**连接迁移（Connection Migration）**和 **0-RTT 快速重连**。即便你的手机 IP 在 Wi-Fi 和 5G 之间切换，QUIC 依靠 Connection ID 就能无缝接续会话，不需要推倒重来；再加上没有 TCP 令人头疼的“队头阻塞”（丢一个包整条流都得停下来等重传），在地铁、高铁这种信号忽强忽弱、丢包率飙升的场景下，Hysteria2 和 TUIC 的网页打开体感往往比 TCP 协议灵光得多。

不过凡事都有两面性：国内三大运营商（尤其是部分省市的晚高峰家宽和高校校园网）对海外 UDP 流量有非常严厉的 **QoS 限速甚至直接丢包**。所以你会发现一个很有趣的现象——在宽带环境好、走中转专线的时候，TCP 类的 SS/Trojan/VLESS 最稳；一旦碰上直连晚高峰丢包严重、或者在外面跑弱网，切到 Hysteria2 往往能起死回生；但如果遇到运营商把 UDP 彻底掐死的网络，Hysteria2 反而会直接趴窝，这时候又得切回 TCP 协议救急。

### 3. 为什么有些协议对“系统时间”特别挑剔？
刚接触代理的新手，最莫名其妙的崩溃瞬间之一，就是“手机上明明好好的，电脑上导入同一个订阅，测速也有延迟，就是死活打不开网页”。

这多半是踩中了**时间戳防重放机制**的坑：
- **VMess** 为了防止中间人截获历史数据包进行重放攻击，要求客户端和服务器之间的 UTC 系统时间误差不能超过 ±90 秒。只要你电脑主板电池没电、Windows 和 Linux 双系统切换导致硬件时钟差了 8 小时、或者虚拟机休眠醒来时间慢了两分钟，VMess 就会直接静默断连。
- **Shadowsocks 2022** 同样引入了更严格的时间戳校验（容差通常在 ±30 秒），电脑休眠唤醒后如果没自动同步网络时间，也会立刻连不上。
- **Trojan 和 VLESS** 在协议认证层不依赖这么苛刻的秒级时间窗口（只要设备日期还在 TLS 证书有效期内就行），所以对新手的容错率要高得多。

## 三、协议与物理线路的“黄金搭配法则”

理解了协议脾气之后，你就能明白为什么不同架构的机场会偏爱不同的协议，也能一眼看穿那些拿协议名词当噱头的营销话术。

### 1. 中转机场 / BGP / IEPL / IPLC 专线：轻装上阵是王道
如果你买的是一家正经的 [中转机场](/routes/transit)、[BGP 机场](/routes/bgp) 或 [IEPL](/routes/iepl) / [IPLC](/routes/iplc) 专线机场，你的电脑或手机连的其实是国内的入口服务器（比如广州、深圳、上海、北京的机房），流量进了入口之后，通过运营商专线或加密隧道直达香港、日本、新加坡或美国落地机。

在这种架构下，跨境那一段最容易被干扰、最容易丢包的公网已经绕过去了，协议层不需要搞一堆花里胡哨的伪装去硬刚公网防火墙，反而最看重三件事：**服务器 CPU 扛得住高并发、额外包头开销尽量小、用户手里的各种新老设备都能直接连上**。
所以商业中转和专线机场里，占比最高、生命力最顽强的永远是 **Shadowsocks（AEAD / 2022）** 和 **Trojan**，其次是精简的 **VLESS** 或 **VMess**。千万别因为一家专线机场提供的是 SS 或 Trojan 就觉得它“技术落后”，恰恰相反，这是工程上最务实、最成熟的选择。

### 2. 公网直连机场 / 个人自建 VPS：抗探测与抗丢包并重
如果你的节点是 [直连机场](/routes/direct)（流量从你家宽带直接出国连到海外服务器），或者你自己买了一台海外 VPS 搭节点，那数据包就要裸露在复杂的公网跨境链路上接受重重考验。这时候协议选错，轻则晚高峰慢如蜗牛，重则端口甚至整台服务器 IP 被精准封锁。

公网直连环境下，2026—2027 年最稳妥的组合已经非常清晰：
- **TCP 主力首选 `VLESS + XTLS-Vision + Reality`**：连域名和 SSL 证书都不用买，直接借用海外大站的真实 TLS 指纹做挡箭牌，谁来主动探测就把探测流量直接转给真实大站，同时靠 Vision 流控抹平“TLS 套 TLS”的统计学特征，抗封锁能力稳居第一梯队。
- **TCP 稳健备选 `Trojan + uTLS`**：有自己正规域名和真实伪装站点的情况下，Trojan 依然是非常能打的常青树，且对老旧客户端极度友好。
- **弱网高丢包救场 `Hysteria2` 或 `TUIC`**：直连晚高峰如果线路丢包率飙到 5%–15%，TCP 协议基本已经瘫痪了，此时切到基于 QUIC 的 Hysteria2，往往能把速度从几百 KB 硬生生拉回几十兆，看 4K 视频依然丝滑。

### 3. 极端受限内网（高校校园网、公司防火墙、酒店 Wi-Fi）
有些公司的内网防火墙或者严格管控的校园网，不仅会拦陌生的非标端口，还会直接封掉所有 UDP 流量，甚至只放行 80 和 443 端口的标准 HTTP/HTTPS 流量。在这种环境下：
- Hysteria2 / TUIC（走 UDP）和很多非 443 端口的 SS 节点大概率会直接阵亡；
- 监听在 443 端口的 **Trojan**、**VLESS + TLS / Reality**，以及套了标准网页长连接的 **VMess / VLESS + WebSocket + TLS** 或 **gRPC + TLS**，往往能轻松穿墙而出。

## 四、2026—2027 代理内核与全平台客户端兼容全景

对普通用户来说，你不需要自己去研究协议代码，但你**必须选对客户端**。因为决定你能不能顺利导入机场订阅、能不能把 SS 2022、VLESS Reality、Hysteria2、TUIC 这些新协议跑起来的，正是客户端肚子里装的**代理内核**。

过去几年，代理客户端经历了一轮剧烈的洗牌——老一代神软（比如原版 Clash for Windows、Clash for Android、早期的 SSR 纸飞机）早已停止维护并退出历史舞台。到了 2026—2027 年，整个桌面端、移动端和软路由生态已经高度收敛到三大现代核心：
1. **Mihomo（原 Clash.Meta）**：承接了整个 Clash YAML 配置与规则分流生态，几乎通吃所有现代协议（SS2022、VLESS Reality、Trojan、Hysteria2、TUIC、AnyTLS 等），是桌面端和安卓端最省心的全能内核。
2. **[sing-box](/protocols/sing-box)**：从零用 Go 语言重写的下一代通用代理平台，代码极度精简、内存占用低、原生态支持各种新协议，而且主动砍掉了 SSR 这种过时的历史包袱，在 Linux、软路由和跨平台官方客户端（SFI/SFA/SFM）里势头极猛。
3. **Xray-core**：V2Ray 生态的实际继承者，VLESS、XTLS-Vision 和 Reality 都是它一手推动落地的，在 v2rayN 和 v2rayNG 中依然是不可替代的原生标杆内核。

下面这张全平台客户端协议兼容矩阵，建议直接收藏，买机场前对照自己手头的设备看一眼，能省掉 90% 的导入报错烦恼：

| 客户端名称 | 适用平台 | 底层内核 | SS (AEAD) | SS 2022 | VMess | VLESS Reality | Trojan | Hysteria2 / TUIC | 对应配置教程 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | Win / Mac / Linux | Mihomo | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | [Clash Verge Rev 教程](/clients/windows/clash-verge-rev) |
| **v2rayN** | Win / Mac / Linux | Xray / sing-box / Mihomo | 完整支持 | 完整支持 | 完整支持 | 原生标杆 | 完整支持 | 完整支持 | [v2rayN 教程](/clients/windows/v2rayn) |
| **v2rayNG** | Android | Xray / sing-box | 完整支持 | 完整支持 | 完整支持 | 原生标杆 | 完整支持 | 完整支持 | [v2rayNG 教程](/clients/android/v2rayng) |
| **FlClash / Clash Meta** | Android / 全平台 | Mihomo | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | [Clash Meta 安卓教程](/clients/android/clash-meta) |
| **Shadowrocket** | iOS / iPadOS | 自研多协议内核 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | [Shadowrocket 教程](/clients/ios/shadowrocket) |
| **Quantumult X** | iOS / iPadOS | 自研内核 | 完整支持 | 部分版本受限 | 完整支持 | 部分前沿参数受限 | 完整支持 | 跟进偏保守 | [Quantumult X 教程](/clients/ios/quantumult-x) |
| **Stash** | iOS / macOS | Clash 兼容自研内核 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | 完整支持 | [Stash 教程](/clients/ios/stash) |
| **sing-box (SFI/SFA/SFM)** | 全平台 / Linux | sing-box | 完整支持 | 原生标杆 | 完整支持 | 完整支持 | 完整支持 | 原生标杆 | [sing-box Linux 教程](/clients/linux/sing-box) |

如果你想搞懂 Mihomo 和 sing-box 到底该押宝哪一个，可以直接看这篇深度横评：[sing-box 与 Mihomo 区别](/protocols/sing-box-vs-mihomo)。

## 五、挑机场时怎么看协议？六家收录品牌与透明核验说明

很多用户在看完协议科普后，第一反应是去翻 [2026—2027 机场推荐排行榜](/ranking/) 和 [机场数据库](/airport/)，然后问一个很实际的问题：“那排行榜上这几家机场，到底分别用的是 SS、Trojan 还是 VLESS？”

这里我们必须把话讲在明处：**商业机场的后端协议栈并非一成不变**——今天主力是 SS 2022，明天可能为了应对某个运营商策略新增一组 Trojan 或 Hysteria2 节点。本站坚持“不编造未公开的技术细节”，对于当前收录的六家品牌，其**具体底层协议清单均明确标注为“待核实”**，但在客户端兼容性上均面向主流现代订阅格式（Clash / Shadowrocket / v2rayN / sing-box 等）。

如果你正准备结合自身预算和流量需求挑选一家作为主力或备用，可以先对照最新的综合推荐顺位做个全局参考（所有标价均为打折前公开口径，结算时可叠加对应优惠码）：

1. **#1 [光年梯](/airport/guangnianti)**（结算优惠码 `GNT80`）：目前综合顺位第一，最大亮点是把**月付（¥18/120G 起）、轻量年付（¥89/年，每月 50G，年累计 600G）和不限时流量包（¥89/200G）**三种形态一次配齐。不管你是拿来当主力月付，还是买个 ¥89 不限时包放在 Clash Verge Rev 或 Shadowrocket 里当断网应急备用，都很顺手（底层具体协议清单待核实，兼容主流订阅格式，详见 [光年梯深度评测](/review/guangnianti)）。
2. **#2 [极连云](/airport/jilianyun)**（结算优惠码 `JLY888`）：全周期覆盖且大流量段单价极具优势——常规月付 ¥18/100G 起，轻量年付 **¥96/年（60G/月）**，不限时 ¥399/600G；最香的是中高流量月付，**500G/月仅 ¥60、1T/月仅 ¥122**，非常适合每天挂着现代客户端刷高清流媒体、拉取大型开发镜像的重度用户（底层具体协议清单待核实，兼容主流订阅格式，详见 [极连云深度评测](/review/jilianyun)）。
3. **#3 [快狸](/airport/kuaili)**（结算优惠码 `kl888`）：¥15/50G 低门槛试水，往上覆盖小狸 ¥22/100G 和中档甜点 **灵狸 ¥35/250G**，适合月消耗 150G–250G 的中度用户（底层协议清单待核实，详见 [快狸深度评测](/review/kuaili)）。
4. **#4 [速界](/airport/sujie)**（结算优惠码 `sujie888`）：同样 ¥15/50G 起步，主打**非整数冗余流量**（¥25/130G、¥50/260G、¥99/550G、¥200/1T），专门治“每月总比 100G 多用十几 G”的月底焦虑（底层协议清单待核实，详见 [速界深度评测](/review/sujie)）。
5. **#5 [边缘节点](/airport/bianyuanjiedian)**（结算优惠码 `xk808`）：规则极其克制的精简固定月付，已核验主档为 **¥25/月 100G**，讨厌复杂套路和花哨促销的上班族直接看这家（底层协议清单待核实，详见 [边缘节点深度评测](/review/bianyuanjiedian)）。
6. **#6 [可信云](/airport/kexinyun)**（结算优惠码 `kxy80`）：¥15 入门档给到六家最高的 60G，往上 ¥25/150G、¥50/300G、¥100/600G 一直到 **¥200/1.2T** 严格等比阶梯，适合追求超大单月流量上限的用户（底层协议清单待核实，详见 [可信云深度评测](/review/kexinyun)）。

> **买前忠告**：不论选哪一家，永远先买一个月（¥15–¥25）在自己的宽带和手机卡上实测一周，同时把客户端升级到 **Clash Verge Rev / FlClash / v2rayN / v2rayNG / Shadowrocket / Stash / sing-box** 这类支持全套现代协议的软件。这样不管机场后台下发的是 SS2022、Trojan、VLESS Reality 还是 Hysteria2，你的设备都能直接丝滑承接，完全不用操心“协议不兼容”。

## 六、实用排障清单：遇到“节点连不上”怎么按协议快速定位？

买完订阅导入客户端，最让人抓狂的莫过于“节点列表全在，但网页打不开”或者“昨天还能用，今天突然集体超时”。别急着重装系统，按下面这份排查清单从上往下过一遍，90% 的协议相关故障三分钟内就能定位：

1. **先看订阅导入后是不是空的，或者报错 `unsupported protocol`**
   - **病根**：八成是你还在用早已停更的老古董客户端（比如原版 Clash for Windows、老版 Clash for Android 或多年没更新的旧版 Quantumult X），而机场订阅里包含了 **Shadowsocks 2022、VLESS Reality、Hysteria2 或 TUIC** 节点。
   - **解法**：直接换用基于 Mihomo 内核的 [Clash Verge Rev](/clients/windows/clash-verge-rev) / FlClash，或升级 v2rayN / v2rayNG / Shadowrocket / Stash 到最新版，详见 [机场订阅失效排查指南](/guides/subscription-failed)。
2. **测速（TCPing）有延迟数字，但打开网页一直转圈、日志报认证失败**
   - **病根**：如果你的节点是 **VMess** 或 **Shadowsocks 2022**，第一时间检查**电脑或手机的系统时间**！只要本机 UTC 时间比标准网络时间快或慢超过 30–90 秒，服务器就会直接拒绝握手，但单纯测 TCP 端口连通性时照样会有延迟数字。
   - **解法**：在系统“日期与时间”设置里打开自动校时，手动点一次“立即同步”，特别是刚从休眠唤醒的 Windows 笔记本或 Windows/Linux 双系统机器。
3. **SS / Trojan / VLESS 都能连，唯独 Hysteria2 或 TUIC 死活没速度**
   - **病根**：你所在的网络环境（常见于公司内网、高校校园网、酒店 Wi-Fi 或某些省市的晚高峰家宽）对 **UDP 流量做了严格限速或直接丢弃**。
   - **解法**：Hysteria2 和 TUIC 跑在 UDP（QUIC）上，遇到 UDP 被掐死的网络无解，乖乖切回同机场的 TCP 节点（Trojan、SS 或 VLESS）即可。
4. **能打开浏览器网页，但终端（Git/npm/pip）、游戏或 Telegram 语音不通**
   - **病根**：浏览器走的是系统 HTTP 代理，而很多命令行工具、游戏和语音软件不认系统代理，或者需要 **UDP 转发**支持。
   - **解法**：在 Clash Verge Rev、Stash 或 sing-box 里打开 **TUN 模式（虚拟网卡模式）**，并确认当前所用协议及机场节点支持 UDP 转发。
5. **所有节点全部超时，切换手机 5G 热点却秒连**
   - **病根**：说明账号、订阅和协议全都没问题，锅在你本地宽带 DNS 污染、光猫防火墙或者公司路由器拦截上。
   - **解法**：重启光猫/路由器，检查客户端内是否开启了安全的 Fake-IP 或 DoH（DNS over HTTPS）分流，不要直接用运营商默认明文 DNS 解析海外域名。

## 七、本专题全部深度文章导航

本专题把 2026—2027 年你可能会碰到的每一个核心协议、内核以及高频对比全部拆成了独立单篇，你可以按需直达：

### 1. 主流代理协议与核心单篇精讲
- **[SS 机场与协议解析](/protocols/ss)**：面向普通买家的 SS 协议通识、三代加密辨别、客户端兼容与避坑指南。
- **[Shadowsocks 机场与 AEAD/2022 演进](/protocols/shadowsocks)**：从早年流加密的惨痛教训，到 AEAD 认证加密，再到 Shadowsocks 2022 的密码学大换血。
- **[SSR 机场现状与迁移建议](/protocols/ssr)**：讲透为什么 SSR 已经彻底掉队，以及老用户花十分钟无痛迁出 SSR 的完整路线。
- **[V2Ray 机场与架构指南](/protocols/v2ray)**：一次性理清 V2Ray、Xray-core、VMess、VLESS 和 WS/gRPC 传输层之间的真实关系。
- **[VMess 机场与时间同步说明](/protocols/vmess)**：拆解 UUID、AlterId 归零、二次加密陷阱，以及电脑时间慢两分钟就断连的底层原因。
- **[VLESS 机场与 XTLS Reality 解析](/protocols/vless)**：用大白话讲明白无冗余加密、Vision 流控消除 TLS-in-TLS 特征，以及 Reality 零域名借壳伪装。
- **[Trojan 机场是什么？原理与客户端指南](/protocols/trojan)**：HTTPS/TLS 伪装思路、主动探测回落机制，以及它为什么至今依然最省心。
- **[Hysteria2 机场与 QUIC 弱网加速](/protocols/hysteria2)**：UDP/QUIC 架构、Brutal 暴力拥塞控制为什么能救活高丢包直连，以及它怕什么。
- **[TUIC 机场与 0-RTT 协议介绍](/protocols/tuic)**：标准 QUIC 0-RTT 握手、温和的 BBR 拥塞控制，以及它和 Hysteria2 该怎么选。
- **[sing-box 机场与通用内核生态](/protocols/sing-box)**：新一代全平台通用代理内核的设计理念、JSON 配置体系与未来趋势。

### 2. 高频协议与内核横向对比
- **[SS 与 SSR 协议区别](/protocols/ss-vs-ssr)**：同根同源的两条分支，十年后为何命运天差地别。
- **[V2Ray 和 Trojan 区别](/protocols/v2ray-vs-trojan)**：乐高式全能平台与专精 HTTPS 伪装的极简协议，普通用户该站哪边。
- **[VLESS 与 VMess 区别](/protocols/vless-vs-vmess)**：V2Ray 生态内部新老两代协议的性能、耗电与排错成本全面横评。
- **[sing-box 与 Mihomo 区别](/protocols/sing-box-vs-mihomo)**：2026—2027 两大顶级现代内核在内存占用、规则分流、客户端生态上的真实取舍。

## 八、高频实战问答（FAQ）

### Q1：普通人买机场，到底有没有必要非得盯着“VLESS Reality”或“Hysteria2”买？
完全没必要把协议当成唯一门槛。如果你买的是正规的国内中转、BGP 或 IEPL/IPLC 专线机场，**SS（AEAD/2022）、Trojan 和 VLESS** 在日常刷剧、查资料、敲代码上的体感几乎拉不开差距，决定快慢的核心永远是机场的带宽冗余、晚高峰超售程度和入口路由。只有当你明确要买**廉价海外直连机场**，或者打算**自己买海外 VPS 搭建节点**时，VLESS Reality（防封）和 Hysteria2（抗丢包）才是真正的刚需。买之前多对比 [机场选购方法论](/guides/how-to-choose) 和 [按协议维度筛选](/airport/protocols-filter) 更靠谱。

### Q2：一家机场的订阅里同时塞了 Trojan、SS 和 Hysteria2 节点，我日常该切哪个？
最省心的日常策略是：**主用 TCP 协议（Trojan / SS / VLESS），备选 UDP 协议（Hysteria2 / TUIC）**。因为国内三大运营商对 TCP 长连接相对客气，用来挂微信、写代码、开远程会议和看常规视频最稳当；只有当你发现晚上高峰期看 4K 视频卡顿、或者出差坐高铁信号差丢包严重时，切到 Hysteria2 往往会有立竿见影的奇效。

### Q3：为什么很多老教程里推荐的 Clash for Windows 不能用了？现在装什么最稳？
原版 Clash for Windows（CFW）早在 2023 年底就已经停止维护并删库了，它内置的旧版 Clash 内核根本不认识 Shadowsocks 2022、VLESS Reality、Hysteria2 和 TUIC 这些 2024—2026 年普及的新协议，导入新机场订阅经常直接报错或者节点全空。现在 Windows 和 macOS 用户直接装开源活跃的 **[Clash Verge Rev](/clients/windows/clash-verge-rev)**（内置 Mihomo 内核）或 **[v2rayN](/clients/windows/v2rayn)**；安卓用户装 **FlClash** 或 **[v2rayNG](/clients/android/v2rayng)**；苹果用户装 **[Shadowrocket](/clients/ios/shadowrocket)** 或 **[Stash](/clients/ios/stash)** 就一步到位了。

### Q4：听说“VLESS 协议不加密”，用它上网会不会泄露聊天记录和密码？
这是被字面意思误导的误区。VLESS 的“无加密”指协议层不做重复加密，而是把加密交给外层 **TLS 1.3 或 XTLS Reality**，安全性与银行 HTTPS 一致，同时省去了二次加密耗电。

### Q5：机场后台的“Clash 订阅”“V2Ray 订阅”“sing-box 订阅”底层协议一样吗？
底层节点通常完全相同，区别只是配置文件格式。Clash 订阅是 YAML，给 Clash Verge Rev、FlClash、Stash 用；V2Ray 订阅多为 Base64 节点列表，给 v2rayN、v2rayNG、Shadowrocket 用；sing-box 订阅是 JSON。按软件对应复制即可，详见 [机场订阅怎么导入全攻略](/guides/subscription-import)。

### Q6：用什么协议打外服游戏延迟最低？
打游戏看**物理路由延迟**和 **UDP 转发质量**。只要机场线路支持 Full Cone NAT 的 UDP 转发，**SS、Trojan、VLESS** 配合优质专线都能把延迟压到极低；直连高丢包环境下，基于 UDP 的 **TUIC** 或 **Hysteria2** 有时能减少瞬移，但前提是本地宽带不限速 UDP。重度竞技网游仍建议用专业游戏加速器，常规机场更适合主机更新和轻度联机。

### Q7：老旧 OpenWrt 软路由跑哪种协议最不卡？
低算力路由器怕 CPU 跑满，优先选 **Shadowsocks（AEAD 或 2022）**，芯片无 AES 硬件加速时选 `chacha20-ietf-poly1305`，其次选 **Trojan** 或 **VLESS**。尽量避开 `VMess + WS + TLS` 或大并发 Hysteria2。

### Q8：机场宣传“自研独创加密协议”，值得买吗？
建议直接绕道。现代主流协议（TLS 1.3、AEAD、QUIC、XTLS Reality）均经过开源社区反复审计。所谓“独家自研协议”多半是把开源协议套壳做闭源 App 绑定用户，或者存在安全隐患。买机场认准支持 Clash Verge Rev、v2rayN、Shadowrocket、sing-box 等开源通用客户端的标准订阅服务最稳妥。

---

*本文最近核对更新于 2026-12-19。内容基于网络通信协议工程原理与主流客户端生态整理，各收录品牌未公开之底层协议清单均如实标示为“待核实”，不构成对任何特定服务商未公开架构的承诺。*
