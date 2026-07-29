import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { createNotification } from '@/lib/notifications'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const artworks = await prisma.artwork.findMany({
    where: { featureRequested: true },
    include: {
      artist: {
        select: {
          id: true,
          name: true,
          isVerified: true,
          avatarUrl: true,
          freeFeatureUsed: true,
          featureCredits: true,
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json(artworks)
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { artworkId, approve, note, paidFeatureVerified } = await req.json()
  const artwork = await prisma.artwork.findUnique({
    where: { id: artworkId },
    include: { artist: { select: { id: true, freeFeatureUsed: true, featureCredits: true } } },
  })
  if (!artwork) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (approve) {
    const usesBundleCredit = artwork.featureUsesCredit
    const needsSinglePaymentProof =
      artwork.featureIsPaid && !usesBundleCredit && !paidFeatureVerified
    if (needsSinglePaymentProof) {
      return NextResponse.json(
        {
          error:
            'This is a paid homepage feature placement (single fee). Confirm the platform feature fee was received (see Site Settings) before approving.',
        },
        { status: 400 }
      )
    }
    if (usesBundleCredit && (artwork.artist?.featureCredits ?? 0) < 1) {
      return NextResponse.json(
        { error: 'Artist has no bundle credits left. Reject this request or ask them to buy a plan.' },
        { status: 400 }
      )
    }
    const consumesArtistFreeSlot = !artwork.featureIsPaid
    await prisma.$transaction([
      prisma.artwork.update({
        where: { id: artworkId },
        data: {
          featured: true,
          featureRequested: false,
          featureIsPaid: artwork.featureIsPaid,
          featureUsesCredit: artwork.featureUsesCredit,
          featureNote: note || null,
          featureReviewedAt: new Date(),
          featureReviewedBy: session.user.name || session.user.email,
        },
      }),
      ...(consumesArtistFreeSlot
        ? [prisma.user.update({ where: { id: artwork.artistId }, data: { freeFeatureUsed: true } })]
        : []),
      ...(usesBundleCredit
        ? [
            prisma.user.update({
              where: { id: artwork.artistId },
              data: { featureCredits: { decrement: 1 } },
            }),
          ]
        : []),
    ])
  } else {
    await prisma.artwork.update({
      where: { id: artworkId },
      data: {
        featured: false,
        featureRequested: false,
        featureNote: note || null,
        featureReviewedAt: new Date(),
        featureReviewedBy: session.user.name || session.user.email,
      },
    })
  }

  await createNotification(
    artwork.artistId,
    approve ? 'FEATURE_APPROVED' : 'FEATURE_REJECTED',
    approve ? 'Featured Request Approved!' : 'Featured Request Not Approved',
    approve
      ? `"${artwork.title}" is now featured on the homepage!`
      : `"${artwork.title}" feature request was not approved. ${note || ''}`,
    '/dashboard'
  )
  return NextResponse.json({ ok: true })
}
