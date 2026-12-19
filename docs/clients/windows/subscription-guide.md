---
title: Windows 订阅配置与分流设置指南：系统代理、TUN 与命令行代理
seoTitle: Windows 机场订阅配置与分流指南：系统代理、TUN 模式与 Git/终端代理
description: 面向 Windows 10/11 用户的代理进阶配置教程，详解机场订阅导入规范、系统代理绕过列表、TUN 虚拟网卡适用边界，以及 PowerShell、Git、WSL2 走代理的正确做法。
date: 2026-12-19
updatedAt: 2026-12-19
schemaType: SoftwareApplication
appName: Windows 代理订阅与分流配置
operatingSystem: Windows 10, Windows 11
---

# Windows 订阅配置与分流设置指南：系统代理、TUN 与命令行代理

> **版本与核对声明**：资料核对日期：2026-12-19，具体版本号以官方 Release 或 App Store 为准。

很多人装完 [Clash Verge Rev](/clients/windows/clash-verge-rev) 或 [v2rayN](/clients/windows/v2rayn)，浏览器能打开 Google 了，就以为配置结束了。结果一到真实干活的时候，各种烦人的小毛病接踵而至：
- 浏览器刷 GitHub 飞快，一进 PowerShell 敲 `git clone` 或 `pip install` 直接超时卡死；
- 开了 TUN 模式虽然终端通了，但微信传图发不出去、公司内网 OA 打不开、连家里 NAS 都要转半天；
- 升级 Windows 11 装了 WSL2 Ubuntu 子系统，宿主机明明挂着代理，WSL2 里连 `apt update` 都跑不动；
- 开着代理刷淘宝、看 B 站突然变卡，甚至一个月 100G 流量莫名其妙三天就见底。

这些问题其实都不是机场质量差，而是 **Windows 系统的多层网络架构**和你的代理配置没有配合好。这篇进阶指南不讲空洞理论，专门帮你把 Windows 下的**订阅导入规范、系统代理绕过列表、TUN 模式边界、PowerShell/CMD/Git/Python/Node/WSL2 命令行代理、以及 DNS 防泄露与分流调优**全部打通。

---

## 一、先理顺基础：订阅导入与自动更新的三条铁律

在折腾高级分流之前，先把订阅源头理干净，很多莫名其妙的断连都是订阅管理不当埋下的雷：

1. **格式严格对号入座**：
   - 使用 **Clash Verge Rev / Mihomo** 系列：只复制机场后台的 **Clash / Clash.Meta YAML 订阅**；
   - 使用 **v2rayN** 系列：只复制机场后台的 **通用 / v2ray / Base64 订阅**；
   - **绝对不要用浏览器打开订阅链接后再全选复制网页文字**，浏览器的 User-Agent 往往会让机场吐出错误格式，务必直接点后台的“复制链接”按钮。
2. **导入前先关系统代理，导入后设置合理自动更新**：
   - 电脑里如果残留了旧代理端口，客户端自己去拉订阅就会撞墙报 `Failed to fetch`。养成导入新订阅前先关闭系统代理的习惯。
   - 导入成功后，把自动更新间隔设为 **`1440` 分钟（每 24 小时）**。别设成每 5 分钟狂刷（容易触发机场风控限流），也别设成永不更新（机场换中转入口 IP 后你这边就会突然全红）。
3. **绝不直接修改原始订阅文件**：
   - 机场每次更新订阅都会整份覆盖你的原始 YAML 文件。任何你自己加的公司内网直连规则、特定海外站点代理规则、或者 `fake-ip-filter` 白名单，在 Clash Verge Rev 里请一律写进 **全局扩展覆写配置（Merge）**，在 v2rayN 里请一律写进 **路由设置**。

---

## 二、Windows 系统代理（System Proxy）与绕过列表精调

当你只需要 Chrome、Edge、Firefox 等浏览器和主流办公软件走代理时，**系统代理是最轻量、最稳、最省电的方案**。但想让它不干扰国内业务和局域网，必须盯紧“绕过列表（Bypass List）”。

### 1. 什么是系统代理绕过列表？
开启系统代理后，Windows 会把所有遵循系统代理的 HTTP/HTTPS 请求转发给本机代理端口（Clash Verge Rev 默认常见为 `7897`，v2rayN 默认常见为 `10808`）。绕过列表里的地址会**直接跳过客户端**，由本机网卡直连出去，连 Mihomo 或 Xray 内核都不会经过。

### 2. 必须保留的标准绕过清单
无论用哪款客户端，打开它的“系统代理绕过设置”，确保下面这些本地与私网段都在列表里（Windows 下用分号 `;` 分隔）：
- 本机回环：`localhost;127.*;[::1]`
- 常见家庭与公司局域网段：`10.*;172.16.*;172.17.*;172.18.*;172.19.*;172.20.*;172.21.*;172.22.*;172.23.*;172.24.*;172.25.*;172.26.*;172.27.*;172.28.*;172.29.*;172.30.*;172.31.*;192.168.*`
- 本地短域名与微软局域网标识：`<local>;*.local`

如果你在公司上班，还可以把公司内网域名后缀（如 `*.corp.internal;*.company.cn`）直接补进绕过列表里。这样就算你哪天手滑切到了全局模式，公司 OA、内网 GitLab、局域网打印机和家里路由器后台（`192.168.1.1`）依然秒开，完全不受影响。

### 3. 警惕浏览器扩展“反客为主”
很多程序员以前在 Chrome 或 Edge 里装过 **SwitchyOmega**、**ZeroOmega** 或各类免费 VPN 插件。一旦浏览器装了代理插件，**插件的优先级高于 Windows 系统代理**！如果你在客户端里切了端口、甚至关了系统代理，结果浏览器还死死锁在插件的旧端口上，就会出现“其他软件都能上网，唯独 Chrome 全打不开”的怪现象。排查网页故障时，养成先开无痕窗口或临时禁用所有代理扩展的习惯。

---

## 三、TUN 虚拟网卡模式的正确打开方式与适用边界

很多教程动不动就让新手一上来就开 TUN，其实这在 Windows 上是个很常见的大坑。先看清它的真实边界：

### 1. 什么场景值得开 TUN？
- 需要频繁在 PowerShell、CMD、Git Bash 里跑大量海外命令，懒得挨个工具配代理环境变量；
- 需要让 **Docker Desktop**、**WSL2**、**Steam/Xbox 外服联机**、**Discord 语音**、或者那些压根没有“代理设置”菜单的独立桌面软件走规则分流；
- 需要转发 UDP 流量（系统代理通常只管 HTTP/TCP，不接管大多数软件的原生 UDP 语音和游戏包）。

### 2. 开启 TUN 的三条避坑铁律
1. **开 TUN 就关系统代理**：在 Clash Verge Rev 里装好 Service Mode 并打开 TUN 后，**请把「系统代理」开关关掉**；在 v2rayN 里以管理员身份打开 TUN 后，请把底部系统代理切回 **清除系统代理**。两者同时开不仅多余，还经常引起部分 Electron 应用或浏览器连接重复转发、偶发卡顿。
2. **与企业 VPN / 网游加速器互斥**：公司常用的 EasyConnect、Cisco AnyConnect、GlobalProtect、FortiClient 以及国内各种网游加速器，底层全都要创建虚拟网卡并改写 Windows 路由表。**启动它们之前，务必先关闭代理客户端的 TUN 模式**，用完企业 VPN 彻底退出后再开回来。
3. **堆栈（Stack）选不对会断流**：在 Clash Verge Rev 的 TUN 设置里，堆栈一般有 `system`、`gvisor`、`mixed` 三种。默认推荐 `mixed`（TCP 走系统栈性能高，UDP 走用户态兼容性好）；如果开 TUN 后发现微信发不出图片、蓝屏或网页偶发断流，试着在 `gvisor` 和 `system` 之间切一下往往立刻见效。

---

## 四、不开 TUN 也能让命令行飞起来：PowerShell / Git / Python / Node / WSL2 实战

很多开发者平时不想开 TUN（怕影响公司内网或游戏），又想让终端里的开发工具顺畅拉海外包。下面这套“按需精准代理”方案极其干净，直接照着配就行（假设你的本地混合端口是 Clash Verge Rev 的 `7897`；如果你用 v2rayN，把下面的 `7897` 统一换成 `10808` 即可）。

### 1. PowerShell 临时开启/关闭终端代理
在当前 PowerShell 窗口里直接执行这两行，仅对当前窗口生效，关掉窗口自动还原，零副作用：

```powershell
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"
```

想取消当前窗口的代理，执行：

```powershell
Remove-Item Env:HTTP_PROXY, Env:HTTPS_PROXY -ErrorAction SilentlyContinue
```

如果你天天都要敲，建议把它做成两个短命令写进 PowerShell 配置文件（`$PROFILE`），以后敲 `proxyon` 就开，敲 `proxyoff` 就关，一秒切换。注意在 Windows CMD（命令提示符）里语法不同，要用 `set http_proxy=http://127.0.0.1:7897` 和 `set https_proxy=http://127.0.0.1:7897`。

### 2. Git 精准代理（只让 GitHub 走代理，不影响公司内网 GitLab！）
这是程序员最容易踩的坑：很多人直接在终端敲了 `git config --global http.proxy http://127.0.0.1:7897`，结果拉 GitHub 倒是快了，第二天一拉公司内网 GitLab 或者国内 Gitee 直接报错！

**最优雅的做法是“按域名配置 Git 代理”**，只让 `github.com` 走本地代理端口，其他仓库一律直连：

```powershell
git config --global http.https://github.com.proxy http://127.0.0.1:7897
git config --global https.https://github.com.proxy http://127.0.0.1:7897
```

以后如果你换了客户端端口，或者想取消这条设置，只需执行：

```powershell
git config --global --unset http.https://github.com.proxy
git config --global --unset https.https://github.com.proxy
```

> **补充提醒**：如果你习惯用 SSH 方式（`git@github.com:...`）拉代码，上面的 `http.proxy` 是管不到 SSH 的。要么直接改用 HTTPS 克隆地址，要么开启客户端的 TUN 模式，或者在 `~/.ssh/config` 里为 `github.com` 配置 `ProxyCommand` 指向本地 SOCKS5/HTTP 端口。

### 3. Python（pip）与 Node.js（npm / pnpm / yarn）
- **Python `pip`**：只要当前 PowerShell 窗口设置了 `HTTP_PROXY` / `HTTPS_PROXY`，`pip install` 会自动识别；也可以临时在命令里加参数：`pip install package_name --proxy http://127.0.0.1:7897`。日常安装常见国内库建议先用国内镜像源，遇到海外私有包或 HuggingFace 模型再走代理，省时又省流量。
- **Node.js `npm` / `pnpm`**：同样支持读取终端环境变量，或通过 `npm config set proxy http://127.0.0.1:7897` 设置。但记住：**如果你以后关掉了代理软件，写死在 npm 全局配置里的代理会导致 `npm install` 直接报错 `ECONNREFUSED`**，所以更推荐通过终端临时环境变量按需开关，而不是写死全局配置。

### 4. WSL2（Ubuntu / Debian 子系统）无缝走宿主机代理
在早期 Windows 10 上，WSL2 跑在独立的虚拟 NAT 网卡里，每次重启 IP 都会变，配代理极其折腾。如果你现在用的是 **Windows 11（22H2 及以上）**，微软已经推出了神级特性——**镜像网络模式（Mirrored Networking）**，几行配置彻底告别折腾：

1. 在 Windows 宿主机打开 `C:\Users\<你的用户名>\.wslconfig`（没有就新建一个纯文本文件），写入：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

2. 在宿主机 PowerShell 里执行 `wsl --shutdown` 重启 WSL2。
3. 重启后，WSL2 和 Windows 宿主机共享 `127.0.0.1` 回环地址，并且 `autoProxy=true` 会自动同步 Windows 宿主机的系统代理设置！不管是 `curl`、`git` 还是 `apt`，在 WSL2 里直接就能丝滑走宿主机代理，甚至连 TUN 模式也能直接打通。
4. 如果你还在用 **Windows 10**（不支持 `mirrored` 模式），则需要在客户端打开 **允许局域网连接（Allow LAN）**，在 Windows 防火墙放行 WSL 虚拟网段，然后在 WSL2 里把代理地址指向宿主机的虚拟网卡 IP（可通过 `/etc/resolv.conf` 中的 `nameserver` 获取）。

---

## 五、IDE、Docker Desktop 与分流规则核心语法实战

打通了终端和 WSL2 之后，Windows 上还有两块最容易让人抓狂的“漏网之鱼”——**开发工具（VS Code / Cursor / JetBrains / Docker）** 和 **自己写分流规则时的语法优先级**。把这两块顺手补齐，你的 Windows 代理环境就彻底无死角了。

### 1. VS Code / Cursor / JetBrains 与 Docker Desktop 代理避坑
- **VS Code / Cursor**：它们默认会自动继承 Windows 系统代理，通常不需要在软件里重复配置。但如果你的网络环境需要单独指定，或者在装插件、连远程 AI 补全时频繁报 `proxy error`，可以按 `Ctrl + ,` 搜索 `http.proxy`：
  - 日常只开系统代理时，保持留空（自动跟随系统）即可；
  - 若开启了 TUN 模式，**务必确认 VS Code 里没有手动写死旧端口**（比如以前残留下来的 `http://127.0.0.1:7890`），否则反而会连不上插件市场。
- **JetBrains 全家桶（IDEA / PyCharm / WebStorm）**：打开 `Settings -> Appearance & Behavior -> System Settings -> HTTP Proxy`，日常选 **Auto-detect proxy settings** 即可；如果开了 TUN 模式，切回 **No proxy** 最稳。
- **Docker Desktop（拉取 Docker Hub 镜像超时）**：Docker 引擎默认不走 Windows 系统代理。最省心的方法是直接打开客户端的 **TUN 模式**；如果不想开 TUN，打开 Docker Desktop 的 `Settings -> Resources -> Proxies`，开启 Manual proxy configuration，把 HTTP 和 HTTPS 代理都填入 `http://127.0.0.1:7897`（v2rayN 填 `10808`），保存重启 Docker 引擎即可飞速拉镜像。

### 2. 三分钟看懂 Clash / Mihomo 自定义覆写规则语法
在 Clash Verge Rev 的 **全局扩展覆写配置（Merge）** 里，你不需要学会写整份配置文件，只要记住下面 5 种最常用的 `prepend-rules` 写法（规则从上往下匹配，先命中先执行）：
- **`DOMAIN-SUFFIX,company.cn,DIRECT`**：匹配 `company.cn` 及其所有子域名（如 `oa.company.cn`、`git.company.cn`），强制直连；
- **`DOMAIN,api.example.com,节点选择`**：只精确匹配这一个域名，强制走指定策略组；
- **`DOMAIN-KEYWORD,claude,AI服务`**：域名里包含关键词就命中（注意策略组名称必须和当前机场订阅里的名字完全一字不差）；
- **`IP-CIDR,192.168.0.0/16,DIRECT,no-resolve`**：匹配局域网或公司内网 IP 段，末尾加上 `no-resolve` 可以避免触发不必要的 DNS 查询，响应更快；
- **`PROCESS-NAME,WeChat.exe,DIRECT`**：按 Windows 进程文件名精准分流（在 TUN 模式下极其好用，可以把微信、国内网游或网银客户端直接放行直连，绝不绕路）。

### 3. 多机场容灾与流量倍率防超支习惯
在 Windows 电脑上长期稳定干活，单押一家机场总有遇到临时线路维护的时刻。成熟买家的标准配置是：**客户端里同时导入两份订阅——一份日常主力月付 + 一份不限时流量包当备胎**。平时主力订阅用来跑日常办公、开发和影音；哪天主力临时波动，在订阅列表里点一下切到备用订阅，10 秒恢复工作。同时，在下载大型数据集、镜像或刷 4K 视频前，养成扫一眼节点名后倍率标记（如 `1x`、`0.5x` 还是 `x2`）的习惯，能帮你省下一大笔冤枉流量。

---

## 六、规则模式、全局模式与 DNS 防泄露的深层避坑

配置好代理入口后，决定你“流量省不省、网页快不快、AI 封不封号”的关键，在于**分流模式**和 **DNS 解析**。

### 1. 为什么 Windows 上绝对不能常驻“全局模式”？
再怎么强调都不为过：Windows 后台静默流量的胃口非常大。
- 一次 Windows 11 累积更新轻松吃掉 2GB–5GB；
- 微软商店、Steam、Epic、Xbox 应用、Adobe Creative Cloud、网盘同步全在后台静默拉取数据；
- 国内微信、钉钉、腾讯会议、网银、B 站一旦绕道海外节点，延迟翻倍、风控频发。

因此，**平时 99% 的时间请死守「规则（Rule）」或「绕过大陆」模式**。遇到个别冷门海外网站打不开时，临时切 10 秒全局验证一下——如果全局能开、规则不能开，把该域名加进自定义代理规则里，然后立刻切回规则模式。

### 2. Fake-IP 与 DNS 泄露排查
在 Clash Verge Rev 的默认配置里，Mihomo 内核会启用 `fake-ip` 模式，这能把海外域名的 DNS 解析直接交给远端节点处理，从根源避免本地运营商 DNS 污染和地区泄露。
- **容易被忽视的浏览器“安全 DNS（DoH）”坑**：Chrome 和 Edge 设置里有一项“使用安全 DNS”，如果你之前手动把它设成了国内的阿里 DNS（`223.5.5.5`）或腾讯 DNSPod（`119.29.29.29`），浏览器就会绕过本地代理内核直接向国内服务器查海外域名，导致分流错乱甚至 DNS 泄露！建议在浏览器设置里将安全 DNS 保持为**“使用当前服务提供商”**或直接关闭，把 DNS 调度权统一交给代理客户端。
- **如何一分钟验明正身**：开启规则模式，打开无痕窗口访问 `dnsleaktest.com` 运行标准测试。如果列出的 DNS 服务器全是你当前代理节点所在国家或 Cloudflare/Google，说明配置极其干净；如果混进了国内运营商名称，回头检查浏览器 DoH 和客户端 DNS 配置即可。

---

## 七、Windows 分流与命令行代理高频排错表

| 故障现象 / 报错信息 | 常见根因 | 精准解决动作 |
| :--- | :--- | :--- |
| 浏览器正常，但 `git clone` 报 `Failed to connect to github.com port 443: Timed out` | 只开了系统代理，Git 默认不走 Windows 系统代理 | 按本文第四节为 `github.com` 配置专属 Git 代理，或改用 TUN 模式 |
| `npm install` / `pip install` 报 `ECONNREFUSED 127.0.0.1:7890` | 以前在全局配置里写死了旧软件端口，现在代理软件没开或换成了 `7897` | 清理 `npm` / `git` / 系统环境变量里的旧端口，统一改为当前客户端混合端口或临时环境变量 |
| `curl` 走代理报 `SSL certificate problem` 或 `TLS handshake timeout` | 1. 当前节点临时波动或协议不稳<br>2. 把 `https_proxy` 错写成了 `https://127.0.0.1:7897`（注意本地代理协议头应为 `http://`！） | 检查环境变量，**`HTTPS_PROXY` 的值开头也必须是 `http://127.0.0.1:端口`**（不是 `https://`！），然后换一个低延迟节点重试 |
| 开着代理，本地开发访问 `http://localhost:3000` 或 `127.0.0.1:8080` 返回 502/超时 | 绕过列表里漏了 `localhost;127.*`，本地请求被送进了代理客户端 | 在系统代理绕过列表补全 `localhost;127.*;[::1]`，并在终端设置 `NO_PROXY=localhost,127.0.0.1` |
| WSL2 里连不上宿主机代理，报 `Connection refused` | Win10 未开 `Allow LAN` 或防火墙拦截了 vEthernet (WSL) 网卡；Win11 未配 `mirrored` | Win11 按第四节配置 `.wslconfig` 开启镜像网络；Win10 需在客户端开 `Allow LAN` 并在防火墙放行 WSL 网段端口 |
| 开启 TUN 后，局域网共享文件夹（SMB `\\192.168.x.x`）或打印机断连 | 私有 IP 段未正确路由直连，或 `fake-ip` 拦截了局域网主机名解析 | 确认规则模式处于开启状态，并在覆写配置的 `fake-ip-filter` 中加入 `*.lan`、`*.local` 和内网域名 |
| 流量消耗异常快，没看几个视频就扣了几十 G | 1. 误开全局模式导致系统更新/网盘同步走代理<br>2. 误选了 `x2` 或 `x3` 高倍率节点看高清视频 | 立刻切回 **规则模式**；在代理页核对当前节点的倍率标注，看视频优先切回 `1x` 或低倍率节点 |

---

## 八、校园网、公司内网与家庭局域网共存实战清单

很多 Windows 用户在家里把分流配得飞起，一背着笔记本到公司或者学校图书馆就彻底断网。其实只要把这四种特殊网络场景的底层冲突理清楚，走到哪都能丝滑切换：

1. **公司内网 VPN（EasyConnect / Cisco AnyConnect / GlobalProtect）**：这类软件会改写默认路由表，与代理客户端的 TUN 模式天生互斥。最稳的工作流是**平时办公只开系统代理、不开 TUN**；需要连公司内网 VPN 时，如果发现公司内网域名走歪了，就把公司域名放进系统代理绕过列表和 Merge 覆写直连规则里；若仍偶发冲突，连企业 VPN 期间先切客户端为“直连”或暂停系统代理。
2. **高校校园网网页认证（Web Portal）**：每天早上连上校园网 Wi-Fi 弹出认证网页前，如果此时代理客户端开着 TUN 或全局模式，认证网关 IP（通常是 `10.x.x.x` 或 `172.x.x.x`）可能会被拦截导致弹不出登录框。确保私网段在绕过列表且处于“规则模式”，认证成功后再切回日常使用即可。
3. **家庭局域网共享（电视 / 游戏机 / 手机临时借用电脑代理）**：在家用信任 Wi-Fi 下，打开客户端的 **允许局域网连接（Allow LAN）**，在 Windows 防火墙放行混合端口（如 `7897` 或 `10808`），再在电视或 Switch 的网络设置里填上电脑的局域网 IP 和端口即可共享。**一旦带电脑离开家连公共 Wi-Fi，务必第一时间关掉 `Allow LAN`**。
4. **晚高峰卡顿三步快速定位**：第一步在客户端连接页看流量是否误走了高倍率或拥堵节点，手动切同机场其他地区（如香港切新加坡或日本）；第二步用手机 5G 热点测同一节点，分清是家庭宽带晚高峰拥堵还是节点问题；第三步直接切到提前导好的第二家备用订阅，绝不耽误正事。

---

## 九、常见问题 FAQ

### Q1：环境变量里设置 `HTTPS_PROXY` 时，为什么前面写的还是 `http://` 而不是 `https://`？
这是无数开发者踩过的经典坑。`HTTPS_PROXY` 里的 `HTTPS` 指的是“要代理的目标流量是 HTTPS 网页”，而等号后面填的是**你本机代理客户端提供的接入协议**。绝大多数桌面客户端（Clash Verge Rev、v2rayN）在本地监听的混合端口都是明文 HTTP/SOCKS5 代理，所以等号后面必须写 `http://127.0.0.1:7897`，写成 `https://` 反而会因为本地端口不支持 TLS 握手而直接报错。

### Q2：我想让某个国内软件彻底不走代理（比如特定网银、证券行情软件、国内游戏），在 Windows 上怎么实现？
最稳妥的做法是日常**只开系统代理、不开 TUN**——绝大多数国内桌面游戏和网银客户端根本不读取系统代理，天然就是纯直连。如果你必须开 TUN 模式，可以在 Clash Verge Rev 的覆写前置规则（`prepend-rules`）里用进程名规则把它直接放行，例如：`PROCESS-NAME,WeChat.exe,DIRECT`，就能精准让指定程序永久直连。

### Q3：Windows 系统环境变量里直接写死 `HTTP_PROXY` 好不好？
**强烈不建议！** 一旦你把 `HTTP_PROXY` 写进了 Windows 的“系统环境变量”里，哪怕你哪天关掉了代理软件，系统里一大堆命令行工具、IDE 插件、Python 脚本还是会傻傻地往 `127.0.0.1:7897` 发请求，结果全线报错。正确做法永远是“按需在当前终端临时开”或者“需要全接管时开 TUN 模式”。

### Q4：为什么我明明把公司内网域名加进了系统代理绕过列表，开了 TUN 模式之后公司内网还是走代理了？
因为**系统代理绕过列表只对「系统代理」生效，管不到「TUN 虚拟网卡」**！在 TUN 模式下，决定流向的是客户端内核里的分流规则（Mihomo 的 `rules` 或 v2rayN 的路由规则）。所以最省心的习惯是：把公司内网域名同时写进客户端的 **直连规则（`DIRECT`）** 并置顶，这样不管你开系统代理还是开 TUN，内网都稳稳直连。

### Q5：如何确认某个网站到底走了直连还是走了哪个代理节点？
在 Clash Verge Rev 里，点击左侧菜单的 **连接（Connections）** 页面，在顶部搜索框输入你要排查的域名（比如 `github.com` 或 `taobao.com`），就能实时看到每一条网络连接的命中的规则名称、最终出口（`DIRECT` 还是具体某个节点名）以及实时吞吐流量，排错一目了然。

### Q6：Windows 11 升级后，之前配置好的 WSL2 镜像网络突然不生效了怎么办？
在 PowerShell 里执行 `wsl --version` 确认 WSL 内核为最新版，再检查 `C:\Users\<用户名>\.wslconfig` 文件名没有被记事本偷偷加上 `.txt` 后缀（变成 `.wslconfig.txt`），修正后执行 `wsl --shutdown` 重启子系统即可。

### Q7：我同时在用多款浏览器（Chrome 办公 + Edge 查资料），怎么让其中一个浏览器完全不走代理？
Windows 系统代理默认对 Chrome 和 Edge 同时生效。如果你想让某一个浏览器彻底纯直连，最简单的办法是在该浏览器里装一个开源代理管理插件（如 ZeroOmega），把该浏览器固定设成“直接连接”；或者反过来，关闭 Windows 全局系统代理，只在需要查海外资料的那个浏览器里用插件单独指向 `127.0.0.1:7897`（或 `10808`），实现两个浏览器互不干扰。

### Q8：在 PowerShell 里配了代理之后，为什么 `ping google.com` 还是超时？
因为 **`ping` 走的是 ICMP 协议，而 HTTP/SOCKS5 代理端口只转发 TCP/UDP 流量，天生不转发 ICMP 包！** 所以不管你的代理配得多完美，在只开系统代理或终端环境变量的情况下，`ping` 海外域名超时是完全正常的。验证终端代理通不通，正确命令是敲 `curl -I https://www.google.com` 或 `curl -I https://github.com`，只要返回 `HTTP/1.1 200 OK` 或 `301/302` 状态码就说明代理彻底通了。

### Q9：怎么防止 Windows 后台更新和 OneDrive 在我没注意时偷跑机场流量？
首先死守 **规则（Rule）** 或 **绕过大陆** 模式，绝不常驻全局；其次在 Clash Verge Rev 里确认微软中国大陆 CDN 域名默认走直连；如果平时机场套餐流量偏紧（比如每月 50G–100G），刷大视频或下大镜像前养成先看一眼节点倍率（避开 `x2` 节点）的好习惯，一个月下来轻松省出一半额度。

---

## 十、关联机场选择指南（Windows 办公与开发高兼容推荐）

想要把 Windows 的规则分流、终端拉包、AI 工具和高清流媒体全都跑顺，除了本地配置到位，底层机场的订阅规范度、套餐余量和备选容灾同样重要。以下按本站 **2026—2027 最新综合推荐顺位**整理六家初始收录品牌（核对日期：2026-12-19，所有标价均为**打折前公开标价**，下单结算页请填入优惠码核对实时应付金额）：

1. **#1 [光年梯](/airport/guangnianti)**（优惠码：`GNT80`）—— **综合首选，主力与备胎全覆盖**
   - 常规月付 ¥18/月 120G 起，比常见 100G 档多 20G 余量；同时提供 **¥89/年**（50G/月，年累计 600G）以及极其适合开发者的 **¥89/200G 不限时流量包**（用完为止）。强烈建议办公与研发用户主力用月付，再配一条光年梯不限时包放在客户端里做故障容灾，赶项目 deadline 时多一份底气。查看 [光年梯深度评测](/review/guangnianti)。
2. **#2 [极连云](/airport/jilianyun)**（优惠码：`JLY888`）—— **大流量性价比王者，重度开发与影音首选**
   - 覆盖月付（¥18/100G 起）、年付（**¥96/年** 60G/月）与不限时（¥399/600G）。如果你经常在 WSL2 / Docker 里拉大镜像、同步海外数据集或看 4K 视频，它的 **500G/月 ¥60** 和 **1T/月 ¥122** 在六家里单价优势非常明显。查看 [极连云深度评测](/review/jilianyun)。
3. **#3 [快狸](/airport/kuaili)**（优惠码：`kl888`）—— **¥15 低门槛试水 + 中档甜点**
   - ¥15/月 50G 起步门槛低，中档灵狸套餐 **¥35/250G** 适合月消耗 150G–250G 的中度个人用户。查看 [快狸深度评测](/review/kuaili)。
4. **#4 [速界](/airport/sujie)**（优惠码：`sujie888`）—— **冗余流量设计，远离月底焦虑**
   - ¥15/月 50G 起步，中高端提供 ¥25/130G、¥50/260G、¥99/550G 冗余档位，适合每月用量经常略微超出整数门槛的用户。查看 [速界深度评测](/review/sujie)。
5. **#5 [边缘节点](/airport/bianyuanjiedian)**（优惠码：`xk808`）—— **克制精简，固定月付**
   - 主打公开基础档 **¥25/月 100G**，没有花哨阶梯，适合每月稳定消耗 60G–100G 的办公和开发人群。查看 [边缘节点深度评测](/review/bianyuanjiedian)。
6. **#6 [可信云](/airport/kexinyun)**（优惠码：`kxy80`）—— **等比透明定价，最高 1.2T/月**
   - ¥15/月 给到 60G 起步，基础版 ¥25/150G，严格等比递增至六家最高的 **1.2T/月（¥200）**，清晰透明。查看 [可信云深度评测](/review/kexinyun)。

延伸阅读：[Clash Verge Rev Windows 教程](/clients/windows/clash-verge-rev) · [v2rayN Windows 教程](/clients/windows/v2rayn) · [机场节点连接失败排查手册](/knowledge/connection-troubleshooting)
