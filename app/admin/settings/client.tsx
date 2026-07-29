'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Loader2, Upload, QrCode } from 'lucide-react'
import { toast } from 'sonner'

export default function AdminSettingsClient() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [method, setMethod] = useState('')
  const [name, setName] = useState('')
  const [number, setNumber] = useState('')
  const [featurePrice, setFeaturePrice] = useState('5000')
  const [qrFile, setQrFile] = useState<File | null>(null)
  const [qrPreview, setQrPreview] = useState<string | null>(null)
  const [existingQr, setExistingQr] = useState<string | null>(null)

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/admin/site-settings')
        const data = await res.json()
        if (res.ok) {
          setMethod(data.adminPaymentMethod || '')
          setName(data.adminPaymentName || '')
          setNumber(data.adminPaymentNumber || '')
          setFeaturePrice(String(data.featurePricePaid ?? 5000))
          setExistingQr(data.adminPaymentQr || null)
        }
      } catch {
        toast.error('Could not load settings')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const fd = new FormData()
      fd.set('adminPaymentMethod', method)
      fd.set('adminPaymentName', name)
      fd.set('adminPaymentNumber', number)
      fd.set('featurePricePaid', featurePrice)
      if (qrFile) fd.set('qr', qrFile)
      const res = await fetch('/api/admin/site-settings', { method: 'PATCH', body: fd })
      if (!res.ok) {
        toast.error('Save failed')
        return
      }
      const data = await res.json()
      if (data.adminPaymentQr) setExistingQr(data.adminPaymentQr)
      setQrFile(null)
      setQrPreview(null)
      toast.success('Settings saved')
    } catch {
      toast.error('Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="card p-16 flex justify-center">
        <Loader2 className="spin-anim" size={24} />
      </div>
    )
  }

  return (
    <div>
      <div className="page-hdr mb-8">
        <div>
          <h1 className="page-ttl">Site Settings</h1>
          <p className="page-sub">Collector payment QR and paid feature pricing</p>
        </div>
      </div>

      <form onSubmit={save} className="card p-6 max-w-lg space-y-4">
        <div>
          <div className="field-label mb-2">Platform payment QR</div>
          <p className="text-xs mb-3" style={{ color: 'var(--text2)' }}>
            Collectors scan this when paying for orders. PNG or JPG recommended.
          </p>
          <div className="flex gap-4 items-start flex-wrap">
            <div className="w-36 h-36 rounded-xl border overflow-hidden bg-gray-50 flex items-center justify-center shrink-0"
              style={{ borderColor: 'var(--border)' }}>
              {qrPreview ? (
                <Image src={qrPreview} alt="" width={144} height={144} className="object-contain w-full h-full" />
              ) : existingQr ? (
                <Image src={existingQr} alt="Current QR" width={144} height={144} className="object-contain w-full h-full p-1" />
              ) : (
                <QrCode size={40} style={{ color: 'var(--text3)' }} />
              )}
            </div>
            <label className="btn-outline text-xs py-2 px-3 cursor-pointer inline-flex items-center gap-2">
              <Upload size={14} />
              {existingQr ? 'Replace QR image' : 'Upload QR image'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={e => {
                  const f = e.target.files?.[0]
                  if (!f) return
                  setQrFile(f)
                  setQrPreview(URL.createObjectURL(f))
                }}
              />
            </label>
          </div>
        </div>

        <div className="field-wrap">
          <label className="field-label">Payment method label</label>
          <input className="field" value={method} onChange={e => setMethod(e.target.value)} placeholder="KBZPay, Wave…" />
        </div>
        <div className="field-wrap">
          <label className="field-label">Account name</label>
          <input className="field" value={name} onChange={e => setName(e.target.value)} placeholder="Shown to buyers" />
        </div>
        <div className="field-wrap">
          <label className="field-label">Account / phone number</label>
          <input className="field" value={number} onChange={e => setNumber(e.target.value)} placeholder="09…" />
        </div>
        <div className="field-wrap">
          <label className="field-label">Paid feature price (kyats)</label>
          <input type="number" min={0} className="field" value={featurePrice} onChange={e => setFeaturePrice(e.target.value)} />
          <p className="text-xs mt-1" style={{ color: 'var(--text3)' }}>Charged after an artist uses their one free homepage feature.</p>
        </div>

        <button type="submit" disabled={saving} className="btn-gold w-full py-3">
          {saving ? <Loader2 size={15} className="spin-anim" /> : 'Save settings'}
        </button>
      </form>
    </div>
  )
}
