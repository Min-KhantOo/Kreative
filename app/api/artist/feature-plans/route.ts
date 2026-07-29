import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { FEATURE_PLANS } from '@/lib/feature-plans'

/** Public + authenticated: bundle definitions and single-feature price for UI. */
export async function GET() {
  const s = await prisma.siteSettings.findUnique({
    where: { id: 'settings' },
    select: { featurePricePaid: true },
  })
  return NextResponse.json({
    plans: FEATURE_PLANS,
    singleFeaturePricePaid: s?.featurePricePaid ?? 5000,
  })
}
