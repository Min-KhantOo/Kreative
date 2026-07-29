import { prisma } from '@/lib/db'
import { getSiteSettings } from '@/lib/site-settings'

export type FeatureRequestErrorBody = {
  error: string
  featurePricePaid?: number
}

export type FeatureRequestResult = {
  featureIsPaid: boolean
  featureUsesCredit: boolean
}

/**
 * Artists get one lifetime free homepage feature request.
 * Then: use bundle credits (no per-request receipt) if featureCredits > 0.
 * Otherwise: pay single feature fee (SiteSettings.featurePricePaid) with acknowledgment.
 * Only one unpaid free-slot request may be pending at a time.
 */
export async function resolveArtistFeatureRequest(params: {
  artistId: string
  paidFeatureAcknowledged?: boolean
  excludeArtworkId?: string | null
}): Promise<{ status: 400; body: FeatureRequestErrorBody } | FeatureRequestResult> {
  const { artistId, paidFeatureAcknowledged, excludeArtworkId } = params

  const artist = await prisma.user.findUnique({
    where: { id: artistId },
    select: { freeFeatureUsed: true, featureCredits: true },
  })
  if (!artist) return { status: 400, body: { error: 'User not found' } }

  if (!artist.freeFeatureUsed) {
    const pendingFreeWhere = {
      artistId,
      featureRequested: true,
      featured: false,
      featureIsPaid: false,
      featureUsesCredit: false,
      ...(excludeArtworkId ? { NOT: { id: excludeArtworkId } } : {}),
    }
    const otherPendingFree = await prisma.artwork.count({ where: pendingFreeWhere })
    if (otherPendingFree > 0) {
      return {
        status: 400,
        body: {
          error:
            'You already have a pending homepage feature request using your free slot. Wait for admin review on that listing, or withdraw the request there, before starting another.',
        },
      }
    }
    return { featureIsPaid: false, featureUsesCredit: false }
  }

  if (artist.featureCredits > 0) {
    const pendingCredit = await prisma.artwork.count({
      where: {
        artistId,
        featureRequested: true,
        featured: false,
        featureUsesCredit: true,
        ...(excludeArtworkId ? { NOT: { id: excludeArtworkId } } : {}),
      },
    })
    if (pendingCredit > 0) {
      return {
        status: 400,
        body: {
          error:
            'You already have a homepage feature request using a bundle credit. Wait for admin review before starting another credit-based request.',
        },
      }
    }
    return { featureIsPaid: true, featureUsesCredit: true }
  }

  if (!paidFeatureAcknowledged) {
    const settings = await getSiteSettings()
    return {
      status: 400,
      body: {
        error:
          'No bundle credits left. Pay the single-feature platform fee (see Featured plans / Site Settings), acknowledge payment below, or buy a bundle on Dashboard → Featured plans.',
        featurePricePaid: settings.featurePricePaid,
      },
    }
  }

  return { featureIsPaid: true, featureUsesCredit: false }
}
