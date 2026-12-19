import fs from 'node:fs'
import path from 'node:path'

const HOST = 'jichangtui.blog'
const SITE_URL = `https://${HOST}`
const DIST_DIR = path.resolve('.vitepress/dist')
const PUBLIC_DIR = path.resolve('docs/public')
const SITEMAP_PATH = path.join(DIST_DIR, 'sitemap.xml')
const DRY_RUN = process.argv.includes('--dry-run')

function resolveKey() {
  if (process.env.INDEXNOW_KEY && /^[a-f0-9]{16,128}$/i.test(process.env.INDEXNOW_KEY.trim())) {
    const envKey = process.env.INDEXNOW_KEY.trim()
    const distKeyFile = path.join(DIST_DIR, `${envKey}.txt`)
    if (fs.existsSync(DIST_DIR) && !fs.existsSync(distKeyFile)) {
      fs.writeFileSync(distKeyFile, envKey, 'utf8')
    }
    return envKey
  }

  if (fs.existsSync(PUBLIC_DIR)) {
    const match = fs
      .readdirSync(PUBLIC_DIR)
      .find((f) => /^[a-f0-9]{32}\.txt$/i.test(f))
    if (match) {
      return match.replace(/\.txt$/i, '')
    }
  }
  return ''
}

function extractUrls(xml) {
  const matches = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)]
  return matches.map((m) => m[1])
}

async function main() {
  if (!fs.existsSync(SITEMAP_PATH)) {
    console.error('[indexnow] sitemap.xml not found. Run npm run build first.')
    process.exit(1)
  }

  const key = resolveKey()
  if (!key) {
    console.error('[indexnow] No IndexNow key found (set INDEXNOW_KEY env or place <32-hex>.txt in docs/public/).')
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
    key,
    keyLocation: `${SITE_URL}/${key}.txt`,
    urlList,
  }

  if (DRY_RUN) {
    console.log(`[indexnow] Dry-run mode. Key verified: ${key.slice(0, 6)}...${key.slice(-4)}`)
    console.log(`[indexnow] keyLocation: ${payload.keyLocation}`)
    console.log(`[indexnow] Ready to submit ${urlList.length} URLs to https://api.indexnow.org/indexnow`)
    return
  }

  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    })

    console.log(`[indexnow] Submitted ${urlList.length} URLs -> HTTP ${res.status}`)
    if (!res.ok) {
      const text = await res.text()
      console.warn(`[indexnow] Non-2xx response (normal if domain ${HOST} is not yet live): ${text}`)
    }
  } catch (err) {
    console.warn(`[indexnow] Network/timeout warning: ${err instanceof Error ? err.message : String(err)}`)
  }
}

main()
