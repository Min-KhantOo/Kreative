'use client'
import { useState, useRef, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  ShoppingBag,
  X,
  Loader2,
  MapPin,
  Info,
  Check,
  Upload,
  QrCode,
  ZoomIn,
  Shield,
  AlertCircle,
  Clock,
} from 'lucide-react'
import { toast } from 'sonner'
import Image from 'next/image'
import { formatPrice } from '@/lib/utils'
import ZoomableImageLightbox from '@/components/ui/zoomable-image-lightbox'

type PayInfo = {
  adminPaymentQr: string | null
  adminPaymentMethod: string | null
  adminPaymentName: string | null
  adminPaymentNumber: string | null
}

type PlacedOrder = {
  id: string
  orderNumber: string
  amount: number
}

export default function BuyButton({ artwork }: { artwork: any }) {
  const { data: session } = useSession()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [loading, setLoading] = useState(false)
  const [addingCart, setAddingCart] = useState(false)

  const [form, setForm] = useState({
    name: '', email: '', address: '', city: '', country: 'Myanmar', phone: '', notes: '',
  })

  const [order, setOrder] = useState<PlacedOrder | null>(null)
  const [payInfo, setPayInfo] = useState<PayInfo | null>(null)
  const [method, setMethod] = useState('KBZPay')
  const [reference, setReference] = useState('')
  const [amountSent, setAmountSent] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [zoomed, setZoomed] = useState(false)
  const [drag, setDrag] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (step !== 2 || !order) return
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch('/api/site/payment-info')
        const data = await res.json()
        if (!cancelled && res.ok) {
          setPayInfo(data)
          if (data.adminPaymentMethod) setMethod(data.adminPaymentMethod)
          setAmountSent(String(order.amount))
        }
      } catch {
        /* ignore */
      }
    })()
    return () => { cancelled = true }
  }, [step, order])

  if (artwork.status !== 'AVAILABLE') {
    return (
      <button disabled className="btn-outline w-full py-3 opacity-50 cursor-not-allowed">
        {artwork.status === 'SOLD' ? 'Sold' : 'Reserved'}
      </button>
    )
  }

  const resetAndClose = () => {
    setOpen(false)
    setStep(1)
    setOrder(null)
    setFile(null)
    setPreview('')
    setReference('')
  }

  const openModal = () => {
    if (!session) {
      router.push('/login')
      return
    }
    setForm((f) => ({ ...f, name: session.user.name || '', email: session.user.email || '' }))
    setStep(1)
    setOrder(null)
    setFile(null)
    setPreview('')
    setOpen(true)
  }

  const addToCart = async () => {
    if (!session) {
      router.push('/login')
      return
    }
    if (session.user.role !== 'COLLECTOR') {
      toast.error('Switch to a collector account to use the cart.')
      return
    }
    setAddingCart(true)
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ artworkId: artwork.id }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(typeof data.error === 'string' ? data.error : 'Could not add to cart')
        return
      }
      toast.success('Added to cart')
      router.refresh()
    } catch {
      toast.error('Could not add to cart')
    } finally {
      setAddingCart(false)
    }
  }

  const submitShipping = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artworkId: artwork.id,
          shippingName: form.name,
          shippingEmail: form.email,
          shippingAddress: form.address,
          shippingCity: form.city,
          shippingCountry: form.country,
          shippingPhone: form.phone || undefined,
          notes: form.notes || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.code === 'SESSION_STALE') {
          toast.error(data.error || 'Please sign in again.')
          await signOut({ callbackUrl: '/login' })
          return
        }
        toast.error(typeof data.error === 'string' ? data.error : 'Could not place order')
        return
      }
      setOrder({ id: data.id, orderNumber: data.orderNumber, amount: Number(data.amount) })
      setStep(2)
      toast.success('Order created — now pay to the platform QR.')
    } catch {
      toast.error('Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  const handleFile = (f: File) => {
    if (!f.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const submitPayment = async () => {
    if (!order) return
    if (!file) {
      toast.error('Attach your payment screenshot')
      return
    }
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('screenshot', file)
      fd.append('paymentMethod', method)
      fd.append('referenceNumber', reference)
      fd.append('amountSent', amountSent)
      const res = await fetch(`/api/payments/${order.id}`, { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Submission failed')
        return
      }
      setStep(3)
    } catch {
      toast.error('Submission failed')
    } finally {
      setLoading(false)
    }
  }

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-2 w-full">
        <button onClick={openModal} className="btn-gold-lg flex-1 py-3">
          <ShoppingBag size={17} /> Buy Now — {formatPrice(artwork.price)}
        </button>
        {session?.user?.role === 'COLLECTOR' && (
          <button type="button" onClick={addToCart} disabled={addingCart} className="btn-outline flex-1 py-3">
            {addingCart ? <Loader2 size={16} className="spin-anim mx-auto" /> : 'Add to cart'}
          </button>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-3 sm:p-4">
          <div
            className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
            style={{ maxHeight: '95vh', overflowY: 'auto' }}
          >
            <div
              className="px-6 py-4 border-b flex items-center justify-between"
              style={{ borderColor: 'var(--border)' }}
            >
              <div>
                <h3
                  className="font-semibold"
                  style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.15rem', color: 'var(--ink)' }}
                >
                  {step === 1 && '1 · Shipping details'}
                  {step === 2 && '2 · Pay platform (admin QR)'}
                  {step === 3 && '3 · Awaiting confirmation'}
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>
                  {artwork.title} — {formatPrice(artwork.price)}
                  {order && (
                    <>
                      {' '}
                      · <span className="font-mono">{order.orderNumber}</span>
                    </>
                  )}
                </p>
              </div>
              <button type="button" className="btn-icon" onClick={resetAndClose}>
                <X size={17} />
              </button>
            </div>

            {/* Step indicator */}
            <div
              className="px-6 py-3 flex flex-wrap items-center justify-center gap-2 border-b text-xs"
              style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}
            >
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full"
                  style={{
                    background: step === n ? 'var(--ink)' : step > n ? 'rgba(0,0,0,0.06)' : 'transparent',
                    color: step === n ? 'white' : step > n ? 'var(--ink)' : 'var(--text3)',
                    fontWeight: step >= n ? 600 : 400,
                  }}
                >
                  {step > n ? <Check size={10} /> : <span className="opacity-80">{n}.</span>}
                  {n === 1 && 'Shipping'}
                  {n === 2 && 'Pay (QR)'}
                  {n === 3 && 'Confirm wait'}
                </span>
              ))}
            </div>

            {/* Step 1 */}
            {step === 1 && (
              <form onSubmit={submitShipping} className="p-6 space-y-4">
                <div className="rounded-xl p-4 text-xs border" style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}>
                  <div className="flex items-start gap-2">
                    <Info size={12} className="mt-0.5 shrink-0" style={{ color: 'var(--gold)' }} />
                    <div style={{ color: 'var(--text2)' }}>
                      Next you will pay Kreative using the <strong>admin QR code</strong> (not the artist), then upload your receipt.
                      Platform fee 15% · artist receives 85%.
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="field-wrap">
                    <label className="field-label">Full Name *</label>
                    <input required className="field text-sm" value={form.name} onChange={set('name')} />
                  </div>
                  <div className="field-wrap">
                    <label className="field-label">Email *</label>
                    <input required type="email" className="field text-sm" value={form.email} onChange={set('email')} />
                  </div>
                </div>

                <div className="field-wrap">
                  <label className="field-label flex items-center gap-1">
                    <MapPin size={11} /> Delivery Address *
                  </label>
                  <input
                    required
                    className="field text-sm"
                    value={form.address}
                    onChange={set('address')}
                    placeholder="Street address, township…"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="field-wrap">
                    <label className="field-label">City *</label>
                    <input
                      required
                      className="field text-sm"
                      value={form.city}
                      onChange={set('city')}
                      placeholder="Yangon"
                    />
                  </div>
                  <div className="field-wrap">
                    <label className="field-label">Phone</label>
                    <input className="field text-sm" type="tel" value={form.phone} onChange={set('phone')} placeholder="+95 9…" />
                  </div>
                </div>

                <div className="field-wrap">
                  <label className="field-label">Special Instructions</label>
                  <textarea
                    className="field text-sm"
                    rows={2}
                    value={form.notes}
                    onChange={set('notes')}
                    placeholder="Packing requests, fragile handling…"
                  />
                </div>

                <button type="submit" disabled={loading} className="btn-gold w-full py-3">
                  {loading ? (
                    <>
                      <Loader2 size={15} className="spin-anim" /> Creating order…
                    </>
                  ) : (
                    'Continue to payment'
                  )}
                </button>
              </form>
            )}

            {/* Step 2 */}
            {step === 2 && order && (
              <div className="p-6 space-y-5">
                <div className="alert-info text-xs">
                  <Shield size={13} className="shrink-0 mt-0.5 text-blue-600" />
                  <div>
                    <strong>Pay exactly {formatPrice(order.amount)}</strong> to the platform account below. Then upload your transaction screenshot.
                  </div>
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    className="inline-block cursor-zoom-in mb-3 relative"
                    onClick={() => payInfo?.adminPaymentQr && setZoomed(true)}
                  >
                    <div
                      className="w-52 h-52 rounded-2xl border-2 flex items-center justify-center mx-auto relative overflow-hidden"
                      style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}
                    >
                      {payInfo?.adminPaymentQr ? (
                        <Image
                          src={payInfo.adminPaymentQr}
                          alt="Admin QR"
                          width={208}
                          height={208}
                          className="object-contain w-full h-full"
                          unoptimized={payInfo.adminPaymentQr.startsWith('/')}
                        />
                      ) : (
                        <QrCode size={80} style={{ color: 'var(--text3)' }} />
                      )}
                    </div>
                    <span className="text-xs mt-2 block" style={{ color: 'var(--text3)' }}>
                      {payInfo?.adminPaymentQr ? 'Tap to zoom' : 'Admin will upload a QR in Site Settings'}
                    </span>
                  </button>

                  <div className="card p-4 text-left mt-2">
                    <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text3)' }}>
                      Payment details
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--text2)' }}>Method</span>
                        <strong style={{ color: 'var(--ink)' }}>{payInfo?.adminPaymentMethod || method}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--text2)' }}>Name</span>
                        <strong style={{ color: 'var(--ink)' }}>{payInfo?.adminPaymentName || '—'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--text2)' }}>Number</span>
                        <strong style={{ color: 'var(--ink)' }}>{payInfo?.adminPaymentNumber || '—'}</strong>
                      </div>
                      <div className="pt-2 mt-2 border-t flex justify-between" style={{ borderColor: 'var(--border)' }}>
                        <span style={{ color: 'var(--text2)' }}>Amount</span>
                        <strong style={{ color: 'var(--gold-dk)', fontSize: '1.05rem' }}>{formatPrice(order.amount)}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="field-wrap">
                    <label className="field-label">Payment method</label>
                    <input className="field text-sm" value={method} onChange={(e) => setMethod(e.target.value)} />
                  </div>
                  <div className="field-wrap">
                    <label className="field-label">Reference #</label>
                    <input
                      className="field text-sm font-mono"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="Transaction ID"
                    />
                  </div>
                </div>

                <div className="field-wrap">
                  <label className="field-label">Amount sent (kyats)</label>
                  <input
                    type="number"
                    step="1"
                    className="field text-sm"
                    value={amountSent}
                    onChange={(e) => setAmountSent(e.target.value)}
                  />
                  {amountSent && Math.abs(parseFloat(amountSent) - order.amount) > 1 && (
                    <div className="alert-warn mt-2 text-xs">
                      <AlertCircle size={11} className="shrink-0" />
                      Amount differs from order total {formatPrice(order.amount)}
                    </div>
                  )}
                </div>

                <div className="field-wrap">
                  <label className="field-label">Payment screenshot *</label>
                  <div
                    className={`drop-zone ${drag ? 'drop-zone-active' : ''}`}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDrag(true)
                    }}
                    onDragLeave={() => setDrag(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setDrag(false)
                      const f = e.dataTransfer.files[0]
                      if (f) handleFile(f)
                    }}
                    onClick={() => inputRef.current?.click()}
                  >
                    {preview ? (
                      <Image src={preview} alt="Preview" width={120} height={120} className="mx-auto rounded-xl object-cover mb-2" />
                    ) : (
                      <Upload size={24} className="mx-auto mb-2" style={{ color: 'var(--text3)' }} />
                    )}
                    <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                      {file ? file.name : 'Drop screenshot or click to browse'}
                    </p>
                    <input
                      ref={inputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) handleFile(f)
                      }}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button type="button" className="btn-outline flex-1" onClick={() => setStep(1)}>
                    Back
                  </button>
                  <button type="button" className="btn-gold flex-1 py-3" disabled={loading || !file} onClick={submitPayment}>
                    {loading ? (
                      <Loader2 size={15} className="spin-anim" />
                    ) : (
                      'Submit payment proof'
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Step 3 */}
            {step === 3 && order && (
              <div className="p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-amber-50 border-2 border-amber-200 flex items-center justify-center mx-auto">
                  <Clock size={28} className="text-amber-700" />
                </div>
                <h4 className="font-semibold text-lg" style={{ fontFamily: "'Cormorant Garamond',serif" }}>
                  Waiting for payment confirmation
                </h4>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
                  We received your screenshot. Our team usually verifies payments within 1–2 business days. You will get a notification
                  when it is approved.
                </p>
                <p className="text-xs" style={{ color: 'var(--text3)' }}>
                  Order <span className="font-mono font-medium">{order.orderNumber}</span>
                </p>
                <button
                  type="button"
                  className="btn-gold w-full py-3"
                  onClick={() => {
                    resetAndClose()
                    router.push('/dashboard/orders')
                  }}
                >
                  Go to my orders
                </button>
              </div>
            )}
          </div>

          <ZoomableImageLightbox
            src={payInfo?.adminPaymentQr || null}
            alt="Platform payment QR"
            open={zoomed && !!payInfo?.adminPaymentQr}
            onClose={() => setZoomed(false)}
            local={!!payInfo?.adminPaymentQr?.startsWith('/')}
          />
        </div>
      )}
    </>
  )
}
