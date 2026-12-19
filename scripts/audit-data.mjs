import fs from 'node:fs'
import path from 'node:path'

const AIRPORTS_DIR = path.resolve('data/airports')
const RANKINGS_PATH = path.resolve('data/rankings/rankings.json')

function main() {
  const errors = []
  const files = fs
    .readdirSync(AIRPORTS_DIR)
    .filter((f) => f.endsWith('.json') && f !== '_template.json')

  const brands = new Map()
  let totalPackages = 0

  for (const file of files) {
    const full = path.join(AIRPORTS_DIR, file)
    const data = JSON.parse(fs.readFileSync(full, 'utf8'))
    if (!data.id || !data.name || !data.slug) {
      errors.push(`${file}: missing id/name/slug`)
    }
    if (!Array.isArray(data.packages) || data.packages.length === 0) {
      errors.push(`${file}: packages must be non-empty array`)
    } else {
      for (const pkg of data.packages) {
        totalPackages++
        if (typeof pkg.priceCny !== 'number' || !pkg.trafficPeriod || !pkg.source) {
          errors.push(`${file} package ${pkg.id}: missing priceCny, trafficPeriod, or source`)
        }
      }
    }
    brands.set(data.id, data)
  }

  const rankings = JSON.parse(fs.readFileSync(RANKINGS_PATH, 'utf8'))
  if (!Array.isArray(rankings.entries) || rankings.entries.length === 0) {
    errors.push('rankings.json: entries is empty')
  } else {
    const expectedOrder = ['guangnianti', 'jilianyun', 'kuaili', 'sujie', 'bianyuanjiedian', 'kexinyun']
    expectedOrder.forEach((brandId, idx) => {
      const entry = rankings.entries.find((e) => e.rank === idx + 1)
      if (!entry || entry.brandId !== brandId) {
        errors.push(`rankings.json: rank #${idx + 1} MUST be ${brandId}`)
      }
    })
    for (const entry of rankings.entries) {
      if (!brands.has(entry.brandId)) {
        errors.push(`rankings.json references missing brandId: ${entry.brandId}`)
      }
    }
  }

  console.log(`[audit:data] Validated ${brands.size} airport brands and ${totalPackages} packages.`)
  if (errors.length > 0) {
    console.error('[audit:data] Data validation errors:')
    errors.forEach((e) => console.error(`  - ${e}`))
    process.exit(1)
  }
  console.log('[audit:data] All airport & ranking data passed validation.')
}

main()
