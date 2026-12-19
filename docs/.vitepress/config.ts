import { defineConfig, type HeadConfig } from 'vitepress'
import { fileURLToPath, URL } from 'node:url'

const SITE_URL = 'https://jichangtui.blog'
const SITE_NAME = '机场推 jichangtui.blog'
const DEFAULT_TITLE = '2026—2027机场推荐排行榜｜稳定机场、梯子推荐与深度测评'
const DEFAULT_DESC =
  '2026—2027机场推荐指南，整理机场品牌、线路类型、套餐价格、Clash客户端及Windows、Mac、Android、iOS使用教程，帮助用户比较不同机场服务。'

function buildBreadcrumbs(relativePath: string, title: string) {
  const clean = relativePath.replace(/index\.md$/, '').replace(/\.md$/, '')
  const segments = clean.split('/').filter(Boolean)
  const labelMap: Record<string, string> = {
    ranking: '机场排行榜',
    airport: '机场数据库',
    review: '机场深度测评',
    comparison: '机场横向对比',
    routes: '线路专题',
    protocols: '协议专题',
    clients: '客户端中心',
    windows: 'Windows',
    macos: 'macOS',
    android: 'Android',
    ios: 'iOS',
    linux: 'Linux',
    ip: 'IP质量专题',
    guides: '机场选购指南',
    knowledge: '网络知识库',
    faq: '常见问题',
    about: '关于本站',
  }

  const items: Array<{ '@type': string; position: number; name: string; item: string }> = [
    { '@type': 'ListItem', position: 1, name: '首页', item: `${SITE_URL}/` },
  ]

  let acc = ''
  segments.forEach((seg, idx) => {
    acc += `/${seg}`
    const isLast = idx === segments.length - 1
    items.push({
      '@type': 'ListItem',
      position: idx + 2,
      name: isLast ? title : labelMap[seg] || seg,
      item: `${SITE_URL}${acc}${isLast && !relativePath.endsWith('index.md') ? '' : '/'}`,
    })
  })

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items,
  }
}

export default defineConfig({
  lang: 'zh-CN',
  title: '机场推',
  titleTemplate: ':title｜jichangtui.blog',
  description: DEFAULT_DESC,
  outDir: '../.vitepress/dist',
  cacheDir: '../.vitepress/cache',
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: false,

  vite: {
    resolve: {
      alias: {
        '@data': fileURLToPath(new URL('../../data', import.meta.url)),
        '@theme': fileURLToPath(new URL('./theme', import.meta.url)),
      },
    },
    build: {
      chunkSizeWarningLimit: 1200,
    },
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#f8f9fc' }],
    ['meta', { name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1' }],
    ['meta', { property: 'og:site_name', content: SITE_NAME }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { property: 'og:image', content: `${SITE_URL}/og-default.svg` }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: `${SITE_URL}/og-default.svg` }],
  ],

  transformHead({ pageData }) {
    const head: HeadConfig[] = []
    const isHome = pageData.relativePath === 'index.md'
    const is404 = pageData.isNotFound || pageData.relativePath === '404.md'
    const urlPath = isHome
      ? '/'
      : '/' +
        pageData.relativePath
          .replace(/index\.md$/, '')
          .replace(/\.md$/, '')
    const canonical = `${SITE_URL}${urlPath}`
    const pageTitle = (pageData.frontmatter.seoTitle as string) || pageData.title || DEFAULT_TITLE
    const pageDesc = (pageData.frontmatter.description as string) || DEFAULT_DESC
    const published = (pageData.frontmatter.date as string) || '2026-12-19'
    const updated = (pageData.frontmatter.updatedAt as string) || '2026-12-19'

    if (is404) {
      head.push(['meta', { name: 'robots', content: 'noindex, nofollow' }])
      return head
    }

    head.push(['link', { rel: 'canonical', href: canonical }])
    head.push(['meta', { property: 'og:title', content: pageTitle }])
    head.push(['meta', { property: 'og:description', content: pageDesc }])
    head.push(['meta', { property: 'og:url', content: canonical }])
    head.push(['meta', { property: 'og:type', content: isHome ? 'website' : 'article' }])
    head.push(['meta', { name: 'twitter:title', content: pageTitle }])
    head.push(['meta', { name: 'twitter:description', content: pageDesc }])

    const graphs: Record<string, unknown>[] = []

    if (isHome) {
      graphs.push({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/favicon.svg`,
      })
      graphs.push({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: 'zh-CN',
        description: DEFAULT_DESC,
      })
    } else {
      graphs.push(buildBreadcrumbs(pageData.relativePath, pageTitle))
      const schemaType = (pageData.frontmatter.schemaType as string) || 'Article'
      if (schemaType === 'SoftwareApplication') {
        graphs.push({
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: (pageData.frontmatter.appName as string) || pageTitle,
          operatingSystem: (pageData.frontmatter.operatingSystem as string) || 'Windows, macOS, Android, iOS, Linux',
          applicationCategory: 'UtilitiesApplication',
          description: pageDesc,
          url: canonical,
        })
      }
      graphs.push({
        '@context': 'https://schema.org',
        '@type': schemaType === 'ItemList' ? 'WebPage' : 'Article',
        headline: pageTitle,
        description: pageDesc,
        url: canonical,
        datePublished: published,
        dateModified: updated,
        inLanguage: 'zh-CN',
        author: {
          '@type': 'Organization',
          name: 'jichangtui.blog 编辑部',
          url: `${SITE_URL}/about/`,
        },
        publisher: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: SITE_URL,
        },
      })
    }

    for (const g of graphs) {
      head.push(['script', { type: 'application/ld+json' }, JSON.stringify(g)])
    }

    return head
  },

  themeConfig: {
    siteTitle: '机场推',
    logo: { src: '/favicon.svg', alt: '机场推 jichangtui.blog' },
    outline: {
      level: [2, 3],
      label: '本页目录',
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },
    lastUpdated: {
      text: '最近核对更新',
      formatOptions: { dateStyle: 'short' },
    },
    returnToTopLabel: '返回顶部',
    sidebarMenuLabel: '专栏目录',
    darkModeSwitchLabel: '外观',
    nav: [
      { text: '首页', link: '/' },
      {
        text: '机场排行榜',
        items: [
          { text: '2026—2027 综合总榜', link: '/ranking/' },
          { text: '2026 机场推荐', link: '/ranking/2026' },
          { text: '2027 机场推荐', link: '/ranking/2027' },
          { text: '稳定机场推荐', link: '/ranking/stable' },
          { text: '性价比机场推荐', link: '/ranking/value' },
          { text: '便宜机场推荐', link: '/ranking/budget' },
          { text: '高速机场推荐', link: '/ranking/high-speed' },
        ],
      },
      {
        text: '机场数据库',
        items: [
          { text: '全部机场数据库', link: '/airport/' },
          { text: '#1 光年梯（榜首）', link: '/airport/guangnianti' },
          { text: '#2 极连云（亚军）', link: '/airport/jilianyun' },
          { text: '#3 快狸档案', link: '/airport/kuaili' },
          { text: '套餐横向对比', link: '/airport/packages' },
          { text: '按线路筛选', link: '/airport/routes-filter' },
          { text: '按协议筛选', link: '/airport/protocols-filter' },
        ],
      },
      { text: '机场深度测评', link: '/review/' },
      {
        text: '线路与协议',
        items: [
          {
            text: '线路架构专题',
            items: [
              { text: '中转机场', link: '/routes/transit' },
              { text: 'BGP 机场', link: '/routes/bgp' },
              { text: '直连机场', link: '/routes/direct' },
              { text: 'IEPL 机场', link: '/routes/iepl' },
              { text: 'IPLC 机场', link: '/routes/iplc' },
            ],
          },
          {
            text: '代理协议专题',
            items: [
              { text: 'SS / Shadowsocks', link: '/protocols/ss' },
              { text: 'SSR 协议', link: '/protocols/ssr' },
              { text: 'V2Ray 协议', link: '/protocols/v2ray' },
              { text: 'Trojan 协议', link: '/protocols/trojan' },
              { text: 'Hysteria2 协议', link: '/protocols/hysteria2' },
              { text: 'TUIC 协议', link: '/protocols/tuic' },
            ],
          },
        ],
      },
      {
        text: '客户端中心',
        items: [
          { text: '客户端总览', link: '/clients/' },
          { text: 'Clash 客户端中心', link: '/clients/clash' },
          { text: 'Clash Verge Rev', link: '/clients/windows/clash-verge-rev' },
          { text: 'Clash Meta / 安卓', link: '/clients/android/clash-meta' },
          { text: 'Clash for Windows', link: '/clients/windows/clash-for-windows' },
          { text: 'v2rayN (Windows)', link: '/clients/windows/v2rayn' },
          { text: 'v2rayNG (Android)', link: '/clients/android/v2rayng' },
          { text: 'Shadowrocket (iOS)', link: '/clients/ios/shadowrocket' },
          { text: 'Quantumult X (iOS)', link: '/clients/ios/quantumult-x' },
          { text: 'Stash (iOS/Mac)', link: '/clients/ios/stash' },
          { text: 'sing-box (Linux)', link: '/clients/linux/sing-box' },
          { text: 'Linux 客户端指南', link: '/clients/linux/' },
        ],
      },
      { text: '机场选购指南', link: '/guides/' },
      { text: '网络知识库', link: '/knowledge/' },
    ],

    sidebar: {
      '/ranking/': [
        {
          text: '2026—2027 机场排行榜',
          items: [
            { text: '2026—2027 综合排行榜', link: '/ranking/' },
            { text: '2026—2027 梯子推荐完整指南', link: '/ranking/ladder-guide' },
            { text: '2026 机场推荐', link: '/ranking/2026' },
            { text: '2027 机场推荐', link: '/ranking/2027' },
            { text: '稳定机场推荐', link: '/ranking/stable' },
            { text: '性价比机场推荐', link: '/ranking/value' },
            { text: '便宜机场推荐', link: '/ranking/budget' },
            { text: '高速机场推荐', link: '/ranking/high-speed' },
            { text: '排行榜评选方法与标准', link: '/ranking/methodology' },
          ],
        },
      ],
      '/airport/': [
        {
          text: '机场品牌数据库',
          items: [
            { text: '全部机场总览', link: '/airport/' },
            { text: '全品牌套餐对比表', link: '/airport/packages' },
            { text: '按线路维度筛选', link: '/airport/routes-filter' },
            { text: '按协议维度筛选', link: '/airport/protocols-filter' },
          ],
        },
        {
          text: '已收录品牌档案',
          items: [
            { text: '#1 光年梯', link: '/airport/guangnianti' },
            { text: '#2 极连云', link: '/airport/jilianyun' },
            { text: '#3 快狸', link: '/airport/kuaili' },
            { text: '#4 速界', link: '/airport/sujie' },
            { text: '#5 边缘节点', link: '/airport/bianyuanjiedian' },
            { text: '#6 可信云', link: '/airport/kexinyun' },
          ],
        },
      ],
      '/review/': [
        {
          text: '机场深度测评',
          items: [
            { text: '测评索引与口径说明', link: '/review/' },
            { text: '#1 光年梯深度评测', link: '/review/guangnianti' },
            { text: '#2 极连云深度评测', link: '/review/jilianyun' },
            { text: '#3 快狸深度评测', link: '/review/kuaili' },
            { text: '#4 速界深度评测', link: '/review/sujie' },
            { text: '#5 边缘节点深度评测', link: '/review/bianyuanjiedian' },
            { text: '#6 可信云深度评测', link: '/review/kexinyun' },
          ],
        },
        {
          text: '品牌横向对比',
          items: [
            { text: '对比专题总览', link: '/comparison/' },
            { text: '六大机场套餐与价格全对比', link: '/comparison/six-brands-pricing' },
            { text: '光年梯 vs 极连云 vs 快狸（前三横评）', link: '/comparison/top3-comparison' },
            { text: '¥15 入门档：快狸 vs 速界 vs 可信云', link: '/comparison/budget-tier-comparison' },
          ],
        },
      ],
      '/comparison/': [
        {
          text: '机场横向对比',
          items: [
            { text: '对比专题总览', link: '/comparison/' },
            { text: '六大机场套餐与价格全对比', link: '/comparison/six-brands-pricing' },
            { text: '光年梯 vs 极连云 vs 快狸（前三横评）', link: '/comparison/top3-comparison' },
            { text: '¥15 入门档：快狸 vs 速界 vs 可信云', link: '/comparison/budget-tier-comparison' },
          ],
        },
      ],
      '/routes/': [
        {
          text: '线路类型专题',
          items: [
            { text: '机场线路总览', link: '/routes/' },
            { text: '中转机场推荐与解析', link: '/routes/transit' },
            { text: 'BGP 机场推荐与解析', link: '/routes/bgp' },
            { text: '直连机场推荐与解析', link: '/routes/direct' },
            { text: 'IEPL 机场选择指南', link: '/routes/iepl' },
            { text: 'IPLC 机场选择指南', link: '/routes/iplc' },
            { text: '专线机场识别与选购', link: '/routes/dedicated' },
            { text: '直连机场与中转机场区别', link: '/routes/transit-vs-direct' },
            { text: 'BGP 线路和普通中转区别', link: '/routes/bgp-vs-transit' },
            { text: 'IEPL 和 IPLC 有什么区别', link: '/routes/iepl-vs-iplc' },
            { text: '机场线路如何选择', link: '/routes/route-selection' },
          ],
        },
      ],
      '/protocols/': [
        {
          text: '代理协议与内核',
          items: [
            { text: '协议专题总览', link: '/protocols/' },
            { text: 'SS 机场与协议解析', link: '/protocols/ss' },
            { text: 'Shadowsocks 深度指南', link: '/protocols/shadowsocks' },
            { text: 'SSR 协议现状与迁移', link: '/protocols/ssr' },
            { text: 'V2Ray 机场与框架解析', link: '/protocols/v2ray' },
            { text: 'Trojan 机场与原理指南', link: '/protocols/trojan' },
            { text: 'VMess 协议详解', link: '/protocols/vmess' },
            { text: 'VLESS 协议与 Reality', link: '/protocols/vless' },
            { text: 'Hysteria2 协议介绍', link: '/protocols/hysteria2' },
            { text: 'TUIC 协议介绍', link: '/protocols/tuic' },
            { text: 'sing-box 通用内核指南', link: '/protocols/sing-box' },
            { text: 'SS 与 SSR 协议区别', link: '/protocols/ss-vs-ssr' },
            { text: 'V2Ray 和 Trojan 区别', link: '/protocols/v2ray-vs-trojan' },
            { text: 'VLESS 与 VMess 区别', link: '/protocols/vless-vs-vmess' },
            { text: 'sing-box 与 Mihomo 区别', link: '/protocols/sing-box-vs-mihomo' },
          ],
        },
      ],
      '/clients/': [
        {
          text: '客户端中心',
          items: [
            { text: '全平台客户端总览', link: '/clients/' },
            { text: 'Clash 生态客户端中心', link: '/clients/clash' },
          ],
        },
        {
          text: 'Windows 客户端',
          items: [
            { text: 'Windows 机场客户端选择指南', link: '/clients/windows/' },
            { text: 'Clash Verge Rev 完整教程', link: '/clients/windows/clash-verge-rev' },
            { text: 'v2rayN 订阅导入教程', link: '/clients/windows/v2rayn' },
            { text: 'Clash for Windows 现状与迁移', link: '/clients/windows/clash-for-windows' },
            { text: 'Windows 订阅配置与分流', link: '/clients/windows/subscription-guide' },
          ],
        },
        {
          text: 'macOS 客户端',
          items: [
            { text: 'Mac 机场客户端使用指南', link: '/clients/macos/' },
            { text: 'Clash Verge Rev Mac 教程', link: '/clients/macos/clash-verge-rev-mac' },
            { text: 'macOS 订阅导入与 Stash 指南', link: '/clients/macos/stash-mac' },
            { text: 'sing-box Mac 配置方法', link: '/clients/macos/sing-box-mac' },
          ],
        },
        {
          text: 'Android 客户端',
          items: [
            { text: '安卓机场客户端选择指南', link: '/clients/android/' },
            { text: 'v2rayNG 订阅导入教程', link: '/clients/android/v2rayng' },
            { text: 'Clash Meta / FlClash 安卓教程', link: '/clients/android/clash-meta' },
            { text: 'sing-box 安卓配置指南', link: '/clients/android/sing-box-android' },
          ],
        },
        {
          text: 'iOS 客户端',
          items: [
            { text: 'iOS / iPhone 机场客户端指南', link: '/clients/ios/' },
            { text: 'Shadowrocket 小火箭教程', link: '/clients/ios/shadowrocket' },
            { text: 'Quantumult X 使用指南', link: '/clients/ios/quantumult-x' },
            { text: 'Stash 订阅导入教程', link: '/clients/ios/stash' },
          ],
        },
        {
          text: 'Linux 客户端',
          items: [
            { text: 'Linux 机场使用指南', link: '/clients/linux/' },
            { text: 'sing-box Linux 客户端配置', link: '/clients/linux/sing-box' },
            { text: 'Mihomo / Clash Linux 配置', link: '/clients/linux/mihomo-linux' },
            { text: 'Ubuntu 网络代理使用指南', link: '/clients/linux/ubuntu-proxy' },
          ],
        },
      ],
      '/ip/': [
        {
          text: '原生 IP 与住宅 IP 专题',
          items: [
            { text: '机场 IP 类型知识总览', link: '/ip/' },
            { text: '原生 IP 机场是什么', link: '/ip/native-ip' },
            { text: '家宽 IP 机场怎么选', link: '/ip/home-broadband-ip' },
            { text: '住宅 IP 与机房 IP 区别', link: '/ip/residential-vs-datacenter' },
            { text: 'ISP IP 与静态住宅 IP 解析', link: '/ip/isp-ip' },
            { text: '如何判断与识别 IP 类型', link: '/ip/how-to-identify-ip' },
            { text: '节点 IP 如何影响服务体验', link: '/ip/ip-quality-impact' },
          ],
        },
      ],
      '/guides/': [
        {
          text: '机场选购与使用指南',
          items: [
            { text: '选购指南总览', link: '/guides/' },
            { text: '机场推荐怎么选择？完整方法论', link: '/guides/how-to-choose' },
            { text: '新手机场入门与购买指南', link: '/guides/beginner-guide' },
            { text: '机场月付还是年付更划算？', link: '/guides/monthly-vs-yearly' },
            { text: '机场流量倍率是什么意思？', link: '/guides/traffic-multiplier' },
            { text: '机场订阅怎么导入全攻略', link: '/guides/subscription-import' },
            { text: '机场订阅失效怎么办？排查指南', link: '/guides/subscription-failed' },
            { text: '机场晚高峰卡顿怎么办？', link: '/guides/peak-hour-lag' },
            { text: '机场和 VPN 有什么区别？', link: '/guides/airport-vs-vpn' },
            { text: '多设备同时使用与防封说明', link: '/guides/multi-device-usage' },
          ],
        },
      ],
      '/knowledge/': [
        {
          text: '网络知识库',
          items: [
            { text: '知识库导航', link: '/knowledge/' },
            { text: '机场节点是什么意思？原理拆解', link: '/knowledge/node-explained' },
            { text: '机场节点连接失败排查手册', link: '/knowledge/connection-troubleshooting' },
            { text: 'Clash 机场订阅更新与规则维护', link: '/knowledge/clash-subscription-update' },
          ],
        },
      ],
      '/about/': [
        {
          text: '关于与治理规范',
          items: [
            { text: '关于本站', link: '/about/' },
            { text: '编辑原则与核验标准', link: '/about/editorial-policy' },
            { text: '隐私政策', link: '/about/privacy' },
            { text: '服务条款', link: '/about/terms' },
            { text: '免责声明', link: '/about/disclaimer' },
            { text: '纠错反馈', link: '/about/feedback' },
            { text: '更新记录', link: '/about/changelog' },
            { text: 'Bing SEO 与 IndexNow 运维指南', link: '/about/bing-seo-guide' },
          ],
        },
      ],
    },
  },
})
