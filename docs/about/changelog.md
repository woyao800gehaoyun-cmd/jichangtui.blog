---
title: 站点更新记录（Changelog）
seoTitle: 更新记录｜jichangtui.blog 内容与架构维护日志
description: 记录 jichangtui.blog 的站点架构搭建、首批品牌数据核验收录、全平台客户端教程发布与重要内容修订历史。
date: 2026-12-19
updatedAt: 2026-12-19
---

# 站点更新记录（Changelog）

本页面按时间倒序记录 **jichangtui.blog** 的核心内容发布、品牌数据核验更新与站点治理修订，确保所有榜单调整与价格核对有据可查。

## 2026-12-19 (r2) · 榜单排序重排、主推年付/不限时档位升级与全站深度改写

### 1. 2026—2027 综合排行榜重排（版本 `2026.12-r2`）
- 调整榜单评选权重：从偏重“最低起步价”转向贴近普通消费者长期日用的真实痛点——优先考量日常连接稳定性、多地区线路流畅度、晚高峰响应速度以及工单客服处理效率，同时兼顾打折前公开定价与年付/不限时档位弹性。
- 公布最新综合排序（#1 至 #6）：
  1. **[光年梯](/airport/guangnianti)**（综合榜首，优惠码 `GNT80`）：突出稳快省心与利索工单响应，重点标注主推 **限时年付小包（¥89/年，每月 50G）** 与 **不限时流量套餐（¥89/200G，用完为止）**，常规月付 ¥18/月 120G 起步；
  2. **[极连云](/airport/jilianyun)**（综合亚军，优惠码 `JLY888`）：同样以稳快线路与及时售后立足，首推 **限时年付套餐（¥96/年，每月 60G）**，兼顾 ¥60/500G 与 ¥122/1T 大流量主力；
  3. **[快狸](/airport/kuaili)**（综合季军，优惠码 `kl888`）：保留 ¥15/月 50G 低门槛与中档 ¥35/月 250G 优势定位，明确纯月付缺少长周期/不限时包的边界；
  4. **[速界](/airport/sujie)**（第四名，优惠码 `sujie888`）：保留 130G/260G/550G 冗余流量特色，客观对比高档单价；
  5. **[边缘节点](/airport/bianyuanjiedian)**（第五名，优惠码 `xk808`）：明确其 ¥25/月 100G 极简单一月付适合老用户独立备线，起步门槛与灵活度弱于前四；
  6. **[可信云](/airport/kexinyun)**（第六名，优惠码 `kxy80`）：明确其 ¥15/60G 至 ¥200/1.2T 等比月付阶梯特色与缺少大流量单价递减、无年付/不限时档位的现状。

### 2. 全站内容消费者视角去 AI 化改写与 5k/10k 深度扩写
- **去 AI 化与实操升级**：全面清理模板化套话，以普通消费者和真实排错经验视角重写核心文章，强化晚高峰验货、双线容灾搭配（主力 + 不限时兜底）、五平台实战暗坑与日志报错翻译。
- **全站内容深度扩写**：将品牌评测、选购指南、客户端教程、线路/协议/IP 专题以及网络知识库与常见问题 FAQ 全面扩充至 5,000–10,000 字级深度长文，包括：
  - [网络知识库导航](/knowledge/)、[机场节点原理拆解](/knowledge/node-explained)、[五层连接排错手册](/knowledge/connection-troubleshooting)、[Clash 订阅更新与规则维护](/knowledge/clash-subscription-update) 与 [常见问题 FAQ（28 问完整版）](/faq/) 全部扩写至约万字深度手册；
  - 同步刷新全站内链、优惠码提示与“打折前公开标价 + 待核实字段留白”透明规范。

## 2026-12-19 · 站点首版全量上线与首批核验数据发布

### 1. 机场数据库与排行榜体系
- 完成数据与排序解耦架构搭建，首批收录六家可核验报价的机场品牌档案：[边缘节点](/airport/bianyuanjiedian)（综合榜首）、[光年梯](/airport/guangnianti)、[极连云](/airport/jilianyun)、[快狸](/airport/kuaili)、[速界](/airport/sujie)、[可信云](/airport/kexinyun)。
- 发布 [2026—2027 综合排行榜](/ranking/)、[全品牌套餐对比表](/airport/packages) 与 [排行榜评选方法与标准](/ranking/methodology)，统一标注打折前标价、可用优惠码与“待核实”技术字段。

### 2. 全平台客户端中心（23 篇）
- 覆盖 Windows、macOS、Android、iOS 与 Linux 五大平台主流活跃开源与官方软件教程：
  - Windows：[Clash Verge Rev](/clients/windows/clash-verge-rev)、[v2rayN](/clients/windows/v2rayn)、[Clash for Windows 现状与迁移](/clients/windows/clash-for-windows)、[Windows 订阅配置与分流](/clients/windows/subscription-guide)；
  - macOS：[Clash Verge Rev Mac](/clients/macos/clash-verge-rev-mac)、[Stash Mac](/clients/macos/stash-mac)、[sing-box Mac](/clients/macos/sing-box-mac)；
  - Android：[v2rayNG](/clients/android/v2rayng)、[Clash Meta / FlClash](/clients/android/clash-meta)、[sing-box 安卓](/clients/android/sing-box-android)；
  - iOS：[Shadowrocket 小火箭](/clients/ios/shadowrocket)、[Quantumult X](/clients/ios/quantumult-x)、[Stash iOS](/clients/ios/stash)；
  - Linux：[sing-box Linux](/clients/linux/sing-box)、[Mihomo Linux](/clients/linux/mihomo-linux)、[Ubuntu 网络代理指南](/clients/linux/ubuntu-proxy)。
- 全站所有客户端文档统一执行“不编造版本号、标注资料核对日期”规范。

### 3. 选购指南、知识库与站点治理
- 上线 [机场选购与使用指南](/guides/) 全套 9 篇实战文档，覆盖方法论、新手入门、月付 vs 年付、流量倍率、订阅导入与失效排查、晚高峰卡顿、机场 vs VPN 及多设备规范。
- 上线 [网络知识库](/knowledge/)、[常见问题 FAQ](/faq/) 以及 [编辑原则与核验标准](/about/editorial-policy)、[隐私政策](/about/privacy)、[服务条款](/about/terms)、[免责声明](/about/disclaimer) 与 [Bing SEO 与 IndexNow 运维指南](/about/bing-seo-guide)。
