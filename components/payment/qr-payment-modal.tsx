'use client'
import { useState, useRef, useEffect } from 'react'
import { X, Upload, Check, ZoomIn, Loader2, QrCode, Shield, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import Image from 'next/image'
import { formatPrice } from '@/lib/utils'
import ZoomableImageLightbox from '@/components/ui/zoomable-image-lightbox'

interface Props {
  order: any
  onClose: () => void
  onSuccess: () => void
}

type PayInfo = {
  adminPaymentQr: string | null
  adminPaymentMethod: string | null
  adminPaymentName: string | null
  adminPaymentNumber: string | null
}

export default function QrPaymentModal({ order, onClose, onSuccess }: Props) {
  const [step, setStep]           = useState<1 | 2 | 3>(1)
  const [file, setFile]           = useState<File | null>(null)
  const [preview, setPreview]     = useState('')
  const [payInfo, setPayInfo]     = useState<PayInfo | null>(null)
  const [method, setMethod]       = useState('KBZPay')
  const [reference, setReference] = useState('')
  const [amountSent, setAmountSent] = useState(String(order?.amount || ''))
  const [zoomed, setZoomed]       = useState(false)
  const [loading, setLoading]     = useState(false)
  const [drag, setDrag]           = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch('/api/site/payment-info')
        const data = await res.json()
        if (!cancelled && res.ok) {
          setPayInfo(data)
          if (data.adminPaymentMethod) setMethod(data.adminPaymentMethod)
        }
      } catch {
        /* keep defaults */
      }
    })()
    return () => { cancelled = true }
  }, [])

  const handleFile = (f: File) => {
    if (!f.type.startsWith('image/')) { toast.error('Please upload an image file'); return }
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const submit = async () => {
    if (!file) { toast.error('Please attach your payment screenshot'); return }
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('screenshot', file)
      fd.append('paymentMethod', method)
      fd.append('referenceNumber', reference)
      fd.append('amountSent', amountSent)
      const res = await fetch(`/api/payments/${order.id}`, { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      setStep(3)
      setTimeout(() => { onSuccess(); onClose() }, 1800)
    } catch { toast.error('Submission failed. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
        style={{ maxHeight: '95vh', overflowY: 'auto' }}>

        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
          <div>
            <h3 className="font-semibold" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.15rem', color: 'var(--ink)' }}>
              {step === 1 ? 'Complete Payment' : step === 2 ? 'Upload Receipt' : 'Payment Submitted'}
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>
              {order?.orderNumber} · {formatPrice(order?.amount)}
            </p>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={17} /></button>
        </div>

        {/* Step indicators */}
        <div className="px-6 py-3 flex items-center gap-2 border-b" style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}>
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold transition-all"
                style={{
                  background: s < step ? 'var(--ink)' : s === step ? 'var(--gold)' : 'var(--border)',
                  color: s <= step ? 'white' : 'var(--text3)',
                }}>
                {s < step ? <Check size={12} /> : s}
              </div>
              {s < 3 && <div className="h-px w-8 rounded transition-all"
                style={{ background: s < step ? 'var(--ink)' : 'var(--border)' }} />}
            </div>
          ))}
          <span className="text-xs ml-1" style={{ color: 'var(--text3)' }}>
            {step === 1 ? 'Scan & Pay' : step === 2 ? 'Upload Proof' : 'Done'}
          </span>
        </div>

        {/* Step 1: QR Code */}
        {step === 1 && (
          <div className="p-6">
            <div className="alert-info mb-5 text-xs">
              <Shield size={13} className="shrink-0 mt-0.5 text-blue-600" />
              <div>
                <strong>Secure escrow payment</strong> — Pay to Kreative (not the artist directly). We verify the payment, then the artist ships your artwork.
              </div>
            </div>

            <div className="text-center mb-5">
              <div className="inline-block cursor-zoom-in mb-4 relative" onClick={() => payInfo?.adminPaymentQr && setZoomed(true)}>
                <div className="w-52 h-52 rounded-2xl border-2 flex items-center justify-center mx-auto relative overflow-hidden"
                  style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}>
                  {payInfo?.adminPaymentQr ? (
                    <Image
                      src={payInfo.adminPaymentQr}
                      alt="Payment QR"
                      width={208}
                      height={208}
                      className="object-contain w-full h-full"
                      unoptimized={payInfo.adminPaymentQr.startsWith('/')}
                    />
                  ) : (
                    <QrCode size={80} style={{ color: 'var(--text3)' }} />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/5 transition-colors rounded-2xl">
                    <ZoomIn size={16} className="opacity-0 hover:opacity-100" style={{ color: 'var(--text2)' }} />
                  </div>
                </div>
                <span className="text-xs mt-2 block" style={{ color: 'var(--text3)' }}>
                  {payInfo?.adminPaymentQr ? 'Tap to zoom' : 'Admin has not uploaded a QR yet — use account details below.'}
                </span>
              </div>

              <div className="card p-4 text-left">
                <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text3)' }}>Payment Details</div>
                <div className="space-y-2">
                  {[
                    ['Method',   payInfo?.adminPaymentMethod || method],
                    ['Name',     payInfo?.adminPaymentName || '—'],
                    ['Number',   payInfo?.adminPaymentNumber || '—'],
                  ].map(([label, value]) => (
                    <div key={String(label)} className="flex justify-between text-sm">
                      <span style={{ color: 'var(--text2)' }}>{label}</span>
                      <strong style={{ color: 'var(--ink)' }}>{value}</strong>
                    </div>
                  ))}
                  <div className="pt-2 mt-2 border-t flex justify-between" style={{ borderColor: 'var(--border)' }}>
                    <span className="text-sm" style={{ color: 'var(--text2)' }}>Amount</span>
                    <strong style={{ color: 'var(--gold-dk)', fontSize: '1.05rem' }}>{formatPrice(order?.amount)}</strong>
                  </div>
                </div>
              </div>
            </div>

            <button className="btn-gold w-full py-3" onClick={() => setStep(2)}>
              I Have Sent the Payment →
            </button>
          </div>
        )}

        {/* Step 2: Upload */}
        {step === 2 && (
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="field-wrap">
                <label className="field-label">Payment Method</label>
                <input className="field text-sm" value={method} onChange={e => setMethod(e.target.value)} placeholder="KBZPay, Wave…" />
              </div>
              <div className="field-wrap">
                <label className="field-label">Reference #</label>
                <input className="field text-sm font-mono" value={reference} onChange={e => setReference(e.target.value)} placeholder="Transaction ID" />
              </div>
            </div>

            <div className="field-wrap">
              <label className="field-label">Amount sent (kyats)</label>
              <input type="number" step="1" className="field text-sm" value={amountSent} onChange={e => setAmountSent(e.target.value)} />
              {amountSent && Math.abs(parseFloat(amountSent) - Number(order?.amount)) > 1 && (
                <div className="alert-warn mt-2 text-xs">
                  <AlertCircle size={11} className="shrink-0" />
                  Amount differs from order total {formatPrice(order?.amount)}
                </div>
              )}
            </div>

            <div className="field-wrap">
              <label className="field-label">Payment Screenshot *</label>
              <div
                className={`drop-zone ${drag ? 'drop-zone-active' : ''}`}
                onDragOver={e => { e.preventDefault(); setDrag(true) }}
                onDragLeave={() => setDrag(false)}
                onDrop={e => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f) }}
                onClick={() => inputRef.current?.click()}>
                {preview ? (
                  <Image src={preview} alt="Preview" width={100} height={100}
                    className="mx-auto rounded-xl object-cover mb-2" style={{ maxHeight: 120 }} />
                ) : (
                  <Upload size={24} className="mx-auto mb-2" style={{ color: 'var(--text3)' }} />
                )}
                <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                  {file ? file.name : 'Drop screenshot or click to browse'}
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--text3)' }}>JPG, PNG — max 10MB</p>
                <input ref={inputRef} type="file" accept="image/*" className="hidden"
                  onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
              </div>
            </div>

            <div className="flex gap-2">
              <button className="btn-outline flex-1" onClick={() => setStep(1)}>← Back</button>
              <button className="btn-gold flex-1 py-3" onClick={submit} disabled={loading || !file}>
                {loading ? <><Loader2 size={15} className="spin-anim" /> Submitting…</> : 'Submit Payment'}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Success */}
        {step === 3 && (
          <div className="p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center mx-auto mb-5">
              <Check size={26} className="text-emerald-600" />
            </div>
            <h4 className="font-semibold text-lg mb-2" style={{ fontFamily: "'Cormorant Garamond',serif" }}>Payment Submitted!</h4>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
              Our team will verify your receipt within 1–2 business days. You'll receive a notification once confirmed.
            </p>
          </div>
        )}
      </div>

      <ZoomableImageLightbox
        src={payInfo?.adminPaymentQr || null}
        alt="Platform payment QR"
        open={zoomed}
        onClose={() => setZoomed(false)}
        local={!!payInfo?.adminPaymentQr?.startsWith('/')}
      />
    </div>
  )
}
