import fs from 'node:fs'
import path from 'node:path'

const DOCS_DIR = path.resolve('docs')

function walkMd(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'public') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkMd(full, list)
    else if (entry.name.endsWith('.md')) list.push(full)
  }
  return list
}

function buildValidRoutes(files) {
  const routes = new Set(['/', '/sitemap.xml'])
  for (const file of files) {
    const rel = path.relative(DOCS_DIR, file).replace(/\\/g, '/')
    if (rel === 'index.md') {
      routes.add('/')
    } else if (rel.endsWith('/index.md')) {
      const base = '/' + rel.slice(0, -'index.md'.length)
      routes.add(base)
      routes.add(base.replace(/\/$/, ''))
    } else {
      routes.add('/' + rel.replace(/\.md$/, ''))
    }
  }
  return routes
}

function main() {
  const files = walkMd(DOCS_DIR)
  const validRoutes = buildValidRoutes(files)
  const broken = []
  let totalLinks = 0

  for (const file of files) {
    const rel = path.relative(DOCS_DIR, file).replace(/\\/g, '/')
    const raw = fs.readFileSync(file, 'utf8')
    const linkRegex = /\[[^\]]*\]\((\/[^)#\s]+)(?:#[^)\s]*)?\)/g
    let match
    while ((match = linkRegex.exec(raw)) !== null) {
      totalLinks++
      const target = match[1]
      if (!validRoutes.has(target)) {
        broken.push({ from: rel, target })
      }
    }
  }

  console.log(`[audit:links] Checked ${totalLinks} internal links across ${files.length} Markdown files.`)
  if (broken.length > 0) {
    console.error(`[audit:links] Found ${broken.length} broken internal links:`)
    broken.slice(0, 30).forEach((b) => console.error(`  - ${b.from} -> ${b.target}`))
    process.exit(1)
  }
  console.log('[audit:links] All internal links are valid.')
}

main()
