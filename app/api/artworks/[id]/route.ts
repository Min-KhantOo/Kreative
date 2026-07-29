import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { resolveArtistFeatureRequest } from '@/lib/feature-request'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const artwork = await prisma.artwork.findUnique({
    where: { id },
    include: {
      artist: { select: { id: true, name: true, bio: true, isVerified: true, avatarUrl: true, country: true, artStyle: true, payoutQrCode: true, payoutMethod: true, payoutDetails: true } },
      reviews: { include: { user: { select: { id: true, name: true, avatarUrl: true } } }, orderBy: { createdAt: 'desc' }, take: 10 },
      comments: { include: { user: { select: { id: true, name: true, avatarUrl: true } } }, orderBy: { createdAt: 'desc' }, take: 20 },
      _count: { select: { likes: true, favorites: true, comments: true } }
    }
  })
  if (!artwork) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  await prisma.artwork.update({ where: { id }, data: { viewCount: { increment: 1 } } })
  return NextResponse.json(artwork)
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const artwork = await prisma.artwork.findUnique({ where: { id } })
  if (!artwork) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (artwork.artistId !== session.user.id && session.user.role !== 'ADMIN')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const data = await req.json()

  let featureIsPaidUpdate: boolean | undefined
  let featureUsesCreditUpdate: boolean | undefined
  if (
    session.user.role !== 'ADMIN' &&
    artwork.artistId === session.user.id &&
    data.featureRequested === true &&
    !artwork.featureRequested
  ) {
    const fr = await resolveArtistFeatureRequest({
      artistId: session.user.id,
      paidFeatureAcknowledged: !!data.paidFeatureAcknowledged,
      excludeArtworkId: id,
    })
    if ('status' in fr) return NextResponse.json(fr.body, { status: fr.status })
    featureIsPaidUpdate = fr.featureIsPaid
    featureUsesCreditUpdate = fr.featureUsesCredit
  }

  // Artists cannot directly set featured
  const updateData: any = {
    title: data.title,
    description: data.description,
    medium: data.medium,
    dimensions: data.dimensions,
    year: data.year ? parseInt(data.year) : null,
    price: data.price ? parseFloat(data.price) : undefined,
    imageUrl: data.imageUrl,
    images: data.images ? JSON.stringify(data.images) : undefined,
    category: data.category,
    artStyle: data.artStyle,
    tags: data.tags ? JSON.stringify(data.tags) : undefined,
    featureRequested: data.featureRequested !== undefined ? data.featureRequested : undefined,
    status: data.status,
  }
  if (featureIsPaidUpdate !== undefined) updateData.featureIsPaid = featureIsPaidUpdate
  if (featureUsesCreditUpdate !== undefined) updateData.featureUsesCredit = featureUsesCreditUpdate
  // Only admin can set featured, featureNote, featureReviewedAt/By
  if (session.user.role === 'ADMIN') {
    updateData.featured = data.featured
    updateData.featureRequested = data.featureRequested
    updateData.featureNote = data.featureNote
    if (data.featureIsPaid !== undefined) updateData.featureIsPaid = data.featureIsPaid
    if (data.featured !== undefined) {
      updateData.featureReviewedAt = new Date()
      updateData.featureReviewedBy = session.user.name || session.user.email
    }
  }
  const updated = await prisma.artwork.update({ where: { id }, data: updateData })
  return NextResponse.json(updated)
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const artwork = await prisma.artwork.findUnique({ where: { id } })
  if (!artwork) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (artwork.artistId !== session.user.id && session.user.role !== 'ADMIN')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await prisma.artwork.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
