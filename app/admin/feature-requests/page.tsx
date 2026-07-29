import { prisma } from '@/lib/db'
import FeatureRequestsClient from './client'

export const dynamic = 'force-dynamic'

export default async function FeatureRequestsPage() {
  const artworks = await prisma.artwork.findMany({
    where: { featureRequested: true },
    include: { artist: { select: { id: true, name: true, isVerified: true, avatarUrl: true, freeFeatureUsed: true } } },
    orderBy: { createdAt: 'asc' }
  })
  return <FeatureRequestsClient artworks={artworks} />
}
