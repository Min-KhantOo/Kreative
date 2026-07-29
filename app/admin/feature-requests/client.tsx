'use client'
import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { formatDate, formatPrice } from '@/lib/utils'
import { CheckCircle, XCircle, Loader2, Star, ShieldCheck, Palette } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function FeatureRequestsClient({ artworks }: { artworks: any[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)
  const [modal, setModal]     = useState<{ artwork: any; action: 'approve' | 'reject' } | null>(null)
  const [note, setNote]       = useState('')
  const [paidFeatureVerified, setPaidFeatureVerified] = useState(false)

  const act = async () => {
    if (!modal) return
    setLoading(modal.artwork.id)
    const res = await fetch('/api/admin/feature-requests', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        artworkId: modal.artwork.id,
        approve: modal.action === 'approve',
        note,
        ...(modal.action === 'approve' && modal.artwork.featureIsPaid && !modal.artwork.featureUsesCredit
          ? { paidFeatureVerified }
          : {}),
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) {
      toast.success(modal.action === 'approve' ? 'Artwork featured!' : 'Request declined')
      router.refresh()
    } else toast.error(data.error || 'Failed')
    setModal(null); setNote(''); setPaidFeatureVerified(false); setLoading(null)
  }

  const pending = artworks.filter(a => a.featureRequested && !a.featured)

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">Feature Requests</h1>
          <p className="page-sub">{pending.length} pending</p>
        </div>
      </div>

      {pending.length === 0 ? (
        <div className="card p-14 text-center mb-8">
          <Star size={30} className="mx-auto mb-3" style={{ opacity: 0.15 }} />
          <p className="muted text-sm">No pending requests</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5 mb-10">
          {pending.map(a => (
            <div key={a.id} className="card overflow-hidden">
              <div className="relative h-44 bg-gray-100">
                {a.imageUrl
                  ? <Image src={a.imageUrl} alt={a.title} fill className="object-cover" />
                  : <div className="w-full h-full flex items-center justify-center">
                      <Palette size={28} style={{ color: 'var(--border)' }} />
                    </div>}
                <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                  <span className="badge-amber text-xs">Requested</span>
                  {a.featureUsesCredit ? (
                    <span className="badge-gray text-xs bg-amber-50 text-amber-900 border border-amber-200">Bundle credit</span>
                  ) : a.featureIsPaid ? (
                    <span className="badge-gray text-xs bg-white/90">Paid placement</span>
                  ) : (
                    <span className="badge-gray text-xs bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Free (one per artist)
                    </span>
                  )}
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-semibold text-sm" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.05rem' }}>{a.title}</h3>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Link href={`/profile/${a.artist.id}`} className="text-xs hover:underline flex items-center gap-1"
                        style={{ color: 'var(--text2)' }}>
                        {a.artist.name}
                        {a.artist.isVerified && <ShieldCheck size={10} className="text-blue-500" />}
                      </Link>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-semibold text-sm" style={{ color: 'var(--gold-dk)' }}>{formatPrice(a.price)}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>{a.category?.replace(/_/g, ' ')}</div>
                  </div>
                </div>
                <p className="text-xs leading-relaxed mb-4 line-clamp-2" style={{ color: 'var(--text2)' }}>{a.description}</p>
                <div className="flex gap-2">
                  <Link href={`/artwork/${a.id}`} target="_blank" className="btn-outline text-xs py-1.5 flex-1 text-center">Preview</Link>
                  <button onClick={() => {
                    setModal({ artwork: a, action: 'approve' })
                    setNote('Congratulations! Your artwork will appear on the Exhibitions page.')
                    setPaidFeatureVerified(false)
                  }}
                    className="btn-success text-xs py-1.5 flex-1 flex items-center justify-center gap-1">
                    <CheckCircle size={12} /> Approve
                  </button>
                  <button onClick={() => { setModal({ artwork: a, action: 'reject' }); setNote(''); setPaidFeatureVerified(false) }}
                    className="btn-danger text-xs py-1.5 flex-1 flex items-center justify-center gap-1">
                    <XCircle size={12} /> Decline
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card w-full max-w-sm p-6">
            <h3 className="h4 mb-1">
              {modal.action === 'approve' ? 'Approve Feature Request' : 'Decline Feature Request'}
            </h3>
            <p className="muted text-xs mb-5">{modal.artwork.title}</p>
            {modal.action === 'approve' && modal.artwork.featureIsPaid && !modal.artwork.featureUsesCredit && (
              <label className="flex items-start gap-2 text-xs mb-4 cursor-pointer" style={{ color: 'var(--text2)' }}>
                <input
                  type="checkbox"
                  className="mt-0.5"
                  checked={paidFeatureVerified}
                  onChange={e => setPaidFeatureVerified(e.target.checked)}
                />
                <span>
                  I confirm the artist paid the <strong style={{ color: 'var(--ink)' }}>paid homepage feature</strong> fee
                  (check Site Settings for the current price).
                </span>
              </label>
            )}
            <div className="field-wrap mb-5">
              <label className="field-label">Note to Artist</label>
              <textarea className="field" rows={3} value={note} onChange={e => setNote(e.target.value)}
                placeholder={modal.action === 'approve' ? 'Congratulations message…' : 'Reason for declining…'} />
            </div>
            <div className="flex gap-2">
              <button className="btn-outline flex-1" onClick={() => { setModal(null); setPaidFeatureVerified(false) }}>Cancel</button>
              <button
                className={modal.action === 'approve' ? 'btn-success flex-1' : 'btn-danger flex-1'}
                onClick={act}
                disabled={
                  !!loading ||
                  (modal.action === 'approve' &&
                    modal.artwork.featureIsPaid &&
                    !modal.artwork.featureUsesCredit &&
                    !paidFeatureVerified)
                }>
                {loading ? <Loader2 size={14} className="spin-anim" /> : modal.action === 'approve' ? 'Approve' : 'Decline'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
