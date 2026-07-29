import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/db'
import ArtworkCard from '@/components/artwork/artwork-card'
import { Heart } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function FavoritesPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const favs = await prisma.favorite.findMany({
    where: { userId: session.user.id },
    include: {
      artwork: {
        include: {
          artist: { select: { id: true, name: true, isVerified: true } },
          _count: { select: { likes: true } },
        }
      }
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">Saved</h1>
          <p className="page-sub">{favs.length} artwork{favs.length !== 1 ? 's' : ''} saved</p>
        </div>
        <Link href="/shop" className="btn-outline text-sm">Browse Shop</Link>
      </div>

      {favs.length === 0 ? (
        <div className="card p-16 text-center">
          <Heart size={32} className="mx-auto mb-3" style={{ opacity: 0.15 }} />
          <h3 className="h4 mb-2">Nothing saved yet</h3>
          <p className="muted text-sm mb-6">Tap the heart icon on any artwork to save it here.</p>
          <Link href="/shop" className="btn-primary text-sm">Browse Collection</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
          {favs.map(f => <ArtworkCard key={f.id} artwork={f.artwork} />)}
        </div>
      )}
    </div>
  )
}
