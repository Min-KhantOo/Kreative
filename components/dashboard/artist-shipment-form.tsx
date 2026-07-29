'use client'

import { useState } from 'react'
import Image from 'next/image'
import ZoomableImageLightbox from '@/components/ui/zoomable-image-lightbox'
import { Truck, Loader2, Upload, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

const CARRIERS = ['Myanmar Post', 'KBZ Express', 'City Express', 'Yangon Delivery', 'FedEx', 'DHL', 'Thai-Myanmar Express', 'Other']

type Line = {
  id: string
  artwork: { title: string }
  deliveryProofUrl?: string | null
  deliveryProofName?: string | null
  trackingNumber?: string | null
  shippingCarrier?: string | null
  shippedAt?: Date | null
}

type Props = { order: any; line?: Line }

export default function ArtistShipmentForm({ order, line }: Props) {
  const router = useRouter()
  const [carrier, setCarrier] = useState(line?.shippingCarrier || order.shippingCarrier || '')
  const [tracking, setTracking] = useState(line?.trackingNumber || order.trackingNumber || '')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [proofZoom, setProofZoom] = useState(false)

  const proofUrl = line?.deliveryProofUrl ?? order.deliveryProofUrl
  const proofName = line?.deliveryProofName ?? order.deliveryProofName
  const label = line ? line.artwork.title : order.artwork?.title ?? 'Order'

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!carrier.trim() || !tracking.trim()) {
      toast.error('Carrier and tracking number are required.')
      return
    }
    if (!file && !proofUrl) {
      toast.error('Upload a delivery screenshot at least once (parcel with courier, label, or receipt).')
      return
    }
    setLoading(true)
    try {
      const fd = new FormData()
      fd.set('shippingCarrier', carrier.trim())
      fd.set('trackingNumber', tracking.trim())
      if (line?.id) fd.set('orderItemId', line.id)
      if (file) fd.set('deliveryScreenshot', file)
      const res = await fetch(`/api/orders/${order.id}/artist-shipment`, { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to save')
        return
      }
      if (data.autoCompleted) toast.success('Shipment saved. The sale is marked done for the buyer.')
      else toast.success('Shipment saved. After admin records payout to you, the sale will close automatically.')
      router.refresh()
      setFile(null)
      setPreview(null)
    } catch {
      toast.error('Network error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="md:col-span-2 rounded-xl border p-4" style={{ borderColor: 'var(--border)', background: 'white' }}>
      <div className="field-label mb-1 flex items-center gap-1">
        <Truck size={12} /> Tracking & delivery proof — {label}
      </div>
      <p className="text-xs mb-4" style={{ color: 'var(--text2)' }}>
        Add carrier and tracking here (not the admin). Upload a photo of the parcel with the courier or drop-off receipt. Once the
        platform has marked payout to you and this proof is saved, the purchase completes for the buyer without waiting for a separate
        buyer confirmation.
      </p>

      {proofUrl && (
        <div className="mb-4 flex gap-3 items-start">
          <button
            type="button"
            className="relative w-24 h-24 rounded-lg border overflow-hidden shrink-0 bg-gray-50 cursor-zoom-in"
            style={{ borderColor: 'var(--border)' }}
            onClick={() => setProofZoom(true)}
            title="Zoom delivery proof"
          >
            <Image
              src={proofUrl}
              alt="Delivery proof"
              fill
              className="object-cover pointer-events-none"
              unoptimized={proofUrl.startsWith('/')}
            />
          </button>
          <div className="text-xs" style={{ color: 'var(--text3)' }}>
            Current proof{proofName ? `: ${proofName}` : ''}. Upload a new image to replace.
          </div>
        </div>
      )}

      <form onSubmit={submit} className="space-y-3 max-w-md">
        <div className="field-wrap">
          <label className="field-label">Shipping carrier *</label>
          <select className="field text-sm" value={carrier} onChange={(e) => setCarrier(e.target.value)} required>
            <option value="">Select…</option>
            {CARRIERS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="field-wrap">
          <label className="field-label">Tracking number *</label>
          <input className="field text-sm font-mono" value={tracking} onChange={(e) => setTracking(e.target.value)} required />
        </div>
        <div className="field-wrap">
          <label className="field-label">Delivery screenshot {proofUrl ? '(optional — replace)' : '*'}</label>
          <label
            className="flex flex-col gap-2 border rounded-xl p-4 cursor-pointer text-xs"
            style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}
          >
            <div className="flex items-center gap-2" style={{ color: 'var(--text2)' }}>
              <Upload size={14} /> {file ? file.name : 'PNG / JPG — parcel label, handoff, or receipt'}
            </div>
            {preview && <Image src={preview} alt="" width={200} height={120} className="rounded-lg object-cover max-h-28 w-auto" />}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                setFile(f || null)
                setPreview(f ? URL.createObjectURL(f) : null)
              }}
            />
          </label>
        </div>
        <button type="submit" disabled={loading} className="btn-primary text-sm py-2 flex items-center gap-2">
          {loading ? <Loader2 size={14} className="spin-anim" /> : <CheckCircle2 size={14} />}
          Save shipment
        </button>
      </form>

      <ZoomableImageLightbox
        src={proofUrl || null}
        alt="Delivery proof"
        open={proofZoom && !!proofUrl}
        onClose={() => setProofZoom(false)}
        local={!!proofUrl?.startsWith('/')}
      />
    </div>
  )
}
