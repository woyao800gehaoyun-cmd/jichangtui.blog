import type { AirportBrand, RankedAirport, RankingConfig } from './schema'
import rankingData from '../rankings/rankings.json'

const brandModules = import.meta.glob<{ default: AirportBrand }>('./*.json', { eager: true })

export const rankingConfig: RankingConfig = rankingData as RankingConfig

export const allAirports: AirportBrand[] = Object.entries(brandModules)
  .filter(([filePath]) => !filePath.endsWith('_template.json'))
  .map(([, mod]) => mod.default)
  .sort((a, b) => a.slug.localeCompare(b.slug))

const rankingMap = new Map(rankingConfig.entries.map((entry) => [entry.brandId, entry]))

export const rankedAirports: RankedAirport[] = allAirports
  .map((brand) => {
    const r = rankingMap.get(brand.id)
    return {
      ...brand,
      rank: r && brand.status === 'active' ? r.rank : null,
      rankBadge: r?.badge ?? (brand.status === 'archived' ? '已归档历史品牌' : '收录观察'),
      rankRationale: r?.rationale ?? brand.tagline,
      categoryTags: r?.categoryTags ?? [],
    }
  })
  .sort((a, b) => {
    if (a.rank !== null && b.rank !== null) return a.rank - b.rank
    if (a.rank !== null) return -1
    if (b.rank !== null) return 1
    return a.name.localeCompare(b.name, 'zh-Hans-CN')
  })

export const activeRankedAirports: RankedAirport[] = rankedAirports.filter(
  (b) => b.status === 'active' && b.rank !== null
)

export const archivedAirports: RankedAirport[] = rankedAirports.filter(
  (b) => b.status === 'archived'
)

export function getAirportBySlug(slug: string): RankedAirport | undefined {
  return rankedAirports.find((b) => b.slug === slug)
}
