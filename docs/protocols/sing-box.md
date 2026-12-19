---
title: sing-box机场与通用内核生态：新一代全平台代理平台架构与使用指南
seoTitle: sing-box是什么？sing-box机场订阅、内核架构与全平台客户端指南（2026—2027）
description: 深度解析 sing-box 通用代理内核的模块化 JSON 架构、全协议原生覆盖（SS2022/VLESS Reality/Trojan/Hysteria2/TUIC）、二进制 Rule-Set（.srs）内存优化、版本破坏性更新应对、全平台官方与第三方客户端生态及机场订阅选型建议。
date: 2026-12-19
updatedAt: 2026-12-19
---

# sing-box机场与通用内核生态：架构拆解、版本演进与全平台指南

> **先说结论**：很多新手第一次在机场后台看到“sing-box 订阅”时，以为它是一种和 Trojan、VLESS 并列的新加密协议。其实 **sing-box 不是某一种单一协议，而是 2026—2027 年最具代表性的新一代全平台通用代理内核（Universal Proxy Platform）**。所谓“sing-box 机场”，指的就是这家机场除了提供传统的 Clash YAML 订阅外，还直接提供符合 sing-box 严格 JSON 规范的专属配置链接。它最大的本事，是用一套极度克制内存、性能强悍的 Go 语言核心，把 **SS 2022、VLESS Reality、Trojan、Hysteria2、TUIC v5、WireGuard** 等几乎所有现代协议一网打尽，而且官方亲自免费维护 iOS/tvOS、macOS、Android 全套图形客户端。不过实话实说，sing-box 的配置门槛明显高于 Clash，而且大版本升级经常“一刀切”废弃旧语法，对只想复制链接就省心上网的纯新手来说，上手前一定要先搞清楚它的脾气。

## 一、为什么代理圈需要 sing-box？它终结了什么乱象？

在 sing-box 崛起之前，普通用户和运维折腾代理工具，长期活在“各自为战、到处拼凑”的割裂世界里：

- **Xray-core / V2Ray 生态**：在 [VLESS](/protocols/vless)、[VMess](/protocols/vmess) 和传输层伪装上实力很强，但长期坚持不把 [Hysteria2](/protocols/hysteria2)、[TUIC](/protocols/tuic) 这类新兴 QUIC 协议直接塞进核心，导致想混用多协议的用户只能靠外置壳软件来回切换不同内核进程；
- **原版 Clash 生态**：凭借直观的 YAML 配置和强大的分流规则统治了商业机场很多年，但原版内核早在 2023 年底归档停更，原生根本不支持 SS 2022、VLESS Reality、Hysteria2 这些新主力协议（后来才由社区分支 Mihomo 接棒）；
- **单协议独立客户端**：Hysteria2、TUIC、Shadowsocks-rust、WireGuard 各自维护一套互不兼容的配置文件和命令行参数。一台手机里不可能为了连不同协议的节点同时挂四个 VPN 扩展，因为 iOS 和 Android 系统本身就只允许同时激活一个系统级 VPN 通道。

**sing-box 的野心非常直接：彻底抛弃历史包袱，从零打造一套“既能当本地全平台客户端、又能当海外 VPS 服务端”的现代化通用代理平台。**

它落地后的三大杀手锏非常鲜明：
1. **现代协议全栈原生覆盖，果断甩掉历史废料**：单核原生集成 Shadowsocks（AEAD 与 2022）、VMess、VLESS（完整支持 XTLS-Vision 与 Reality）、Trojan、Hysteria2、TUIC v5、WireGuard、ShadowTLS、AnyTLS 等主流现代协议。与此同时，开发者极其硬气地移除了早已停更且密码学落后的 [SSR](/protocols/ssr)，不让老旧代码拖累整体架构。
2. **服务端与客户端二合一**：以前自己搭海外节点，服务端可能装 Xray 或 Hysteria，本地电脑装 Clash，手机装小火箭，三套语法学到头大；用了 sing-box 之后，服务器和本地终端跑的是同一套二进制程序、同一套 JSON 结构，写通一边，另一边立刻融会贯通。
3. **官方下场维护苹果与安卓全平台原生 App**：不同于很多只发命令行二进制的开源核心，sing-box 官方直接提供了 **SFI（iOS / iPadOS / tvOS）、SFM（macOS）、SFA（Android）**，而且外区 App Store 免费下载，这让大量不想花钱买付费客户端或者要在 Apple TV 上装代理的用户瞬间有了靠谱的开源方案。

## 二、sing-box 核心架构拆解：五大模块是如何协同干活的？

和 Clash 生态大家熟悉的 YAML 文本不同，sing-box 采用**强类型、结构极度严谨的 JSON 格式**。JSON 的好处是机器解析极快、语法歧义几乎为零；缺点是对人类手写不太友好——少打一个逗号、多写一个引号，或者把数字写成字符串，内核直接拒绝启动。

不过一旦你搞懂了它顶层的五个核心模块怎么分工，整份配置其实比想象中清晰得多：

| 顶层配置模块 | 核心职责 | 日常使用最关心的能力 |
| :--- | :--- | :--- |
| **`dns`** | 内部 DNS 解析与防泄漏引擎 | 支持 DoH / DoT / DoQ / FakeIP，可精细指定国内域名走阿里/腾讯 DNS、海外域名走代理内安全 DNS |
| **`inbounds`** | 本地入站流量接管 | 支持混合代理端口（Mixed HTTP/SOCKS5）、系统级虚拟网卡 **TUN**、Linux TProxy / Redirect 透明代理 |
| **`outbounds`** | 远程代理节点与策略组 | 存放具体的 SS/Trojan/VLESS/Hy2/TUIC 节点，以及 `selector`（手动切换）、`urltest`（自动测速选优）分组 |
| **`route`** | 现代分流与动作引擎 | 根据域名、IP、进程名、二进制规则集（`.srs`）决定流量直连、走代理、拦截或触发协议嗅探（Sniff） |
| **`experimental`** | 外部控制面板与状态缓存 | 开启兼容 Clash API 的接口，方便用 Yacd、Metacubexd、Zashboard 等网页面板点选节点；开启 `cache_file` 记住上次选的节点和 FakeIP 映射 |

### 为什么 sing-box 的 DNS 和 Route 是分开写的？

很多刚从 Clash 转过来的老用户，第一次看 sing-box 配置都会一头雾水：“为什么国内域名直连，我在 `route` 里写了一遍，在 `dns` 里还得再配合写一遍？”

这恰恰是 sing-box 架构严谨的地方：**“向谁查 IP（DNS 分流）”和“查完 IP 后流量往哪走（路由分流）”本来就是两件独立的事**。
- 如果国内网站不小心发给海外 DNS 解析，你拿到的可能是绕道美国的海外 CDN IP，打开淘宝、B站、微信图片就会慢如蜗牛；
- 如果海外敏感域名发给了国内运营商 DNS 解析，拿到的则是被污染的假 IP，甚至还没走到代理规则里就已经发生 DNS 泄漏。

sing-box 强制你在 `dns` 模块里把“哪些域名用国内直连 DNS、哪些域名用远程加密 DNS 或 FakeIP”声明清楚，再由 `route` 模块根据真实域名和目标 IP 决定出口，从根源上把 DNS 污染和国内外 CDN 绕路的问题理得干干净净。配合 `experimental.cache_file`，客户端还能把你手动选好的节点和已经下载好的远程规则集缓存到本地，下次重启软件秒级恢复，不会每次重启都重新卡在下载规则上。

### 三种入站接管模式：Mixed 混合端口、TUN 虚拟网卡与 TProxy 怎么选？

很多人配好 sing-box 之后，对“到底该开系统代理还是开 TUN 模式”一直拿不准。三种主流入站方式的适用边界其实非常清楚：

1. **Mixed 混合代理端口（HTTP + SOCKS5 系统代理）**：
   - **工作方式**：在本地监听一个端口（如 `127.0.0.1:7890`），告诉浏览器或支持代理设置的软件把流量发过来。
   - **适合人群**：日常只在 Chrome/Edge/Safari 里查资料、看视频、逛海外网站的普通电脑用户。
   - **优势与短板**：对系统侵入最小，几乎不会和国内网银控件、企业内网 VPN 或本地局域网冲突，也最省 CPU；缺点是不遵循系统代理设置的软件（如 Windows 命令行终端、Git、Docker、外服游戏客户端、部分 UWP 应用）无法自动走代理。
2. **TUN 系统级虚拟网卡模式**：
   - **工作方式**：在操作系统里虚拟出一张网卡，直接接管整台设备的所有底层 TCP 和 UDP 数据包，再由 sing-box 内部路由决定直连还是代理。
   - **适合人群**：需要命令行开发（`git`、`npm`、`pip`、`curl`）、玩外服联机游戏、使用 WSL2 或希望手机/电脑所有 App 统一分流的用户。
   - **优势与短板**：覆盖最彻底，任何不认系统代理的程序都能无缝走分流；缺点是需要管理员权限（Windows 需服务模式或管理员运行），且对 DNS 与私有局域网路由配置要求更严谨，一旦规则没写好，国内 App 或公司内网容易出现异常。
3. **Linux TProxy / Redirect 透明代理**：
   - **工作方式**：主要运行在 OpenWrt 软路由或 Linux 网关上，配合内核防火墙规则（nftables / iptables）无感接管全家局域网设备（包括电视、游戏机、智能音箱）的流量。
   - **优势与短板**：手机、Switch、Apple TV 连上家里 Wi-Fi 就能直接分流，终端零配置；缺点是排错门槛最高，一旦软路由配置写崩，可能导致全家断网，建议新手先在单台电脑上熟悉规则后再折腾软路由。

## 三、二进制规则集（`.srs`）与 iOS 50MB 内存红线

如果只能挑一项 sing-box 对整个代理行业贡献最大的工程创新，那一定是它率先大规模落地的**二进制编译型规则集——Rule-Set（`.srs`）**。

早年不管用 V2Ray 还是老版 Clash，大家分流靠的都是两个巨无霸文件：`geosite.dat` 和 `geoip.dat`。这两个文件把全世界几十万条域名和 IP 段塞在一起，每次启动代理客户端，内核都必须把整份庞大的数据解压、解析并常驻进内存，轻轻松松吃掉 60MB～150MB 内存。

在拥有 16GB 甚至 32GB 内存的 Windows/Mac 电脑上，这点内存无伤大雅；但在两个特殊设备上，这简直是致命灾难：
1. **iPhone / iPad（iOS / iPadOS）**：苹果系统对 VPN 后台扩展（Network Extension）卡了一条死硬的 **50MB 内存红线**。只要你的代理内核在后台一瞬间内存飙过 50MB，iOS 系统看都不看直接把扩展强杀（OOM Crash），用户的直观感受就是“锁屏一觉醒来梯子断了”或者“刷着刷着外网突然断流，状态栏 VPN 图标消失”。
2. **低配 OpenWrt 软路由与老旧硬路由**：很多家用硬路由或入门级旁路由总共只有 128MB 甚至 64MB 可用内存，跑个传统全量规则内核分分钟把路由器卡死重启。

sing-box 彻底淘汰了臃肿的全量 Geo 数据库加载方式，推出了高度压缩的二进制 **`.srs` 规则集**（例如把“国内域名”“广告拦截”“OpenAI 域名”“Telegram IP”拆成一个个几十 KB 的独立 `.srs` 模块）。内核只按需加载你当前分流策略真正用到的模块，且内部采用紧凑的 Trie 树/前缀结构直接映射，**内存占用断崖式下降，规则匹配速度反而更快**。

这项设计的威力实在太明显，以至于后来连 [Mihomo（Clash.Meta）](/protocols/sing-box-vs-mihomo) 也迅速跟进推出了自己的二进制规则集 `.mrs`，整个现代代理生态的移动端稳定性因此上了一个大台阶。

## 四、消费者必须直面的“版本迭代阵痛”：为什么升级后配置会报错？

夸完优点，必须讲一句非常实在的大实话：**sing-box 是目前主流代理内核里，对普通非技术用户“破坏性更新（Breaking Changes）”最频繁的一个。**

这不是说它代码质量差，恰恰相反，sing-box 的核心维护团队有极强的代码洁癖，奉行“发现旧设计不优雅就坚决废弃并按期移除”的工程哲学。回顾 1.8 → 1.10 → 1.11 → 1.12+ 这几个大版本演进，就能感受到这种节奏：
- 先是逐步废弃并移除了旧版直接引用 `geoip` / `geosite` 的写法，全面强制转向 `rule_set`；
- 接着把旧版 `inbound` 里写死在入站里的协议嗅探（`sniff`）、DNS 劫持（`hijack-dns`）以及 `block` / `dns` 等特殊出站节点，重构整合进了 `route` 的 `action`（路由动作）体系里；
- 部分旧版 TUN 地址字段、DNS 策略写法也在大版本跨度中陆续完成替换。

站在架构师的角度，每次重构确实让 sing-box 更干净、逻辑更自洽；但站在普通消费者的角度，痛点非常真实：
- 你在 App Store 里开了自动更新，某天晚上 iPhone 上的 **SFI** 悄悄升到了最新大版本；
- 第二天早上打开开关，屏幕直接弹出一行冰冷的英文报错，提示某个旧字段已被移除（deprecated / unknown field）；
- 而你买的那家商业机场，后端订阅转换模板还停留在半年前的旧版本语法，于是你的梯子当场罢工。

**应对这种“版本阵痛”的实战建议只有三条**：
1. 如果你用官方 SFI / SFA / SFM 客户端，**尽量关掉自动更新**，或者在更新前先看一眼你所购机场的公告栏/用户中心是否已经同步适配了新版本 sing-box 模板；
2. 优先使用由机场原生维护且跟进积极的 sing-box 订阅，或者借助成熟的现代订阅转换工具（确保转换模板明确标注了对应的 sing-box 版本号，如 `1.11+` / `1.12+`）；
3. 如果你完全不想操心任何 JSON 字段变更、只想“点更新永不炸配置”，桌面和安卓端老老实实选 **[Clash Verge Rev](/clients/windows/clash-verge-rev)** 或 **[FlClash](/clients/android/clash-meta)**（Mihomo 内核）会省心太多。

## 五、横向对比：sing-box、Mihomo 与 Xray-core 怎么选？

下面这张表把当前最核心的三大开源代理内核放在同一纬度对比，方便你快速定位（想看前两者的万字级深度拆解，可以直接跳转专题：[sing-box 与 Mihomo 区别](/protocols/sing-box-vs-mihomo)）：

| 对比维度 | sing-box | Mihomo (Clash.Meta) | Xray-core |
| :--- | :--- | :--- | :--- |
| **配置文件格式** | **JSON**（严格强类型，机器友好） | **YAML**（易读支持注释，人工友好） | JSON |
| **现代协议覆盖** | **极全**（不含停更的 SSR） | **极全**（保留部分历史 SSR 兼容） | 专注 VLESS/VMess/Trojan/SS（不含 Hy2/TUIC 等） |
| **商业机场开箱直出率** | 稳步增长，部分机场需转换 | **行业最高**（几乎全行业默认首推） | 通用 Base64 节点链接普及度极高 |
| **二进制规则集与内存** | **`.srs` 标杆级省内存** | `.mrs` 也很优秀，复杂配置略高于精简 sing-box | 仍以传统 dat 规则生态为主 |
| **大版本向后兼容性** | **较激进**（按期清理废弃字段） | **较温和**（极力兼容存量 Clash 订阅） | 较稳健 |
| **官方图形客户端** | 官方提供 **SFI / SFM / SFA** | 社区提供 Clash Verge Rev / FlClash 等 | 社区提供 v2rayN / v2rayNG 等 |
| **服务端 + 客户端一体** | **原生支持** | 专注本地客户端与网关 | 原生支持 |

一句话总结三者的江湖地位：**商业机场省心订阅看 Mihomo，全平台轻量化统一架构与软路由/Apple TV 看 sing-box，VLESS Reality 协议底层创新源头看 Xray-core。**

## 六、全平台客户端生态全景图

很多人以为用 sing-box 就必须对着黑框命令行敲代码，其实 2026—2027 年它的全平台图形生态已经非常成熟，只是各平台的主力软件名字不太一样：

| 操作系统 | 官方客户端 | 主流第三方生态客户端 | 使用定位与对应教程 |
| :--- | :--- | :--- | :--- |
| **Windows** | 命令行核心 | **v2rayN**（内置切换）、Hiddify、GUI.for.SingBox | 普通用户最推荐通过 [v2rayN 教程](/clients/windows/v2rayn) 调用 sing-box，省去手写 JSON 烦恼 |
| **macOS** | **SFM (sing-box for macOS)** | Hiddify、v2rayN、Clash Verge Rev（Mihomo） | 苹果桌面原生低耗体验，配置步骤见 [sing-box Mac 配置方法](/clients/macos/sing-box-mac) |
| **Android** | **SFA (sing-box for Android)** | Hiddify、NekoBox | 原生极简、省电内存低，详见 [sing-box 安卓配置指南](/clients/android/sing-box-android) |
| **iOS / iPadOS / tvOS** | **SFI (sing-box for Apple)** | Shadowrocket（独立内核，同协议兼容） | 外区 App Store 免费下载，**Apple TV 用户的宝藏开源方案** |
| **Linux / 软路由** | **sing-box 系统服务** | OpenWrt（HomeProxy 等插件） | 开发者与低内存软路由透明代理首选，详见 [sing-box Linux 教程](/clients/linux/sing-box) |

这里专门提一下 **Apple TV（tvOS）和 iPhone 用户的 SFI 体验**：
在苹果生态里，长期以来好用的代理 App（如 [Shadowrocket](/clients/ios/shadowrocket)、[Stash](/clients/ios/stash)、[Quantumult X](/clients/ios/quantumult-x)）都需要外区 Apple ID 付费购买。sing-box 官方的 **SFI** 直接在美区/港区等外区 App Store 免费上架，而且一套 App 同时覆盖 iPhone、iPad、Mac（M 芯片）和 Apple TV，还支持通过 iCloud 在苹果全家桶之间同步配置文件。只要你的机场能直接提供适配当前版本的 sing-box 订阅链接（或者你愿意花半小时配好一份远程订阅模板），就能零软件成本搞定全家苹果设备的代理需求。

不过在 Windows 和 Android 端，如果你买的是普通商业机场且对方只提供 Clash 订阅和通用 V2Ray 订阅，完全没必要硬逼自己去手搓 sing-box JSON——用 **v2rayN**（它本身就能一键导入通用订阅，后台自动帮你生成对应版本的 sing-box 配置并拉起内核），或者直接用 **Clash Verge Rev / FlClash**，效率高得多。

### 从传统客户端迁移到 sing-box 的三步稳妥清单

如果你原本一直在用旧版 Clash 或其他客户端，现在打算把主力切换到 sing-box 官方系（SFI/SFM/SFA）或 OpenWrt 软路由，照着这三步走能避开 90% 的翻车：

1. **第一步：先核对“版本对齐”，不要盲目复制旧教程配置**。安装好客户端后，先在“关于”页面看清当前 sing-box 内核的大版本号（例如 `1.11.x` 或 `1.12.x`），再去机场后台获取对应版本的原生 sing-box 订阅，或者选择明确标注支持该大版本的转换模板。
2. **第二步：保留旧客户端做一周双轨验证**。在没把 sing-box 跑顺之前，千万别急着卸载原来的 Clash Verge Rev 或 Shadowrocket。先把常用的高频场景挨个跑一遍——微信收发图片、淘宝京东加载速度、公司内网与银行 App、海外视频与 AI 工具、晚高峰测速，确认既没有 DNS 绕路也没有误拦截。
3. **第三步：养成锁版本与看更新日志的习惯**。日常用顺手后，没有遇到明确的安全漏洞或必须尝鲜的新协议，不要在工作赶项目的紧要关头随手点大版本升级；真要升级，先备份一份当前能用的配置文件，确保出问题时十秒钟就能回滚恢复。

## 七、消费者选型与机场搭配建议

买机场、挑客户端时，把顺序搞反是最容易踩坑的。**正确顺序永远是“先挑靠谱的机场与套餐，再看它提供什么订阅格式，最后配最顺手的客户端”**，而不是先死磕某个冷门配置格式再去倒逼找机场。

结合本站截至 **2026-12-19** 最新核对的 [2026—2027 机场推荐排行榜](/ranking/) 与 [机场数据库](/airport/)，目前六家初始收录品牌的推荐顺位为：
- **#1 [光年梯](/airport/guangnianti)**：¥18/月 120G 起步，另覆盖 ¥89/年 轻度年付与 ¥89/200G 不限时流量包，优惠码 `GNT80`；
- **#2 [极连云](/airport/jilianyun)**：¥18/月 100G 起步，500G（¥60）与 1T（¥122）大流量档账面单价极具优势，优惠码 `JLY888`；
- **#3 [快狸](/airport/kuaili)**：¥15/月 50G 低门槛起步，¥35/250G 灵狸档性价比突出，优惠码 `kl888`；
- **#4 [速界](/airport/sujie)**：¥15/月 50G 起步，提供 130G/260G/550G 等带月底冗余的月付档，优惠码 `sujie888`；
- **#5 [边缘节点](/airport/bianyuanjiedian)**：¥25/月 100G 极简固定月付，规则直接不绕弯，优惠码 `xk808`；
- **#6 [可信云](/airport/kexinyun)**：¥15/月 60G 起步，等比阶梯一直延伸到 1.2T/月，优惠码 `kxy80`。

需要坦诚说明的是，上述六家品牌公开页面中，关于**是否直接提供最新大版本 sing-box 原生 JSON 订阅、以及底层具体协议与线路组成**目前均标注为**待核实**。如果你打算用 SFI / SFA / SFM 直接对接，建议先花 ¥15–¥25 买一个月付小套餐，登录用户中心确认后台有没有开箱即用的 sing-box 订阅链接；如果后台主推的是 Clash 订阅，那么桌面用 Clash Verge Rev、安卓用 FlClash、iOS 用 Shadowrocket/Stash 会省去大量折腾成本。相关导入方法可参考 [机场订阅怎么导入全攻略](/guides/subscription-import)。

## 八、sing-box 常见报错与故障排查手册

### 1. 启动时直接报错 `unknown field` 或 `deprecated`
- **原因**：典型的 sing-box 跨大版本语法不兼容（例如你装了最新版的 SFI 1.11+/1.12+，但导入的是一份 1.8/1.9 时代的旧模板 JSON）。
- **解决**：不要自己逐行盲改几十处 JSON 字段。先去机场后台看看有没有提供“sing-box 新版订阅”；如果是通过第三方订阅转换生成的链接，更换明确标注适配当前 sing-box 版本的新模板；若是自建配置，直接对照当前版本的官方文档替换废弃的 `route.action` 和 `rule_set` 字段。

### 2. 把机场的 Clash 订阅链接填进 SFI / SFA，提示解析失败
- **原因**：sing-box 官方客户端只认严格格式的 JSON，完全不认 Clash 的 YAML 格式，也不直接解析 Base64 纯节点列表。
- **解决**：要么向机场获取专属 sing-box 订阅，要么在 Windows/Android 端改用支持自动解析多格式并内部生成 sing-box 配置的客户端（如 v2rayN、Hiddify）。

### 3. 开启 TUN 模式后，国内银行 App 闪退、微信语音卡顿或局域网 NAS 连不上
- **原因**：TUN 模式接管了整个操作系统的底层网卡流量，如果配置里的路由规则没有把局域网私网段（如 `192.168.0.0/16`、`10.0.0.0/8`）和国内直连规则写严谨，或者某些国内金融/网银 App 对系统级 VPN 虚拟网卡有风控检测，就会出现异常。
- **解决**：确认配置文件的 `route` 中已优先放行 `ip_is_private: true`（私有局域网直连）及国内 `.srs` 规则集；在 Windows/macOS 桌面端，如果只是浏览器上网且不需要代理终端命令行，日常切回“系统代理模式”往往能避开不少国内软件的冲突。

### 4. 访问外网提示证书错误或偶尔打不开刚换过 IP 的网站
- **原因**：可能是开启 FakeIP 后，浏览器或操作系统残留了旧的假 IP 缓存（`198.18.0.0/15` 网段），或者 `experimental.cache_file` 里存了过期映射。
- **解决**：在客户端里清理一次 FakeIP 缓存，刷新系统 DNS 缓存并重启浏览器即可恢复。更多通用排查思路见 [机场节点连接失败排查手册](/knowledge/connection-troubleshooting)。

## 九、常见问题（FAQ）

### Q1：sing-box 和 V2Ray / Xray 是同一个东西吗？
不是。它们都是 Go 语言写的代理核心，但属于完全不同的开源项目。Xray-core 源自 V2Ray 分支，强项是 VLESS、XTLS-Vision 和 Reality 协议创新；sing-box 则是后来重新设计的全能通用平台，把 Xray 的 VLESS Reality、Shadowsocks 2022、Trojan、Hysteria2、TUIC、WireGuard 全部原生整合进了同一个核心里。

### Q2：既然 sing-box 支持这么多协议，那用它上网会不会比 Clash (Mihomo) 更快？
**不会有肉眼可见的网速差距。** 两个核心都是高性能 Go 语言实现，在现代电脑和手机上，跑满几百兆甚至千兆宽带的 CPU 转发能力都绰绰有余。决定你晚上看 4K 卡不卡的，99% 是机场的物理跨境线路（中转/BGP/IEPL）、出口带宽和节点负载，而不是内核本身。

### Q3：iPhone 上用免费的 SFI，和花钱买 Shadowrocket（小火箭）比，差在哪里？
最大的区别在**省心程度和订阅容错率**。Shadowrocket 只要塞进去任何主流订阅链接（Base64、Clash、SS、VLESS、Hy2）几乎都能直接解析出来用，界面交互也针对小白做了很多简化；而 SFI 严格要求规范的 sing-box JSON 配置文件，一旦机场没给适配好版本的 JSON 订阅，或者 App 升级后旧字段失效，小白很容易卡在报错页面动弹不得。

### Q4：为什么 sing-box 官方把 SSR 协议给删了？
因为 [SSR（ShadowsocksR）](/protocols/ssr) 早已停止官方维护多年，其早期无认证流加密和静态混淆在现代网络环境下既不安全又没有继续维护的价值。sing-box 的设计原则就是只保留现代、安全、活跃的协议，不背历史技术债。如果手里还有极少数遗留 SSR 节点，只能使用保留兼容的 Mihomo（Clash Verge Rev）或 Shadowrocket。

### Q5：一台低配 128MB 内存的 OpenWrt 软路由，装 sing-box 还是 Mihomo 好？
如果内存非常紧张（128MB 甚至更小），**精简配置 + 二进制 `.srs` 规则集的 sing-box（如搭配 HomeProxy）通常内存占用更克制、更不容易 OOM 崩溃**。如果软路由是 x86 小主机（2GB/4GB 以上内存），两个内核跑起来都毫无压力，看你更习惯写 YAML 还是 JSON 即可。

### Q6：sing-box 可以同时混用不同协议的节点吗？
完全可以，而且这正是它存在的意义。你可以在同一份 JSON 的 `outbounds` 里同时塞进香港 Trojan、日本 VLESS Reality、美国 Hysteria2 和新加坡 SS 2022，再把它们统一放进一个 `selector` 手动分组或 `urltest` 自动测速分组里，点一下就能无缝切换。

### Q7：我在 Windows 上用 v2rayN，有必要再单独下载一个 sing-box 客户端吗？
完全没必要。新版 v2rayN 已经内置了 Xray-core 和 sing-box（部分版本也支持 Mihomo）多内核调度，你只需要在 v2rayN 里正常导入节点或订阅，遇到 Hysteria2、TUIC 等协议时它会自动调用内置的 sing-box 核心来跑，省去了手写 JSON 配置的全部麻烦。

### Q8：新手想学自己写一份 sing-box 配置文件，最容易踩什么坑？
三个经典新手坑：第一，JSON 语法里最后一项后面多留了一个逗号导致整个文件解析失败；第二，直接抄了两年前旧博客里的老版本模板（包含已废弃的 `geoip`/`geosite` 或旧版 `dns` 写法），在新内核上直接报错；第三，在 `dns` 和 `route` 里把国内 DNS 服务器地址本身也导进了代理，造成“死循环”连不上网（一定要确保用于解析远程节点域名和国内域名的底层直连 DNS 走 `direct` 出口）。

---

*本文最近核对更新于 2026-12-19。延伸阅读：[sing-box 与 Mihomo 区别](/protocols/sing-box-vs-mihomo)｜[全平台客户端总览](/clients/)｜[代理协议专题总览](/protocols/)。*
