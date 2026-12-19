<template>
  <footer class="pearl-footer">
    <div class="pearl-container">
      <div class="footer-grid">
        <div class="footer-col">
          <div class="footer-brand">
            <img src="/favicon.svg" alt="机场推 jichangtui.blog 标识" width="32" height="32" />
            <div>
              <div class="brand-name">机场推 · jichangtui.blog</div>
              <div class="brand-sub">Pearl Editorial｜珍珠白网络编辑部</div>
            </div>
          </div>
          <p class="footer-desc">
            2026—2027 机场推荐与网络技术知识门户。坚持资料可核验、结构可扩展、未确认字段明确标示待核实的编辑原则，覆盖品牌数据库、线路架构、协议解析与全平台客户端配置教程。
          </p>
        </div>

        <div class="footer-col">
          <h3 class="footer-heading">核心导航</h3>
          <ul class="footer-links">
            <li><a href="/ranking/">2026—2027 机场排行榜</a></li>
            <li><a href="/ranking/ladder-guide">2026—2027 梯子推荐指南</a></li>
            <li><a href="/airport/">机场品牌数据库</a></li>
            <li><a href="/airport/packages">全品牌套餐横向对比</a></li>
            <li><a href="/review/">机场深度测评</a></li>
            <li><a href="/comparison/">品牌横向对比专题</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3 class="footer-heading">知识与服务</h3>
          <ul class="footer-links">
            <li><a href="/clients/">全平台客户端中心</a></li>
            <li><a href="/clients/clash">Clash 客户端专题</a></li>
            <li><a href="/routes/">中转 / BGP / IEPL / IPLC 线路</a></li>
            <li><a href="/protocols/">SS / V2Ray / Trojan / Hysteria2</a></li>
            <li><a href="/ip/">原生 IP / 家宽 IP / 住宅 IP</a></li>
            <li><a href="/guides/">机场选购指南与新手入门</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="legal-links">
          <a href="/about/">关于本站</a>
          <a href="/about/editorial-policy">编辑原则</a>
          <a href="/about/privacy">隐私政策</a>
          <a href="/about/terms">服务条款</a>
          <a href="/about/disclaimer">免责声明</a>
          <a href="/about/feedback">纠错反馈</a>
          <a href="/about/changelog">更新记录</a>
          <a href="/sitemap.xml" target="_blank" rel="noopener">Sitemap</a>
        </div>
        <div class="copyright">
          © 2026—2027 jichangtui.blog · 所有价格与套餐信息均标明核对日期，下单前请以品牌官网实时页面为准。
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.pearl-footer {
  margin-top: 64px;
  background: #ffffff;
  border-top: 1px solid var(--border-soft);
  padding: 52px 0 32px;
  color: var(--text-secondary);
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr;
  gap: 36px;
  padding-bottom: 36px;
  border-bottom: 1px solid var(--border-soft);
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.brand-name {
  font-size: 16px;
  font-weight: 800;
  color: var(--text-main);
}

.brand-sub {
  font-size: 12px;
  color: var(--accent-purple);
  font-weight: 600;
}

.footer-desc {
  font-size: 14px;
  line-height: 1.75;
  margin: 0;
  max-width: 420px;
}

.footer-heading {
  font-size: 14px;
  font-weight: 800;
  color: var(--text-main);
  margin: 0 0 14px;
}

.footer-links {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.footer-links a {
  font-size: 14px;
  color: var(--text-secondary);
  text-decoration: none;
  transition: color 0.2s ease;
}

.footer-links a:hover {
  color: #5a82e6;
}

.footer-bottom {
  padding-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.legal-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 18px;
}

.legal-links a {
  font-size: 13px;
  color: var(--text-secondary);
  text-decoration: none;
}

.legal-links a:hover {
  color: var(--text-main);
}

.copyright {
  font-size: 12.5px;
  color: #8b91a6;
}

@media (max-width: 860px) {
  .footer-grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }
}
</style>
