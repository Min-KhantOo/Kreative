'use client'
import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { formatPrice, formatDate, formatDateTime } from '@/lib/utils'
import { orderPrimaryTitle } from '@/lib/order-display'
import { Truck, ChevronDown, CheckCircle2, XCircle, Loader2, ClipboardList, Palette } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function AdminOrdersClient({ orders }: { orders: any[] }) {
  const router = useRouter()
  const [expanded, setExpanded] = useState<string | null>(null)
  const [loading, setLoading]   = useState<string | null>(null)

  const updateOrder = async (id: string, body: any) => {
    setLoading(id)
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.ok) { toast.success('Order updated'); router.refresh() }
    else { const d = await res.json(); toast.error(d.error || 'Failed') }
    setLoading(null)
  }

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">All Orders</h1>
          <p className="page-sub">{orders.length} total</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {orders.map(o => (
          <div key={o.id} className="card overflow-hidden">
            {/* Row */}
            <div className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden border shrink-0 flex items-center justify-center"
                style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}>
                {(o.items?.[0]?.artwork?.imageUrl || o.artwork?.imageUrl)
                  ? <Image src={o.items?.[0]?.artwork?.imageUrl || o.artwork?.imageUrl} alt="" width={40} height={40} className="w-full h-full object-cover" />
                  : <Palette size={15} style={{ color: 'var(--text3)' }} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">{orderPrimaryTitle(o)}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>
                  {o.orderNumber} · {o.collector?.name} · {formatDate(o.createdAt)}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                <span className={`status-${o.status}`}>{o.status.replace(/_/g, ' ')}</span>
                <span className="font-semibold text-sm">{formatPrice(o.amount)}</span>
                <button className="btn-icon"
                  onClick={() => setExpanded(expanded === o.id ? null : o.id)}>
                  <ChevronDown size={15}
                    className={`transition-transform ${expanded === o.id ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>

            {/* Expanded */}
            {expanded === o.id && (
              <div className="border-t p-5 grid md:grid-cols-3 gap-5 text-sm"
                style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}>
                {/* Shipping */}
                <div>
                  <div className="field-label mb-2">Shipping Details</div>
                  <div className="space-y-1 text-xs" style={{ color: 'var(--text2)' }}>
                    <div className="font-medium" style={{ color: 'var(--ink)' }}>{o.shippingName}</div>
                    <div>{o.shippingAddress}</div>
                    <div>{o.shippingCity}, {o.shippingCountry}</div>
                    {o.shippingPhone && <div>{o.shippingPhone}</div>}
                    {o.shippingEmail && <div>{o.shippingEmail}</div>}
                  </div>
                </div>

                {/* Financials */}
                <div>
                  <div className="field-label mb-2">Financials</div>
                  <div className="space-y-1 text-xs" style={{ color: 'var(--text2)' }}>
                    <div>Order Total: <strong style={{ color: 'var(--ink)' }}>{formatPrice(o.amount)}</strong></div>
                    <div>Platform Fee (15%): {formatPrice(o.platformFee)}</div>
                    <div>Artist Payout (85%): <strong style={{ color: 'var(--gold-dk)' }}>{formatPrice(o.artistPayout)}</strong></div>
                  </div>
                </div>

                {/* Tracking (artist-maintained) */}
                <div>
                  <div className="field-label mb-2 flex items-center gap-1">
                    <Truck size={11} /> Shipment (artist)
                  </div>
                  {o.trackingNumber ? (
                    <div className="text-xs space-y-1" style={{ color: 'var(--text2)' }}>
                      <div><strong>Carrier:</strong> {o.shippingCarrier}</div>
                      <div><strong>Number:</strong> {o.trackingNumber}</div>
                      {o.deliveryProofUrl && (
                        <div className="mt-2 relative w-20 h-20 rounded-lg border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
                          <Image src={o.deliveryProofUrl} alt="Delivery proof" fill className="object-cover" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs" style={{ color: 'var(--text3)' }}>Artist adds tracking from their dashboard after payment is approved.</p>
                  )}
                </div>

                {/* Audit log */}
                {o.auditLogs?.length > 0 && (
                  <div className="md:col-span-3">
                    <div className="field-label mb-2 flex items-center gap-1">
                      <ClipboardList size={11} /> Audit Log
                    </div>
                    <div className="space-y-1.5">
                      {o.auditLogs.map((log: any) => (
                        <div key={log.id} className="flex items-start gap-2 text-xs">
                          <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: 'var(--gold)' }} />
                          <div style={{ color: 'var(--text2)' }}>
                            <span className="font-medium" style={{ color: 'var(--ink)' }}>{log.action}</span>
                            {' '}by {log.actor} · {formatDateTime(log.createdAt)}
                            {log.note && <span className="italic"> — {log.note}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="md:col-span-3 flex gap-2 flex-wrap flex-col">
                  {o.status === 'PAID_TO_ARTIST' && !o.deliveryProofUrl && (
                    <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                      Waiting for artist delivery screenshot. The sale can complete as soon as payout and proof are recorded.
                    </p>
                  )}
                  {o.status === 'PAID_TO_ARTIST' && (
                    <button
                      onClick={() => updateOrder(o.id, { status: 'COMPLETED' })}
                      disabled={loading === o.id || !o.deliveryProofUrl}
                      className="btn-primary text-xs py-1.5 w-fit disabled:opacity-50 disabled:cursor-not-allowed"
                      title={!o.deliveryProofUrl ? 'Need artist delivery proof' : undefined}
                    >
                      {loading === o.id ? <Loader2 size={12} className="spin-anim" /> : <><CheckCircle2 size={12} /> Mark Completed</>}
                    </button>
                  )}
                  {!['COMPLETED', 'CANCELLED'].includes(o.status) && (
                    <button onClick={() => updateOrder(o.id, { status: 'CANCELLED' })}
                      disabled={loading === o.id}
                      className="btn-danger text-xs py-1.5">
                      {loading === o.id ? <Loader2 size={12} className="spin-anim" /> : <><XCircle size={12} /> Cancel</>}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

    </div>
  )
}
