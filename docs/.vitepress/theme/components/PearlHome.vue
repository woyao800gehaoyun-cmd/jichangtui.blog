<script setup lang="ts">
import { activeRankedAirports, rankingConfig } from '@data/airports'
import routesData from '@data/routes/routes.json'
import protocolsData from '@data/protocols/protocols.json'
import RankingBoard from './RankingBoard.vue'
import AirportFilter from './AirportFilter.vue'
import FaqAccordion from './FaqAccordion.vue'

const scenarios = [
  {
    title: '稳定省心主力首选',
    desc: '不想折腾节点、在意晚高峰流畅度与客服工单响应速度，一步到位选稳妥主力。',
    pick: '光年梯 #1 / 极连云 #2',
    link: '/ranking/stable',
  },
  {
    title: '¥15 低门槛首次体验',
    desc: '想先花小额月付测试本地电信、联通或移动宽带的真实连通表现。',
    pick: '快狸 #3 / 速界 #4 / 可信云 #6',
    link: '/ranking/budget',
  },
  {
    title: '高性价比年付或不限时备用',
    desc: '主推光年梯 ¥89/年小包与 ¥89/200G 不限时，或极连云首推 ¥96/年(60G/月)。',
    pick: '光年梯 / 极连云',
    link: '/guides/monthly-vs-yearly',
  },
  {
    title: '500G—1.2T 重度大流量',
    desc: '高清视频、远程开发拉取镜像或团队多终端同步，重点看单月大容量单价。',
    pick: '极连云 / 可信云',
    link: '/ranking/value',
  },
  {
    title: '跨平台多端日常办公',
    desc: '同时在 Windows、macOS、iOS 与 Android 间切换，需要标准订阅一键同步。',
    pick: '全收录品牌均支持主流订阅',
    link: '/clients/',
  },
  {
    title: '关注线路与协议架构',
    desc: '先弄清中转、BGP、IEPL、IPLC 与 VLESS/Trojan/Hysteria2 差异再下单。',
    pick: '线路与协议知识专题',
    link: '/routes/route-selection',
  },
]

const comparisons = [
  {
    title: '六大机场套餐与价格全对比',
    desc: '将光年梯、极连云、快狸、速界、边缘节点、可信云的 28 档公开打折前套餐放在同一张矩阵中横向核对。',
    link: '/comparison/six-brands-pricing',
  },
  {
    title: '光年梯 vs 极连云 vs 快狸（前三名横评）',
    desc: '从稳定性、线路表现、速度体验、工单客服效率与年付/不限时性价比出发，讲清前三名怎么选。',
    link: '/comparison/top3-comparison',
  },
  {
    title: '¥15 入门档：快狸 vs 速界 vs 可信云',
    desc: '同样 ¥15/月起步，50G/60G 入门、130G 冗余流量与 250G 中档甜点究竟差在哪？',
    link: '/comparison/budget-tier-comparison',
  },
]

const platforms = [
  {
    os: 'Windows 教程',
    desc: 'Clash Verge Rev、v2rayN 安装、TUN 模式与订阅导入全流程。',
    links: [
      { text: 'Windows 选择指南', href: '/clients/windows/' },
      { text: 'Clash Verge Rev', href: '/clients/windows/clash-verge-rev' },
      { text: 'v2rayN 教程', href: '/clients/windows/v2rayn' },
    ],
  },
  {
    os: 'macOS 教程',
    desc: 'Apple Silicon / Intel Mac 代理客户端对比与规则分流配置。',
    links: [
      { text: 'Mac 客户端指南', href: '/clients/macos/' },
      { text: 'Clash Verge Rev Mac', href: '/clients/macos/clash-verge-rev-mac' },
      { text: 'Stash Mac 指南', href: '/clients/macos/stash-mac' },
    ],
  },
  {
    os: 'Android 教程',
    desc: 'v2rayNG、FlClash / Clash Meta 与 sing-box 安卓端保活与分流。',
    links: [
      { text: '安卓客户端指南', href: '/clients/android/' },
      { text: 'v2rayNG 教程', href: '/clients/android/v2rayng' },
      { text: 'Clash Meta 安卓', href: '/clients/android/clash-meta' },
    ],
  },
  {
    os: 'iOS / iPhone 教程',
    desc: 'Shadowrocket 小火箭、Quantumult X 与 Stash 订阅导入与外区准备。',
    links: [
      { text: 'iOS 客户端指南', href: '/clients/ios/' },
      { text: 'Shadowrocket 教程', href: '/clients/ios/shadowrocket' },
      { text: 'Quantumult X', href: '/clients/ios/quantumult-x' },
    ],
  },
  {
    os: 'Linux 教程',
    desc: 'Ubuntu / Debian / Arch 下的 sing-box、Mihomo 守护进程与环境变量代理。',
    links: [
      { text: 'Linux 使用指南', href: '/clients/linux/' },
      { text: 'sing-box Linux', href: '/clients/linux/sing-box' },
      { text: 'Ubuntu 代理指南', href: '/clients/linux/ubuntu-proxy' },
    ],
  },
]

const ipTopics = [
  { title: '原生 IP 机场是什么', desc: '拆解原生 IP 与广播 IP 的技术界定，避免被营销话术误导。', link: '/ip/native-ip' },
  { title: '家宽 IP 机场怎么选', desc: '区分共享节点、家庭宽带出口与独立 ISP 产品的边界。', link: '/ip/home-broadband-ip' },
  { title: '住宅 IP 与机房 IP 区别', desc: '从 ASN 归属、风控评分与成本结构理解两类出口差异。', link: '/ip/residential-vs-datacenter' },
  { title: 'ISP IP 与静态住宅 IP', desc: '双 ISP、静态住宅代理为何不能与普通机场订阅混为一谈。', link: '/ip/isp-ip' },
  { title: '如何判断与识别 IP 类型', desc: '利用公开 ASN、WHOIS 与路由特征核查节点出口属性。', link: '/ip/how-to-identify-ip' },
  { title: '节点 IP 对服务体验的影响', desc: '为什么部分 AI 平台、流媒体或注册页会对共享出口触发验证。', link: '/ip/ip-quality-impact' },
]

const guidesList = [
  { title: '机场推荐怎么选择？完整方法论', link: '/guides/how-to-choose' },
  { title: '新手机场入门与避坑购买指南', link: '/guides/beginner-guide' },
  { title: '机场月付还是年付更划算？', link: '/guides/monthly-vs-yearly' },
  { title: '机场流量倍率是什么意思？', link: '/guides/traffic-multiplier' },
  { title: '机场订阅怎么导入全平台攻略', link: '/guides/subscription-import' },
  { title: '机场订阅失效与更新失败排查', link: '/guides/subscription-failed' },
  { title: '机场晚高峰卡顿原因与优化', link: '/guides/peak-hour-lag' },
  { title: '机场和传统 VPN 有什么区别？', link: '/guides/airport-vs-vpn' },
]

const latestArticles = [
  { tag: '年度支柱', title: '2026—2027 机场推荐排行榜完整解析', date: '2026-12-19', link: '/ranking/' },
  { tag: '梯子指南', title: '2026—2027 梯子推荐：品牌、线路与套餐对比', date: '2026-12-19', link: '/ranking/ladder-guide' },
  { tag: '线路专题', title: '中转、BGP、IEPL 与 IPLC 线路该如何选？', date: '2026-12-19', link: '/routes/route-selection' },
  { tag: '协议对比', title: 'sing-box 与 Mihomo 内核架构深度对比', date: '2026-12-19', link: '/protocols/sing-box-vs-mihomo' },
  { tag: '客户端', title: 'Clash Verge Rev 2026—2027 完整配置教程', date: '2026-12-19', link: '/clients/windows/clash-verge-rev' },
  { tag: 'iOS 教程', title: 'Shadowrocket 小火箭机场订阅导入与分流指南', date: '2026-12-19', link: '/clients/ios/shadowrocket' },
]

const homeFaqs = [
  {
    q: '2026—2027 年新手第一次买机场，应该直接买年付还是先月付？',
    a: '强烈建议先选择单月套餐（如 ¥15–¥25 档位）在自己的本地宽带和常用设备上测试 1–2 周，确认晚高峰稳定性、订阅更新顺畅以及常用客户端兼容后再考虑季付、年付或不限时流量包。',
  },
  {
    q: '本站为什么把部分机场的线路、协议或设备上限标为“待核实”？',
    a: 'jichangtui.blog 坚持可核验的编辑原则：仅将已查证的官方套餐标价、流量周期、注册入口和优惠码标注为已核对；未经核实或可能动态变更的底层线路、节点倍率与原生 IP 属性一律明确标注待核实，绝不将宣传文案包装成独立实测。',
  },
  {
    q: '同一个机场订阅可以在手机、电脑和平板上同时使用吗？',
    a: '绝大多数机场支持多设备导入同一订阅链接，但不同品牌对同时在线 IP 数或设备数限制不同。建议下单前查阅官网服务条款，避免将订阅公开分享给他人导致账号异常。',
  },
  {
    q: '机场订阅导入客户端后节点全部超时怎么办？',
    a: '可按顺序排查：1）检查本机系统时间是否准确（误差超过 60 秒会导致 VMess/TLS 握手失败）；2）确认套餐未到期且流量未耗尽；3）在客户端重新拉取最新订阅链接；4）尝试关闭冲突的系统代理或安全软件拦截。',
  },
]
</script>

<template>
  <div class="pearl-home">
    <!-- 2. Hero 首屏 -->
    <section class="pearl-hero">
      <div class="pearl-container hero-grid">
        <div class="hero-copy">
          <div class="pearl-eyebrow pearl-reveal">
            <span>Pearl Editorial · 2026—2027 旗舰版</span>
            <span>更新于 {{ rankingConfig.updatedAt }}</span>
          </div>

          <h1 class="hero-h1">
            <span class="h1-line pearl-reveal">2026-2027机场推荐</span>
            <span class="h1-line h1-accent pearl-reveal pearl-reveal-delay-1">与梯子推荐排行榜</span>
          </h1>

          <p class="hero-sub pearl-reveal pearl-reveal-delay-2">
            从机场线路、套餐价格、客户端兼容到真实使用体验，帮你找到更适合自己的网络服务。
          </p>

          <div class="hero-primary-cta pearl-reveal pearl-reveal-delay-3">
            <a href="/ranking/" class="pearl-btn pearl-btn-primary">查看机场排行榜</a>
            <a href="/airport/" class="pearl-btn pearl-btn-secondary">浏览机场数据库</a>
          </div>

          <div class="hero-secondary-links pearl-reveal pearl-reveal-delay-3">
            <span>快速入口：</span>
            <a href="/clients/clash">Clash客户端教程</a>
            <span>·</span>
            <a href="/guides/">机场选购指南</a>
            <span>·</span>
            <a href="/airport/packages">套餐价格矩阵</a>
          </div>
        </div>

        <!-- Original 3D Glass Spheres & Editorial Network Topology -->
        <div class="hero-visual" aria-hidden="true">
          <div class="orb-scene">
            <svg viewBox="0 0 420 360" fill="none" class="orb-svg">
              <defs>
                <radialGradient id="sphereMain" cx="35%" cy="30%" r="68%">
                  <stop offset="0%" stop-color="#ffffff" stop-opacity="0.98" />
                  <stop offset="48%" stop-color="#dce7ff" stop-opacity="0.88" />
                  <stop offset="100%" stop-color="#9a83df" stop-opacity="0.45" />
                </radialGradient>
                <radialGradient id="sphereBlue" cx="30%" cy="28%" r="70%">
                  <stop offset="0%" stop-color="#ffffff" />
                  <stop offset="55%" stop-color="#729cf4" stop-opacity="0.72" />
                  <stop offset="100%" stop-color="#5a7be0" stop-opacity="0.32" />
                </radialGradient>
                <radialGradient id="sphereLav" cx="32%" cy="32%" r="70%">
                  <stop offset="0%" stop-color="#ffffff" />
                  <stop offset="60%" stop-color="#e9e3fb" stop-opacity="0.9" />
                  <stop offset="100%" stop-color="#9a83df" stop-opacity="0.45" />
                </radialGradient>
                <linearGradient id="orbitLine" x1="40" y1="60" x2="380" y2="300" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#729cf4" stop-opacity="0.55" />
                  <stop offset="100%" stop-color="#9a83df" stop-opacity="0.35" />
                </linearGradient>
              </defs>

              <ellipse cx="210" cy="180" rx="165" ry="74" transform="rotate(-18 210 180)" stroke="url(#orbitLine)" stroke-width="1.5" stroke-dasharray="5 7" />
              <ellipse cx="210" cy="180" rx="132" ry="118" transform="rotate(24 210 180)" stroke="#d7def2" stroke-width="1.2" />

              <path d="M104 126 L212 178 L316 116 M212 178 L286 266 M212 178 L112 252" stroke="url(#orbitLine)" stroke-width="1.8" stroke-linecap="round" />

              <g class="orb-float-1">
                <circle cx="212" cy="178" r="64" fill="url(#sphereMain)" stroke="rgba(255,255,255,0.9)" stroke-width="2" />
                <ellipse cx="192" cy="154" rx="22" ry="12" transform="rotate(-28 192 154)" fill="#ffffff" fill-opacity="0.65" />
              </g>

              <g class="orb-float-2">
                <circle cx="104" cy="126" r="28" fill="url(#sphereBlue)" stroke="#ffffff" stroke-width="1.6" />
                <circle cx="316" cy="116" r="22" fill="url(#sphereLav)" stroke="#ffffff" stroke-width="1.5" />
              </g>

              <g class="orb-float-3">
                <circle cx="286" cy="266" r="32" fill="url(#sphereLav)" stroke="#ffffff" stroke-width="1.6" />
                <circle cx="112" cy="252" r="18" fill="url(#sphereBlue)" stroke="#ffffff" stroke-width="1.4" />
              </g>
            </svg>

            <div class="glass-chip chip-1 pearl-glass">
              <strong>6 家已建档品牌</strong>
              <span>支持无限动态扩展</span>
            </div>
            <div class="glass-chip chip-2 pearl-glass">
              <strong>全平台客户端覆盖</strong>
              <span>Win / Mac / iOS / Android / Linux</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. 2026—2027 机场推荐总榜 -->
    <section class="pearl-section">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">Ranking 2026—2027</span>
            <h2 class="pearl-section-title">2026—2027 机场推荐总榜</h2>
            <p class="pearl-section-desc">
              榜单数据与品牌档案分离管理，支持按推荐序、起步月付、单月大流量与年付/不限时维度实时切换。
            </p>
          </div>
          <a href="/ranking/" class="pearl-btn pearl-btn-secondary">查看完整总榜与评选标准 →</a>
        </div>
        <RankingBoard :compact="true" />
      </div>
    </section>

    <!-- 4. 六家初始机场品牌推荐卡 -->
    <section class="pearl-section section-tinted">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">Featured Brands</span>
            <h2 class="pearl-section-title">核心收录机场品牌推荐卡</h2>
            <p class="pearl-section-desc">
              以下品牌卡全部自动读取自 <code>data/airports/</code> 数据库，所有标价均为已核对的打折前公开价，未确认字段诚实标示待核实。
            </p>
          </div>
          <a href="/airport/" class="pearl-btn pearl-btn-secondary">进入机场数据库 →</a>
        </div>

        <div class="brand-cards-grid">
          <article v-for="brand in activeRankedAirports" :key="brand.id" class="brand-card pearl-card">
            <div class="bc-head">
              <span class="bc-rank">TOP {{ brand.rank }}</span>
              <span class="pearl-pill pearl-pill-purple">{{ brand.rankBadge }}</span>
            </div>
            <h3><a :href="`/airport/${brand.slug}`">{{ brand.name }}</a></h3>
            <p class="bc-desc">{{ brand.tagline }}</p>
            <div class="bc-metrics">
              <div><span>起步月付</span><strong>¥{{ brand.minMonthlyPriceCny }}/月</strong></div>
              <div><span>公开档位</span><strong>{{ brand.packages.length }} 档</strong></div>
              <div><span>优惠码</span><code>{{ brand.promotionCode }}</code></div>
            </div>
            <div class="bc-actions">
              <a :href="`/airport/${brand.slug}`" class="pearl-btn pearl-btn-primary">品牌档案</a>
              <a :href="`/review/${brand.slug}`" class="pearl-btn pearl-btn-secondary">深度评测</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 5. 机场快速筛选器 -->
    <section class="pearl-section">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">Interactive Filter</span>
            <h2 class="pearl-section-title">机场快速筛选器</h2>
            <p class="pearl-section-desc">
              按品牌名、计费周期、客户端平台、线路/协议属性、起步月付预算和最低月流量实时筛选匹配品牌。
            </p>
          </div>
        </div>
        <AirportFilter />
      </div>
    </section>

    <!-- 6. 按使用场景选择机场 -->
    <section class="pearl-section section-tinted">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">By Use Case</span>
            <h2 class="pearl-section-title">按使用场景选择机场</h2>
            <p class="pearl-section-desc">先明确自己的月流量消耗、预算上限与设备数量，再匹配对应产品形态。</p>
          </div>
        </div>
        <div class="grid-3">
          <a v-for="s in scenarios" :key="s.title" :href="s.link" class="info-card pearl-card">
            <span class="pearl-pill">{{ s.pick }}</span>
            <h3>{{ s.title }}</h3>
            <p>{{ s.desc }}</p>
            <span class="card-link-hint">查看对应推荐 →</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 7. 按线路类型选择机场 -->
    <section class="pearl-section">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">Route Architecture</span>
            <h2 class="pearl-section-title">按线路类型选择机场</h2>
            <p class="pearl-section-desc">系统拆解中转、BGP 多线、直连、IEPL 与 IPLC 专线架构的成本差异与适用人群。</p>
          </div>
          <a href="/routes/" class="pearl-btn pearl-btn-secondary">全部线路专题 →</a>
        </div>
        <div class="grid-3">
          <a v-for="r in routesData" :key="r.id" :href="r.link" class="info-card pearl-card">
            <h3>{{ r.name }}</h3>
            <p>{{ r.summary }}</p>
            <span class="card-link-hint">阅读技术解析 →</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 8. 机场品牌数据库入口 -->
    <section class="pearl-section section-tinted">
      <div class="pearl-container">
        <div class="db-banner pearl-card">
          <div>
            <span class="pearl-eyebrow">Extensible Airport Database</span>
            <h2 class="pearl-section-title">可持续扩展的机场品牌数据库</h2>
            <p class="pearl-section-desc">
              每个品牌独立 JSON 建档、套餐独立记录、排名单独维护。不仅支持查看 6 家初始品牌的 28 档透明报价，还支持未来无上限扩展新品牌与历史停用品牌归档。
            </p>
          </div>
          <div class="db-banner-links">
            <a href="/airport/" class="pearl-btn pearl-btn-primary">浏览全部机场</a>
            <a href="/airport/packages" class="pearl-btn pearl-btn-secondary">全品牌套餐表</a>
            <a href="/airport/routes-filter" class="pearl-btn pearl-btn-ghost">按线路筛选</a>
            <a href="/airport/protocols-filter" class="pearl-btn pearl-btn-ghost">按协议筛选</a>
          </div>
        </div>
      </div>
    </section>

    <!-- 9. 最新机场测评 & 10. 机场横向对比 -->
    <section class="pearl-section">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">In-Depth Reviews</span>
            <h2 class="pearl-section-title">最新机场深度测评</h2>
            <p class="pearl-section-desc">基于公开报价核对、周期成本模型与客户端适配度撰写的独立品牌分析，绝不编造虚假测速。</p>
          </div>
          <a href="/review/" class="pearl-btn pearl-btn-secondary">查看全部测评 →</a>
        </div>

        <div class="grid-3">
          <a v-for="b in activeRankedAirports" :key="`rev-${b.id}`" :href="`/review/${b.slug}`" class="info-card pearl-card">
            <span class="pearl-pill pearl-pill-muted">核对日期 {{ b.lastVerified }}</span>
            <h3>{{ b.name }}怎么样？2026—2027 套餐与使用评测</h3>
            <p>{{ b.tagline }}</p>
            <span class="card-link-hint">阅读完整评测 →</span>
          </a>
        </div>

        <div class="sub-block-divider">
          <div class="pearl-section-head">
            <div>
              <span class="pearl-eyebrow">Side-by-Side Comparison</span>
              <h2 class="pearl-section-title">机场横向对比专题</h2>
            </div>
            <a href="/comparison/" class="pearl-btn pearl-btn-secondary">全部横向对比 →</a>
          </div>
          <div class="grid-3">
            <a v-for="c in comparisons" :key="c.title" :href="c.link" class="info-card pearl-card">
              <h3>{{ c.title }}</h3>
              <p>{{ c.desc }}</p>
              <span class="card-link-hint">查看详细对比 →</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 11. Clash 客户端中心 & 12. 五大平台教程 -->
    <section class="pearl-section section-tinted">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">Clash & Multi-Platform Clients</span>
            <h2 class="pearl-section-title">Clash 客户端中心与全平台教程</h2>
            <p class="pearl-section-desc">覆盖 Clash Verge Rev、Clash Meta、v2rayN、Shadowrocket、Quantumult X、Stash 与 Linux sing-box 完整配置指南。</p>
          </div>
          <div class="head-cta-row">
            <a href="/clients/clash" class="pearl-btn pearl-btn-primary">进入 Clash 中心</a>
            <a href="/clients/" class="pearl-btn pearl-btn-secondary">全部客户端 →</a>
          </div>
        </div>

        <div class="platforms-grid">
          <article v-for="p in platforms" :key="p.os" class="platform-card pearl-card">
            <h3>{{ p.os }}</h3>
            <p>{{ p.desc }}</p>
            <ul class="platform-links">
              <li v-for="l in p.links" :key="l.href">
                <a :href="l.href">{{ l.text }} →</a>
              </li>
            </ul>
          </article>
        </div>
      </div>
    </section>

    <!-- 13. SS/SSR/V2Ray/Trojan 协议知识 -->
    <section class="pearl-section">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">Protocol Knowledge</span>
            <h2 class="pearl-section-title">SS / SSR / V2Ray / Trojan 与现代协议知识</h2>
            <p class="pearl-section-desc">从协议原理、TLS 伪装、QUIC 拥塞控制到客户端兼容性，系统掌握主流代理协议演进。</p>
          </div>
          <a href="/protocols/" class="pearl-btn pearl-btn-secondary">查看全部协议专题 →</a>
        </div>
        <div class="grid-3">
          <a v-for="p in protocolsData" :key="p.id" :href="p.link" class="info-card pearl-card">
            <span class="pearl-pill">{{ p.category }}</span>
            <h3>{{ p.name }}</h3>
            <p>{{ p.summary }}</p>
            <span class="card-link-hint">深入了解 →</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 14. 原生 IP / 家宽 IP / 住宅 IP 专题 -->
    <section class="pearl-section section-tinted">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">IP Quality & Classification</span>
            <h2 class="pearl-section-title">原生 IP / 家宽 IP / 住宅 IP 专题</h2>
            <p class="pearl-section-desc">理清机场节点、机房 IP、住宅代理与独立静态 ISP 的技术边界，避免被混淆概念误导。</p>
          </div>
          <a href="/ip/" class="pearl-btn pearl-btn-secondary">IP 专题总览 →</a>
        </div>
        <div class="grid-3">
          <a v-for="ip in ipTopics" :key="ip.link" :href="ip.link" class="info-card pearl-card">
            <h3>{{ ip.title }}</h3>
            <p>{{ ip.desc }}</p>
            <span class="card-link-hint">阅读专题 →</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 15. 机场选购指南 & 16. 最新文章 -->
    <section class="pearl-section">
      <div class="pearl-container two-col-editorial">
        <div>
          <div class="pearl-section-head">
            <div>
              <span class="pearl-eyebrow">Buying Guides</span>
              <h2 class="pearl-section-title">机场选购指南</h2>
            </div>
          </div>
          <ul class="editorial-list pearl-card">
            <li v-for="g in guidesList" :key="g.link">
              <a :href="g.link">
                <span>{{ g.title }}</span>
                <span class="arrow">→</span>
              </a>
            </li>
          </ul>
        </div>

        <div>
          <div class="pearl-section-head">
            <div>
              <span class="pearl-eyebrow">Latest Articles</span>
              <h2 class="pearl-section-title">编辑部最新文章</h2>
            </div>
          </div>
          <ul class="editorial-list pearl-card">
            <li v-for="a in latestArticles" :key="a.link">
              <a :href="a.link">
                <div class="art-left">
                  <span class="pearl-pill pearl-pill-purple">{{ a.tag }}</span>
                  <span>{{ a.title }}</span>
                </div>
                <time>{{ a.date }}</time>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- 17. 常见问题 -->
    <section class="pearl-section section-tinted">
      <div class="pearl-container">
        <div class="pearl-section-head">
          <div>
            <span class="pearl-eyebrow">FAQ</span>
            <h2 class="pearl-section-title">机场选购与使用常见问题</h2>
          </div>
          <a href="/faq/" class="pearl-btn pearl-btn-secondary">更多常见问题 →</a>
        </div>
        <FaqAccordion :items="homeFaqs" />
      </div>
    </section>

    <!-- 18. 关于本站与编辑原则 -->
    <section class="pearl-section">
      <div class="pearl-container">
        <div class="editorial-pledge pearl-card">
          <div class="pledge-copy">
            <span class="pearl-eyebrow">Editorial Standards</span>
            <h2 class="pearl-section-title">关于 jichangtui.blog 与编辑部原则</h2>
            <p>
              jichangtui.blog 是一份面向中文用户的 2026—2027 机场推荐与网络技术出版物。我们拒绝伪造测速截图、拒绝编造虚假在线率或用户评分、拒绝将商家宣传话术包装成第三方独立实测。所有套餐价格均标注核对日期与打折前口径，未经核实的线路、协议与 IP 属性一律明确标示“待核实”。
            </p>
          </div>
          <div class="pledge-actions">
            <a href="/about/" class="pearl-btn pearl-btn-primary">关于本站</a>
            <a href="/about/editorial-policy" class="pearl-btn pearl-btn-secondary">阅读编辑原则</a>
            <a href="/about/changelog" class="pearl-btn pearl-btn-ghost">站点更新记录</a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.pearl-home {
  width: 100%;
  overflow-x: clip;
}

.pearl-hero {
  position: relative;
  padding: 54px 0 44px;
  background: radial-gradient(circle at 12% 18%, rgba(114, 156, 244, 0.14), transparent 45%),
    radial-gradient(circle at 86% 24%, rgba(154, 131, 223, 0.16), transparent 46%),
    linear-gradient(180deg, #f8f9fc 0%, #f4f6fc 100%);
  border-bottom: 1px solid var(--border-soft);
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 36px;
  align-items: center;
}

.hero-h1 {
  margin: 12px 0 18px;
  font-size: clamp(2.1rem, 4.4vw, 3.55rem);
  line-height: 1.16;
  font-weight: 900;
  letter-spacing: -0.03em;
  color: var(--text-main);
}

.h1-line {
  display: block;
}

.h1-accent {
  background: linear-gradient(120deg, #4b78e8 0%, #8b71dc 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-sub {
  margin: 0 0 26px;
  font-size: clamp(1rem, 1.4vw, 1.15rem);
  line-height: 1.75;
  color: var(--text-secondary);
  max-width: 560px;
}

.hero-primary-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;
}

.hero-secondary-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.hero-secondary-links a {
  color: #547be0;
  font-weight: 600;
  text-decoration: none;
}

.hero-secondary-links a:hover {
  text-decoration: underline;
}

.hero-visual {
  position: relative;
}

.orb-scene {
  position: relative;
  max-width: 440px;
  margin: 0 auto;
}

.orb-svg {
  width: 100%;
  height: auto;
  display: block;
}

.orb-float-1 {
  animation: pearlFloatSlow 7s ease-in-out infinite;
}

.orb-float-2 {
  animation: pearlFloatReverse 8.5s ease-in-out infinite;
}

.orb-float-3 {
  animation: pearlFloatSlow 9.5s ease-in-out infinite;
}

.glass-chip {
  position: absolute;
  padding: 10px 14px;
  border-radius: 14px;
  font-size: 12px;
  line-height: 1.4;
}

.glass-chip strong {
  display: block;
  color: var(--text-main);
  font-size: 13px;
}

.glass-chip span {
  color: var(--text-secondary);
}

.chip-1 {
  left: 6px;
  bottom: 26px;
}

.chip-2 {
  right: 6px;
  top: 22px;
}

.section-tinted {
  background: #f3f5fb;
  border-top: 1px solid var(--border-soft);
  border-bottom: 1px solid var(--border-soft);
}

.brand-cards-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.brand-card {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bc-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.bc-rank {
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.06em;
  color: #537ce3;
}

.brand-card h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 800;
}

.brand-card h3 a {
  color: var(--text-main);
  text-decoration: none;
}

.bc-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.bc-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 10px;
  border-radius: 12px;
  background: #f8f9fc;
  border: 1px solid var(--border-soft);
  font-size: 12px;
}

.bc-metrics span {
  display: block;
  color: var(--text-secondary);
  margin-bottom: 2px;
}

.bc-metrics strong,
.bc-metrics code {
  color: var(--text-main);
  font-size: 13px;
}

.bc-actions {
  display: flex;
  gap: 8px;
  margin-top: auto;
}

.bc-actions .pearl-btn {
  flex: 1;
  min-height: 38px;
  padding: 0 10px;
  font-size: 13px;
}

.grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.info-card {
  padding: 22px;
  text-decoration: none !important;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.info-card h3 {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
  color: var(--text-main);
  line-height: 1.4;
}

.info-card p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.68;
  color: var(--text-secondary);
}

.card-link-hint {
  margin-top: auto;
  font-size: 13px;
  font-weight: 700;
  color: #547be0;
}

.db-banner {
  padding: 30px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  background: linear-gradient(135deg, #ffffff 0%, #f5f3fe 100%);
}

.db-banner-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.sub-block-divider {
  margin-top: 48px;
  padding-top: 40px;
  border-top: 1px solid var(--border-soft);
}

.head-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.platforms-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
}

.platform-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.platform-card h3 {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
  color: var(--text-main);
}

.platform-card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.platform-links {
  list-style: none;
  margin: auto 0 0;
  padding: 10px 0 0;
  border-top: 1px solid var(--border-soft);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.platform-links a {
  font-size: 13px;
  font-weight: 600;
  color: #547be0;
  text-decoration: none;
}

.platform-links a:hover {
  text-decoration: underline;
}

.two-col-editorial {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.editorial-list {
  list-style: none;
  margin: 0;
  padding: 8px 18px;
}

.editorial-list li {
  border-bottom: 1px solid var(--border-soft);
}

.editorial-list li:last-child {
  border-bottom: none;
}

.editorial-list a {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px 0;
  text-decoration: none;
  color: var(--text-main);
  font-size: 14.5px;
  font-weight: 600;
}

.editorial-list a:hover {
  color: #4f78df;
}

.art-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.editorial-list time {
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.editorial-pledge {
  padding: 32px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
}

.pledge-copy {
  max-width: 720px;
}

.pledge-copy p {
  margin: 12px 0 0;
  font-size: 14.5px;
  line-height: 1.8;
  color: var(--text-secondary);
}

.pledge-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

@media (max-width: 1120px) {
  .platforms-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 960px) {
  .hero-grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  .orb-scene {
    max-width: 300px;
  }
  .brand-cards-grid,
  .grid-3,
  .two-col-editorial {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .pearl-hero {
    padding: 28px 0 28px;
  }
  .hero-visual {
    display: none;
  }
  .brand-cards-grid,
  .grid-3,
  .platforms-grid,
  .two-col-editorial {
    grid-template-columns: 1fr;
  }
  .db-banner,
  .editorial-pledge {
    padding: 20px;
  }
}
</style>
