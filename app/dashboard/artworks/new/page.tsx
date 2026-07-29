'use client'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, X, Loader2, Plus, Star } from 'lucide-react'
import Image from 'next/image'
import { toast } from 'sonner'
import Link from 'next/link'
import { CATEGORIES, formatPrice } from '@/lib/utils'
import { FEATURE_PLANS } from '@/lib/feature-plans'

export default function NewArtworkPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    title: '', description: '', medium: '', dimensions: '', year: '',
    price: '', category: 'OIL_PAINTING', artStyle: '', tags: '', featureRequested: false,
  })
  const [images, setImages]   = useState<{ file: File; preview: string; url?: string }[]>([])
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [drag, setDrag]       = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const [freeFeatureUsed, setFreeFeatureUsed] = useState(false)
  const [featureCredits, setFeatureCredits] = useState(0)
  const [isVerified, setIsVerified] = useState(false)
  const [featurePricePaid, setFeaturePricePaid] = useState<number | null>(null)
  const [paidFeatureAcknowledged, setPaidFeatureAcknowledged] = useState(false)

  const freeSlotsRemaining = freeFeatureUsed ? 0 : 1
  const needSingleFeeAck = freeFeatureUsed && featureCredits === 0
  const spotlightPlan = FEATURE_PLANS.find((p) => p.id === 'spotlight_verified')!

  useEffect(() => {
    ;(async () => {
      try {
        const [prof, pay] = await Promise.all([
          fetch('/api/user/profile').then(r => r.json()),
          fetch('/api/site/payment-info').then(r => r.json()),
        ])
        if (prof?.freeFeatureUsed != null) setFreeFeatureUsed(!!prof.freeFeatureUsed)
        if (typeof prof?.featureCredits === 'number') setFeatureCredits(prof.featureCredits)
        if (prof?.isVerified != null) setIsVerified(!!prof.isVerified)
        if (typeof pay?.featurePricePaid === 'number') setFeaturePricePaid(pay.featurePricePaid)
      } catch { /* ignore */ }
    })()
  }, [])

  const addImages = (files: FileList | File[]) => {
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue
      setImages(prev => [...prev, { file, preview: URL.createObjectURL(file) }])
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (images.length === 0) { toast.error('Add at least one image'); return }
    if (form.featureRequested && needSingleFeeAck && !paidFeatureAcknowledged) {
      toast.error('Buy a bundle on Featured plans, confirm the single-feature payment, or turn off the request.')
      return
    }
    setLoading(true)
    setUploading(true)
    try {
      const urls = await Promise.all(images.map(async (img, i) => {
        if (img.url) return img.url
        const fd = new FormData()
        fd.append('file', img.file)
        fd.append('type', 'artwork')
        const res = await fetch('/api/upload', { method: 'POST', body: fd })
        if (!res.ok) throw new Error('Upload failed')
        const { url } = await res.json()
        setImages(prev => prev.map((im, j) => j === i ? { ...im, url } : im))
        return url
      }))
      setUploading(false)
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean)
      const res = await fetch('/api/artworks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title, description: form.description, medium: form.medium,
          dimensions: form.dimensions, year: form.year ? parseInt(form.year) : undefined,
          price: parseFloat(form.price), category: form.category,
          artStyle: form.artStyle || undefined,
          tags: tags.length ? tags : undefined,
          featureRequested: form.featureRequested,
          ...(form.featureRequested && needSingleFeeAck ? { paidFeatureAcknowledged } : {}),
          imageUrl: urls[0], images: urls,
        }),
      })
      const errBody = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(errBody.error || 'Publish failed')
      toast.success(form.featureRequested
        ? 'Artwork published! Feature request submitted for review.'
        : 'Artwork published!')
      router.push('/dashboard/artworks')
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setLoading(false)
      setUploading(false)
    }
  }

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">Upload Artwork</h1>
          <p className="page-sub">List a physical artwork for sale</p>
        </div>
        <Link href="/dashboard" className="btn-outline text-sm">Cancel</Link>
      </div>

      <form onSubmit={submit} className="grid lg:grid-cols-2 gap-8">
        {/* Image upload */}
        <div>
          <div className="field-label mb-2">Artwork Images *</div>
          <div
            className={`drop-zone mb-3 ${drag ? 'drop-zone-active' : ''}`}
            onDragOver={e => { e.preventDefault(); setDrag(true) }}
            onDragLeave={() => setDrag(false)}
            onDrop={e => { e.preventDefault(); setDrag(false); addImages(e.dataTransfer.files) }}
            onClick={() => fileRef.current?.click()}>
            <Upload size={26} className="mx-auto mb-2" style={{ color: 'var(--text3)' }} />
            <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
              Drop images or click to browse
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--text3)' }}>
              JPG, PNG — max 10MB each. First image becomes the cover.
            </p>
            <input ref={fileRef} type="file" multiple accept="image/*" className="hidden"
              onChange={e => { if (e.target.files) addImages(e.target.files) }} />
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {images.map((img, i) => (
                <div key={i} className="relative rounded-xl overflow-hidden bg-gray-50 group border"
                  style={{ aspectRatio: '1', borderColor: 'var(--border)' }}>
                  <Image src={img.preview} alt="" fill className="object-cover" />
                  {i === 0 && (
                    <div className="absolute top-1.5 left-1.5">
                      <span className="badge-gold text-xs">Cover</span>
                    </div>
                  )}
                  <button type="button"
                    onClick={() => setImages(prev => prev.filter((_, j) => j !== i))}
                    className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <X size={11} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => fileRef.current?.click()}
                className="rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 text-xs transition-colors"
                style={{ aspectRatio: '1', borderColor: 'var(--border)', color: 'var(--text3)' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--gold)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                <Plus size={16} /> Add more
              </button>
            </div>
          )}
        </div>

        {/* Fields */}
        <div className="space-y-4">
          <div className="field-wrap">
            <label className="field-label">Title *</label>
            <input required className="field" value={form.title} onChange={set('title')} placeholder="e.g. Silent Echoes" />
          </div>
          <div className="field-wrap">
            <label className="field-label">Description *</label>
            <textarea required className="field" rows={4} value={form.description} onChange={set('description')}
              placeholder="Describe the artwork — inspiration, technique, materials used…" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="field-wrap">
              <label className="field-label">Medium *</label>
              <input required className="field" value={form.medium} onChange={set('medium')} placeholder="Oil on canvas" />
            </div>
            <div className="field-wrap">
              <label className="field-label">Dimensions *</label>
              <input required className="field" value={form.dimensions} onChange={set('dimensions')} placeholder='24" × 36"' />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="field-wrap">
              <label className="field-label">Year</label>
              <input type="number" className="field" value={form.year} onChange={set('year')}
                placeholder="2024" min="1800" max={new Date().getFullYear()} />
            </div>
            <div className="field-wrap">
              <label className="field-label">Price (kyats) *</label>
              <input required type="number" min="1" step="1" className="field"
                value={form.price} onChange={set('price')} placeholder="150000" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="field-wrap">
              <label className="field-label">Category *</label>
              <select required className="field" value={form.category} onChange={set('category')}>
                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div className="field-wrap">
              <label className="field-label">Art Style</label>
              <input className="field" value={form.artStyle} onChange={set('artStyle')}
                placeholder="Impressionism, Abstract…" />
            </div>
          </div>
          <div className="field-wrap">
            <label className="field-label">Tags</label>
            <input className="field" value={form.tags} onChange={set('tags')}
              placeholder="landscape, nature, blue (comma-separated)" />
          </div>

          {/* Feature request */}
          <div className="rounded-xl border p-4 text-xs space-y-2" style={{ borderColor: 'var(--border)', color: 'var(--text2)' }}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>
                <span className="font-medium" style={{ color: 'var(--ink)' }}>Bundle credits:</span> {featureCredits} ·{' '}
                <span className="font-medium" style={{ color: 'var(--ink)' }}>Free slot:</span>{' '}
                {freeSlotsRemaining} of 1 (lifetime)
              </span>
              {!freeFeatureUsed && (
                <span className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                  Next request uses your free slot
                </span>
              )}
            </div>
            {!isVerified && !freeFeatureUsed && (
              <p>
                You do not need verification to use your free feature.{' '}
                <Link href="/dashboard/settings" className="underline font-medium" style={{ color: 'var(--gold-dk)' }}>
                  Get verified
                </Link>{' '}
                if you want a trust badge on your profile.
              </p>
            )}
            {freeFeatureUsed && (
              <p>
                {featureCredits > 0
                  ? 'Each approved feature request uses one bundle credit (no extra receipt for that request). Buy more credits on '
                  : `Buy bundles (e.g. ${spotlightPlan.featureSlots} + verify for ${formatPrice(spotlightPlan.priceKyats)}) or pay a single feature fee (${featurePricePaid != null ? formatPrice(featurePricePaid) : '—'}) — see `}
                <Link href="/dashboard/plans" className="underline font-medium" style={{ color: 'var(--gold-dk)' }}>
                  Featured plans
                </Link>
                {featureCredits === 0 ? (
                  <>
                    {' '}
                    or the platform QR on{' '}
                    <Link href="/dashboard/orders" className="underline font-medium" style={{ color: 'var(--gold-dk)' }}>
                      Orders
                    </Link>
                    .
                  </>
                ) : (
                  '.'
                )}
              </p>
            )}
          </div>

          <label className="flex items-start gap-3 cursor-pointer p-4 rounded-xl border-2 transition-all"
            style={{
              borderColor: form.featureRequested ? 'var(--gold)' : 'var(--border)',
              background:  form.featureRequested ? 'rgba(184,146,74,0.04)' : 'white',
            }}>
            <input type="checkbox" checked={form.featureRequested}
              onChange={e => {
                const v = e.target.checked
                setForm(f => ({ ...f, featureRequested: v }))
                if (!v) setPaidFeatureAcknowledged(false)
              }}
              className="mt-0.5 rounded" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 font-semibold text-sm" style={{ color: 'var(--ink)' }}>
                <Star size={13} style={{ color: 'var(--gold)' }} /> Request Featured Listing
              </div>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text2)' }}>
                {freeFeatureUsed
                  ? featureCredits > 0
                    ? 'Uses one bundle credit per approval (admin does not need your transfer slip for this request).'
                    : `Paid placement — ${featurePricePaid != null ? formatPrice(featurePricePaid) : '—'} single fee, or buy a bundle on Featured plans. Acknowledge below if paying the single fee.`
                  : 'Uses your one lifetime free homepage feature slot (pending admin approval). Further placements need bundle credits or a single-feature fee — same for all artists.'}
              </p>
              {form.featureRequested && needSingleFeeAck && (
                <label className="flex items-start gap-2 mt-3 text-xs cursor-pointer" style={{ color: 'var(--text2)' }}>
                  <input
                    type="checkbox"
                    className="mt-0.5 shrink-0"
                    checked={paidFeatureAcknowledged}
                    onChange={e => setPaidFeatureAcknowledged(e.target.checked)}
                  />
                  <span>I paid the homepage feature fee to the platform ({featurePricePaid != null ? formatPrice(featurePricePaid) : '—'}) and I am requesting admin review.</span>
                </label>
              )}
            </div>
          </label>

          <button type="submit" disabled={loading} className="btn-gold w-full py-3">
            {loading
              ? <><Loader2 size={15} className="spin-anim" /> {uploading ? 'Uploading images…' : 'Publishing…'}</>
              : 'Publish Artwork'}
          </button>
        </div>
      </form>
    </div>
  )
}
