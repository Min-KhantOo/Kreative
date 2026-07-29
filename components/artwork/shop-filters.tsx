'use client'
/**
 * ShopFilters — full filter bar for the shop page
 * Filters: search, category, art style, price range, sort, verified only
 * Updates URL params without page reload
 */
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useCallback, useEffect } from 'react'
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react'

const CATEGORIES = [
  { value: '',                     label: 'All' },
  { value: 'WATER_COLOR',          label: 'Water Color' },
  { value: 'OIL_PAINTING',         label: 'Oil Painting' },
  { value: 'ACRYLIC_PAINTING',     label: 'Acrylic Painting' },
  { value: 'INK_PAINTING',         label: 'Ink Painting' },
  { value: 'PASTEL_PAINTING',      label: 'Pastel Painting' },
  { value: 'TRADITIONAL_PAINTING', label: 'Traditional Painting' },
  { value: 'MIXED_MEDIA_PAINTING', label: 'Mixed Media Painting' },
]

const ART_STYLES = [
  'Oil Painting','Water Color','Acrylic','Ink Wash','Pastel',
  'Realism','Abstract','Landscape','Portrait','Traditional Myanmar',
  'Contemporary','Impressionism','Expressionism','Still Life',
]

const SORTS = [
  { value: 'newest',     label: 'Newest First' },
  { value: 'oldest',     label: 'Oldest First' },
  { value: 'popular',    label: 'Most Popular' },
  { value: 'top_rated',  label: 'Top Rated' },
  { value: 'price_asc',  label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
]

export function ShopFilters() {
  const router     = useRouter()
  const sp         = useSearchParams()
  const [showMore, setShowMore] = useState(false)

  const [search,    setSearch]   = useState(sp.get('search')   ?? '')
  const [category,  setCategory] = useState(sp.get('category') ?? '')
  const [artStyle,  setArtStyle] = useState(sp.get('artStyle') ?? '')
  const [sort,      setSort]     = useState(sp.get('sort')     ?? 'newest')
  const [minPrice,  setMinPrice] = useState(sp.get('minPrice') ?? '')
  const [maxPrice,  setMaxPrice] = useState(sp.get('maxPrice') ?? '')
  const [featured,  setFeatured] = useState(sp.get('featured') === 'true')
  const [verified,  setVerified] = useState(sp.get('verified') === 'true')

  /** Push all current filter state to URL */
  const push = useCallback((overrides: Record<string, any> = {}) => {
    const state = { search, category, artStyle, sort, minPrice, maxPrice,
      featured: featured ? 'true' : '', verified: verified ? 'true' : '', ...overrides }
    const params = new URLSearchParams()
    for (const [k, v] of Object.entries(state)) { if (v) params.set(k, String(v)) }
    params.delete('page')
    router.push(`/shop?${params.toString()}`)
  }, [search, category, artStyle, sort, minPrice, maxPrice, featured, verified, router])

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => push({ search }), 400)
    return () => clearTimeout(t)
  }, [search])

  const hasFilters = category || artStyle || minPrice || maxPrice || featured || verified

  return (
    <div className="space-y-4 mb-6">
      {/* Search + Sort row */}
      <div className="flex gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/30 pointer-events-none" />
          <input
            className="input pl-10 text-sm"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search artworks, artists, styles…"
          />
          {search && (
            <button onClick={() => { setSearch(''); push({ search: '' }) }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/30 hover:text-ink">
              <X size={14} />
            </button>
          )}
        </div>

        {/* Sort */}
        <select className="select text-sm w-auto" value={sort}
          onChange={e => { setSort(e.target.value); push({ sort: e.target.value }) }}>
          {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>

        {/* More filters toggle */}
        <button onClick={() => setShowMore(o => !o)}
          className={`btn-outline text-sm flex items-center gap-2 ${showMore ? 'border-gold text-gold' : ''}`}>
          <SlidersHorizontal size={14} />
          Filters
          {hasFilters && <span className="w-2 h-2 bg-gold rounded-full" />}
          <ChevronDown size={13} className={`transition-transform ${showMore ? 'rotate-180' : ''}`} />
        </button>

        {/* Clear all */}
        {hasFilters && (
          <button onClick={() => {
            setCategory(''); setArtStyle(''); setMinPrice(''); setMaxPrice('')
            setFeatured(false); setVerified(false)
            push({ category: '', artStyle: '', minPrice: '', maxPrice: '', featured: '', verified: '' })
          }} className="btn-ghost text-sm text-red-500 hover:text-red-600">
            <X size={13} /> Clear All
          </button>
        )}
      </div>

      {/* Category tabs — always visible */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map(c => (
          <button key={c.value}
            onClick={() => { setCategory(c.value); push({ category: c.value }) }}
            className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
              category === c.value
                ? 'bg-ink text-white border-ink'
                : 'border-black/10 text-ink/60 hover:border-black/25 hover:text-ink'
            }`}>
            {c.label}
          </button>
        ))}
      </div>

      {/* Expanded filters */}
      {showMore && (
        <div className="card p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
          {/* Art style */}
          <div className="form-group">
            <label className="label">Art Style</label>
            <select className="select text-sm" value={artStyle}
              onChange={e => { setArtStyle(e.target.value); push({ artStyle: e.target.value }) }}>
              <option value="">All Styles</option>
              {ART_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Price range */}
          <div className="form-group">
            <label className="label">Min Price ($)</label>
            <input type="number" min="0" className="input text-sm" value={minPrice}
              onChange={e => setMinPrice(e.target.value)}
              onBlur={() => push({ minPrice })}
              placeholder="0" />
          </div>
          <div className="form-group">
            <label className="label">Max Price ($)</label>
            <input type="number" min="0" className="input text-sm" value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
              onBlur={() => push({ maxPrice })}
              placeholder="No limit" />
          </div>

          {/* Checkboxes */}
          <div className="form-group space-y-3">
            <label className="label">Options</label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={featured}
                onChange={e => { setFeatured(e.target.checked); push({ featured: e.target.checked ? 'true' : '' }) }}
                className="w-4 h-4 accent-gold" />
              <span className="text-sm">Featured only</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={verified}
                onChange={e => { setVerified(e.target.checked); push({ verified: e.target.checked ? 'true' : '' }) }}
                className="w-4 h-4 accent-gold" />
              <span className="text-sm">Verified artists</span>
            </label>
          </div>
        </div>
      )}
    </div>
  )
}
