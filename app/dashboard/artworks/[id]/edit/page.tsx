'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Upload, X, Loader2, Trash2, Star } from 'lucide-react'
import Image from 'next/image'
import { toast } from 'sonner'
import Link from 'next/link'
import { CATEGORIES, formatPrice } from '@/lib/utils'
import { FEATURE_PLANS } from '@/lib/feature-plans'

export default function EditArtworkPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [form, setForm] = useState<any>(null)
  const [listing, setListing] = useState<{ featured: boolean; featureRequested: boolean } | null>(null)
  const [newImage, setNewImage] = useState<{ file: File; preview: string } | null>(null)
  const [loading, setLoading]   = useState(false)
  const [delModal, setDelModal] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const [freeFeatureUsed, setFreeFeatureUsed] = useState(false)
  const [featureCredits, setFeatureCredits] = useState(0)
  const [isVerified, setIsVerified] = useState(false)
  const [featurePricePaid, setFeaturePricePaid] = useState<number | null>(null)
  const [wantFeature, setWantFeature] = useState(false)
  const [paidFeatureAcknowledged, setPaidFeatureAcknowledged] = useState(false)

  const freeSlotsRemaining = freeFeatureUsed ? 0 : 1
  const needSingleFeeAck = freeFeatureUsed && featureCredits === 0
  const canRequestFeature = listing && !listing.featured && !listing.featureRequested
  const spotlightPlan = FEATURE_PLANS.find((p) => p.id === 'spotlight_verified')!

  useEffect(() => {
    ;(async () => {
      try {
        const [d, prof, pay] = await Promise.all([
          fetch(`/api/artworks/${id}`).then(r => r.json()),
          fetch('/api/user/profile').then(r => r.json()),
          fetch('/api/site/payment-info').then(r => r.json()),
        ])
        if (d?.error) {
          toast.error(d.error || 'Failed to load artwork')
          return
        }
        setForm({
          title: d.title, description: d.description, medium: d.medium,
          dimensions: d.dimensions || '', year: d.year ?? '', price: d.price,
          category: d.category, artStyle: d.artStyle || '',
          tags: d.tags ? JSON.parse(d.tags).join(', ') : '',
          imageUrl: d.imageUrl,
        })
        setListing({ featured: !!d.featured, featureRequested: !!d.featureRequested })
        if (prof?.freeFeatureUsed != null) setFreeFeatureUsed(!!prof.freeFeatureUsed)
        if (typeof prof?.featureCredits === 'number') setFeatureCredits(prof.featureCredits)
        if (prof?.isVerified != null) setIsVerified(!!prof.isVerified)
        if (typeof pay?.featurePricePaid === 'number') setFeaturePricePaid(pay.featurePricePaid)
      } catch {
        toast.error('Failed to load artwork')
      }
    })()
  }, [id])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (wantFeature && needSingleFeeAck && !paidFeatureAcknowledged) {
      toast.error('Buy a bundle on Featured plans, confirm the single-feature payment, or turn off the request.')
      return
    }
    setLoading(true)
    try {
      let imageUrl = form.imageUrl
      if (newImage) {
        const fd = new FormData()
        fd.append('file', newImage.file)
        fd.append('type', 'artwork')
        const upRes = await fetch('/api/upload', { method: 'POST', body: fd })
        if (!upRes.ok) throw new Error('Upload failed')
        imageUrl = (await upRes.json()).url
      }
      const tags = form.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
      const res = await fetch(`/api/artworks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          imageUrl,
          tags: tags.length ? tags : undefined,
          ...(canRequestFeature && wantFeature
            ? {
                featureRequested: true,
                ...(needSingleFeeAck ? { paidFeatureAcknowledged } : {}),
              }
            : {}),
        }),
      })
      if (!res.ok) throw new Error((await res.json()).error)
      toast.success('Artwork updated!')
      router.push('/dashboard/artworks')
    } catch (e: any) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const deleteArtwork = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/artworks/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || 'Delete failed')
      }
      toast.success('Artwork deleted')
      router.push('/dashboard/artworks')
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete')
    } finally { setLoading(false) }
  }

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f: any) => ({ ...f, [k]: e.target.value }))

  if (!form) return (
    <div className="flex items-center justify-center py-24">
      <Loader2 size={22} className="spin-anim" style={{ color: 'var(--gold)' }} />
    </div>
  )

  return (
    <div>
      <div className="page-hdr">
        <div><h1 className="page-ttl">Edit Artwork</h1></div>
        <div className="flex gap-2">
          <button onClick={() => setDelModal(true)} className="btn-danger text-sm"><Trash2 size={14} /> Delete</button>
          <Link href="/dashboard" className="btn-outline text-sm">Cancel</Link>
        </div>
      </div>

      <form onSubmit={submit} className="grid lg:grid-cols-2 gap-8">
        <div>
          <div className="field-label mb-2">Cover Image</div>
          <div className="drop-zone" onClick={() => fileRef.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) setNewImage({ file: f, preview: URL.createObjectURL(f) }) }}>
            {newImage ? (
              <Image src={newImage.preview} alt="" width={200} height={200} className="mx-auto rounded-xl object-cover max-h-48" />
            ) : form.imageUrl ? (
              <Image src={form.imageUrl} alt="" width={200} height={200} className="mx-auto rounded-xl object-cover max-h-48" />
            ) : (
              <Upload size={26} className="mx-auto mb-2" style={{ color: 'var(--text3)' }} />
            )}
            <p className="text-xs mt-2 text-center" style={{ color: 'var(--text3)' }}>Click or drop to replace</p>
            <input ref={fileRef} type="file" accept="image/*" className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) setNewImage({ file: f, preview: URL.createObjectURL(f) }) }} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="field-wrap"><label className="field-label">Title *</label><input required className="field" value={form.title} onChange={set('title')} /></div>
          <div className="field-wrap"><label className="field-label">Description *</label><textarea required className="field" rows={4} value={form.description} onChange={set('description')} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="field-wrap"><label className="field-label">Medium *</label><input required className="field" value={form.medium} onChange={set('medium')} /></div>
            <div className="field-wrap"><label className="field-label">Price (kyats) *</label><input required type="number" className="field" value={form.price} onChange={set('price')} /></div>
          </div>
          <div className="field-wrap">
            <label className="field-label">Category</label>
            <select className="field" value={form.category} onChange={set('category')}>
              {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div className="field-wrap"><label className="field-label">Tags</label><input className="field" value={form.tags} onChange={set('tags')} placeholder="tag1, tag2…" /></div>

          {listing?.featured && (
            <p className="text-xs rounded-xl border px-4 py-3" style={{ borderColor: 'var(--gold)', color: 'var(--text2)', background: 'rgba(184,146,74,0.06)' }}>
              <span className="font-medium" style={{ color: 'var(--ink)' }}>Featured listing</span>
              {' — '}This artwork is featured on the homepage. To change placement, contact support.
            </p>
          )}
          {listing && listing.featureRequested && !listing.featured && (
            <p className="text-xs rounded-xl border px-4 py-3" style={{ borderColor: 'var(--border)', color: 'var(--text2)' }}>
              <span className="font-medium" style={{ color: 'var(--ink)' }}>Feature request pending</span>
              {' — '}An admin will review your request. You cannot start another credit-based or free-slot request until this one is resolved.
            </p>
          )}

          {canRequestFeature && (
            <>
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
                    Verification is not required for your free feature.{' '}
                    <Link href="/dashboard/settings" className="underline font-medium" style={{ color: 'var(--gold-dk)' }}>
                      Verify in Settings
                    </Link>{' '}
                    for a profile badge.
                  </p>
                )}
                {freeFeatureUsed && (
                  <p>
                    {featureCredits > 0
                      ? 'Each approved feature request uses one bundle credit (no extra receipt for that request). Buy more on '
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
                        {' '}
                        <Link href="/dashboard/settings" className="underline font-medium" style={{ color: 'var(--gold-dk)' }}>
                          Verification
                        </Link>{' '}
                        recommended for trust (optional).
                      </>
                    ) : (
                      '.'
                    )}
                  </p>
                )}
              </div>

              <label className="flex items-start gap-3 cursor-pointer p-4 rounded-xl border-2 transition-all"
                style={{
                  borderColor: wantFeature ? 'var(--gold)' : 'var(--border)',
                  background: wantFeature ? 'rgba(184,146,74,0.04)' : 'white',
                }}>
                <input type="checkbox" checked={wantFeature}
                  onChange={e => {
                    const v = e.target.checked
                    setWantFeature(v)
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
                      : 'Uses your one lifetime free homepage feature slot (pending admin approval). Further placements require payment — same for all artists.'}
                  </p>
                  {wantFeature && needSingleFeeAck && (
                    <label className="flex items-start gap-2 mt-3 text-xs cursor-pointer" style={{ color: 'var(--text2)' }}>
                      <input type="checkbox" className="mt-0.5 shrink-0" checked={paidFeatureAcknowledged}
                        onChange={e => setPaidFeatureAcknowledged(e.target.checked)} />
                      <span>I paid the homepage feature fee to the platform ({featurePricePaid != null ? formatPrice(featurePricePaid) : '—'}) and I am requesting admin review.</span>
                    </label>
                  )}
                </div>
              </label>
            </>
          )}

          <button type="submit" disabled={loading} className="btn-gold w-full py-3">
            {loading ? <><Loader2 size={15} className="spin-anim" /> Saving…</> : 'Save Changes'}
          </button>
        </div>
      </form>

      {delModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center">
            <h3 className="font-semibold mb-2" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.15rem' }}>Delete Artwork?</h3>
            <p className="text-sm mb-5" style={{ color: 'var(--text2)' }}>This cannot be undone.</p>
            <div className="flex gap-3">
              <button className="btn-outline flex-1" onClick={() => setDelModal(false)}>Cancel</button>
              <button className="btn-danger flex-1" onClick={deleteArtwork} disabled={loading}>
                {loading ? <Loader2 size={14} className="spin-anim" /> : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
