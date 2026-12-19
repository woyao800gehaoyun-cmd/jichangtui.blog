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

function stripNonProse(raw) {
  return raw
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[#>*`|[\]()_-]/g, ' ')
    .replace(/\s+/g, '')
}

function main() {
  const files = walkMd(DOCS_DIR)
  let totalChars = 0
  const thinFiles = []
  const typoFiles = []
  const stats = []

  for (const file of files) {
    const rel = path.relative(DOCS_DIR, file).replace(/\\/g, '/')
    const raw = fs.readFileSync(file, 'utf8')
    if (/\bliunx\b/i.test(raw)) {
      typoFiles.push(rel)
    }
    if (rel === 'index.md' || rel === '404.md') continue
    const prose = stripNonProse(raw)
    const count = prose.length
    totalChars += count
    stats.push({ rel, count })
    if (count < 400) {
      thinFiles.push({ rel, count })
    }
  }

  stats.sort((a, b) => a.count - b.count)

  console.log(`[audit:content] Total Markdown files (excl. home/404): ${stats.length}`)
  console.log(`[audit:content] Total effective prose chars: ${totalChars.toLocaleString()}`)
  console.log(`[audit:content] Average chars/article: ${Math.round(totalChars / Math.max(1, stats.length))}`)
  console.log(`[audit:content] Shortest 8 articles:`)
  stats.slice(0, 8).forEach((s) => console.log(`  - ${s.rel}: ${s.count} chars`))
  console.log(`[audit:content] Longest 5 articles:`)
  stats.slice(-5).reverse().forEach((s) => console.log(`  - ${s.rel}: ${s.count} chars`))

  if (typoFiles.length > 0) {
    console.error(`[audit:content] Found forbidden typo 'liunx' in:`, typoFiles)
    process.exit(1)
  }
  if (thinFiles.length > 0) {
    console.error(`[audit:content] Found ${thinFiles.length} thin pages (<400 chars):`, thinFiles)
    process.exit(1)
  }
  if (stats.length < 70) {
    console.error(`[audit:content] Article count (${stats.length}) is below minimum target of 70!`)
    process.exit(1)
  }
}

main()
