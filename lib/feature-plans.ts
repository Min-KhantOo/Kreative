/** Homepage feature bundles (amounts are kyats; display via `formatPrice`). À la carte single feature uses SiteSettings.featurePricePaid. */

export type FeaturePlan = {
  id: string
  label: string
  /** Feature requests included after admin confirms payment. */
  featureSlots: number
  /** When true, admin marks the artist verified when the plan payment is confirmed. */
  includesVerification: boolean
  priceKyats: number
  description: string
}

export const FEATURE_PLANS: FeaturePlan[] = [
  {
    id: 'spotlight_verified',
    label: 'Spotlight + verify',
    featureSlots: 5,
    includesVerification: true,
    priceKyats: 15000,
    description: '5 homepage feature requests plus artist verification after we confirm your payment.',
  },
  {
    id: 'growth_10',
    label: 'Growth 10',
    featureSlots: 10,
    includesVerification: false,
    priceKyats: 25000,
    description: '10 feature placements — great for expanding your presence on the marketplace.',
  },
  {
    id: 'studio_20',
    label: 'Studio 20',
    featureSlots: 20,
    includesVerification: false,
    priceKyats: 40000,
    description: '20 feature placements for active studios listing many paintings.',
  },
]

export function getFeaturePlan(planId: string): FeaturePlan | undefined {
  return FEATURE_PLANS.find((p) => p.id === planId)
}
