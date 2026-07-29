import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { prisma } from '@/lib/db'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import ArtworkCard from '@/components/artwork/artwork-card'
import { serializeArtworkList } from '@/lib/serialize-artwork'
import { getSession } from '@/lib/session'
import { formatDate } from '@/lib/utils'
import { ShieldCheck, MapPin, Globe, Calendar, Palette, MessageSquare, Package, Heart, Star } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function PublicProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [user, session] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      select: {
        id: true, name: true, bio: true, country: true, city: true,
        website: true, avatarUrl: true, bannerUrl: true, role: true,
        isVerified: true, isBlocked: true, artStyle: true, portfolioUrl: true,
        createdAt: true,
        artworks: {
          where: { status: 'AVAILABLE' },
          orderBy: { createdAt: 'desc' },
          include: {
            artist: { select: { id: true, name: true, isVerified: true } },
            _count: { select: { likes: true } }
          }
        },
        _count: {
          select: { artworks: true, ordersAsCollector: true }
        }
      }
    }),
    getSession()
  ])

  if (!user || user.isBlocked) notFound()

  const profileArtworks = serializeArtworkList(user.artworks)

  const isOwnProfile = session?.user?.id === user.id
  const isArtist = user.role === 'ARTIST'

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Banner — full-bleed hero; subtle tint for contrast when no image */}
      <div
        className="relative h-44 md:h-60 overflow-hidden"
        style={{
          background: user.bannerUrl
            ? undefined
            : 'linear-gradient(135deg, var(--muted) 0%, var(--border) 45%, var(--muted) 100%)',
        }}
      >
        {user.bannerUrl ? (
          <>
            <Image src={user.bannerUrl} alt="" fill className="object-cover" priority />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, rgba(15,15,18,0.55) 0%, rgba(15,15,18,0.15) 45%, transparent 100%)',
              }}
            />
          </>
        ) : (
          <div
            className="absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1px,transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        )}
      </div>

      <div className="wrap">
        {/* Profile header */}
        <div className="flex flex-col sm:flex-row items-start gap-5 -mt-14 mb-10 relative z-10">
          <div className="shrink-0">
            {user.avatarUrl ? (
              <Image src={user.avatarUrl} alt={user.name || ''} width={96} height={96}
                className="w-24 h-24 rounded-2xl border-4 border-white object-cover shadow-lg" />
            ) : (
              <div className="av-xl border-4 border-white shadow-lg" style={{ width: 96, height: 96, fontSize: '2.25rem' }}>
                {user.name?.charAt(0)}
              </div>
            )}
          </div>

          <div className="flex-1 pt-12 sm:pt-2 min-w-0">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap mb-1">
                  <h1 className="h3">{user.name}</h1>
                  {user.isVerified && (
                    <span className="verified text-xs"><ShieldCheck size={11} /> Verified</span>
                  )}
                  <span className="badge-gray text-xs capitalize">{user.role.toLowerCase()}</span>
                </div>
                <div className="flex flex-wrap gap-3 text-sm" style={{ color: 'var(--text2)' }}>
                  {isArtist && user.artStyle && (
                    <span className="flex items-center gap-1"><Palette size={13} /> {user.artStyle}</span>
                  )}
                  {(user.city || user.country) && (
                    <span className="flex items-center gap-1">
                      <MapPin size={13} />
                      {[user.city, user.country].filter(Boolean).join(', ')}
                    </span>
                  )}
                  {user.website && (
                    <a href={user.website} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1 hover:underline" style={{ color: 'var(--gold-dk)' }}>
                      <Globe size={13} /> Website
                    </a>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar size={13} /> Joined {formatDate(user.createdAt)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {isOwnProfile && (
                  <Link href="/dashboard/settings" className="btn-outline text-sm">Edit Profile</Link>
                )}
                {!isOwnProfile && session && (
                  <Link href={`/messages?user=${user.id}`} className="btn-primary text-sm">
                    <MessageSquare size={14} /> Message
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8 mb-16">
          {/* Sidebar */}
          <div className="space-y-5">
            {user.bio && (
              <div className="card p-5">
                <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text3)' }}>About</div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>{user.bio}</p>
              </div>
            )}

            {/* Stats */}
            <div className="card p-5 space-y-4">
              {isArtist ? (
                <>
                  <div>
                    <div className="text-2xl font-semibold" style={{ fontFamily: "'Cormorant Garamond',serif", color: 'var(--ink)' }}>{user._count.artworks}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>Artworks listed</div>
                  </div>
                  {user.portfolioUrl && (
                    <a href={user.portfolioUrl} target="_blank" rel="noopener noreferrer"
                      className="btn-outline text-xs w-full justify-center">View Portfolio</a>
                  )}
                </>
              ) : (
                <div>
                  <div className="text-2xl font-semibold" style={{ fontFamily: "'Cormorant Garamond',serif", color: 'var(--ink)' }}>{user._count.ordersAsCollector}</div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>Artworks collected</div>
                </div>
              )}
            </div>
          </div>

          {/* Main content */}
          <div className="lg:col-span-3">
            {isArtist && (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="h4">Available Works</h2>
                  {user.artworks.length > 0 && (
                    <Link href={`/shop?artistId=${user.id}`} className="btn-ghost text-sm">View all</Link>
                  )}
                </div>
                {user.artworks.length === 0 ? (
                  <div className="card p-12 text-center">
                    <Palette size={32} className="mx-auto mb-3" style={{ opacity: 0.15 }} />
                    <p className="muted text-sm">No artworks available.</p>
                    {isOwnProfile && (
                      <Link href="/dashboard/artworks/new" className="btn-primary text-sm mt-4 inline-flex">Upload Artwork</Link>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5">
                    {profileArtworks.map(a => <ArtworkCard key={a.id} artwork={a} />)}
                  </div>
                )}
              </>
            )}

            {!isArtist && (
              <div className="card p-12 text-center">
                <Heart size={32} className="mx-auto mb-3" style={{ opacity: 0.15 }} />
                <p className="muted text-sm">Collector's saved artworks are private.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
