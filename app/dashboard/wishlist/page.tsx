import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/db'
import ArtworkCard from '@/components/artwork/artwork-card'
import { Bookmark } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function WishlistPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const items = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    include: {
      artwork: {
        include: {
          artist: { select: { id: true, name: true, isVerified: true } },
          _count: { select: { likes: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">Wishlist</h1>
          <p className="page-sub">{items.length} artwork{items.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/shop" className="btn-outline text-sm">Browse Shop</Link>
      </div>

      {items.length === 0 ? (
        <div className="card p-16 text-center">
          <Bookmark size={32} className="mx-auto mb-3" style={{ opacity: 0.15 }} />
          <h3 className="h4 mb-2">Your wishlist is empty</h3>
          <p className="muted text-sm mb-6">Use the wishlist button on any artwork to track pieces you are considering.</p>
          <Link href="/shop" className="btn-primary text-sm">Browse Collection</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
          {items.map(w => (
            <ArtworkCard key={w.id} artwork={w.artwork} />
          ))}
        </div>
      )}
    </div>
  )
}
