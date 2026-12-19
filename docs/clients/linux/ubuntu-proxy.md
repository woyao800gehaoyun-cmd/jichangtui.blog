---
title: Ubuntu 网络代理使用指南：GNOME 系统代理、终端、APT 与 Docker 代理配置
seoTitle: Ubuntu 网络代理配置指南：系统代理、Bash/Zsh 终端、Git、APT 与 Docker 走代理
description: 面向 Ubuntu Linux 用户的完整网络代理接入教程，详解在运行 Mihomo 或 sing-box 后，如何正确配置 GNOME 桌面代理、Shell 环境变量、Git、APT 包管理与 Docker Daemon 代理。
date: 2026-12-19
updatedAt: 2026-12-19
schemaType: SoftwareApplication
appName: Ubuntu 网络代理配置
operatingSystem: Linux (Ubuntu)
---

# Ubuntu 网络代理使用指南：GNOME 系统代理、终端、APT 与 Docker 代理配置

> **版本与核对声明**：资料核对日期：2026-12-19，具体版本号以官方 GitHub Release 或 App Store 实时页面为准。

## 软件定位

在 Ubuntu 桌面版或 Ubuntu Server 上运行了代理内核（如 [Mihomo Linux](/clients/linux/mihomo-linux)、[sing-box Linux](/clients/linux/sing-box) 或 Clash Verge Rev）之后，很多用户会发现“浏览器通了，但终端 `curl`、`git`、`apt` 和 `docker pull` 依然超时”。本指南专门解决 **Ubuntu 系统各层级组件如何正确接入本地代理端口**的问题。

## 支持平台

- **Ubuntu Desktop / Ubuntu Server**（主流 LTS 版本均适用，方法同样适用于多数 Debian 衍生发行版）。

## 适用场景

- 使用 Ubuntu 进行日常开发，需要让 Chrome/Firefox、Bash/Zsh 终端、Git、Python pip、Node npm、`apt` 以及 `docker` 顺畅访问海外软件源与镜像仓库。
- 未开启全局 TUN 模式、希望按需精准控制哪些工具走代理的工程师。

## 安装前准备

1. 已在 Ubuntu 上启动代理客户端或守护进程，并确认其正常监听本机端口（以下示例假设本地混合代理端口为 `127.0.0.1:7897`，请替换为你自己的实际端口）。
2. 使用 `ss -tlnp` 确认端口处于 `LISTEN` 状态。

## 操作步骤

### 1. GNOME 桌面系统代理（影响浏览器与部分桌面 App）
1. 打开 Ubuntu **设置（Settings）-> 网络（Network）-> 网络代理（Network Proxy）**。
2. 将模式切换为 **手动（Manual）**。
3. 填入：
   - HTTP 代理：`127.0.0.1`，端口 `7897`
   - HTTPS 代理：`127.0.0.1`，端口 `7897`
   - Socks 主机：`127.0.0.1`，端口 `7897`
   - 忽略主机：`localhost, 127.0.0.0/8, ::1, 192.168.0.0/16, 10.0.0.0/8`

### 2. Bash / Zsh 终端快捷代理函数（推荐）
在 `~/.bashrc` 或 `~/.zshrc` 末尾添加开关函数，按需开启或关闭，避免全局写死导致本地脚本出错：
```bash
proxy_on() {
  export http_proxy="http://127.0.0.1:7897"
  export https_proxy="http://127.0.0.1:7897"
  export all_proxy="socks5://127.0.0.1:7897"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"
  export no_proxy="localhost,127.0.0.1,::1,192.168.0.0/16,10.0.0.0/8"
  echo "终端代理已开启 (127.0.0.1:7897)"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY
  echo "终端代理已关闭"
}
```
执行 `source ~/.bashrc` 生效后，在终端输入 `proxy_on` 即可开启。

### 3. 为 APT 包管理器配置代理（可选）
`sudo apt update` 默认不继承当前用户的环境变量。如需仅让 `apt` 走代理，可创建 `/etc/apt/apt.conf.d/99proxy.conf`：
```text
Acquire::http::Proxy "http://127.0.0.1:7897/";
Acquire::https::Proxy "http://127.0.0.1:7897/";
```
（注：如果已配置国内镜像源，建议不要给 `apt` 开代理以节省机场流量。）

### 4. 为 Docker Daemon 配置拉取镜像代理
`docker pull` 由后台守护进程 `dockerd` 执行，不吃终端环境变量。需为 systemd 服务配置 drop-in 文件：
```bash
sudo mkdir -p /etc/systemd/system/docker.service.d
sudo tee /etc/systemd/system/docker.service.d/http-proxy.conf > /dev/null <<EOF
[Service]
Environment="HTTP_PROXY=http://127.0.0.1:7897"
Environment="HTTPS_PROXY=http://127.0.0.1:7897"
Environment="NO_PROXY=localhost,127.0.0.1,192.168.0.0/16,10.0.0.0/8"
EOF
sudo systemctl daemon-reload
sudo systemctl restart docker
```

## 配置说明

- **关于 `sudo` 继承环境变量**：临时使用 `sudo` 命令需要复用终端代理时，可使用 `sudo -E`（例如 `sudo -E curl ...`）。
- **关于 `NO_PROXY`**：务必将 `localhost`、`127.0.0.1` 与局域网段写入 `no_proxy`，否则本地微服务联调、Kubernetes `kubectl` 或本地数据库请求会被错误转发到代理端口。
- **一步到位的替代方案**：如果你希望省去上述逐个工具配置，可以直接在 [sing-box Linux](/clients/linux/sing-box) 或 [Mihomo Linux](/clients/linux/mihomo-linux) 中启用 **TUN 模式** 接管三层网络。

## 常见错误

1. **执行 `curl` 测试成功，但 `ping google.com` 不通**：`http_proxy` / `socks5` 代理工作在应用层，不会代理 ICMP 协议的 `ping` 命令。验证终端代理是否生效请始终使用 `curl -I https://www.google.com`。
2. **设置了 `all_proxy=socks5://` 导致部分老旧 Python/Go 工具报错**：某些库不支持 `socks5://` 协议头或缺少 `PySocks` 依赖，遇到此类报错时临时 `unset all_proxy ALL_PROXY`，仅保留 `http_proxy` 与 `https_proxy` 即可。
3. **停止代理客户端后忘记取消 APT 或 Docker 代理配置**：会导致后续 `apt` 或 `docker pull` 报错 `Connection refused`，关闭代理服务时记得同步注释对应配置文件。

## 故障排查

- **验证环境变量是否生效**：运行 `env | grep -i proxy` 检查当前终端代理变量。
- **验证 Docker 是否加载了代理配置**：运行 `systemctl show --property=Environment docker` 查看输出是否包含正确端口。
- 更多连通性排错请参阅 [机场节点连接失败排查手册](/knowledge/connection-troubleshooting)。

## FAQ

**Q1：为什么给 Docker 配了代理，容器内部 `curl` 还是不通？**
`/etc/systemd/system/docker.service.d/http-proxy.conf` 只影响宿主机 `dockerd` 拉取镜像；如果容器内部也要走代理，可在 `~/.docker/config.json` 中配置 `proxies`，或直接采用宿主机 TUN 模式。

**Q2：Ubuntu 桌面版用什么图形客户端最省心？**
推荐使用 Clash Verge Rev 的 `.deb` 安装包，开关系统代理与 TUN 模式都非常直观。

**Q3：拉取大体积 Docker 镜像会很费机场流量吗？**
会的，几个 GB 的 AI/基础镜像会按实际流量乘以节点倍率计费。拉取前请留意套餐余量，并了解 [机场流量倍率是什么意思？](/guides/traffic-multiplier)。

## 关联机场选择指南

Ubuntu 开发者通常对流量透明度和大流量档单价更敏感，可参考本站核验数据挑选：
- 查看综合推荐榜：[2026—2027 机场推荐排行榜](/ranking/)
- 按月付流量段对比各品牌报价：[全部机场数据库](/airport/)
- 查看更多 Linux 部署方案：[Linux 机场使用指南](/clients/linux/)
