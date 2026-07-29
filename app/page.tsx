import Link from 'next/link'
import { prisma } from '@/lib/db'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import ArtworkCard from '@/components/artwork/artwork-card'
import ArtworkPreviewImage from '@/components/artwork/artwork-preview-image'
import { ArrowRight, Sparkles, Shield, Truck, Frame, Star, BadgeCheck } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { FEATURE_PLANS } from '@/lib/feature-plans'

/** Cache homepage briefly — listing counts and featured strip do not need to rebuild every request (faster TTFB). */
export const revalidate = 60

export default async function HomePage() {
  const [featuredRaw, heroTilesRaw, artworkCount, artistCount, saleCount, siteSettings] = await Promise.all([
    prisma.artwork.findMany({
      where: { status: 'AVAILABLE' },
      take: 6,
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
      include: {
        artist: { select: { id: true, name: true, isVerified: true, avatarUrl: true } },
        _count: { select: { likes: true } },
      },
    }),
    prisma.artwork.findMany({
      where: { status: 'AVAILABLE', NOT: { imageUrl: '' } },
      take: 4,
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        title: true,
        imageUrl: true,
        price: true,
        category: true,
        artist: { select: { name: true } },
      },
    }),
    prisma.artwork.count({ where: { status: 'AVAILABLE' } }),
    prisma.user.count({ where: { role: 'ARTIST' } }),
    prisma.order.count({ where: { status: 'COMPLETED' } }),
    prisma.siteSettings.findUnique({ where: { id: 'settings' }, select: { featurePricePaid: true } }),
  ])

  const featured = featuredRaw.map((a) => ({ ...a, price: Number(a.price) }))
  const heroTiles = heroTilesRaw.map((a) => ({ ...a, price: Number(a.price) }))
  const heroBackdrop = heroTiles[0]?.imageUrl
  /** Avoid downloading multi‑MB remote images only for a blurred backdrop (major LCP/CPU cost on slow networks). */
  const useHeroBackdropImage = !!heroBackdrop?.startsWith('/')
  const featureAddonPrice = siteSettings?.featurePricePaid ?? 5000

  return (
    <div className="min-h-screen" style={{ background: 'var(--surface)' }}>
      <Navbar />

      {/* Art-market style hero */}
      <section className="relative min-h-[min(92vh,920px)] flex flex-col justify-center overflow-hidden">
        {useHeroBackdropImage && heroBackdrop ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroBackdrop}
              alt=""
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              className="absolute inset-0 w-full h-full object-cover opacity-[0.14] blur-3xl scale-110 pointer-events-none"
            />
          </>
        ) : null}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(165deg, #0c0c10 0%, #14141c 45%, #101015 100%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.35] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div
          className="absolute top-0 left-0 right-0 h-px opacity-40"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(184,146,74,0.5), transparent)' }}
        />

        <div className="wrap relative z-10 py-16 md:py-20 lg:py-28">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <div
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-8 border"
                style={{
                  borderColor: 'rgba(184,146,74,0.35)',
                  background: 'rgba(184,146,74,0.08)',
                  color: 'rgba(252, 245, 230, 0.9)',
                }}
              >
                <Sparkles size={13} className="text-amber-200/90" />
                Paintings only · Oil, water color, acrylic &amp; more
              </div>

              <h1
                className="text-white mb-6 tracking-tight"
                style={{
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                  fontSize: 'clamp(2.5rem, 5vw, 3.75rem)',
                  lineHeight: 1.08,
                  fontWeight: 500,
                }}
              >
                Discover original
                <br />
                <span
                  style={{
                    background: 'linear-gradient(120deg, #f4e4c1 0%, #c9a24d 45%, #e8d5a8 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Myanmar paintings
                </span>
              </h1>

              <p
                className="mb-10 max-w-xl leading-relaxed text-[1.05rem]"
                style={{ color: 'rgba(255,255,255,0.45)' }}
              >
                A focused art marketplace for physical paintings — not photography or crafts. Browse by medium, pay
                securely to our platform QR, and receive tracked delivery from verified artists.
              </p>

              <div className="flex flex-wrap gap-3 mb-12">
                <Link href="/shop" className="btn-gold-lg inline-flex items-center gap-2 shadow-lg shadow-black/30">
                  Browse paintings <ArrowRight size={16} />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center px-7 py-3.5 text-base rounded-xl border font-medium transition-all hover:bg-white/[0.07]"
                  style={{
                    borderColor: 'rgba(255,255,255,0.12)',
                    color: 'rgba(255,255,255,0.88)',
                  }}
                >
                  List your work
                </Link>
              </div>

              <div className="grid sm:grid-cols-3 gap-5 text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
                <div className="flex gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: 'rgba(184,146,74,0.12)', border: '1px solid rgba(184,146,74,0.2)' }}
                  >
                    <Shield size={16} className="text-amber-200/90" />
                  </div>
                  <div>
                    <div className="font-medium text-white/90 text-xs mb-0.5">Escrow payment</div>
                    Pay the platform; we verify before the artist ships.
                  </div>
                </div>
                <div className="flex gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: 'rgba(255,255,255,0.05)' }}
                  >
                    <Truck size={16} className="text-white/60" />
                  </div>
                  <div>
                    <div className="font-medium text-white/90 text-xs mb-0.5">Tracked shipping</div>
                    Artists add carrier, tracking &amp; delivery photo.
                  </div>
                </div>
                <div className="flex gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <Frame size={16} className="text-white/55" />
                  </div>
                  <div>
                    <div className="font-medium text-white/90 text-xs mb-0.5">Painting categories</div>
                    Water color, oil, acrylic, ink, pastel &amp; more.
                  </div>
                </div>
              </div>
            </div>

            {/* Gallery strip — live listing thumbnails */}
            <div className="lg:col-span-6">
              {heroTiles.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {heroTiles.map((a, i) => (
                    <Link
                      key={a.id}
                      href={`/artwork/${a.id}`}
                      className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/40 transition-transform hover:-translate-y-1"
                      style={{ background: '#1a1a22' }}
                    >
                      <ArtworkPreviewImage
                        src={a.imageUrl}
                        alt={a.title}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="(max-width: 1024px) 50vw, 25vw"
                        priority={i < 2}
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-90 group-hover:opacity-100 transition-opacity"
                      />
                      <div className="absolute bottom-0 left-0 right-0 p-4 text-left">
                        <div className="text-[10px] uppercase tracking-wider text-white/50 mb-1">
                          {String(a.category).replace(/_/g, ' ')}
                        </div>
                        <div
                          className="font-medium text-white text-sm leading-snug line-clamp-2"
                          style={{ fontFamily: "'Cormorant Garamond', serif" }}
                        >
                          {a.title}
                        </div>
                        <div className="text-amber-200/90 text-xs mt-1.5 font-medium">{formatPrice(a.price)}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div
                  className="rounded-2xl border border-dashed border-white/15 p-16 text-center text-sm"
                  style={{ color: 'rgba(255,255,255,0.35)' }}
                >
                  Listings will appear here once artists publish paintings.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div
          className="relative z-10 border-t"
          style={{ borderColor: 'rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.25)' }}
        >
          <div className="wrap py-6 md:py-8">
            <div className="grid grid-cols-3 gap-8 md:gap-12 max-w-2xl mx-auto md:mx-0 md:max-w-none">
              {[
                [artworkCount, 'Paintings listed'],
                [artistCount, 'Artists'],
                [saleCount, 'Completed sales'],
              ].map(([n, l]) => (
                <div key={String(l)} className="text-center md:text-left">
                  <div
                    className="text-2xl md:text-3xl font-semibold text-white mb-1"
                    style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  >
                    {Number(n).toLocaleString()}
                  </div>
                  <div className="text-xs uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.35)' }}>
                    {l}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Artist plans teaser (collectors + selling artists) */}
      <section className="section border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="wrap">
          <div className="grid md:grid-cols-2 gap-6 md:gap-8">
            <div className="card p-6 md:p-8">
              <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text3)' }}>
                <Shield size={14} /> Collectors
              </div>
              <h2 className="h3 mb-2" style={{ fontFamily: "'Cormorant Garamond',serif" }}>
                Buy original paintings
              </h2>
              <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--text2)' }}>
                Browse by medium, message artists, and checkout with platform-protected payment and shipping support.
              </p>
              <Link href="/shop" className="btn-gold text-sm inline-flex items-center gap-1.5">
                Shop paintings <ArrowRight size={14} />
              </Link>
            </div>
            <div className="card p-6 md:p-8 border-2" style={{ borderColor: 'rgba(184,146,74,0.35)', background: 'linear-gradient(135deg, rgba(255,251,235,0.6) 0%, white 55%)' }}>
              <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--gold-dk)' }}>
                <Star size={14} /> Artists
              </div>
              <h2 className="h3 mb-2" style={{ fontFamily: "'Cormorant Garamond',serif" }}>
                Featured listing plan
              </h2>
              <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--text2)' }}>
                <strong style={{ color: 'var(--ink)' }}>One free</strong> homepage feature request per artist (admin review).
                Buy <strong style={{ color: 'var(--ink)' }}>bundled credits</strong> in your dashboard ({FEATURE_PLANS.map((p, i) => (
                  <span key={p.id}>
                    {i > 0 ? ', ' : ''}
                    <span className="whitespace-nowrap">{p.label} {formatPrice(p.priceKyats)}</span>
                  </span>
                ))}
                ).
                À la carte: <strong style={{ color: 'var(--ink)' }}>{formatPrice(featureAddonPrice)}</strong> per feature when credits run out.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/dashboard/plans" className="btn-primary text-sm inline-flex items-center gap-1.5">
                  Featured plans <ArrowRight size={14} />
                </Link>
                <Link href="/for-artists" className="btn-outline text-sm inline-flex items-center gap-1.5">
                  How it works
                </Link>
                <span className="inline-flex items-center gap-1 text-xs" style={{ color: 'var(--text3)' }}>
                  <BadgeCheck size={12} /> Verification optional · recommended for trust
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="section">
        <div className="wrap">
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="eyebrow mb-2">Selected works</div>
              <h2 className="h2">From the collection</h2>
            </div>
            <Link href="/shop" className="btn-outline hidden sm:flex items-center gap-1.5 text-sm">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {featured.length === 0 ? (
            <div className="card p-16 text-center">
              <p className="muted">No paintings listed yet. Check back soon.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5 md:gap-7">
              {featured.map((a) => (
                <div key={a.id}>
                  <ArtworkCard artwork={a} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}
