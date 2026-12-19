# jichangtui.blog｜2026—2027 机场推荐与梯子推荐指南

基于 **VitePress + Vue 3 + TypeScript + Markdown + CSS + Pagefind** 构建的中文机场推荐与网络技术知识门户，采用独立视觉系统 **Pearl Editorial｜珍珠白网络编辑部**。

## 核心特性

- **Pearl Editorial 原创视觉体系**：珍珠白、冰川蓝、柔和雾紫、轻玻璃质感、3D 抽象节点网络与 `prefers-reduced-motion` 无障碍降级。
- **动态可扩展机场品牌数据库**：每个品牌独立 JSON 文件存于 `data/airports/`，榜单排序独立维护于 `data/rankings/rankings.json`。新增品牌无需修改核心组件，停用品牌支持 `status: "archived"` 保留历史档案且自动移出推荐榜。
- **严谨可核验的编辑原则**：公开套餐均标明“打折前”价格、流量周期与核对日期；未确认的线路架构、协议清单、设备上限与原生 IP 属性明确标示“待核实”。
- **Pagefind 中文全文搜索**：支持构建后离线静态中文分词检索，支持 `Ctrl+K` 快捷键唤起。
- **Bing SEO 与 IndexNow**：自动生成 `sitemap.xml`、`robots.txt`、每页独立 Canonical、Open Graph、Twitter Card、面包屑与 JSON-LD 结构化数据，并提供 `scripts/generate-indexnow.mjs` 官方协议推送脚本。

## 常用命令

```bash
# 安装依赖
npm install

# 本地开发预览
npm run dev

# TypeScript 类型检查
npm run typecheck

# 生产构建（VitePress + Sitemap + Pagefind 中文索引）
npm run build

# 本地预览生产构建（含 Pagefind 搜索）
npm run preview

# 自动化审计命令
npm run audit:data     # 机场品牌与榜单数据完整性检查
npm run audit:links    # 全站内部链接死链检查
npm run audit:content  # 正文有效字数与拼写检查
npm run audit          # 生产构建 HTML SEO / Canonical / H1 / JSON-LD 审计
npm run audit:all      # 一键执行全部审计

# IndexNow 推送（默认 dry-run；配置 INDEXNOW_KEY 环境变量后可实际提交）
npm run indexnow
```

## 如何动态新增机场品牌

1. 复制 `data/airports/_template.json` 为 `data/airports/<brand-slug>.json` 并填入已核验的品牌档案与套餐列表。
2. 在 `data/rankings/rankings.json` 中调整或新增该品牌的排名条目（`brandId` 对应 `id`）。
3. 在 `docs/airport/<brand-slug>.md` 创建品牌详情页并嵌入 `<AirportDetailCard slug="<brand-slug>" />`，在 `docs/review/<brand-slug>.md` 创建独立测评页。
4. 运行 `npm run audit:all && npm run build` 即可自动同步至首页、排行榜、筛选器、数据库、套餐对比表、Sitemap 与 Pagefind 索引。

## GitHub + Cloudflare Pages 自动部署

1. 在 GitHub 创建仓库并推送本地 `main` 分支：
   ```bash
   git remote add origin https://github.com/<你的用户名>/jichangtui-blog.git
   git push -u origin main
   ```
2. 登录 Cloudflare Pages → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，选择该仓库并按以下参数配置：
   - **Production branch**: `main`
   - **Framework preset**: `VitePress`
   - **Build command**: `npm run build`
   - **Build output directory**: `.vitepress/dist`
   - **Environment variables**: `NODE_VERSION = 22`
3. 绑定自定义域名 `jichangtui.blog`，开启 HTTPS 强制跳转与自动 minify。
4. 在 Bing Webmaster Tools 提交 `https://jichangtui.blog/sitemap.xml`，并参考站内文档 `/about/bing-seo-guide` 完成所有权验证与 IndexNow 配置。
