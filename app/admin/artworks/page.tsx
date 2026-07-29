import { prisma } from '@/lib/db'
import AdminArtworksClient from './client'

export const dynamic = 'force-dynamic'

export default async function AdminArtworksPage() {
  const artworks = await prisma.artwork.findMany({
    include: { artist: { select: { id: true, name: true, isVerified: true } }, _count: { select: { orders: true } } },
    orderBy: { createdAt: 'desc' }
  })
  return <AdminArtworksClient artworks={artworks} />
}
