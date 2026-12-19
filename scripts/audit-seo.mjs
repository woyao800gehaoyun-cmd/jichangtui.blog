import fs from 'node:fs'
import path from 'node:path'

const DIST_DIR = path.resolve('.vitepress/dist')

function walkHtml(dir, list = []) {
  if (!fs.existsSync(dir)) return list
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === 'assets') continue
      walkHtml(full, list)
    } else if (entry.name.endsWith('.html')) {
      list.push(full)
    }
  }
  return list
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error(`[audit:seo] Dist directory missing: ${DIST_DIR}. Run npm run build first.`)
    process.exit(1)
  }

  const files = walkHtml(DIST_DIR)
  const errors = []
  const warnings = []
  const titles = new Map()

  const robotsPath = path.join(DIST_DIR, 'robots.txt')
  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml')
  const pagefindPath = path.join(DIST_DIR, 'pagefind', 'pagefind.js')

  if (!fs.existsSync(robotsPath)) errors.push('Missing robots.txt in dist')
  if (!fs.existsSync(sitemapPath)) errors.push('Missing sitemap.xml in dist')
  if (!fs.existsSync(pagefindPath)) errors.push('Missing pagefind/pagefind.js in dist')

  for (const file of files) {
    const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/')
    const html = fs.readFileSync(file, 'utf8')

    if (rel === '404.html') {
      if (!/noindex/i.test(html)) {
        warnings.push('404.html does not contain noindex robots meta')
      }
      continue
    }

    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i)
    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)
    const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)
    const h1Matches = html.match(/<h1[\s>]/gi) || []
    const jsonLdMatches = html.match(/application\/ld\+json/gi) || []
    const imgs = [...html.matchAll(/<img\b[^>]*>/gi)]

    const title = titleMatch ? titleMatch[1].trim() : ''
    const desc = descMatch ? descMatch[1].trim() : ''
    const canonical = canonicalMatch ? canonicalMatch[1].trim() : ''

    if (!title) errors.push(`${rel}: missing <title>`)
    if (!desc) errors.push(`${rel}: missing meta description`)
    if (!canonical || !canonical.startsWith('https://jichangtui.blog')) {
      errors.push(`${rel}: missing or invalid canonical (${canonical})`)
    }
    if (h1Matches.length === 0) errors.push(`${rel}: missing <h1>`)
    if (h1Matches.length > 1) warnings.push(`${rel}: multiple <h1> (${h1Matches.length})`)
    if (jsonLdMatches.length === 0) errors.push(`${rel}: missing JSON-LD structured data`)

    for (const m of imgs) {
      if (!/\balt="/i.test(m[0])) {
        errors.push(`${rel}: <img> missing alt attribute`)
      }
    }

    if (title) {
      if (titles.has(title)) {
        warnings.push(`Duplicate title "${title}" in ${rel} and ${titles.get(title)}`)
      } else {
        titles.set(title, rel)
      }
    }
  }

  console.log(`[audit:seo] Checked ${files.length} HTML pages.`)
  console.log(`[audit:seo] Errors: ${errors.length}, Warnings: ${warnings.length}`)
  if (warnings.length > 0) {
    console.log('Warnings:')
    warnings.slice(0, 20).forEach((w) => console.log(`  - ${w}`))
  }
  if (errors.length > 0) {
    console.error('Errors:')
    errors.slice(0, 30).forEach((e) => console.error(`  - ${e}`))
    process.exit(1)
  }
}

main()
