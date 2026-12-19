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

> **版本与核对声明**：资料核对日期：2026-12-19，具体版本号以官方 Release 或 App Store 为准。

如果你刚换了 MacBook，或者想把电脑里早就停更的 ClashX / Clash for Windows Mac 版替换掉，又不想花钱买付费客户端，那 **Clash Verge Rev Mac** 就是目前最稳、最省心的免费开源首选。

它底层内置持续更新的 **Mihomo（Clash.Meta）** 内核，完整支持 VLESS-Reality、Hysteria2、TUIC 等现代机场协议；外壳基于 Rust + Tauri，比早年的 Electron 壳子轻巧省电得多；而且它的界面布局和 [Windows 版 Clash Verge Rev](/clients/windows/clash-verge-rev) 完全一致，跨平台切换零学习成本。

Mac 端装开源软件唯一比 Windows 多出来的小步骤，就是**认准芯片架构（M 系列 vs Intel）**以及**解除一次苹果 Gatekeeper 的安全拦截**。下面我就按真实 Mac 用户的上手顺序，把这两步和后面的订阅导入、节点测速、系统代理、TUN 增强模式、终端命令行联动以及常见排错一次带你走通。

---

## 一、软件定位、支持平台与适用场景

- **软件定位**：免费开源的跨平台代理客户端，内置 Mihomo（Clash.Meta）内核，是 macOS 平台上 ClashX、ClashX Pro 与 Clash for Windows 的主流开源替代方案。
- **支持平台**：macOS（原生区分 **Apple Silicon `aarch64/arm64`** 与 **Intel `x64`** 两种架构安装包，建议 macOS 12 及以上系统体验最佳）。
- **典型适用场景**：
  - MacBook 日常网页浏览、外文学术检索、跨境办公与网页版 AI 工具访问；
  - 需要直接导入机场 Clash YAML 订阅并自动实现国内外精细分流；
  - 程序员和研发人员需要通过增强模式（TUN）或本地混合端口，让 Terminal、iTerm2、Homebrew、Git、Python、Node、Docker/OrbStack 顺畅拉取海外资源。

---

## 二、安装前准备：先查芯片，再清旧代理

动鼠标下载前花 30 秒做完下面三件事，能省掉后面一大半折腾：

1. **确认你的 Mac 芯片架构**：
   - 点击屏幕左上角苹果图标 `` -> **关于本机**。
   - 看到 **Apple M1 / M2 / M3 / M4**（含 Pro / Max / Ultra）-> 记下：**Apple Silicon（下载 `aarch64` / `arm64` 包）**。
   - 看到 **Intel Core** -> 记下：**Intel（下载 `x64` 包）**。
2. **先彻底退出并关闭旧版代理软件**：
   - 如果之前装过 ClashX、ClashX Pro、Clash for Windows 或 V2rayU，务必先在旧软件菜单栏关闭“系统代理”和“增强模式”，取消开机自启后再退出卸载。
   - 打开 **系统设置 -> 网络 -> 当前 Wi-Fi -> 详细信息 -> 代理**，确认 HTTP / HTTPS / SOCKS 代理开关全都处于关闭状态。
3. **复制正确的机场订阅链接**：
   - 登录机场官网后台，点击复制 **Clash / Clash.Meta 订阅链接**。切记不要用 Safari 或 Chrome 直接打开订阅链接再去复制网页源码。

---

## 三、手把手五步装好并配通 Clash Verge Rev Mac

### 第一步：下载对应架构的官方 `.dmg` 安装包
前往 Clash Verge Rev 官方 GitHub Releases 页面，在最新稳定版本的 Assets 文件列表里下载 macOS 安装镜像：
- **M1 / M2 / M3 / M4 芯片 Mac**：下载文件名包含 **`aarch64.dmg`**（或 `arm64.dmg`）的文件；
- **Intel 芯片老款 Mac**：下载文件名包含 **`x64.dmg`** 的文件。

双击下载好的 `.dmg` 文件，在弹出的窗口里，把左侧的 **Clash Verge** 图标拖拽到右侧的 **Applications（应用程序）** 文件夹中完成安装。完成后在访达左侧推出虚拟磁盘镜像。

### 第二步：解除 macOS Gatekeeper 拦截（解决“已损坏，无法打开”）
因为开源软件未购买苹果商业公证签名，当你第一次从“应用程序”或启动台打开 Clash Verge 时，macOS 极有可能弹窗提示：**“Clash Verge.app 已损坏，无法打开。你应该将它移到废纸篓。”**

别点移到废纸篓！按下面两步 10 秒钟合法放行：
1. 按 `Command + Space` 打开聚焦搜索，输入 **终端（Terminal）** 并回车打开黑色/白色命令行窗口。
2. 完整复制下面这行命令粘贴进终端，按回车执行：

```bash
sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"
```

3. 终端会提示 `Password:`，此时输入你的 Mac 开机登录密码并按回车（**注意：macOS 终端输密码时屏幕上不会显示任何字符或星号，这是正常安全机制，盲打完直接回车即可**）。
4. 命令执行完没有任何报错即表示放行成功。如果系统在“系统设置 -> 隐私与安全性”底部仍提示“已阻止使用 Clash Verge”，点击旁边的 **“仍要打开”** 并输入指纹/密码确认即可正常启动。

### 第三步：导入机场 Clash 订阅并设置自动更新
1. 启动 Clash Verge Rev，左侧菜单栏点击 **订阅（Profiles）**。
2. 把刚才从机场后台复制的 Clash 订阅链接粘贴到顶部输入框（`Command + V`），点击右侧 **导入（Import）**。
3. 几秒后下方出现新卡片，显示机场名字与剩余流量。**务必用鼠标左键点一下这张新卡片，让它边框高亮激活！**
4. 右键点击这张订阅卡片 -> **编辑信息（Edit Info）** -> 把“更新间隔（Update Interval）”设为 **`1440`**（分钟，即每 24 小时自动同步一次最新节点），点保存。

### 第四步：选对分流模式与稳定节点
1. 切到左侧 **代理（Proxies）** 页面。
2. 顶部模式务必保持在默认的 **规则（Rule）**，不要无脑切全局。
3. 点击策略组右侧的测速图标（小闪电），等 2 秒钟出现绿色/黄色毫秒数：
   - 日常刷网页、查资料，用“自动选择”或手动选一条延迟低的香港/新加坡/日本节点；
   - **使用 ChatGPT / Claude / Gemini 等 AI 工具，或长期挂 SSH 写代码**：千万别用香港节点，也别用会自动跳 IP 的“自动选择”，请手动固定选一条延迟稳定的**新加坡、日本、台湾或美国**节点。

### 第五步：打开系统代理，实测上网
1. 切到左侧 **设置（Settings）** 页面。
2. 打开 **系统代理（System Proxy）** 开关。
3. 打开 Safari 或 Chrome：先打开百度/B 站（应该瞬间加载，走本地宽带直连），再打开 Google 或 GitHub（正常秒开，走代理通道）。到这一步，你的 Mac 已经彻底配通了！

---

## 四、进阶核心配置：增强模式（TUN）、覆写规则与终端联动

配通浏览器只是第一步，把下面这五项用顺手，Clash Verge Rev 在 Mac 上才能发挥全部实力：

### 1. 什么时候开「TUN 模式（增强模式）」？怎么配最稳？
- **普通办公/浏览网页**：**不要开 TUN**，只开系统代理最省电，也不影响 AirDrop、接力或公司 VPN。
- **需要终端（Homebrew / Git / pip / npm）、Docker / OrbStack、Discord 或不支持系统代理的桌面软件走代理**：
  1. 进入左侧 **设置（Settings）**，找到 **服务模式（Service Mode）** 点击安装（按提示输入一次 Mac 管理员密码完成授权）。
  2. 打开 **TUN 模式（Tun Mode）** 开关。
  3. **老手关键习惯**：打开 TUN 模式后，**顺手把上面的「系统代理」开关关掉**，防止双代理机制互相干扰引发部分 App 断流。
  4. 当你需要连接公司 VPN（Cisco AnyConnect、GlobalProtect、EasyConnect 等）时，务必先关掉 TUN 模式，等公司 VPN 退出后再重新开启。
  5. 如果开 TUN 后遇到个别国内软件（如微信传图、腾讯会议或国内网银控件）偶发卡顿，可以在 TUN 设置页把堆栈（Stack）在 `mixed`、`gvisor` 和 `system` 之间切换测试。

### 2. 不开 TUN，给 Mac 终端（zsh）配一个秒开秒关的代理快捷键
很多 Mac 开发者平时不想常驻 TUN 虚拟网卡，只想在跑 `brew upgrade` 或 `git push` 时让终端临时走一下 Clash Verge Rev 的混合端口（默认常见为 **`7897`**）。
只需打开终端编辑 `~/.zshrc` 文件，在末尾加上两行别名：

```bash
alias proxyon='export https_proxy=http://127.0.0.1:7897 http_proxy=http://127.0.0.1:7897 all_proxy=socks5://127.0.0.1:7897 no_proxy="localhost,127.0.0.1,::1"'
alias proxyoff='unset https_proxy http_proxy all_proxy no_proxy'
```

保存后执行 `source ~/.zshrc`。以后在终端里敲 `proxyon` 当前窗口瞬间走代理，敲 `proxyoff` 瞬间还原直连，干净利落，完全不污染系统环境。如果你想验证终端到底通没通，别用 `ping`（HTTP/SOCKS 端口不转发 ICMP 包），直接敲 `curl -I https://www.google.com`，看到返回 `HTTP/2 200` 或 `301/302` 状态码即说明彻底打通。

### 3. 给 Git 按域名精准挂代理（拉 GitHub 飞快，拉公司内网不报错）
很多开发者习惯敲全局 `git config --global http.proxy`，结果第二天一拉公司内网 GitLab 就报错。更优雅的写法是只对 `github.com` 生效：
- 在终端里执行针对 `https://github.com` 的专属代理配置指向 `http://127.0.0.1:7897`；这样哪怕你没开 TUN，拉取 GitHub 开源仓库照样跑满宽带，而公司内网仓库和国内 Gitee 始终保持直连，互不干扰。

### 4. 用「全局扩展覆写配置（Merge）」永久保住自定义规则
千万别直接编辑机场下发的原始订阅 YAML，否则第二天自动更新订阅会把你辛辛苦苦加的公司内网直连规则全冲掉。
正确做法是在左侧 **订阅（Profiles）** 页面底部，打开 **全局扩展覆写配置（Merge）**：
- 把公司内网域名、家里 NAS 的 DDNS 域名写进 `prepend-rules` 设为 `DIRECT`（例如 `DOMAIN-SUFFIX,oa.company.cn,DIRECT`）；
- 把漏网的冷门海外站点写进 `prepend-rules` 设为对应代理策略组；
- 如果开 TUN 后遇到 AirDrop、本地打印机或企业内网域名因为 `fake-ip` 抽风，在覆写配置里的 `dns.fake-ip-filter` 中补上 `*.local`、`*.lan` 或对应内网域名即可。

### 5. 菜单栏静默运行、开机自启与系统代理绕过列表
- 在 **设置 -> Clash Verge 设置** 里开启 **开机自启（Auto Launch）** 和 **静默启动（Silent Start）**。平时配好之后直接按 `Command + W` 关掉主窗口，客户端会乖乖缩在 Mac 顶部菜单栏里运行——想切节点、换模式、开关系统代理，直接点顶部菜单栏小图标就能完成，既省内存又不占 Dock 栏位置。
- 在 **设置 -> 系统代理** 旁的齿轮图标里，确认绕过列表保留了 `127.0.0.1`、`localhost`、`*.local`、`192.168.0.0/16`、`10.0.0.0/8` 和 `172.16.0.0/12`，这样就算哪天手滑切了全局模式，家里路由器后台和本地开发服务 `localhost:3000` 依然畅通无阻。

---

## 五、规则模式 vs 全局模式与 DNS 防泄露提醒

- **日常死守「规则（Rule）」模式**：Mac 后台的 iCloud 照片同步、Time Machine、macOS 系统更新、App Store 国区应用更新都是吃流量大户。误开全局（Global）不仅会让国内网站和微信传图变卡，还可能一天之内把一个月的机场流量全部烧光。
- **警惕苹果 iCloud+「专用代理（Private Relay）」冲突**：如果你开通了 iCloud+ 并且在“系统设置 -> Apple ID -> iCloud”里打开了“专用代理”，Safari 访问部分海外网站或 AI 工具时可能会出现出口 IP 跳变、地区拦截或网页转圈。用机场客户端时，建议关闭 Safari 的 iCloud 专用代理，把路由权统一交给 Clash Verge Rev。
- **排查浏览器 DoH 与 DNS 泄露**：如果你平时主力用 Chrome 或 Edge，记得检查浏览器设置里的“使用安全 DNS”，别手动硬填国内阿里/腾讯 DoH，避免绕过 Mihomo 内核。开启规则模式后，用无痕窗口访问 `dnsleaktest.com` 运行标准测试，只要结果中全是海外节点对应地区或 Cloudflare/Google 的 DNS，未出现国内三大运营商 DNS，说明防泄露一切正常。

---

## 六、四大 Mac 实战场景调优与日志排错心法

装完配通只是起点，结合 MacBook 的真实日常场景，把下面四件事做到位，你的体验会稳得像原生系统功能一样：

### 1. 日常办公 + AI 工具（ChatGPT / Claude / Gemini）防风控
- **推荐开关**：保持 **规则（Rule）** 模式 + 仅开启 **系统代理**（省电、合盖秒唤醒、绝不影响 AirDrop 隔空投送和微信传图）。
- **节点习惯**：在代理页的 `AI` 策略组（或总出口）手动固定一条延迟稳定的**新加坡、日本、台湾或美国**节点，避开香港节点，也不要挂在“自动选择”组里防 IP 漂移。换完节点若页面仍报错，清一次该网站 Cookie 或换无痕窗口即可。

### 2. Mac 开发者工作流（VS Code / Cursor / Homebrew / Docker / OrbStack）
- **全接管方案**：安装 Service Mode 后开启 **TUN 模式**（并关掉系统代理），终端和容器引擎自动按规则分流。
- **零侵入方案**：如果你不想开 TUN，保持仅开系统代理 + `~/.zshrc` 里配置好 `proxyon` / `proxyoff` 别名；如果用 Docker Desktop 或 OrbStack 拉海外镜像超时，在容器软件的 Proxy 设置里填入 `http://127.0.0.1:7897`（同时把 `localhost,127.0.0.1` 放进绕过列表）即可飞速拉包。
- **公司内网保护**：把公司 OA、内网 GitLab 和局域网 NAS 域名写进 **全局扩展覆写配置（Merge）** 的 `prepend-rules` 设为 `DIRECT`，并在 `fake-ip-filter` 中保留 `*.local` 和 `*.lan`，以后不管怎么更新订阅，内网永远不翻车。

### 3. 4K 高清影音与家庭局域网共享（Allow LAN）
- 看 YouTube 4K、Netflix 或下载大文件前，先看一眼节点名称后面的**流量倍率**标记（优先选 `1x` 或 `0.5x` 流畅节点，别不小心挂在 `x2` 精品高倍率节点上烧光套餐）。
- 在家里受信任的 Wi-Fi 下，如需让 Apple TV、电视盒子或 Switch 游戏机临时借用 Mac 的代理，可在设置中打开 **允许局域网连接（Allow LAN）**，把设备代理指向 Mac 的局域网 IP 和 `7897` 端口；**只要带着 MacBook 出门连公共 Wi-Fi，务必第一时间关闭 `Allow LAN`**。

### 4. 用「连接（Connections）」和「日志（Logs）」1 分钟精准定位问题
遇到“某一个网站莫名其妙打不开或特别慢”时，不要盲目重启电脑，打开左侧面板两个排错利器：
- **看「连接（Connections）」**：在顶部搜索框敲进那个打不开的域名，就能实时看到它命中了哪条分流规则、走了 `DIRECT` 还是哪个代理节点、以及实时流量速率。发现被错分流了，直接在 Merge 覆写里补一条前置规则秒修。
- **看「日志（Logs）」**：遇到节点全红或订阅报错，切到日志页看最新红字提示——是 `timeout`（时间不准/入口不通）、`YAML parse error`（贴错订阅格式）还是 `bind: address already in use`（端口冲突），一目了然。

---

## 七、Clash Verge Rev Mac 高频报错与排错速查表

| 报错现象 / 异常症状 | macOS 典型根因 | 一步到位解决动作 |
| :--- | :--- | :--- |
| 打开提示“Clash Verge.app 已损坏，无法打开” | macOS Gatekeeper 隔离了未公证开源软件 | 终端执行 `sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"` 后重开 |
| 导入订阅报 `Failed to fetch` / `timeout` | 1. 系统网络设置残留旧代理端口<br>2. 当前宽带屏蔽了机场主订阅域名 | 前往系统设置确认 Wi-Fi 代理全关后再试；或去机场后台复制**备用订阅链接** |
| 导入报 `YAML parse error` 或代理页空空如也 | 1. 贴错了通用 Base64 链接而非 Clash 链接<br>2. 导入后忘了单击卡片激活 | 回机场后台复制 **Clash 专用订阅链接**；导入后左键单击订阅卡片使其高亮激活 |
| 节点测速全红 `Timeout` | 1. Mac 系统时间不准<br>2. 套餐已到期或流量用尽<br>3. 订阅过旧入口已换 | 开启“自动设置日期与时间”；登录机场后台确认余额；点击订阅卡片右上角刷新订阅 |
| 开盖休眠唤醒后，突然全部网页都打不开了 | TUN 增强模式在睡眠唤醒或切换 Wi-Fi 后虚拟网卡路由卡住 | 点顶部菜单栏图标，关闭 TUN 开关等 2 秒再重新打开；日常仅上网建议直接改用系统代理 |
| 退出软件后，Safari/Chrome 连百度都打不开 | 强制退出导致 macOS Wi-Fi 代理设置残留指向 `127.0.0.1:7897` | 打开 **系统设置 -> 网络 -> 当前 Wi-Fi -> 详细信息 -> 代理**，手动关掉 HTTP/HTTPS/SOCKS 代理 |
| 开启 TUN 开关后自动弹回关闭 | 未安装 Service Mode，或权限授权被取消，或与其他 VPN 冲突 | 在设置中重新点击安装 Service Mode 并输密码授权；彻底退出其他 VPN 客户端再试 |
| 开启 TUN 后，AirDrop、局域网打印机或路由器 `192.168.1.1` 连不上 | 局域网段被误拦截或 `fake-ip` 干扰了 `.local` 本地域名解析 | 确认处于 **规则模式**，并在覆写配置 `fake-ip-filter` 中保留 `*.local` 和 `*.lan` |
| 浏览器正常，但终端 `brew` / `git` / `curl` 超时 | 仅开了系统代理，终端默认不走系统代理 | 开启 TUN 模式，或按本文第四节在 `~/.zshrc` 配置 `proxyon` 终端别名 |

---

## 八、长期维护、跨设备迁移与升级避坑指南

把 Clash Verge Rev Mac 装好跑顺后，照着下面这四条长期习惯维护，MacBook 用上一整年都不用反复折腾：

1. **升级新版本时的标准动作**：不需要频繁追每个小版本，但建议每 2–3 个月或在升级 macOS 大版本后去官方 GitHub Releases 拉一次稳定版 `.dmg`。升级前先退出旧版软件，拖入“应用程序”覆盖替换后，**记得重新在终端执行一次 `xattr` 放行命令**，你原来导入的所有机场订阅和 Merge 覆写规则都会原样保留在用户目录里，不会丢失。
2. **用“活动监视器”验明原生架构**：装完可以顺手打开 Mac 的“活动监视器”，在 CPU 列表里核对 `Clash Verge` 和 `mihomo` 两个进程的“种类”一栏是否显示为 **Apple**（针对 M 系列芯片）。如果显示 `Intel`，说明下错了 `x64` 包，换回 `aarch64` 原生包后发热和待机耗电会明显下降。
3. **订阅安全与双订阅容灾习惯**：绝对不要把带完整订阅链接的界面截图发到外部群聊。如果发现流量异常消耗，立刻去机场官网“重置订阅链接”，再回 Clash Verge Rev 里右键卡片修改 URL。平时强烈建议在订阅页常备“主力月付 + 不限时备胎”两条订阅，晚高峰或主力临时维护时，点一下卡片 5 秒无缝切走。
4. **换新 MacBook 时的三分钟极简迁移**：可以在设置里开启 WebDAV 同步，或者更干脆一点——只把主力/备用机场订阅链接和全局扩展覆写配置（Merge）里的几行规则存进加密笔记。新电脑装完干净的 Clash Verge Rev 导入一次即可，比整机迁移旧缓存文件稳得多。

---

## 九、常见问题 FAQ

### Q1：Mac 上 Clash Verge Rev 和付费的 Stash 怎么选？
如果你的需求是“免费、好用、跨平台统一、功能全”，**Clash Verge Rev Mac** 已经足够满足 90% 的人；如果你是重度苹果生态用户（Mac + iPhone + iPad），愿意花一笔钱换取更原生的菜单栏交互、免去 Gatekeeper 命令放行，并且想要多台苹果设备通过 iCloud 自动同步订阅和规则，那可以看看 [Stash Mac 使用指南](/clients/macos/stash-mac)。

### Q2：更新 Clash Verge Rev 新版本时，我原来的订阅和设置会丢吗？
不会。你的订阅链接和配置文件保存在用户数据目录（`~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev`）里，而软件本体在 `/Applications` 目录。升级时直接退出旧版、下载新版 `.dmg` 拖进应用程序覆盖替换，再执行一次 `xattr` 放行命令即可，所有配置原样保留。

### Q3：系统代理和 TUN 模式在 Mac 上需要同时开吗？
**不需要。** 平时只看网页和办公，开 **系统代理** 就够了；需要接管终端、Docker、游戏或独立客户端时，开 **TUN 模式** 并把系统代理关掉，避免重复代理冲突。

### Q4：怎么彻底卸载 Clash Verge Rev Mac（不留残留服务）？
先在软件设置里关闭“系统代理”“TUN 模式”“开机自启”，如果装过 Service Mode 先在软件里点卸载服务；然后退出软件，把应用程序里的 `Clash Verge.app` 拖入废纸篓；最后如果彻底不用，可以手动删除 `~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev` 目录。

### Q5：为什么在 Mac 上开着 Clash Verge Rev，电池状态里偶尔显示它耗电略高？
通常是两个原因：一是把主窗口一直开着停留在“连接”或“日志”实时刷新页面（界面渲染持续吃 GPU/CPU），平时配好直接关掉主窗口让它在菜单栏静默运行即可；二是常驻开着 TUN 模式跑大流量下载，日常纯浏览网页改回系统代理会省电很多。

### Q6：执行 `xattr` 命令放行时，终端提示 `No such file or directory` 怎么办？
这是因为你没有先把 `.dmg` 里的 `Clash Verge.app` 拖进系统的 **应用程序（Applications）** 文件夹，或者安装后的文件名略有差异（例如带了版本号）。先打开访达的“应用程序”确认确切名称，或者在终端敲完 `sudo xattr -r -d com.apple.quarantine `（末尾留空格）后，直接把应用程序里的 Clash Verge 图标拖进终端窗口，系统会自动补全准确路径，再按回车即可。

### Q7：我在 Mac 上用 Clash Verge Rev，能和 iPhone 上的小火箭或 Stash 用同一条机场订阅吗？
完全可以！机场的 Clash 订阅链接可以同时导入 Mac 的 Clash Verge Rev 和 iPhone 的 Stash（而小火箭通常既兼容通用订阅也能解析大多数 Clash 订阅）。日常在家里连同一个 Wi-Fi，多台设备共用同一出口公网 IP，完全不会触发机场的并发 IP 限制。

### Q8：Clash Verge Rev Mac 出现“无法验证开发者”而不是“已损坏”，怎么处理？
这是较新版本 macOS 的另一种提示语。打开 **系统设置 -> 隐私与安全性**，一直往下滚到“安全性”区域，会看到一行提示“已阻止使用 Clash Verge，因为来自身份不明的开发者”，点击右侧的 **“仍要打开”** 并用触控 ID 或密码确认即可正常放行。

### Q9：我在 Mac 上用 Clash Verge Rev，怎么防止它和学校的校园网认证或公司内网冲突？
两步解决：第一，日常办公只开 **系统代理**（关闭 TUN 模式），这样绝大多数校园网认证客户端和公司企业 VPN 都不会与虚拟网卡打架；第二，在左侧 **订阅 -> 全局扩展覆写配置（Merge）** 的前置规则里，把公司内网域名（如 `DOMAIN-SUFFIX,corp.cn,DIRECT`）、学校图书馆与知网域名写死为直连，同时确认系统代理绕过列表保留 `10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16` 与 `*.local`。

### Q10：为什么有时候在代理页点测速，所有节点都能测出绿色延迟，但点开 YouTube 还是转圈？
常见有三个原因：第一，你忘了去左侧“设置”页面把 **系统代理**（或 TUN 模式）开关打开；第二，你在策略组里虽然测了速，但当前选中的节点停留在 `REJECT` 或另一个不可用分组里；第三，浏览器里装了 SwitchyOmega 等旧版代理插件，端口还死死指在旧软件的 `7890` 上，而 Clash Verge Rev 默认监听的是 `7897`。临时打开 Safari 或 Chrome 无痕窗口测试，十秒钟就能分清是软件问题还是浏览器插件冲突。

---

## 十、关联机场选择指南（Clash Verge Rev Mac 推荐搭配）

把 Clash Verge Rev Mac 配顺之后，选一家后台原生提供规范 Clash 订阅、计费透明、各档流量设计合理的机场，日常体验就彻底稳了。以下按本站 **2026—2027 最新推荐顺位**整理六家初始收录品牌（核对日期：2026-12-19，所有价格均为**打折前公开标价**，下单结算页请填入优惠码查看实时应付金额）：

1. **#1 [光年梯](/airport/guangnianti)**（优惠码：`GNT80`）—— **综合首选，全周期覆盖**
   - 常规月付 ¥18/月 120G 起（比常见 100G 档多 20G 余量），同时提供 **¥89/年**（50G/月，年累计 600G）以及极其适合 Mac 办公党的 **¥89/200G 不限时流量包**（用完为止）。非常建议主力先从月付试水，同时在 Clash Verge Rev 里导入一条不限时包做全年容灾备胎。查看 [光年梯深度评测](/review/guangnianti)。
2. **#2 [极连云](/airport/jilianyun)**（优惠码：`JLY888`）—— **大流量单价王，重度开发/影音首选**
   - 覆盖月付（¥18/100G 起）、年付（**¥96/年** 60G/月）与不限时（¥399/600G）。高流量月付性价比极突出：500G/月 仅 ¥60、1T/月 仅 ¥122，适合在 Mac 上高频拉代码镜像、看 4K 视频、多端同步的重度用户。查看 [极连云深度评测](/review/jilianyun)。
3. **#3 [快狸](/airport/kuaili)**（优惠码：`kl888`）—— **¥15 低门槛试水 + 中档甜点**
   - ¥15/月 50G 起步门槛低，中档灵狸套餐 **¥35/250G** 性价比亮眼。查看 [快狸深度评测](/review/kuaili)。
4. **#4 [速界](/airport/sujie)**（优惠码：`sujie888`）—— **冗余流量设计，告别月底焦虑**
   - ¥15/月 50G 起步，提供 ¥25/130G、¥50/260G、¥99/550G 非整数冗余档位。查看 [速界深度评测](/review/sujie)。
5. **#5 [边缘节点](/airport/bianyuanjiedian)**（优惠码：`xk808`）—— **克制精简，固定月付**
   - 主打公开基础档 **¥25/月 100G**，规则极简，适合固定月消耗 60G–100G 的办公和研发人群。查看 [边缘节点深度评测](/review/bianyuanjiedian)。
6. **#6 [可信云](/airport/kexinyun)**（优惠码：`kxy80`）—— **等比透明定价，最高 1.2T/月**
   - ¥15/月 给到 60G 起步，基础版 ¥25/150G，严格等比延伸至六家最高的 **1.2T/月（¥200）**。查看 [可信云深度评测](/review/kexinyun)。

延伸阅读：[Mac 机场客户端使用指南](/clients/macos/) · [Stash Mac 使用指南](/clients/macos/stash-mac) · [2026—2027 机场推荐排行榜](/ranking/)
