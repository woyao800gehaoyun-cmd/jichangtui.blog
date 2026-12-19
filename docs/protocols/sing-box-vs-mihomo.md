---
title: sing-box与Mihomo区别：两大现代通用代理内核架构、配置、内存与生态对比
seoTitle: sing-box和Mihomo（Clash.Meta）有什么区别？全面对比与客户端选型指南（2026—2027）
description: 深度对比 2026—2027 年两大主流通用代理内核 sing-box 与 Mihomo（原 Clash.Meta）：配置语法（JSON vs YAML）、商业机场订阅生态、.srs 与 .mrs 内存表现、版本升级兼容性、内核迁移指南及全平台客户端选型建议。
date: 2026-12-19
updatedAt: 2026-12-19
---

# sing-box与Mihomo区别：后Clash时代双雄内核深度对比与迁移指南

> **先说结论**：自从原版 Clash 在 2023 年底归档停更后，2026—2027 年的多协议代理内核江湖已经高度收敛为“双雄格局”：**Mihomo（原 Clash.Meta）** 与 **[sing-box](/protocols/sing-box)**。两者都使用 Go 语言编写，都原生支持 **SS 2022、VLESS Reality、Trojan、Hysteria2、TUIC v5、WireGuard** 等几乎所有现代协议，而且实际转发网速在现代设备上没有体感差异。它们真正的分水岭在于使用门槛与生态定位：**Mihomo 是海量 Clash 商业机场订阅的正统继承者，买完机场复制链接 30 秒开箱即用、升级极少炸配置；sing-box 是从零重构的全平台统一平台，在极限低内存控制（iOS 50MB 红线 / 低配软路由）、服务端客户端一体化以及官方免费全端 App（含 Apple TV）上优势独一档。**

## 一、双雄的出身与性格：务实承接派 vs 极客重构派

想选对适合自己的内核，先看懂这两个项目到底是为了解决什么问题而生的，它们骨子里的性格差异几乎解释了后面所有的优缺点。

### 1. Mihomo（原 Clash.Meta）：无缝接棒的务实派

很多用户一听“Mihomo”觉得陌生，其实它就是大家耳熟能详的 **Clash.Meta** 在原版 Clash 生态调整后的正式更名版本。

Mihomo 的核心使命非常务实：**100% 接住全行业几百家商业机场、几百万用户已经习惯的 Clash YAML 订阅和分流规则，同时把原版 Clash 没来得及支持的新协议（VLESS Reality、Hysteria2、TUIC v5、SS 2022、AnyTLS 等）以及现代 DNS 嗅探、二进制规则集 `.mrs` 全部无缝补齐。**

Mihomo 核心团队把精力全部押在“把内核本身打磨稳定”上，自己不写花哨的图形客户端，而是让社区百花齐放——结果孵出了如今桌面端口碑最好的 **[Clash Verge Rev](/clients/windows/clash-verge-rev)**、跨平台后起之秀 **[FlClash](/clients/android/clash-meta)**，以及 OpenWrt 软路由上极其成熟的 OpenClash 与 Nikki 插件。

### 2. sing-box：不背历史包袱的重构派

sing-box 从立项第一天起就没打算做 Clash 的兼容替代品，它的目标是做一个**“面向未来十年的下一代通用代理平台（Universal Proxy Platform）”**。

因为不背原版 Clash 的历史配置包袱，sing-box 的设计非常纯粹、也非常硬核：
- 采用强类型、零歧义的 **JSON** 配置体系，把 DNS、入站（Inbound）、出站（Outbound）、路由（Route）拆得清清楚楚；
- 率先推出轻量二进制规则集 **`.srs`**，把内存占用压到了行业标杆水平；
- **一套核心既能装在海外 VPS 上当服务端，又能装在手机、电脑、Apple TV 和软路由上当客户端**；
- 果断砍掉停更不安全的历史协议（例如直接移除 [SSR](/protocols/ssr)）；
- 官方亲自维护 **SFI（iOS / iPadOS / tvOS）、SFM（macOS）、SFA（Android）** 三大免费原生客户端。

## 二、十二维度全景对比表：sing-box vs Mihomo

把普通用户和进阶玩家最关心的 12 个维度摆在一张表里，优劣边界立刻清晰：

| 对比维度 | [sing-box](/protocols/sing-box) | Mihomo (Clash.Meta) |
| :--- | :--- | :--- |
| **配置文件格式** | **JSON**（严格强类型，不支持标准注释，机器友好） | **YAML**（人类可读性强，支持注释，手改规则轻松） |
| **商业机场原生订阅覆盖** | 稳步提升，但仍有不少机场未直出最新大版本 JSON 订阅 | **绝对统治级**（绝大多数商业机场默认第一优先级维护） |
| **现代协议支持** | SS 2022 / VMess / VLESS Reality / Trojan / Hy2 / TUIC / WireGuard 全覆盖 | 同等全覆盖，协议跟进速度同样处于第一梯队 |
| **历史 SSR 协议兼容** | **明确不支持（已彻底移除）** | 保留历史遗留兼容 |
| **二进制规则集与内存** | **`.srs` 规则集**，内存控制极度克制（极利好 iOS 与低配路由） | **`.mrs` 规则集**，内存较早期大幅优化，复杂配置下略高于精简 sing-box |
| **大版本升级兼容性** | **演进激进**：大版本更新常按期移除旧字段，老配置易报错 | **温和稳健**：高度注重向后兼容存量 Clash 订阅，升级不易炸配置 |
| **官方图形客户端** | 官方亲自提供 **SFI (iOS/tvOS)、SFM (macOS)、SFA (Android)** | 核心团队专注内核，社区提供 **Clash Verge Rev、FlClash** 等顶级 GUI |
| **服务端 + 客户端一体** | **原生支持**（VPS 与本地端统一一套核心与语法） | 专注本地客户端与局域网网关（不做常规 VPS 服务端） |
| **DNS 与路由精细度** | DNS 规则与路由规则完全解耦，表达力极强（编写门槛较高） | 规则语法直观（`DOMAIN-SUFFIX`、`PROCESS-NAME`），新手十分钟上手 |
| **规则覆写与微调便利度** | 需改完整 JSON 或借助外部模板生成 | Clash Verge Rev 等客户端内置可视化覆写/脚本，增删单条规则极方便 |
| **Apple TV / iOS 零成本体验** | **外区 App Store 免费下载 SFI**，支持 iCloud 同步 | iOS 生态对应兼容 Clash 规则的 **[Stash](/clients/ios/stash)** 需付费购买 |
| **OpenWrt 软路由生态** | HomeProxy 等轻量插件口碑极佳，128MB 路由压力小 | OpenClash / Nikki 生态极其成熟，教程海量 |

## 三、决定你日常体验的六大关键较量

表格看完了，真正影响你每天舒不舒服的，其实是下面这六个极其具体的实操差距。

### 较量 1：买完商业机场，谁能最快“30 秒用上”？

这一局 **Mihomo 几乎是碾压级胜出**。

目前中文商业机场的后端面板（如 V2Board、Xboard 等），几乎 99% 都把 **Clash (Mihomo) 订阅** 当作头号维护对象。普通消费者买完机场套餐，点击“一键导入 Clash”或者复制订阅链接贴进 **Clash Verge Rev** / **FlClash**，不到半分钟，所有香港、日本、美国节点、自动测速分组、国内外分流规则全部就位，直接就能刷外网。

换成 **sing-box 官方客户端（SFI / SFA / SFM）**，情况就复杂得多：
- 不少商业机场后台根本没有直接提供 sing-box 订阅，只给了 Clash YAML 和通用 Base64 链接；
- 就算某些机场提供了 sing-box 订阅，它后台用的转换模板也未必跟得上你手机里最新升级的 sing-box 大版本；
- 普通新手如果不懂自己搭订阅转换服务或修改远程模板，很容易第一步就被拦在“配置解析失败”的报错弹窗外面。

### 较量 2：点了“更新客户端”之后，会不会突然不能上网？

这是很多长期用户从 sing-box 切回 Mihomo、或者给家人装机时坚决选 Mihomo 的最大原因。

- **Mihomo 的兼容哲学**是“绝不轻易把老用户的订阅搞挂”。哪怕内核升级了十几个版本、引入了全新的 `.mrs` 二进制规则和现代协议字段，两年前机场下发的老式 Clash YAML 订阅贴进去大概率依然稳稳能跑。
- **sing-box 的迭代哲学**是“清理技术债绝不手软”。在 1.8 → 1.10 → 1.11 → 1.12+ 的演进过程中，sing-box 陆续弃用并彻底移除了旧版 `geoip` / `geosite` 引用、`inbound` 里的旧式嗅探开关以及旧版特殊 `outbound`（`direct`/`block`/`dns` 逐步转向 `route.action` 路由动作）。对极客和开发者来说，这种演进让配置逻辑越来越优雅；但对普通消费者来说，App Store 半夜自动把 iPhone 上的 SFI 升了个大版本，第二天上班路上梯子直接报错打不开，确实非常崩溃。

### 较量 3：iOS 50MB 内存红线与低配 OpenWrt 软路由实测

聊到硬件资源压榨，这一局 **sing-box 展现出极强的工程实力**。

苹果 iOS 系统给所有第三方 VPN 扩展（Network Extension）划了一道死命令：**后台内存一旦超过 50MB，系统直接强杀不商量**。以前很多老内核一加载庞大的传统规则数据库就直奔 60MB～100MB，导致 iPhone 锁屏断流成了家常便饭。

sing-box 率先在全生态强制推行高度压缩的二进制规则集 **`.srs`**，按需加载规则模块，在 iPhone 和 128MB 内存的入门级 OpenWrt 路由器上都能把内存压在极其克制的区间内，长期挂机非常稳。

当然，**Mihomo 也没有原地踏步**——如今的 Mihomo 同样全面支持了二进制规则集 **`.mrs`**，内存占用比早年原版 Clash 下降了一大截。在 2GB/4GB 内存的 x86 软路由、现代安卓手机以及 Windows/macOS 电脑上，两者的内存差异对日常使用已经完全无感；只有在 **128MB 极低内存硬路由** 或者 **iOS 免费原生开源 App（SFI）** 这两个极限场景下，sing-box 的精简优势依然明显占优。

### 较量 4：临时想改一条分流规则，谁更顺手？

日常上网总会遇到这种小需求：“公司内网的某个海外 SaaS 域名我想强制直连”“某个新出的 AI 工具我想单独指定走新加坡节点”“把某台测试设备的流量全走代理”。

- 在 **Mihomo（搭配 Clash Verge Rev / FlClash）** 里，这件事简单到几乎不需要查文档：点开客户端内置的“全局扩展覆写配置”或图形化规则管理，写上一句直白的 `DOMAIN-SUFFIX,example.com,DIRECT`（YAML 还支持用 `#` 随手写中文备注），点保存立刻生效，哪怕机场下次更新订阅，你的自定义规则也会自动叠加保留。
- 在 **sing-box** 里，标准 JSON 不允许写注释，逗号多一个少一个就报错；而且因为 DNS 和 Route 解耦，有时候加一条特殊域名分流，既要改 `route.rules` 又得留意 `dns.rules` 里有没有冲突。对习惯用代码编辑器和脚本自动生成配置的开发者来说这叫“严谨可控”，对只想随手加条规则的普通人来说就是不小的心智负担。

### 较量 5：五大操作系统客户端生态实况

| 操作系统 | Mihomo 生态主力客户端 | sing-box 生态主力客户端 | 普通消费者选型建议 |
| :--- | :--- | :--- | :--- |
| **Windows** | **[Clash Verge Rev](/clients/windows/clash-verge-rev)**、FlClash | **[v2rayN](/clients/windows/v2rayn)**（多内核自动切换）、Hiddify、GUI.for.SingBox | 商业机场订阅首选 **Clash Verge Rev**；喜欢单节点自由组合选 **v2rayN** |
| **macOS** | **[Clash Verge Rev Mac](/clients/macos/clash-verge-rev-mac)**、Stash（兼容生态） | **[SFM (sing-box Mac)](/clients/macos/sing-box-mac)**、Hiddify | 怕折腾选 **Clash Verge Rev**；有现成新版 sing-box 订阅可选轻量 **SFM** |
| **Android** | **[Clash Meta / FlClash](/clients/android/clash-meta)** | **[SFA (sing-box Android)](/clients/android/sing-box-android)**、Hiddify、NekoBox | 商业机场 Clash 订阅首选 **FlClash**；极简自建选 **SFA** |
| **iOS / iPadOS / tvOS** | **[Stash](/clients/ios/stash)**（付费，深度兼容 Clash YAML） | **SFI (sing-box Apple)**（外区免费，支持 Apple TV） | 想省心兼容所有订阅买 **[Shadowrocket](/clients/ios/shadowrocket)** 或 **Stash**；想免费开源/用 Apple TV 选 **SFI** |
| **Linux / OpenWrt 软路由** | **[Mihomo Linux](/clients/linux/mihomo-linux)**、OpenClash、Nikki | **[sing-box Linux](/clients/linux/sing-box)**、HomeProxy | 128MB 低配路由与极客首选 **sing-box**；习惯 Clash 规则生态选 **Nikki / Mihomo** |

### 较量 6：老版 Clash 用户内核迁移指南（别走弯路）

如果你电脑或手机里至今还装着 2023 年底就已经归档停更的**原版 Clash for Windows** 或老版 **Clash for Android**，现在正准备升级换代，两条迁移路线的成本完全不同：

- **路线 A：原版 Clash → Mihomo（Clash Verge Rev / FlClash）——几乎零成本无缝平移**
  1. 直接安装新版 Clash Verge Rev（桌面）或 FlClash（安卓）；
  2. 把你原来正在用的机场 Clash 订阅链接原封不动复制粘贴进去导入；
  3. 原来的手动选节点分组、分流习惯、甚至大部分自定义规则覆写都能直接沿用，同时立刻解锁机场新上的 VLESS Reality、Hysteria2、TUIC v5 和 SS 2022 节点。
- **路线 B：原版 Clash → sing-box（SFI / SFA / SFM / HomeProxy）——需要切换订阅范式**
  1. 先登录机场后台确认是否直接提供适配当前 sing-box 大版本的原生 JSON 订阅；
  2. 如果机场没提供，需要借助支持最新 sing-box 语法的订阅转换工具，把机场节点转换成 sing-box JSON 模板；
  3. 提前把老客户端保留一周做双轨验证，确认微信、国内银行 App、公司内网和晚高峰视频都正常后再彻底卸载旧软件。

### 较量 7：DNS 分流与 FakeIP 防泄漏，谁更好排错？

在实际使用里，很多用户以为“网速慢”是节点不行，其实一半以上的罪魁祸首是 **DNS 解析绕路或 DNS 泄漏**（例如国内 B 站、淘宝被海外 DNS 解析到了绕道美国的节点，或者海外域名被国内运营商 DNS 污染返回了假 IP）。两个内核在 DNS 引擎上都非常强，但上手和排错手感很不一样：

- **Mihomo 的 DNS 逻辑偏“一站式托管”**：开启 `enhanced-mode: fake-ip` 并配合内置域名嗅探（`sniffer`），再加上机场自带的 `nameserver-policy` 分流表，普通用户几乎不用管背后怎么解析——绝大多数主流商业机场的 Clash 订阅早就帮你把国内 DNS（阿里/腾讯 DoH）和海外代理 DNS 配妥了，万一遇到某个国内软件不兼容 FakeIP，在 `fake-ip-filter` 列表里加一行域名就搞定。
- **sing-box 的 DNS 逻辑偏“精密手术刀”**：它可以针对不同的入站、不同的规则集甚至不同的出站精细指定独立 DNS 服务器，支持 DoH、DoT、DoQ、H3 以及 RCode 拦截，表达能力比 Mihomo 更细；但代价是一旦你自己改配置时忘了把用于解析代理服务器域名的底层 DNS 设为直连，或者规则顺序写反了，就容易陷入“代理等 DNS、DNS 又走代理”的死循环，对新手的排错要求明显更高。

### 较量 8：家庭多设备（手机 + 电脑 + 电视 + 游戏机）的现实部署对比

如果家里只有一两台手机电脑，装各自平台的客户端就够了；可一旦客厅里多了 Apple TV、Switch/PS5 游戏机或者海外版智能电视，两个内核的生态玩法就会彻底拉开：

- **Apple TV 场景**：如果你家里有 Apple TV 4K 且不想折腾软路由，**sing-box 官方的 SFI** 堪称杀手锏——外区 App Store 免费安装，通过 iCloud 直接同步你在 iPhone 上配好的订阅，几分钟就能让 Apple TV 流畅看 YouTube、Netflix、Disney+；而 Clash 阵营在 tvOS 上对应的第三方软件（如 Stash）需要单独付费。
- **全家透明代理软路由场景**：如果家里装了 OpenWrt 软路由统一接管所有 Wi-Fi 设备，**128MB/256MB 内存的硬路由**优先考虑 **sing-box（搭配 HomeProxy）**，二进制 `.srs` 规则集能把后台内存压得很稳；如果是 **2GB/4GB 内存的 x86 小主机软路由**，直接装 **Mihomo（Nikki / OpenClash）** 贴入机场 Clash 订阅，中文管理界面、节点测速面板和日常维护体验对普通家庭用户要友好得多。

## 四、选型决策：你到底该站哪一边？

其实根本不需要陷入非黑即白的站队焦虑，按自己的使用画像对号入座即可：

### 闭眼选 Mihomo（Clash Verge Rev / FlClash / Stash）的三类人
1. **绝大多数购买商业机场订阅的普通消费者**：追求复制链接 30 秒搞定、开箱自动分流、少看英文报错；
2. **偶尔想自己加几条白名单/黑名单规则的办公族**：YAML 语法直白、图形化覆写工具成熟；
3. **帮家人、朋友或不太懂技术的同事装机**：升级客户端不炸配置，能省去 90% 的远程售后麻烦。

### 强烈建议拥抱 sing-box 的三类人
1. **开发者、Linux 运维与 OpenWrt 低内存软路由玩家**：看重严格可编程的 JSON 架构、低内存占用以及优雅的 TProxy/TUN 透明代理；
2. **海外 VPS 自建节点玩家**：服务端和客户端共用同一套 sing-box 核心，只学一套文档就能从服务器管到手机；
3. **Apple TV 用户或不想买付费 iOS 代理 App 的苹果全家桶用户**：前提是手头有适配最新大版本的 sing-box 订阅源，用免费开源的 SFI + iCloud 同步体验极佳。

### 更聪明的玩法：完全不必二选一！
很多资深用户的真实方案就是**双核混搭**：主力 Windows/Mac 电脑用 **Clash Verge Rev（Mihomo）** 一键跑商业机场订阅，省心干活；家里的 OpenWrt 软路由或自己的海外 VPS 跑 **sing-box**，极致省内存且可控；甚至在 Windows 上装一个 **[v2rayN](/clients/windows/v2rayn)**，它内部同时集成了 Xray-core、sing-box 和 Mihomo，根据不同节点的协议自动调度对应内核，连手动切换的麻烦都省了。

如果你正准备配合现代客户端挑选一家计费透明、套餐灵活的商业机场，可以参考本站截至 **2026-12-19** 最新核对的 [2026—2027 机场推荐排行榜](/ranking/) 与 [机场数据库](/airport/)，当前六家初始收录品牌的推荐顺位为：
- **#1 [光年梯](/airport/guangnianti)**（¥18/月 120G 起步，覆盖 ¥89/年 轻度年付及 ¥89/200G 不限时流量包，优惠码 `GNT80`）
- **#2 [极连云](/airport/jilianyun)**（¥18/月 100G 起步，500G/1T 重度大流量档单价突出，优惠码 `JLY888`）
- **#3 [快狸](/airport/kuaili)**（¥15/月 50G 低门槛试水，¥35/250G 中高流量甜点档，优惠码 `kl888`）
- **#4 [速界](/airport/sujie)**（¥15/月 50G 起步，130G/260G/550G 冗余流量月付档，优惠码 `sujie888`）
- **#5 [边缘节点](/airport/bianyuanjiedian)**（¥25/月 100G 极简固定月付，优惠码 `xk808`）
- **#6 [可信云](/airport/kexinyun)**（¥15/月 60G 起步，等比阶梯最高 1.2T/月，优惠码 `kxy80`）

透明说明：以上六家品牌公开页面中，关于**是否直接提供最新大版本 sing-box 原生 JSON 订阅，以及底层具体协议与物理线路构成**目前均标注为**待核实**。建议先按月付小套餐下单，登录后在用户中心实测订阅格式（Clash 订阅或 sing-box 订阅）与本地晚高峰稳定性。导入操作可参考 [机场订阅怎么导入全攻略](/guides/subscription-import)。

## 五、双核使用与迁移时的五类高频排错

1. **把机场给的 Clash 订阅直接贴进 SFI / SFA，提示格式错误**
   - 两种内核的配置格式彻底不互通（YAML vs JSON）。确认机场后台有没有单独的 sing-box 订阅按钮；若没有，直接改用 Clash Verge Rev / FlClash / Stash / Shadowrocket 即可。
2. **sing-box 升级到最新大版本后，昨天还能用的订阅突然报 `unknown field` 或 `deprecated`**
   - 这是 sing-box 移除了旧版废弃字段。去机场用户中心重新拉取适配新版 sing-box 的订阅链接，或将转换模板升级到对应版本号（如 1.11+/1.12+）。
3. **Clash Verge Rev 开启 TUN 模式后，国内银行软件打不开或局域网 NAS 失联**
   - 检查 TUN 模式是否开启了严格路由且未放行私网段，或者日常只需浏览器上网时切回“系统代理模式”即可避免大部分本地软件冲突。
4. **控制面板（Dashboard）怎么选？两家通用吗？**
   - **完全通用！** sing-box 在 `experimental.clash_api` 里原生兼容了 Clash 外部控制接口，所以无论是 Mihomo 还是 sing-box，都可以直接用 **Metacubexd、Zashboard 或 Yacd** 等现代网页控制面板来切换节点、看实时流量和排查连接日志。
5. **同一条机场订阅，在 Mihomo 和 sing-box 里延迟测速数字略有不同**
   - 属正常现象。两个内核默认的测速目标 URL（如 Google `generate_204` vs Cloudflare）、并发探测超时机制以及首包连接复用策略略有差异，几十毫秒的测速浮动并不代表真实上网速度有差距，实际体验请以晚高峰打开网页和播放 4K 视频为准。更多排错方法见 [机场节点连接失败排查手册](/knowledge/connection-troubleshooting)。

## 六、常见问题（FAQ）

### Q1：sing-box 和 Mihomo 哪个上网速度更快？
在普通电脑和现代智能手机上，**两者的实际代理吞吐速度几乎没有体感差别**。两者底层都是高性能 Go 语言并发模型，跑满千兆宽带对现代 CPU 来说绰绰有余。决定你网速快慢的核心永远是机场的底层物理线路（[中转](/routes/transit) / [BGP](/routes/bgp) / [IEPL](/routes/iepl)）、出口带宽余量和晚高峰负载，而不是这两个内核之间的微秒级开销差。

### Q2：Mihomo 就是 Clash.Meta 吗？以后还会再改名吗？
是的，**Mihomo 就是原 Clash.Meta 内核的正式更名版本**，核心开发团队和代码库一脉相承。目前 Mihomo 这个名称已经稳定沿用多年，成为 Clash Verge Rev、FlClash、Nikki 等主流现代 Clash 客户端的统一内核名称。详见 [Clash 生态客户端中心](/clients/clash)。

### Q3：如果机场同时提供了 Clash 订阅和 sing-box 订阅，我该导入哪一个？
完全取决于你手头装的是什么客户端：用 **Clash Verge Rev、FlClash、Stash** 就导入 **Clash 订阅**；用 **SFI、SFM、SFA、sing-box Linux** 就导入 **sing-box 订阅**。切忌张冠李戴互相混导。

### Q4：新出的协议（比如 Hysteria2、TUIC v5、AnyTLS），哪个内核跟进得更快？
**两者跟进速度都极快，基本处于同一第一梯队。** 很多时候 sing-box 会率先落地某项前沿传输或协议规范，Mihomo 也会在极短时间内跟进适配（反之亦然），普通用户完全不用担心选了其中哪一个会长期吃不上新协议。

### Q5：为什么很多人说 iOS 上用 SFI 容易崩溃，或者用着用着报错？
通常有两个原因：一是导入了体积过大的传统全量规则而不是轻量二进制 `.srs` 规则集，踩中了 iOS 后台 VPN 扩展的 50MB 内存红线；二是 App Store 自动更新把 SFI 升到了新大版本，而机场下发的远程 JSON 模板还在用已废弃的旧语法。改用精简 `.srs` 规则并保持订阅模板版本对齐，SFI 在 iOS 上其实非常省电稳健。

### Q6：Mihomo 支持服务端部署吗？我能拿 Mihomo 装在海外 VPS 上当节点服务端吗？
**不建议，Mihomo 的定位是本地客户端与局域网代理网关**（虽然它有基础的入站转发能力，但并不面向公网抗探测多用户服务端场景）。如果你要自己买海外 VPS 搭建节点服务端，应该选 **sing-box** 或 **Xray-core**。

### Q7：我在 Windows 上同时装了 Clash Verge Rev 和 v2rayN，会不会冲突？
安装本身不会冲突，但**千万不要同时开启两者的系统代理或 TUN 虚拟网卡**，否则两个软件会互相抢占系统端口和路由表，导致整个电脑彻底断网。日常使用时，只保留其中一台软件运行，切换另一台前务必先彻底退出前者。

### Q8：软路由上用 OpenClash、Nikki（Mihomo）还是 HomeProxy（sing-box）好？
如果软路由是内存只有 128MB/256MB 的入门级 ARM 路由器，且你手头有现成的 sing-box 配置，**HomeProxy（sing-box）** 更轻量、更不容易内存溢出；如果是 2GB/4GB 内存的 x86 软路由，且你用的都是标准商业机场 Clash 订阅，**Nikki 或 OpenClash（Mihomo 内核）** 的订阅导入与中文可视化界面会省心得多。

### Q9：普通小白完全看不懂 YAML 和 JSON，有没有“闭眼装”的终极答案？
有：**Windows / macOS 直接装 [Clash Verge Rev](/clients/windows/clash-verge-rev)，Android 装 [FlClash](/clients/android/clash-meta)，iPhone 装 [Shadowrocket](/clients/ios/shadowrocket)**。这套组合覆盖了几乎 100% 商业机场的开箱一键订阅，不需要你写一行 YAML 也不需要懂任何 JSON，遇到问题全网中文教程也最多。

---

*本文最近核对更新于 2026-12-19。延伸阅读：[sing-box 通用内核指南](/protocols/sing-box)｜[代理协议专题总览](/protocols/)｜[全平台客户端中心](/clients/)。*
