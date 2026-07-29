'use client'
import { useState } from 'react'
import Image from 'next/image'
import ArtworkPreviewImage from '@/components/artwork/artwork-preview-image'
import ZoomableImageLightbox from '@/components/ui/zoomable-image-lightbox'
import { formatPrice, formatDate, formatDateTime } from '@/lib/utils'
import { orderPrimaryTitle } from '@/lib/order-display'
import { Check, X, DollarSign, ZoomIn, Loader2, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

const REJECT_TEMPLATES = [
  'Screenshot is blurry or unreadable.',
  'Incorrect amount — please send the exact order total.',
  'Reference number not found or already used.',
  'Payment not yet reflected — please wait 24 hours and resubmit.',
  'Wrong recipient — please use the admin QR code shown on the order page.',
]

export default function AdminPaymentsClient({ orders }: { orders: any[] }) {
  const router = useRouter()
  const [loading, setLoading]   = useState<string | null>(null)
  const [modal, setModal]       = useState<{ order: any; action: 'approve' | 'reject' | 'paid' } | null>(null)
  const [adminNote, setAdminNote] = useState('')
  const [verifiedAmt, setVerifiedAmt] = useState('')
  const [zoomImg, setZoomImg]   = useState<string | null>(null)
  const [payoutQrZoom, setPayoutQrZoom] = useState<string | null>(null)

  const pending  = orders.filter(o => o.payment?.status === 'PENDING')
  const readyPay = orders.filter(o => o.payment?.status === 'APPROVED' && o.status === 'APPROVED')
  const others   = orders.filter(o => !pending.includes(o) && !readyPay.includes(o))

  const act = async () => {
    if (!modal) return
    setLoading(modal.order.id)
    try {
      const res = await fetch(`/api/payments/${modal.order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: modal.action === 'paid' ? 'paid_to_artist' : modal.action,
          adminNote,
          ...(modal.action === 'approve' && verifiedAmt ? { verifiedAmount: parseFloat(verifiedAmt) } : {}),
        }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      if (data.mismatchWarning) toast.warning(data.mismatchWarning)
      toast.success('Done')
      router.refresh()
    } catch { toast.error('Failed') }
    finally { setModal(null); setAdminNote(''); setVerifiedAmt(''); setLoading(null) }
  }

  const Row = ({ o }: { o: any }) => {
    const mismatch = o.payment?.amountSent && o.payment?.verifiedAmount &&
      Math.abs(Number(o.payment.amountSent) - Number(o.payment.verifiedAmount)) > 1
    return (
      <tr className="tbl-tr">
        <td className="tbl-td">
          <div className="flex items-center gap-3">
            <div
              className="relative w-9 h-9 rounded-lg overflow-hidden border flex items-center justify-center shrink-0"
              style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}
            >
              {o.items?.[0]?.artwork?.imageUrl || o.artwork?.imageUrl
                ? <ArtworkPreviewImage src={o.items?.[0]?.artwork?.imageUrl || o.artwork.imageUrl} alt="" fill className="object-cover" sizes="36px" />
                : <span style={{ color: 'var(--text3)', fontSize: '0.7rem' }}>N/A</span>}
            </div>
            <div>
              <div className="text-sm font-medium" style={{ color: 'var(--ink)' }}>{orderPrimaryTitle(o)}</div>
              <div className="text-xs" style={{ color: 'var(--text3)' }}>{o.orderNumber}</div>
            </div>
          </div>
        </td>
        <td className="tbl-td">
          <div className="text-sm">{o.collector?.name}</div>
          <div className="text-xs" style={{ color: 'var(--text3)' }}>{o.collector?.email}</div>
        </td>
        <td className="tbl-td">
          <div className="text-sm font-medium">{formatPrice(o.amount)}</div>
          {o.payment?.amountSent && (
            <div className="text-xs flex items-center gap-1" style={{ color: mismatch ? '#dc2626' : 'var(--text3)' }}>
              {mismatch && <AlertTriangle size={10} />}
              Sent: {formatPrice(o.payment.amountSent)}
            </div>
          )}
        </td>
        <td className="tbl-td">
          {o.payment?.screenshotUrl ? (
            <button
              type="button"
              onClick={() => setZoomImg(o.payment.screenshotUrl)}
              className="relative w-10 h-10 rounded-lg overflow-hidden group border"
              style={{ borderColor: 'var(--border)' }}
              title="Zoom receipt"
            >
              <ArtworkPreviewImage src={o.payment.screenshotUrl} alt="Receipt" fill className="object-cover" sizes="40px" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity pointer-events-none">
                <ZoomIn size={12} className="text-white" />
              </div>
            </button>
          ) : <span className="text-xs" style={{ color: 'var(--text3)' }}>None</span>}
        </td>
        <td className="tbl-td">
          <span className={`status-${o.payment?.status}`}>{o.payment?.status}</span>
          {o.payment?.reviewedAt && (
            <div className="text-xs mt-1" style={{ color: 'var(--text3)' }}>
              {o.payment.reviewedBy} · {formatDate(o.payment.reviewedAt)}
            </div>
          )}
        </td>
        <td className="tbl-td">
          <div className="flex flex-col gap-1">
            {o.payment?.status === 'PENDING' && (
              <>
                <button
                  onClick={() => { setModal({ order: o, action: 'approve' }); setVerifiedAmt(String(o.payment?.amountSent || o.amount)) }}
                  className="btn-success text-xs py-1 px-2.5 w-full flex items-center justify-center gap-1">
                  <Check size={11} /> Approve
                </button>
                <button
                  onClick={() => { setModal({ order: o, action: 'reject' }); setAdminNote('') }}
                  className="btn-danger text-xs py-1 px-2.5 w-full flex items-center justify-center gap-1">
                  <X size={11} /> Reject
                </button>
              </>
            )}
            {o.status === 'APPROVED' && o.payment?.status === 'APPROVED' && (
              <button
                onClick={() => { setModal({ order: o, action: 'paid' }); setAdminNote('') }}
                disabled={loading === o.id}
                className="btn-gold text-xs py-1 px-2.5 w-full flex items-center justify-center gap-1">
                {loading === o.id ? <Loader2 size={11} className="spin-anim" /> : <><DollarSign size={11} /> Pay Artist</>}
              </button>
            )}
            {o.payment?.adminNote && (
              <p className="text-xs italic" style={{ color: 'var(--text3)' }}>{o.payment.adminNote}</p>
            )}
          </div>
        </td>
      </tr>
    )
  }

  const Head = () => (
    <thead>
      <tr>
        <th className="tbl-th">Artwork</th>
        <th className="tbl-th">Buyer</th>
        <th className="tbl-th">Amount</th>
        <th className="tbl-th">Receipt</th>
        <th className="tbl-th">Status</th>
        <th className="tbl-th">Actions</th>
      </tr>
    </thead>
  )

  return (
    <div>
      <div className="page-hdr">
        <h1 className="page-ttl">Payments</h1>
      </div>

      {pending.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={15} className="text-amber-600" />
            <h2 className="font-semibold text-sm text-amber-700">Awaiting Review ({pending.length})</h2>
          </div>
          <div className="tbl-wrap">
            <div className="overflow-x-auto"><table className="tbl"><Head /><tbody>{pending.map(o => <Row key={o.id} o={o} />)}</tbody></table></div>
          </div>
        </div>
      )}

      {readyPay.length > 0 && (
        <div className="mb-8">
          <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <DollarSign size={14} style={{ color: 'var(--gold)' }} /> Ready to Pay Artist ({readyPay.length})
          </h2>
          <div className="tbl-wrap">
            <div className="overflow-x-auto"><table className="tbl"><Head /><tbody>{readyPay.map(o => <Row key={o.id} o={o} />)}</tbody></table></div>
          </div>
        </div>
      )}

      <h2 className="font-semibold text-sm mb-3">All Payments</h2>
      <div className="tbl-wrap">
        <div className="overflow-x-auto"><table className="tbl"><Head /><tbody>{others.map(o => <Row key={o.id} o={o} />)}</tbody></table></div>
      </div>

      {/* Action modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card w-full max-w-md p-6">
            <h3 className="h4 mb-1">
              {modal.action === 'approve' ? 'Approve Payment' : modal.action === 'reject' ? 'Reject Payment' : 'Pay Artist'}
            </h3>
            <p className="muted text-xs mb-5">{modal.order.orderNumber} — {formatPrice(modal.order.amount)}</p>

            {modal.action === 'approve' && (
              <div className="field-wrap mb-4">
                <label className="field-label">Verified Amount (what you see on receipt)</label>
                <input type="number" step="1" className="field" value={verifiedAmt}
                  onChange={e => setVerifiedAmt(e.target.value)} />
                {verifiedAmt && Math.abs(parseFloat(verifiedAmt) - Number(modal.order.amount)) > 1 && (
                  <div className="alert-warn mt-2 text-xs">
                    <AlertTriangle size={12} className="shrink-0" />
                    Amount mismatch. Order total is {formatPrice(modal.order.amount)}.
                  </div>
                )}
              </div>
            )}

            {modal.action === 'paid' && (
              <div className="mb-5 space-y-4">
                <p className="text-xs" style={{ color: 'var(--text2)' }}>
                  For multi-item orders, pay <strong>each artist</strong> their share (shown below), then mark paid once. Combined 85% pool:{' '}
                  <strong>{formatPrice(modal.order.artistPayout)}</strong>.
                </p>
                {(modal.order.items?.length > 0
                  ? (() => {
                      const m = new Map<
                        string,
                        { name: string; payout: number; qr: string | null; method: string | null; details: string | null }
                      >()
                      for (const it of modal.order.items) {
                        const a = it.artwork.artist
                        const cur = m.get(a.id) || {
                          name: a.name || 'Artist',
                          payout: 0,
                          qr: a.payoutQrCode,
                          method: a.payoutMethod,
                          details: a.payoutDetails,
                        }
                        cur.payout += Number(it.lineArtistPayout)
                        m.set(a.id, cur)
                      }
                      return [...m.entries()]
                    })()
                  : modal.order.artwork?.artist
                    ? [
                        [
                          modal.order.artwork.artist.id,
                          {
                            name: modal.order.artwork.artist.name || 'Artist',
                            payout: Number(modal.order.artistPayout),
                            qr: modal.order.artwork.artist.payoutQrCode,
                            method: modal.order.artwork.artist.payoutMethod,
                            details: modal.order.artwork.artist.payoutDetails,
                          },
                        ],
                      ]
                    : []
                ).map(([aid, r]) => (
                  <div key={aid} className="border rounded-xl p-3 text-xs space-y-2" style={{ borderColor: 'var(--border)' }}>
                    <div>
                      <strong style={{ color: 'var(--ink)' }}>{r.name}</strong> — send{' '}
                      <strong style={{ color: 'var(--gold-dk)' }}>{formatPrice(r.payout)}</strong>
                    </div>
                    {r.qr ? (
                      <div className="flex gap-3 flex-wrap items-start">
                        <button
                          type="button"
                          className="relative w-36 h-36 rounded-xl border overflow-hidden shrink-0 bg-white cursor-zoom-in"
                          style={{ borderColor: 'var(--border)' }}
                          title="Tap to zoom payout QR"
                          onClick={() => setPayoutQrZoom(r.qr)}
                        >
                          <Image
                            src={r.qr}
                            alt="Artist payout QR"
                            fill
                            className="object-contain p-1 pointer-events-none"
                            unoptimized={r.qr.startsWith('/')}
                          />
                        </button>
                        <div className="text-xs space-y-1" style={{ color: 'var(--text2)' }}>
                          {r.method && <div>Method: {r.method}</div>}
                          {r.details && <div className="whitespace-pre-wrap">{r.details}</div>}
                        </div>
                      </div>
                    ) : (
                      <div className="alert-warn text-xs">No payout QR — use profile / contact.</div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {modal.action === 'reject' && (
              <div className="mb-4">
                <div className="field-label mb-2">Quick Reason</div>
                <div className="space-y-1.5 mb-3">
                  {REJECT_TEMPLATES.map(t => (
                    <button key={t} type="button" onClick={() => setAdminNote(t)}
                      className="w-full text-left text-xs px-3 py-2 rounded-lg border transition-all"
                      style={{
                        borderColor: adminNote === t ? 'var(--ink)' : 'var(--border)',
                        background:  adminNote === t ? 'var(--muted)' : 'white',
                        color:       adminNote === t ? 'var(--ink)' : 'var(--text2)',
                      }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="field-wrap mb-5">
              <label className="field-label">Admin Note {modal.action !== 'reject' ? '(optional)' : ''}</label>
              <textarea className="field" rows={2} value={adminNote} onChange={e => setAdminNote(e.target.value)}
                placeholder="Additional notes…" />
            </div>

            <div className="flex gap-2">
              <button className="btn-outline flex-1" onClick={() => { setModal(null); setAdminNote(''); setVerifiedAmt('') }}>Cancel</button>
              <button
                className={modal.action === 'approve' ? 'btn-success flex-1' : modal.action === 'reject' ? 'btn-danger flex-1' : 'btn-gold flex-1'}
                onClick={act} disabled={!!loading}>
                {loading
                  ? <Loader2 size={14} className="spin-anim" />
                  : modal.action === 'approve' ? 'Approve & Notify'
                    : modal.action === 'reject' ? 'Reject & Notify'
                    : 'Mark Paid to Artist'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ZoomableImageLightbox
        src={zoomImg}
        alt="Payment receipt screenshot"
        open={!!zoomImg}
        onClose={() => setZoomImg(null)}
        local={!!zoomImg?.startsWith('/')}
      />
      <ZoomableImageLightbox
        src={payoutQrZoom}
        alt="Artist payout QR"
        open={!!payoutQrZoom}
        onClose={() => setPayoutQrZoom(null)}
        local={!!payoutQrZoom?.startsWith('/')}
      />
    </div>
  )
}
