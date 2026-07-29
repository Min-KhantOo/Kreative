import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/db'
import AnalyticsClient from './client'

export const dynamic = 'force-dynamic'

export default async function AnalyticsPage() {
  const session = await getSession()
  if (!session || session.user.role !== 'ARTIST') redirect('/dashboard')

  const [artworks, rawOrders] = await Promise.all([
    prisma.artwork.findMany({
      where: { artistId: session.user.id },
      select: {
        id: true,
        title: true,
        viewCount: true,
        price: true,
        status: true,
        avgRating: true,
        ratingCount: true,
        featured: true,
        featureRequested: true,
        createdAt: true,
        category: true,
        _count: { select: { likes: true, favorites: true } },
      },
      orderBy: { viewCount: 'desc' },
    }),
    prisma.order.findMany({
      where: {
        status: { in: ['APPROVED', 'PAID_TO_ARTIST', 'COMPLETED'] },
        OR: [
          { artwork: { artistId: session.user.id } },
          { items: { some: { artwork: { artistId: session.user.id } } } },
        ],
      },
      include: {
        artwork: { select: { artistId: true } },
        items: {
          where: { artwork: { artistId: session.user.id } },
          select: { lineArtistPayout: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  const orders = rawOrders.map((o) => ({
    ...o,
    artistPayout:
      o.items.length > 0
        ? o.items.reduce((s, it) => s + Number(it.lineArtistPayout), 0)
        : o.artwork?.artistId === session.user.id
          ? Number(o.artistPayout)
          : 0,
  }))

  const totalViews = artworks.reduce((s, a) => s + a.viewCount, 0)

  return <AnalyticsClient artworks={artworks} orders={orders} totalViews={totalViews} />
}
