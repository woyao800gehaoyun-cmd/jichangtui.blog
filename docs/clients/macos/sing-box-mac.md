---
title: sing-box Mac 配置方法：Apple 原生客户端与 Homebrew 命令行部署
seoTitle: sing-box Mac 教程：macOS 客户端安装、JSON 订阅导入与 TUN 配置
description: 面向 macOS 用户的 sing-box 完整配置教程，涵盖官方 Apple 客户端（SFM）与 Homebrew 命令行两种部署路线、sing-box 订阅导入、分流路由说明与故障排查。
date: 2026-12-19
updatedAt: 2026-12-19
schemaType: SoftwareApplication
appName: sing-box (macOS)
operatingSystem: macOS
---

# sing-box Mac 配置方法：Apple 原生客户端与 Homebrew 命令行部署

> **版本与核对声明**：资料核对日期：2026-12-19，具体版本号以官方 Release 或 App Store 为准。

如果你平时用 Mac 写代码，对动辄吃几百兆内存的桌面客户端深恶痛绝，或者想体验目前代理圈协议支持最全、架构最干净、续航表现最稳的新一代统一代理平台，那 **sing-box** 绝对值得你花十分钟了解一下。

和 Clash / Mihomo 生态不一样，sing-box 从诞生起就主打“大一统、极简、原生化”：它抛弃了历史包袱沉重的旧配置规范，统一采用结构清晰的 **JSON 配置文件**，原生支持 VLESS-Reality、Hysteria2、TUIC、ShadowTLS、WireGuard、Trojan、VMess 等几乎全部现代协议。在 macOS 上，官方更是直接提供了两条风格迥异的部署路线：
- **路线一（图形界面，省心原生）**：官方 Apple 客户端 **sing-box for macOS（简称 SFM）**，原生调用 macOS Network Extension，挂在菜单栏里又轻又稳；
- **路线二（极客命令行，高度可控）**：通过 **Homebrew** 安装纯内核，配合本地 `config.json` 与后台服务运行，内存占用极低，适合开发机和习惯终端操作的老手。

这篇教程就站在真实 Mac 用户的角度，把这两条路线的适用人群、前置准备、一步步安装配置、sing-box 订阅格式避坑、TUN 与 DNS 防泄露调优以及常见排错讲透。

---

## 一、软件定位、两条路线对比与适用场景

- **软件定位**：新一代开源通用代理平台，以极低的资源占用、严谨的 JSON 路由/DNS 架构和最快的现代协议跟进速度著称。想了解它和 Mihomo 的底层取舍，可以先看 [sing-box 与 Mihomo 对比](/protocols/sing-box-vs-mihomo)。
- **支持平台**：macOS（完整原生支持 Apple Silicon M1/M2/M3/M4 与 Intel 架构）；同时全平台覆盖 [Android](/clients/android/sing-box-android)、iOS、Windows 与 [Linux](/clients/linux/sing-box)。

### 官方 SFM 客户端 vs Homebrew 命令行：我该选哪条路线？

| 对比维度 | 路线一：SFM 图形客户端（推荐多数人） | 路线二：Homebrew 命令行（极客/开发者） |
| :--- | :--- | :--- |
| **获取方式** | 非国区 Mac App Store（或官方 GitHub 独立签名的 pkg/dmg） | 终端执行 `brew install sing-box` |
| **操作方式** | 苹果原生图形界面 + 菜单栏快捷开关，支持一键导入远端订阅 URL | 纯 JSON 配置文件 + `brew services` 后台守护 + 终端/Web 面板 |
| **TUN 接管方式** | 原生 macOS Network Extension，权限安全、合盖唤醒稳 | 需配合系统代理或 `sudo` 提权跑 TUN，适合精细控制本地混合端口 |
| **上手门槛** | 中低（前提是机场原生提供 sing-box 订阅） | 偏高（需要看懂 JSON 结构并手动排查配置语法） |
| **适合人群** | 想要极轻原生体验、机场后台明确提供 sing-box 订阅的 Mac 用户 | 习惯终端管理一切、自己维护 JSON 规则或组合多个自建节点的开发者 |

> **诚实劝退提醒**：如果你的机场后台**只提供 Clash YAML 订阅或通用 Base64 订阅，没有原生提供 sing-box JSON 订阅**，而且你平时不想自己折腾转换脚本或手写 JSON，那么直接去装 **[Clash Verge Rev Mac](/clients/macos/clash-verge-rev-mac)**（免费）或 **[Stash Mac](/clients/macos/stash-mac)**（付费原生）会省心十倍，千万别为了追求“新概念”硬啃 JSON 配置。

---

## 二、部署前准备：先查订阅格式，再清旧代理

1. **确认你的机场是否支持 sing-box 订阅**：
   - 登录机场官网后台，在“一键订阅”或“复制订阅链接”区域查看有没有明确标着 **sing-box 订阅**（部分机场的通用自适应订阅也能根据 sing-box 的 User-Agent 自动下发 JSON，但最好先确认）。
   - **常见新手误区**：把 Clash 的 YAML 订阅链接或者通用 Base64 链接直接硬塞进 sing-box，结果一定会报 `invalid character` JSON 解析错误。
2. **彻底关闭并清理旧代理软件**：
   - 先退出旧版 ClashX、Clash Verge Rev 或 V2rayU，检查 **系统设置 -> 网络 -> 当前 Wi-Fi -> 详细信息 -> 代理**，确保 HTTP/HTTPS/SOCKS 代理开关全部处于关闭状态，避免端口冲突。
3. **校准 Mac 系统时间**：
   - 在“系统设置 -> 通用 -> 日期与时间”确认已开启自动设置时间。

---

## 三、路线一实战：使用官方 SFM（sing-box for macOS）图形客户端

这是绝大多数 Mac 用户体验 sing-box 最舒服的方式，自带苹果原生 UI 和 Network Extension 接管能力。

### 第一步：获取并安装官方 SFM 客户端
- **方式 A（最省心）**：在 Mac 上登录非国区 Apple ID，打开 Mac App Store 搜索官方出品的 **sing-box VT**（或官方正版 sing-box 客户端）直接免费下载安装，自动签名、自动更新，零 Gatekeeper 拦截。
- **方式 B（GitHub 独立版）**：如果手头没有外区 Apple ID，也可以前往 sing-box 官方 GitHub Releases 下载独立版 macOS 安装包（认准你的芯片架构或通用包），拖入“应用程序”后如遇 Gatekeeper 提示，用 `sudo xattr -r -d com.apple.quarantine "/Applications/SFM.app"` 放行即可。

### 第二步：导入机场 sing-box 远端订阅（Remote Profile）
1. 启动 SFM，在左侧导航栏点击 **Profiles（配置）** -> 点击右上角 **`+`** 号新建配置。
2. 填写基础信息：
   - **Name（名称）**：起一个方便区分的名字（如“光年梯-singbox”）；
   - **Type（类型）**：选择 **Remote（远程订阅）**；
   - **URL**：粘贴从机场后台复制的 **sing-box 订阅链接**；
   - **Auto Update（自动更新）**：开启，并将更新间隔设为 **`1440`** 分钟（每天自动拉取一次最新节点）。
3. 点击 **Create（创建）**，SFM 会自动下载并校验这份 JSON 配置的语法是否合法。如果校验通过，就会出现在配置列表里；**点击选中它将其设为当前活动配置**。

### 第三步：授权网络扩展并启动代理
1. 切回左侧 **Dashboard（仪表盘）**，点击顶部的 **Enabled（启动）** 开关。
2. 首次启动时，macOS 会弹出系统提示询问“sing-box 想要添加 VPN 配置 / 网络扩展”，点击 **允许（Allow）** 并通过指纹或开机密码确认。
3. 启动成功后，你可以在 **Groups（策略组）** 标签页里看到机场下发的节点分组，点击测速图标测试延迟，按需挑选稳定节点（日常网页选低延迟香港/新加坡/日本；用 AI 工具或连 SSH 请手动固定选**新加坡、日本、台湾或美国**节点，避开香港）。
4. 打开浏览器测试：百度/B 站走本地直连秒开，Google/GitHub 走代理秒开，仪表盘里同步跳动上下行流量曲线，说明 SFM 已经完美接管！

---

## 四、路线二实战：通过 Homebrew 在终端部署 sing-box

如果你更喜欢把代理当成一个安静的本地后台服务（只监听本地端口，绝不碰系统全局虚拟网卡，想让哪个软件走代理就给谁配），Homebrew 路线会非常合你的胃口。

### 第一步：用 Homebrew 安装内核
打开 Terminal 或 iTerm2，先确保已安装 Homebrew，然后执行：

```bash
brew install sing-box
```

安装完成后，敲 `sing-box version` 确认能正常输出版本信息（具体版本号以你当前 Homebrew 拉取的官方最新 Release 为准）。

### 第二步：准备并校验本地 JSON 配置文件
1. 用 `curl` 把机场提供的 sing-box 订阅下载到本地配置目录（例如 `~/.config/sing-box/config.json`），或者放置你自己编写的精简 JSON 配置。
2. **上线前必做的一步——语法体检**：sing-box 的配置校验非常严格，随着版本演进偶尔会废弃旧字段。在启动前务必先跑一次内置校验命令：

```bash
sing-box check -c ~/.config/sing-box/config.json
```

如果没有任何报错输出，说明这份 JSON 配置完全符合当前内核规范；如果报了某行字段过时或语法错误，终端会精确指明出错的字段名，按提示修正后再启动。

### 第三步：以前台测试或后台守护运行
- **前台试跑看实时日志**：
  ```bash
  sing-box run -c ~/.config/sing-box/config.json
  ```
- **配合系统代理或终端环境变量使用**：
  查看你 `config.json` 里 `inbounds` 定义的本地混合监听端口（常见为 `7890` 或 `10808`，类型 `mixed`）。确认代理正常运行后：
  - 想让浏览器走代理：可以在 macOS 网络设置里把 HTTP/HTTPS/SOCKS 代理指向 `127.0.0.1` 和对应端口，同时在“忽略这些主机与域的代理设置”中保留 `localhost, 127.0.0.1, *.local, 192.168.0.0/16, 10.0.0.0/8`；
  - 想让终端按需走代理：在 `~/.zshrc` 里加一行 `alias proxyon='export https_proxy=http://127.0.0.1:7890 http_proxy=http://127.0.0.1:7890 no_proxy="localhost,127.0.0.1,::1"'`，随用随开，关掉零痕迹。
  - 验证终端代理通不通时，别敲 `ping google.com`（HTTP/SOCKS 代理默认不转发 ICMP 包），正确做法是执行 `curl -I https://www.google.com`，看到几百毫秒内返回 `HTTP/2 200` 或 `301/302` 响应头即说明整条链路彻底畅通。
- **需要长期后台自启**：可将验证通过的配置文件放到 Homebrew 指定的默认路径（通常位于 `/opt/homebrew/etc/sing-box/config.json` 或 Intel Mac 的 `/usr/local/etc/sing-box/config.json`），再用 `brew services start sing-box` 托管后台运行。以后每次修改配置，先 `sing-box check` 体检通过，再敲一句 `brew services restart sing-box` 无缝重载。

### 第四步：给 Homebrew 路线配一个可视化 Web 面板与定时拉取脚本
很多开发者喜欢命令行版 sing-box 的极低内存占用，但又希望偶尔切节点、看测速时能像图形软件一样点鼠标。只需两步就能兼得两者优点：
1. 在 `config.json` 的 `experimental.clash_api` 中配置本地控制端口（例如 `external_controller: "127.0.0.1:9090"`，切记只监听本机回环地址，不要暴露给公网或局域网），启动后在浏览器里打开 Metacubexd 或 Yacd 面板连上 `127.0.0.1:9090`，就能直观看到所有策略组、测延迟、切节点和查实时连接日志。
2. 订阅更新方面，如果机场经常调整中转入口，可以写一个极简的 shell 脚本：先用 `curl` 把最新 sing-box 订阅拉到临时文件，用 `sing-box check -c temp.json` 校验通过后再覆盖正式 `config.json` 并重启服务。这样哪怕机场某天不小心下发了带语法错误的订阅，你的旧配置也不会被冲坏，稳得像生产环境一样。

---

## 五、3 分钟读懂 sing-box 的 JSON 配置结构（出了错自己能定位）

很多新手看到 `config.json` 就头皮发麻，其实 sing-box 的配置结构极其工整，整个文件拆开就是 **6 个固定积木块**。认识这六个模块，以后遇到报错提示哪个字段有问题，你扫一眼就能找到位置：

| JSON 顶层区块 | 白话作用 | 日常排查重点 |
| :--- | :--- | :--- |
| **`log`** | 控制日志输出级别（如 `info`、`warn`、`error`） | 排错时临时调成 `info` 或 `debug`，正常用保持 `warn` 省磁盘空间 |
| **`dns`** | 定义国内 DNS、海外加密 DNS 以及哪些域名走哪个 DNS 解析 | 防 DNS 泄露核心区域；局域网 `.local` 或公司内网域名需在此放行直连解析 |
| **`inbounds`** | 入口：决定本机怎么把流量交给 sing-box（如 `mixed` 混合端口或 `tun` 虚拟网卡） | 检查 `listen_port` 是否和其他代理软件冲突，以及公共 Wi-Fi 下监听地址是否为 `127.0.0.1` |
| **`outbounds`** | 出口：存放机场的所有服务器节点、策略组（`selector` / `urltest`）以及 `direct` 直连 | 节点连不上、AI 工具地区不对时，重点检查这里选中的出站节点 |
| **`route`** | 路由分流大脑：按 `rule_set` 规则集、域名或 IP 决定每条流量走哪个出口 | 国内网站变慢或公司内网打不开，90% 问题都在这里的规则顺序或 `final` 兜底出站 |
| **`experimental`** | 实验性与扩展模块：如本地缓存文件（`cache_file`）和 Clash API Web 面板开关 | 开启 `cache_file` 能大幅加快规则集加载速度，记住上次选中的节点 |

---

## 六、sing-box 核心避坑：规则分流、TUN 边界、场景调优与 DNS 防泄露

sing-box 之所以在进阶玩家圈子里口碑极佳，核心在于它的 **路由（Route）** 和 **DNS 模块** 设计得非常严谨，但新手也最容易在下面这些实战场景里踩坑：

### 1. 千万别把所有流量都写进全局出站
在 sing-box 的 `route` 配置里，主流机场下发的规则都会采用 **Rule-set（规则集，替代了早期庞大的内置 geoip/geosite 文件）** 来精准拆分国内外流量：
- 国内域名、国内 IP 段以及 `ip_is_private: true`（局域网私网段）全部指向 `direct` 出站；
- 海外常用域名、AI 服务、流媒体分别指向对应策略组。
- 如果你手动把 `final`（兜底规则）改成了单一海外节点却删掉了国内直连规则，后果就等同于开了全局模式：iCloud 同步、App Store 更新和国内视频会把你的机场流量瞬间吸干。

### 2. SFM 的系统级接管（TUN）与公司 VPN 的共存规则
SFM 客户端默认通过 macOS Network Extension 创建虚拟隧道接管三层网络，这让终端（`git`、`brew`、`pip`、`curl`）和独立软件开箱即走分流规则，体验极其丝滑。
但记住两条红线：
- **连公司企业 VPN（Cisco AnyConnect / GlobalProtect / EasyConnect）前，务必先关掉 SFM 的代理开关**，防止两层系统 VPN 扩展抢占路由表导致彻底断网；
- 如果你同时订阅了苹果 iCloud+，建议关闭 **iCloud 专用代理（Private Relay）**，避免 Safari 访问海外 AI 服务时出口 IP 漂移。

### 3. 四类 Mac 典型场景的 sing-box 实用建议
- **日常移动办公 + AI 工具**：在 SFM 的 `Groups` 里把 AI 策略组手动固定在一条稳定的**新加坡、日本、台湾或美国**节点，避开香港 IP 和会自动跳转的 `urltest` 测速组；外出连咖啡馆 Wi-Fi 时确保 `inbounds` 仅监听 `127.0.0.1` 而非 `0.0.0.0`，严防局域网陌生人蹭代理。
- **重度开发者（Homebrew 命令行流）**：在 `~/.zshrc` 配合 `proxyon` / `proxyoff` 别名按需开关终端代理，并用 `brew services` 托管内核后台运行；每次修改配置或升级内核前，养成先跑一句 `sing-box check -c config.json` 的好习惯，绝不盲目重启。
- **4K 流媒体与大文件拉取**：刷高清视频或拉大型 Docker/模型镜像前，先确认所选节点的**流量倍率**（优先挑 `1x` 或低倍率节点），防止误挂高倍率专线把月度流量迅速耗光。
- **双订阅容灾习惯**：在 SFM 的 Profiles 里同时保存“主力月付机场”和“备用不限时流量包”两份配置，主力临时维护时 5 秒切换备用，开发和开会零中断。

### 4. 防 DNS 泄露与 Fake-IP 机制
sing-box 的 `dns` 配置通常把国内 DNS（如阿里/腾讯 DoH）与海外 DNS（如 Cloudflare/Google DoH 经由代理出口查询）严格隔离，并在 TUN 模式下结合 `fakeip` 避免本地 DNS 污染。
- 如果你发现开启 SFM 后，家里局域网的 `.local` 设备、AirDrop 或公司内网域名解析异常，检查配置文件的 `dns.rules` 是否把 `*.local`、局域网域名和公司内网后缀指向了本地/直连 DNS，并排除了 `fakeip` 劫持。
- 每次改完配置后，用浏览器无痕窗口跑一次 `dnsleaktest.com`，确认未出现国内运营商 DNS 即为合格。

---

## 七、sing-box Mac 高频报错与故障排查速查表

| 报错关键词 / 异常现象 | 背后真正原因 | 一步到位解决动作 |
| :--- | :--- | :--- |
| 导入订阅报 `invalid character` / `cannot unmarshal` | 贴错了 Clash YAML 或通用 Base64 订阅，不是 sing-box JSON 格式 | 回到机场后台复制专门的 **sing-box 订阅链接**；若机场确实不提供，改用 [Clash Verge Rev Mac](/clients/macos/clash-verge-rev-mac) |
| 校验或启动报 `unknown field` / `legacy ... is deprecated` | 机场下发的 sing-box 模板还停留在旧版语法，新版内核已废弃该字段（如旧版 `geoip`/`geosite` 或旧版 `inbound` 字段） | 通知机场更新 sing-box 模板；或使用机场同时提供的 Clash 订阅搭配 Clash Verge Rev / Stash 使用 |
| 订阅导入成功，但全部节点测速超时 | 1. Mac 系统时间偏差 > 90 秒<br>2. 机场套餐已到期或流量耗尽<br>3. 订阅过旧入口 IP 已变更 | 开启自动同步时间；登录机场后台检查套餐状态；在 SFM 里手动刷新一次远端订阅 |
| 启动 SFM 报错或一直卡在“正在连接” | macOS 未授予 Network Extension 系统扩展权限，或与其他 VPN 冲突 | 打开 **系统设置 -> 隐私与安全性** 查看是否有被拦截的系统扩展点击“允许”；先彻底退出其他 VPN 客户端 |
| 浏览器正常上网，但国内网银/淘宝/B 站很慢 | 规则集下载失败（导致国内直连规则未生效），流量全走了兜底海外节点 | 检查日志里 `rule_set` 是否报下载超时；开启代理后手动重载一次配置让规则集缓存落地 |
| Homebrew 命令行启动报 `listen tcp 127.0.0.1:7890: bind: address already in use` | 本机还有其他代理软件（如 Clash Verge Rev / Stash）占用了 `7890` 端口 | 退出其他代理软件，或者修改 `config.json` 中 `inbounds` 的 `listen_port` 为 `17890` |
| 用 SFM 时，Safari 访问 AI 服务仍提示“地区不受支持” | 当前策略组选了香港节点，或开启了苹果 iCloud 专用代理 | 在 Groups 里手动切到**新加坡、日本、台湾或美国**节点，关闭 iCloud 专用代理并清理站点 Cookie 重试 |
| 命令行模式下，修改 `config.json` 后重启依然报错找不到问题在哪 | JSON 多了个逗号、少了括号或字段层级不对 | 执行 `sing-box check -c ~/.config/sing-box/config.json`，终端会直接指出精确的行号和字段错误 |

---

## 八、长期维护清单：内核升级、规则集缓存与多端协同

sing-box 是一套迭代速度很快的现代引擎，在 Mac 上长期把它用稳，记住下面四条极简维护心法就够了：

1. **升级前先看配置兼容性（尤其 Homebrew 用户）**：用 `brew upgrade sing-box` 升级完内核后，别直接重启后台服务，养成先执行一次 `sing-box check -c ~/.config/sing-box/config.json` 的习惯。如果新版移除了某个过时字段，你能第一时间看到精确报错并修正，绝不会莫名其妙断网。
2. **给 `rule_set` 规则集留好本地缓存**：sing-box 如今普遍采用远程 `rule_set` 规则集做国内外分流。在配置里启用 `experimental.cache_file` 后，规则集和节点选择状态都会缓存到本地，下次开机或休眠唤醒时不需要重新从 GitHub 拉规则文件，启动秒级就绪，也避免了“断网状态下规则集拉不下来导致分流失效”的死循环。
3. **订阅安全与公共 Wi-Fi 红线**：无论是 SFM 里的远端 Profile URL 还是 Homebrew 本地 JSON 文件，里面都包含你的机场鉴权密钥或节点密码，切忌随意上传到公开 GitHub 仓库或截图发群；在咖啡馆或酒店公共 Wi-Fi 下，确认 `inbounds` 的 `listen` 字段为 `127.0.0.1` 而非 `0.0.0.0`。
4. **SFM + Clash Verge Rev 双备胎思维**：如果你用的机场哪天还没来得及跟进最新 sing-box 模板语法导致短暂报错，手里备一个免费的 [Clash Verge Rev Mac](/clients/macos/clash-verge-rev-mac)（两者不要同时运行），用同一家机场的 Clash 订阅无缝顶上，工作完全不受影响。

---

## 九、常见问题 FAQ

### Q1：普通 Mac 新手有必要直接上 sing-box 吗？
说句大实话：**如果机场后台直接提供现成的、持续维护的 sing-box 订阅，装 SFM 客户端非常轻巧顺手；但如果你的机场主要维护的是 Clash 订阅，普通用户完全没必要硬折腾 sing-box**，直接用 [Clash Verge Rev Mac](/clients/macos/clash-verge-rev-mac) 或 [Stash Mac](/clients/macos/stash-mac) 体验更省心，遇到问题网上的中文教程也多得多。

### Q2：sing-box 和 Mihomo 哪个网速更快？
在相同的机场节点和相同协议（比如同为 Hysteria2 或 VLESS-Reality）下，两者的极限吞吐速度基本没有体感差异，网速瓶颈 99% 在于你的本地宽带和机场晚高峰线路质量。sing-box 真正的优势在于**更低的内存占用、更干净的代码架构以及多端原生化体验**。

### Q3：我在 Mac 上用 SFM，怎么把配置同步给 iPhone？
如果你在 Mac App Store 和 iPhone App Store 下载的都是官方正版 sing-box 客户端（SFM / SFI）且登录同一个 Apple ID，在客户端设置里开启 **iCloud** 同步选项后，Profile 配置可以直接跨设备同步。

### Q4：Homebrew 装的 sing-box 怎么升级和卸载？
升级只需在终端执行 `brew upgrade sing-box`；如果之前用后台服务跑着，升级完顺手敲一句 `brew services restart sing-box` 即可。想彻底卸载时，先执行 `brew services stop sing-box`，再运行 `brew uninstall sing-box` 就干干净净，一点系统垃圾都不留。

### Q5：为什么有些机场的 sing-box 订阅在旧版能用，升级新版 sing-box 后就报错了？
sing-box 官方迭代非常果断，大版本更新时常会正式移除早先标记为弃用（deprecated）的配置语法（例如从老式 `geoip/geosite` 全面转向 `rule_set` 规则集）。如果你用的机场还没来得及同步升级模板，就会出现兼容性报错。遇到这种情况，要么等机场更新模板，要么直接用同一家机场的 Clash 订阅在 Clash Verge Rev 里先无缝过渡。

### Q6：命令行跑 sing-box 时，怎么像图形软件一样方便地切换不同节点？
只需在 `config.json` 的 `experimental` 区块里开启 `clash_api`（监听本地端口如 `127.0.0.1:9090`），然后用浏览器打开本地或在线的 Yacd / Metacubexd Web 控制面板连上 `127.0.0.1:9090`，就能在浏览器里可视化测速、切换节点和查看实时连接日志，兼顾命令行的极低内存占用和图形界面的直观操作。

### Q7：我在 Mac 上用 SFM 客户端，开着代理会不会影响 AirDrop（隔空投送）和接力？
正常情况下，规范的 sing-box 规则会把 `ip_is_private: true` 和 `*.local` 局域网段全部指向直连，不会影响 AirDrop。如果你开启 SFM 后发现 AirDrop 搜不到附近设备，检查配置文件里的 `route.rules` 是否漏掉了私网直连，或者在 `dns` 区块里确认 `.local` 后缀没有被 `fakeip` 劫持；日常纯浏览网页时也可以直接切换到无 TUN 依赖的方案，彻底零干扰。

### Q8：机场后台没有专门写“sing-box 订阅”，我把通用链接直接贴进 SFM 能用吗？
部分机场启用了自适应 User-Agent 订阅，会根据 `SFA/SFM/sing-box` 请求头自动吐出 JSON 配置，可以先直接试着导入一次；如果 SFM 立刻提示 `invalid character` 解析错误，就说明该机场目前未适配自动下发 sing-box JSON。遇到这种情况，最省心的做法是直接使用该机场的 Clash 订阅搭配 [Clash Verge Rev Mac](/clients/macos/clash-verge-rev-mac) 或 [Stash Mac](/clients/macos/stash-mac)，千万别把自己的机场订阅链接丢进网上来路不明的公开转换网站，以免泄露订阅密钥。

### Q9：我在公司需要连 Cisco AnyConnect 或 GlobalProtect 企业 VPN，sing-box Mac 怎么和它和平共处？
如果你用的是官方 **SFM 图形客户端**，因为它默认通过 macOS Network Extension 接管三层流量，连公司 VPN 前务必先点一下关掉 SFM 的总开关，等公司 VPN 退出后再恢复；如果你走的是 **Homebrew 命令行路线**（仅监听本地 `127.0.0.1:7890` 混合端口，不开 TUN），它和公司 VPN 几乎完全不冲突，只需把公司内网域名放进系统代理绕过列表，两边可以同时安稳运行。

### Q10：用 Homebrew 跑 sing-box 后台服务时，出错了去哪看报错日志？
在终端里可以直接执行 `brew services list` 查看 `sing-box` 服务的状态是不是 `started`（如果显示 `error` 说明启动崩溃）。排查具体报错最直接的办法是先 `brew services stop sing-box`，然后手动在前台敲一句 `sing-box run -c <你的配置文件路径>`，终端会把每一行初始化日志和红字报错原因清清楚楚打出来，修完再重新交回后台托管即可。

### Q11：如何彻底卸载官方 SFM 客户端，确保不残留系统 VPN 配置？
先在 SFM 仪表盘关闭代理开关并退出应用；接着打开 macOS 的 **系统设置 -> 网络 -> VPN**，如果列表里还有 sing-box 创建的虚拟网络配置，点击感叹号将其移除；最后把应用程序里的 SFM 拖入废纸篓，整台 Mac 的网络栈就会恢复到出厂般的干净状态。

---

## 十、关联机场选择指南（Mac 端多协议与订阅兼容推荐）

无论你是准备用 sing-box Mac 体验极简原生，还是准备同时搭配 Clash Verge Rev / Stash 双线备战，挑一家订阅维护勤快、计费透明、套餐档位贴合真实用量的机场才是核心。以下按本站 **2026—2027 最新推荐顺位**整理六家初始收录品牌（核对日期：2026-12-19，所有价格均为**打折前公开标价**，下单结算页请填入对应优惠码查看实时应付金额）：

1. **#1 [光年梯](/airport/guangnianti)**（优惠码：`GNT80`）—— **综合首选，全周期覆盖**
   - 常规月付 ¥18/月 120G 起（比常见 100G 档多出 20G 余量），同时提供 **¥89/年**（50G/月，年累计 600G）以及非常适合开发机当常年备胎的 **¥89/200G 不限时流量包**（用完为止）。无论主力月付还是容灾备用，光年梯的套餐设计都非常务实。查看 [光年梯深度评测](/review/guangnianti)。
2. **#2 [极连云](/airport/jilianyun)**（优惠码：`JLY888`）—— **大流量单价优势，重度开发与影音首选**
   - 覆盖月付（¥18/100G 起）、年付（**¥96/年** 60G/月）与不限时（¥399/600G）。高流量月付单价极低：500G/月 仅 ¥60、1T/月 仅 ¥122，非常适合在 Mac 上频繁拉取 Docker 镜像、大模型权重、海外依赖包或看 4K 视频的重度用户。查看 [极连云深度评测](/review/jilianyun)。
3. **#3 [快狸](/airport/kuaili)**（优惠码：`kl888`）—— **¥15 低门槛试水 + 中档甜点**
   - ¥15/月 50G 起步门槛低，适合先低成本测试本地宽带适配度；中档灵狸套餐 **¥35/250G** 性价比突出。查看 [快狸深度评测](/review/kuaili)。
4. **#4 [速界](/airport/sujie)**（优惠码：`sujie888`）—— **冗余流量设计，告别月底焦虑**
   - ¥15/月 50G 起步，中高端提供 ¥25/130G、¥50/260G、¥99/550G 非整数冗余档位。查看 [速界深度评测](/review/sujie)。
5. **#5 [边缘节点](/airport/bianyuanjiedian)**（优惠码：`xk808`）—— **克制精简，固定月付**
   - 主打公开基础档 **¥25/月 100G**，没有复杂促销档位，适合每月固定消耗 60G–100G 的省心开发者与办公族。查看 [边缘节点深度评测](/review/bianyuanjiedian)。
6. **#6 [可信云](/airport/kexinyun)**（优惠码：`kxy80`）—— **等比透明定价，最高 1.2T/月**
   - ¥15/月 起步给到 60G，基础版 ¥25/150G，严格等比递增至六家最高的 **1.2T/月（¥200）**。查看 [可信云深度评测](/review/kexinyun)。

延伸阅读：[sing-box 与 Mihomo 对比](/protocols/sing-box-vs-mihomo) · [Mac 机场客户端使用指南](/clients/macos/) · [2026—2027 机场推荐排行榜](/ranking/)
