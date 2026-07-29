'use client'
import { useState } from 'react'
import Image from 'next/image'
import { formatPrice, formatDate, formatDateTime } from '@/lib/utils'
import { orderPrimaryTitle } from '@/lib/order-display'
import QrPaymentModal from '@/components/payment/qr-payment-modal'
import { ChevronDown, CreditCard, Package, Palette, Phone, Truck, ClipboardList, CheckCircle2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import ArtistShipmentForm from '@/components/dashboard/artist-shipment-form'

function orderThumb(order: any, isArtist: boolean, userId: string) {
  if (isArtist && order.items?.length) {
    const mine = order.items.find((i: any) => i.artwork?.artist?.id === userId || i.artwork?.artistId === userId)
    if (mine?.artwork?.imageUrl) return mine.artwork.imageUrl
  }
  return order.items?.[0]?.artwork?.imageUrl || order.artwork?.imageUrl
}

export default function OrdersClient({
  orders,
  isArtist,
  userId,
}: {
  orders: any[]
  isArtist: boolean
  userId: string
}) {
  const [payOrder, setPayOrder] = useState<any>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const router = useRouter()

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">Orders</h1>
          <p className="page-sub">{orders.length} total</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="card p-16 text-center">
          <Package size={32} className="mx-auto mb-3" style={{ opacity: 0.15 }} />
          <p className="muted text-sm">No orders yet</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {orders.map((order) => {
            const title = orderPrimaryTitle(order)
            const thumb = orderThumb(order, isArtist, userId)
            const artistLines =
              isArtist && order.items?.length > 0
                ? order.items.filter((it: any) => it.artwork?.artist?.id === userId || it.artwork?.artistId === userId)
                : []
            const legacyArtistLine =
              isArtist && (!order.items || order.items.length === 0) && order.artwork?.artist?.id === userId ? true : false

            const myPayout =
              isArtist && artistLines.length > 0
                ? artistLines.reduce((s: number, it: any) => s + Number(it.lineArtistPayout), 0)
                : isArtist
                  ? Number(order.artistPayout)
                  : 0

            return (
              <div key={order.id} className="card overflow-hidden">
                <div className="p-4 flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border flex items-center justify-center"
                    style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}
                  >
                    {thumb ? (
                      <Image src={thumb} alt="" width={44} height={44} className="w-full h-full object-cover" />
                    ) : (
                      <Palette size={16} style={{ color: 'var(--text3)' }} />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{title}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>
                      {order.orderNumber} · {formatDate(order.createdAt)}
                      {isArtist && <> · {order.collector?.name}</>}
                      {order.items?.length > 1 && (
                        <span className="ml-1 font-medium" style={{ color: 'var(--gold-dk)' }}>
                          · {order.items.length} items
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                    <span className={`status-${order.status}`}>{order.status.replace(/_/g, ' ')}</span>
                    <span className="font-semibold text-sm">{formatPrice(order.amount)}</span>
                    {!isArtist && order.status === 'PENDING_PAYMENT' && (
                      <button className="btn-gold text-xs py-1.5 px-3" onClick={() => setPayOrder(order)}>
                        <CreditCard size={12} /> Pay Now
                      </button>
                    )}
                    <button
                      className="btn-icon shrink-0"
                      onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                    >
                      <ChevronDown size={15} className={`transition-transform ${expanded === order.id ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>

                {expanded === order.id && (
                  <div
                    className="border-t p-5 grid md:grid-cols-2 gap-5 text-sm"
                    style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}
                  >
                    <div>
                      <div className="field-label mb-2">Order Details</div>
                      <div className="space-y-1.5 text-xs" style={{ color: 'var(--text2)' }}>
                        {!isArtist && order.items?.length > 0 && (
                          <ul className="list-disc pl-4 space-y-1 mb-2">
                            {order.items.map((it: any) => (
                              <li key={it.id}>
                                <strong style={{ color: 'var(--ink)' }}>{it.artwork?.title}</strong> —{' '}
                                {it.artwork?.artist?.name} — {formatPrice(Number(it.lineAmount))}
                              </li>
                            ))}
                          </ul>
                        )}
                        {!isArtist && (!order.items || order.items.length === 0) && (
                          <div>
                            Artist: <strong style={{ color: 'var(--ink)' }}>{order.artwork?.artist?.name}</strong>
                          </div>
                        )}
                        <div>
                          Total: <strong style={{ color: 'var(--ink)' }}>{formatPrice(order.amount)}</strong>
                        </div>
                        {isArtist && (
                          <div>
                            Your payout (this order):{' '}
                            <strong style={{ color: 'var(--gold-dk)' }}>{formatPrice(myPayout)}</strong>
                          </div>
                        )}
                        {order.items?.length === 0 && order.trackingNumber && (
                          <div className="flex items-center gap-1">
                            <Truck size={11} /> {order.shippingCarrier}: <strong>{order.trackingNumber}</strong>
                          </div>
                        )}
                      </div>
                    </div>

                    {order.shippingName && (
                      <div>
                        <div className="field-label mb-2">Shipping</div>
                        <div className="space-y-1 text-xs" style={{ color: 'var(--text2)' }}>
                          <div className="font-medium" style={{ color: 'var(--ink)' }}>
                            {order.shippingName}
                          </div>
                          <div>{order.shippingAddress}</div>
                          <div>
                            {order.shippingCity}, {order.shippingCountry}
                          </div>
                          {order.shippingPhone && (
                            <div className="flex items-center gap-1">
                              <Phone size={10} /> {order.shippingPhone}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {order.payment && (
                      <div className="md:col-span-2">
                        <div className="field-label mb-2">Payment</div>
                        <div className="flex items-center gap-2 flex-wrap text-xs">
                          <span className={`status-${order.payment.status}`}>{order.payment.status}</span>
                          {order.payment.paymentMethod && (
                            <span style={{ color: 'var(--text2)' }}>via {order.payment.paymentMethod}</span>
                          )}
                          {order.payment.referenceNumber && (
                            <span className="font-mono" style={{ color: 'var(--text2)' }}>
                              Ref: {order.payment.referenceNumber}
                            </span>
                          )}
                          {order.payment.adminNote && (
                            <span className="italic" style={{ color: 'var(--text2)' }}>
                              Note: {order.payment.adminNote}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {!isArtist && order.deliveryProofUrl && order.items?.length === 0 && (
                      <div className="md:col-span-2 rounded-xl border p-4" style={{ borderColor: 'var(--border)', background: 'white' }}>
                        <div className="field-label mb-2">Artist delivery photo</div>
                        <div
                          className="relative w-full max-w-xs aspect-video rounded-lg overflow-hidden border bg-gray-50"
                          style={{ borderColor: 'var(--border)' }}
                        >
                          <Image src={order.deliveryProofUrl} alt="Delivery proof" fill className="object-contain" />
                        </div>
                      </div>
                    )}

                    {isArtist &&
                      artistLines.map((line: any) => (
                        <ArtistShipmentForm key={line.id} order={order} line={line} />
                      ))}

                    {isArtist && legacyArtistLine && (order.status === 'APPROVED' || order.status === 'PAID_TO_ARTIST') && (
                      <ArtistShipmentForm order={order} />
                    )}

                    {!isArtist && order.status === 'PAID_TO_ARTIST' && !order.deliveryProofUrl && order.items?.length === 0 && (
                      <div className="md:col-span-2 rounded-xl border p-4" style={{ borderColor: 'var(--border)', background: 'white' }}>
                        <div className="field-label mb-2">Delivery</div>
                        <p className="text-xs flex items-center gap-1" style={{ color: 'var(--text2)' }}>
                          <CheckCircle2 size={12} /> Waiting for the artist to upload shipping details and delivery screenshot.
                        </p>
                      </div>
                    )}

                    {!isArtist && order.items?.length > 0 && (
                      <div className="md:col-span-2 rounded-xl border p-4 text-xs" style={{ borderColor: 'var(--border)', background: 'white' }}>
                        <div className="field-label mb-2">Per-artist shipping</div>
                        <p style={{ color: 'var(--text2)' }}>
                          Each artist uploads tracking and proof for their painting(s) in this order. You will see updates here when
                          they ship.
                        </p>
                      </div>
                    )}

                    {order.auditLogs?.length > 0 && (
                      <div className="md:col-span-2">
                        <div className="field-label mb-2 flex items-center gap-1">
                          <ClipboardList size={11} /> Activity Log
                        </div>
                        <div className="space-y-1.5">
                          {order.auditLogs.map((log: any) => (
                            <div key={log.id} className="flex items-start gap-2 text-xs">
                              <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: 'var(--gold)' }} />
                              <div style={{ color: 'var(--text2)' }}>
                                <span className="font-medium" style={{ color: 'var(--ink)' }}>
                                  {log.action}
                                </span>{' '}
                                by {log.actor} · {formatDateTime(log.createdAt)}
                                {log.note && <div className="mt-0.5 italic">{log.note}</div>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {payOrder && <QrPaymentModal order={payOrder} onClose={() => setPayOrder(null)} onSuccess={() => router.refresh()} />}
    </div>
  )
}
