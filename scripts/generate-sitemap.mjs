import fs from 'node:fs'
import path from 'node:path'

const SITE_URL = 'https://jichangtui.blog'
const DIST_DIR = path.resolve('.vitepress/dist')
const PUBLIC_SITEMAP = path.resolve('docs/public/sitemap.xml')
const DIST_SITEMAP = path.join(DIST_DIR, 'sitemap.xml')

function walkHtml(dir, results = []) {
  if (!fs.existsSync(dir)) return results
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === 'assets') continue
      walkHtml(full, results)
    } else if (entry.name.endsWith('.html')) {
      results.push(full)
    }
  }
  return results
}

function toUrlPath(filePath) {
  const rel = path.relative(DIST_DIR, filePath).replace(/\\/g, '/')
  if (rel === 'index.html') return '/'
  if (rel === '404.html') return null
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length)
  return '/' + rel.replace(/\.html$/, '')
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error(`[sitemap] Build output directory not found: ${DIST_DIR}`)
    process.exit(1)
  }

  const files = walkHtml(DIST_DIR)
  const urls = []
  const seen = new Set()

  for (const file of files) {
    const urlPath = toUrlPath(file)
    if (!urlPath || seen.has(urlPath)) continue
    seen.add(urlPath)
    const stat = fs.statSync(file)
    const lastmod = stat.mtime.toISOString().slice(0, 10)
    const priority = urlPath === '/' ? '1.0' : urlPath.split('/').filter(Boolean).length === 1 ? '0.9' : '0.8'
    urls.push({ loc: `${SITE_URL}${urlPath}`, lastmod, priority })
  }

  urls.sort((a, b) => a.loc.localeCompare(b.loc))

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n')

  fs.writeFileSync(DIST_SITEMAP, xml, 'utf8')
  fs.mkdirSync(path.dirname(PUBLIC_SITEMAP), { recursive: true })
  fs.writeFileSync(PUBLIC_SITEMAP, xml, 'utf8')

  console.log(`[sitemap] Generated ${urls.length} URLs -> ${DIST_SITEMAP}`)
}

main()
