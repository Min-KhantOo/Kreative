import { notFound } from 'next/navigation'
import Image from 'next/image'
import ArtworkPreviewImage from '@/components/artwork/artwork-preview-image'
import Link from 'next/link'
import { prisma } from '@/lib/db'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import BuyButton from '@/components/artwork/buy-button'
import ReportButton from '@/components/report/report-button'
import StarRating from '@/components/ui/star-rating'
import { getSession } from '@/lib/session'
import { formatPrice, formatDate } from '@/lib/utils'
import { Eye, Heart, MessageSquare, MapPin, Calendar, Ruler, ShieldCheck, ChevronRight, Star } from 'lucide-react'
import FavoriteWishlistButtons from '@/components/artwork/favorite-wishlist-buttons'

export const dynamic = 'force-dynamic'

export default async function ArtworkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [artwork, session] = await Promise.all([
    prisma.artwork.findUnique({
      where: { id },
      include: {
        artist: {
          select: {
            id: true, name: true, bio: true, isVerified: true,
            avatarUrl: true, country: true, city: true, artStyle: true,
            payoutQrCode: true, payoutMethod: true, payoutDetails: true,
          }
        },
        reviews: {
          include: { user: { select: { id: true, name: true, avatarUrl: true } } },
          orderBy: { createdAt: 'desc' }, take: 10,
        },
        comments: {
          include: { user: { select: { id: true, name: true, avatarUrl: true } } },
          orderBy: { createdAt: 'desc' }, take: 20,
        },
        _count: { select: { likes: true, favorites: true, comments: true } }
      }
    }),
    getSession()
  ])

  if (!artwork) notFound()

  const artworkForClient = { ...artwork, price: Number(artwork.price) }
  
  // Track view count
  await prisma.artwork.update({ where: { id }, data: { viewCount: { increment: 1 } } })

  const isFavorited = session
    ? !!(await prisma.favorite.findUnique({ where: { userId_artworkId: { userId: session.user.id, artworkId: id } } }))
    : false
  const isWishlisted = session
    ? !!(await prisma.wishlistItem.findUnique({ where: { userId_artworkId: { userId: session.user.id, artworkId: id } } }))
    : false

  let images: string[] = []
  try { images = artwork.images ? JSON.parse(artwork.images) : [] } catch { images = [] }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="wrap py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs mb-7" style={{ color: 'var(--text3)' }}>
          <Link href="/" className="hover:underline">Home</Link>
          <ChevronRight size={11} />
          <Link href="/shop" className="hover:underline">Shop</Link>
          <ChevronRight size={11} />
          <span style={{ color: 'var(--text2)' }}>{artwork.title}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12 xl:gap-16 mb-16">
          {/* Images */}
          <div>
            <div className="relative overflow-hidden rounded-3xl bg-gray-50 border mb-3"
              style={{ aspectRatio: '4/5', borderColor: 'var(--border)' }}>
              {artwork.imageUrl ? (
                <ArtworkPreviewImage
                  src={artwork.imageUrl}
                  alt={artwork.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, min(900px, 55vw)"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ color: 'var(--border)' }}>
                  No image
                </div>
              )}
              {artwork.status !== 'AVAILABLE' && (
                <div className="absolute inset-0 flex items-center justify-center"
                  style={{ background: 'rgba(0,0,0,0.5)' }}>
                  <span className="badge-dark text-sm px-4 py-2 rounded-full">{artwork.status}</span>
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.slice(0, 4).map((img, i) => (
                  <div key={i} className="aspect-square rounded-xl overflow-hidden bg-gray-50 border relative"
                    style={{ borderColor: 'var(--border)' }}>
                    <ArtworkPreviewImage src={img} alt="" fill className="object-cover" sizes="80px" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div className="flex items-start justify-between gap-3 mb-4">
              <span className="badge-gray text-xs">{artwork.category?.replace(/_/g, ' ')}</span>
              <div className="flex items-center gap-2">
                {artwork.featured && <span className="badge-gold text-xs"><Star size={9} fill="currentColor" /> Featured</span>}
                <ReportButton type="ARTWORK" artworkId={artwork.id} />
              </div>
            </div>

            <h1 className="h2 mb-3">{artwork.title}</h1>

            {/* Artist link */}
            <Link href={`/profile/${artwork.artist.id}`} className="flex items-center gap-3 mb-5 group w-fit">
              {artwork.artist.avatarUrl ? (
                <Image src={artwork.artist.avatarUrl} alt="" width={36} height={36}
                  className="w-9 h-9 rounded-xl object-cover border" style={{ borderColor: 'var(--border)' }} />
              ) : (
                <div className="av-sm">{artwork.artist.name?.charAt(0)}</div>
              )}
              <div>
                <div className="flex items-center gap-1.5 text-sm font-medium group-hover:underline"
                  style={{ color: 'var(--ink)' }}>
                  {artwork.artist.name}
                  {artwork.artist.isVerified && <ShieldCheck size={13} className="text-blue-500" />}
                </div>
                {artwork.artist.city && (
                  <div className="text-xs flex items-center gap-1" style={{ color: 'var(--text3)' }}>
                    <MapPin size={10} /> {artwork.artist.city}
                  </div>
                )}
              </div>
            </Link>

            {/* Metrics */}
            <div className="flex items-center gap-4 text-xs mb-5" style={{ color: 'var(--text3)' }}>
              <span className="flex items-center gap-1"><Eye size={12} /> {artwork.viewCount}</span>
              <span className="flex items-center gap-1"><Heart size={12} /> {artwork._count.likes}</span>
              <span className="flex items-center gap-1"><MessageSquare size={12} /> {artwork._count.comments}</span>
              {artwork.avgRating > 0 && (
                <span className="flex items-center gap-1">
                  <Star size={12} fill="currentColor" style={{ color: 'var(--gold)' }} />
                  {Number(artwork.avgRating).toFixed(1)} ({artwork.ratingCount})
                </span>
              )}
            </div>

            {/* Price */}
            <div className="text-4xl font-medium mb-6"
              style={{ fontFamily: "'Cormorant Garamond', serif", color: 'var(--gold-dk)' }}>
              {formatPrice(Number(artwork.price))}
            </div>

            {/* Specs */}
            <div className="rounded-2xl p-4 mb-5 grid grid-cols-2 gap-3 text-sm border"
              style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}>
              <div>
                <div className="text-xs mb-0.5" style={{ color: 'var(--text3)' }}>Medium</div>
                <div className="font-medium text-sm">{artwork.medium}</div>
              </div>
              {artwork.dimensions && (
                <div>
                  <div className="text-xs mb-0.5" style={{ color: 'var(--text3)' }}>Dimensions</div>
                  <div className="font-medium text-sm flex items-center gap-1">
                    <Ruler size={11} /> {artwork.dimensions}
                  </div>
                </div>
              )}
              {artwork.year && (
                <div>
                  <div className="text-xs mb-0.5" style={{ color: 'var(--text3)' }}>Year</div>
                  <div className="font-medium text-sm">{artwork.year}</div>
                </div>
              )}
              <div>
                <div className="text-xs mb-0.5" style={{ color: 'var(--text3)' }}>Listed</div>
                <div className="font-medium text-sm">{formatDate(artwork.createdAt)}</div>
              </div>
            </div>

            <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--text2)' }}>{artwork.description}</p>

            {/* Actions */}
            {session?.user?.id !== artwork.artist.id && (
              <BuyButton artwork={{ ...artworkForClient, artist: artwork.artist }} />
            )}

            <div className="flex gap-2 mt-3 flex-wrap items-center">
              {session && (
                <FavoriteWishlistButtons
                  artworkId={artwork.id}
                  initialFavorited={isFavorited}
                  initialWishlisted={isWishlisted}
                />
              )}
              {session && session.user.id !== artwork.artist.id && (
                <Link href={`/messages?user=${artwork.artist.id}`} className="btn-outline text-sm">
                  <MessageSquare size={14} /> Message Artist
                </Link>
              )}
              <Link href={`/profile/${artwork.artist.id}`} className="btn-ghost text-sm">View Artist</Link>
            </div>
          </div>
        </div>

        {/* Reviews */}
        {artwork.reviews.length > 0 && (
          <div className="mb-12">
            <h2 className="h4 mb-6">Reviews ({artwork.reviews.length})</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {artwork.reviews.map(r => (
                <div key={r.id} className="card p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <Link href={`/profile/${r.user.id}`}>
                      {r.user.avatarUrl
                        ? <Image src={r.user.avatarUrl} alt="" width={32} height={32}
                            className="w-8 h-8 rounded-lg object-cover" />
                        : <div className="av-sm">{r.user.name?.charAt(0)}</div>}
                    </Link>
                    <div>
                      <Link href={`/profile/${r.user.id}`}
                        className="font-medium text-sm hover:underline" style={{ color: 'var(--ink)' }}>
                        {r.user.name}
                      </Link>
                      <div className="mt-0.5"><StarRating value={r.rating} readonly size={13} /></div>
                    </div>
                  </div>
                  {/* Fixed: ensuring these properties match your schema. If they fail, change to 'r.comment' */}
                  {r.rating > 0 && <div className="font-medium text-sm mb-1">Rating: {r.rating}/5</div>}
                  {r.body && <p className="text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>{r.body}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Discussion / Comments */}
        <div>
          <h2 className="h4 mb-6">Discussion ({artwork._count.comments})</h2>
          <div className="space-y-4">
            {artwork.comments.map(c => (
              <div key={c.id} className="flex gap-3">
                <Link href={`/profile/${c.user.id}`} className="shrink-0">
                  {c.user.avatarUrl
                    ? <Image src={c.user.avatarUrl} alt="" width={32} height={32}
                        className="w-8 h-8 rounded-lg object-cover" />
                    : <div className="av-sm text-xs">{c.user.name?.charAt(0)}</div>}
                </Link>
                <div className="card p-4 flex-1">
                  <div className="flex items-center justify-between mb-1.5">
                    <Link href={`/profile/${c.user.id}`}
                      className="font-medium text-sm hover:underline" style={{ color: 'var(--ink)' }}>
                      {c.user.name}
                    </Link>
                    <span className="text-xs" style={{ color: 'var(--text3)' }}>{formatDate(c.createdAt)}</span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>{c.body}</p>
                  </div>
              </div>
            ))}
            {artwork.comments.length === 0 && (
              <div className="card p-10 text-center text-sm" style={{ color: 'var(--text3)' }}>
                No comments yet.
              </div>
            )}
          </div>
        </div>
           
      </div>
      <Footer />
    </div>
  )
}
