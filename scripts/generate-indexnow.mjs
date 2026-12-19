import fs from 'node:fs'
import path from 'node:path'

const HOST = 'jichangtui.blog'
const SITE_URL = `https://${HOST}`
const SITEMAP_PATH = path.resolve('.vitepress/dist/sitemap.xml')
const KEY = process.env.INDEXNOW_KEY || ''
const DRY_RUN = process.argv.includes('--dry-run') || !KEY

function extractUrls(xml) {
  const matches = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)]
  return matches.map((m) => m[1])
}

async function main() {
  if (!fs.existsSync(SITEMAP_PATH)) {
    console.error('[indexnow] sitemap.xml not found. Run npm run build first.')
    process.exit(1)
  }

  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8')
  const urlList = extractUrls(xml)

  if (urlList.length === 0) {
    console.error('[indexnow] No URLs found in sitemap.xml.')
    process.exit(1)
  }

  const payload = {
    host: HOST,
    key: KEY ? KEY : '<SET_INDEXNOW_KEY_ENV>',
    keyLocation: `${SITE_URL}/${KEY ? KEY : '<SET_INDEXNOW_KEY_ENV>'}.txt`,
    urlList,
  }

  if (DRY_RUN) {
    console.log(`[indexnow] Dry-run mode (${KEY ? '--dry-run passed' : 'INDEXNOW_KEY not set'}).`)
    console.log(`[indexnow] Ready to submit ${urlList.length} URLs to https://api.indexnow.org/indexnow`)
    console.log(`[indexnow] Sample URLs:`, urlList.slice(0, 5))
    return
  }

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  })

  console.log(`[indexnow] Submitted ${urlList.length} URLs -> HTTP ${res.status}`)
  if (!res.ok) {
    const text = await res.text()
    console.error(`[indexnow] Error response: ${text}`)
    process.exit(1)
  }
}

main()
