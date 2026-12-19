export type BrandStatus = 'active' | 'paused' | 'archived'
export type VerificationStatus = 'verified' | 'partial' | 'pending'
export type BillingCycle = 'monthly' | 'quarterly' | 'half-yearly' | 'yearly' | 'one-time'

export interface AirportPackage {
  id: string
  name: string
  priceCny: number
  priceLabel: string
  trafficGb: number | null
  trafficLabel: string
  billingCycle: BillingCycle
  trafficPeriod: string
  multiplier: string | null
  deviceLimit: string | null
  validity: string
  featured?: boolean
  notes?: string
  source: string
}

export interface AirportSource {
  label: string
  type: 'official_pricing' | 'official_docs' | 'editorial_check'
  checkedAt: string
  note?: string
}

export interface AirportChangelogEntry {
  date: string
  summary: string
}

export interface AirportFaqItem {
  q: string
  a: string
}

export interface AirportBrand {
  id: string
  name: string
  slug: string
  status: BrandStatus
  featured: boolean
  ranking: number | null
  tagline: string
  description: string
  officialUrl: string
  registerUrl: string
  promotionCode: string
  promotionNote: string
  routeTypes: string[]
  routeVerificationNote: string
  protocols: string[]
  protocolVerificationNote: string
  regions: string[]
  regionVerificationNote: string
  ipTypes: string[]
  ipVerificationNote: string
  clients: string[]
  platforms: Array<'Windows' | 'macOS' | 'Android' | 'iOS' | 'Linux'>
  packages: AirportPackage[]
  billingCycles: BillingCycle[]
  minMonthlyPriceCny: number | null
  maxMonthlyTrafficGb: number | null
  refundPolicy: string | null
  deviceLimit: string | null
  freeTrialPolicy: string
  strengths: string[]
  considerations: string[]
  bestFor: string[]
  useCases: string[]
  faq: AirportFaqItem[]
  changelog: AirportChangelogEntry[]
  lastVerified: string | null
  sources: AirportSource[]
  verificationStatus: VerificationStatus
}

export interface RankingEntry {
  brandId: string
  rank: number
  status: BrandStatus
  badge: string
  categoryTags: string[]
  rationale: string
}

export interface RankingConfig {
  version: string
  updatedAt: string
  title: string
  methodologyNote: string
  entries: RankingEntry[]
}

export interface RankedAirport extends AirportBrand {
  rank: number | null
  rankBadge: string
  rankRationale: string
  categoryTags: string[]
}
