import { prisma } from '@/lib/db'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import ArtworkCard from '@/components/artwork/artwork-card'
import { CATEGORIES } from '@/lib/utils'
import { serializeArtworkList } from '@/lib/serialize-artwork'
import { Search, SlidersHorizontal, Palette } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string; sort?: string; page?: string }>
}) {
  const sp = await searchParams
  const category = sp.category
  const search   = sp.search || ''
  const sort     = sp.sort   || 'newest'
  const page     = Math.max(1, parseInt(sp.page || '1'))
  const limit    = 20
  const skip     = (page - 1) * limit

  const where: any = { status: 'AVAILABLE' }
  if (category && category !== 'ALL') where.category = category
  if (search) where.OR = [
    { title:  { contains: search } },
    { description: { contains: search } },
    { artist: { name: { contains: search } } },
  ]

  const orderBy =
    sort === 'price_asc'  ? { price: 'asc'      as const } :
    sort === 'price_desc' ? { price: 'desc'     as const } :
    sort === 'popular'    ? { viewCount: 'desc' as const } :
    sort === 'rating'     ? { avgRating: 'desc' as const } :
    { createdAt: 'desc' as const }

  const [artworkRows, total] = await Promise.all([
    prisma.artwork.findMany({
      where, orderBy, skip, take: limit,
      include: {
        artist: { select: { id: true, name: true, isVerified: true } },
        _count:  { select: { likes: true } },
      }
    }),
    prisma.artwork.count({ where }),
  ])
  const artworks = serializeArtworkList(artworkRows)
  const pages = Math.ceil(total / limit)

  const buildUrl = (overrides: Record<string, any>) => {
    const params = new URLSearchParams({
      ...(category && { category }),
      ...(search    && { search }),
      sort,
      page: String(page),
      ...overrides,
    })
    return `/shop?${params.toString()}`
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="wrap py-10">
        {/* Header */}
        <div className="mb-8">
          <div className="eyebrow mb-2">Original Physical Artworks</div>
          <div className="flex items-end justify-between gap-4">
            <h1 className="h2">Shop</h1>
            <span className="text-sm" style={{ color: 'var(--text3)' }}>{total.toLocaleString()} work{total !== 1 ? 's' : ''}</span>
          </div>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 flex-wrap mb-6">
          <a href="/shop"
            className="px-4 py-1.5 rounded-full text-sm font-medium border transition-all"
            style={{
              background:  !category || category === 'ALL' ? 'var(--ink)' : 'white',
              color:       !category || category === 'ALL' ? 'white' : 'var(--text2)',
              borderColor: !category || category === 'ALL' ? 'var(--ink)' : 'var(--border)',
            }}>
            All
          </a>
          {CATEGORIES.map(c => (
            <a key={c.value} href={buildUrl({ category: c.value, page: '1' })}
              className="px-4 py-1.5 rounded-full text-sm font-medium border transition-all"
              style={{
                background:  category === c.value ? 'var(--ink)' : 'white',
                color:       category === c.value ? 'white' : 'var(--text2)',
                borderColor: category === c.value ? 'var(--ink)' : 'var(--border)',
              }}>
              {c.label}
            </a>
          ))}
        </div>

        {/* Filters bar */}
        <form className="flex flex-wrap gap-3 mb-8 items-center">
          {category && <input type="hidden" name="category" value={category} />}
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }} />
            <input type="search" name="search" defaultValue={search}
              className="field pl-9 py-2.5 text-sm" placeholder="Search artworks or artists…" />
          </div>
          <select name="sort" defaultValue={sort} className="field w-44 py-2.5 text-sm">
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="popular">Most viewed</option>
            <option value="rating">Top rated</option>
          </select>
          <button type="submit" className="btn-primary py-2.5 text-sm">
            <SlidersHorizontal size={14} /> Apply
          </button>
          {(search || category) && (
            <a href="/shop" className="btn-ghost py-2.5 text-sm">Clear</a>
          )}
        </form>

        {/* Grid */}
        {artworks.length === 0 ? (
          <div className="card p-20 text-center">
            <Palette size={36} className="mx-auto mb-4" style={{ opacity: 0.15 }} />
            <h3 className="h4 mb-2">No artworks found</h3>
            <p className="muted text-sm mb-5">Try adjusting your search or filters.</p>
            <a href="/shop" className="btn-outline text-sm">Clear filters</a>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-5">
            {artworks.map(a => <ArtworkCard key={a.id} artwork={a} />)}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex justify-center gap-1.5 mt-12">
            {page > 1 && (
              <a href={buildUrl({ page: page - 1 })} className="btn-outline text-sm py-2 px-4">Previous</a>
            )}
            {Array.from({ length: Math.min(pages, 7) }, (_, i) => i + 1).map(p => (
              <a key={p} href={buildUrl({ page: p })}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-medium border transition-all"
                style={{
                  background:  p === page ? 'var(--ink)' : 'white',
                  color:       p === page ? 'white' : 'var(--text)',
                  borderColor: p === page ? 'var(--ink)' : 'var(--border)',
                }}>{p}</a>
            ))}
            {page < pages && (
              <a href={buildUrl({ page: page + 1 })} className="btn-outline text-sm py-2 px-4">Next</a>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}
