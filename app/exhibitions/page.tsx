import { prisma } from '@/lib/db'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import ArtworkCard from '@/components/artwork/artwork-card'
import { serializeArtworkList } from '@/lib/serialize-artwork'
import { Star } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function ExhibitionsPage() {
  const artworkRows = await prisma.artwork.findMany({
    where: { featured: true, status: 'AVAILABLE' },
    include: {
      artist: { select: { id: true, name: true, isVerified: true, avatarUrl: true } },
      _count:  { select: { likes: true } },
    },
    orderBy: [{ featureReviewedAt: 'desc' }, { createdAt: 'desc' }],
  })
  const artworks = serializeArtworkList(artworkRows)

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="wrap py-10">
        <div className="mb-10">
          <div className="eyebrow mb-3">Curated Selection</div>
          <h1 className="h2 mb-3">Exhibitions</h1>
          <p className="lead max-w-xl">
            Works hand-selected by our curatorial team. Each artwork meets our highest
            standards of craft, authenticity, and artistic merit.
          </p>
        </div>

        {artworks.length === 0 ? (
          <div className="card p-20 text-center">
            <Star size={36} className="mx-auto mb-3" style={{ opacity: 0.15 }} />
            <h3 className="h4 mb-2">Coming soon</h3>
            <p className="muted text-sm">No featured artworks at this time. Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-5 md:gap-7">
            {artworks.map(a => <ArtworkCard key={a.id} artwork={a} />)}
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}
