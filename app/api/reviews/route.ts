import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const reviewSchema = z.object({
  artworkId: z.string().cuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(255).optional(),
  body: z.string().max(2000).optional(),
})

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const data = reviewSchema.parse(await req.json())
    // Only allow review if they bought the artwork
    const purchased = await prisma.order.findFirst({
      where: { artworkId: data.artworkId, collectorId: session.user.id, status: { in: ['APPROVED','PAID_TO_ARTIST','COMPLETED'] } }
    })
    if (!purchased) return NextResponse.json({ error: 'You can only review artworks you have purchased.' }, { status: 403 })

    const review = await prisma.review.upsert({
      where: { userId_artworkId: { userId: session.user.id, artworkId: data.artworkId } },
      create: { userId: session.user.id, artworkId: data.artworkId, rating: data.rating, title: data.title || null, body: data.body || null },
      update: { rating: data.rating, title: data.title || null, body: data.body || null }
    })
    const agg = await prisma.review.aggregate({ where: { artworkId: data.artworkId }, _avg: { rating: true }, _count: { rating: true } })
    await prisma.artwork.update({ where: { id: data.artworkId }, data: { avgRating: agg._avg.rating || 0, ratingCount: agg._count.rating } })
    return NextResponse.json(review, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.errors ?? e.message }, { status: 400 })
  }
}
