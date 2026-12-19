import { activeRankedAirports } from '../airports'
import type { AirportPackage } from '../airports/schema'

export interface FlattenedPackage extends AirportPackage {
  brandId: string
  brandName: string
  brandSlug: string
  brandRank: number | null
  promotionCode: string
  registerUrl: string
  unitPricePer100Gb: number | null
}

export const allPackages: FlattenedPackage[] = activeRankedAirports.flatMap((brand) =>
  brand.packages.map((pkg) => {
    let unitPricePer100Gb: number | null = null
    if (pkg.trafficGb && pkg.trafficGb > 0) {
      if (pkg.billingCycle === 'monthly') {
        unitPricePer100Gb = Number(((pkg.priceCny / pkg.trafficGb) * 100).toFixed(2))
      } else if (pkg.billingCycle === 'yearly') {
        unitPricePer100Gb = Number(((pkg.priceCny / (pkg.trafficGb * 12)) * 100).toFixed(2))
      } else if (pkg.billingCycle === 'one-time') {
        unitPricePer100Gb = Number(((pkg.priceCny / pkg.trafficGb) * 100).toFixed(2))
      }
    }
    return {
      ...pkg,
      brandId: brand.id,
      brandName: brand.name,
      brandSlug: brand.slug,
      brandRank: brand.rank,
      promotionCode: brand.promotionCode,
      registerUrl: brand.registerUrl,
      unitPricePer100Gb,
    }
  })
)
