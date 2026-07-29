import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { artworkSchema } from '@/lib/zod'
import { resolveArtistFeatureRequest } from '@/lib/feature-request'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const category  = searchParams.get('category')
  const search    = searchParams.get('search') || ''
  const page      = Math.max(1, parseInt(searchParams.get('page') || '1'))
  const limit     = Math.min(40, parseInt(searchParams.get('limit') || '20'))
  const sort      = searchParams.get('sort') || 'newest'
  const featured  = searchParams.get('featured') === 'true'
  const artistId  = searchParams.get('artistId')
  const skip      = (page - 1) * limit

  const where: any = { status: 'AVAILABLE' }
  if (category && category !== 'ALL') where.category = category
  if (search) where.OR = [{ title: { contains: search } }, { description: { contains: search } }]
  if (featured) where.featured = true
  if (artistId) where.artistId = artistId

  const orderBy =
    sort === 'price_asc'  ? { price: 'asc' as const } :
    sort === 'price_desc' ? { price: 'desc' as const } :
    sort === 'popular'    ? { viewCount: 'desc' as const } :
    { createdAt: 'desc' as const }

  const [artworks, total] = await Promise.all([
    prisma.artwork.findMany({
      where, orderBy, skip, take: limit,
      include: {
        artist: { select: { id: true, name: true, isVerified: true, avatarUrl: true } },
        _count: { select: { likes: true, favorites: true } }
      }
    }),
    prisma.artwork.count({ where })
  ])
  return NextResponse.json({ artworks, total, pages: Math.ceil(total / limit) })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ARTIST') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const body = await req.json()
    const data = artworkSchema.parse(body)
    let featureIsPaid = false
    let featureUsesCredit = false
    if (data.featureRequested) {
      const fr = await resolveArtistFeatureRequest({
        artistId: session.user.id,
        paidFeatureAcknowledged: !!body.paidFeatureAcknowledged,
      })
      if ('status' in fr) return NextResponse.json(fr.body, { status: fr.status })
      featureIsPaid = fr.featureIsPaid
      featureUsesCredit = fr.featureUsesCredit
    }
    const artwork = await prisma.artwork.create({
      data: {
        title: data.title,
        description: data.description,
        medium: data.medium,
        dimensions: data.dimensions,
        year: data.year ?? null,
        price: data.price,
        imageUrl: body.imageUrl || '',
        images: JSON.stringify(body.images || []),
        category: data.category,
        artStyle: data.artStyle ?? null,
        tags: data.tags ? JSON.stringify(data.tags) : null,
        featured: false,
        featureRequested: data.featureRequested ?? false,
        featureIsPaid,
        featureUsesCredit,
        artistId: session.user.id,
      },
    })
    return NextResponse.json(artwork, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.errors ?? e.message }, { status: 400 })
  }
}
