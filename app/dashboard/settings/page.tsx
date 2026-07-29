'use client'
import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { Upload, Save, Loader2, QrCode, ShieldCheck, User, MapPin, Paintbrush } from 'lucide-react'
import Image from 'next/image'
import { toast } from 'sonner'

type Tab = 'profile' | 'address' | 'payout'

export default function SettingsPage() {
  const { data: session } = useSession()
  const [form, setForm]       = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [tab, setTab]         = useState<Tab>('profile')
  const qrRef     = useRef<HTMLInputElement>(null)
  const avatarRef = useRef<HTMLInputElement>(null)
  const isArtist  = session?.user?.role === 'ARTIST'

  useEffect(() => {
    fetch('/api/user/profile').then(r => r.json()).then(setForm)
  }, [])

  const uploadFile = async (file: File, type: string): Promise<string> => {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('type', type)
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    if (!res.ok) throw new Error('Upload failed')
    return (await res.json()).url
  }

  const save = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error('Save failed')
      toast.success('Settings saved!')
    } catch { toast.error('Failed to save') }
    finally { setLoading(false) }
  }

  if (!form) return (
    <div className="flex items-center justify-center py-24">
      <Loader2 size={22} className="spin-anim" style={{ color: 'var(--gold)' }} />
    </div>
  )

  const TABS = [
    { id: 'profile', icon: User,       label: 'Profile' },
    { id: 'address', icon: MapPin,     label: 'Address' },
    ...(isArtist ? [{ id: 'payout', icon: QrCode, label: 'Payout' }] : []),
  ] as const

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((p: any) => ({ ...p, [k]: e.target.value }))

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">Settings</h1>
          <p className="page-sub">Manage your profile and account preferences</p>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 mb-6 border-b" style={{ borderColor: 'var(--border)' }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id as Tab)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all -mb-px"
            style={{
              borderBottomColor: tab === t.id ? 'var(--ink)' : 'transparent',
              color: tab === t.id ? 'var(--ink)' : 'var(--text2)',
            }}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">

          {/* ── Profile tab ── */}
          {tab === 'profile' && (
            <div className="card p-6 space-y-5">
              <h2 className="font-semibold text-sm" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.1rem' }}>Profile Information</h2>

              {/* Avatar */}
              <div className="flex items-center gap-4">
                <div className="relative cursor-pointer group shrink-0" onClick={() => avatarRef.current?.click()}>
                  {form.avatarUrl
                    ? <Image src={form.avatarUrl} alt="" width={64} height={64}
                        className="w-16 h-16 rounded-xl object-cover border" style={{ borderColor: 'var(--border)' }} />
                    : <div className="av-lg">{form.name?.charAt(0)}</div>}
                  <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Upload size={14} className="text-white" />
                  </div>
                </div>
                <div>
                  <button type="button" className="btn-outline text-xs py-1.5"
                    onClick={() => avatarRef.current?.click()}>
                    <Upload size={12} /> Change Photo
                  </button>
                  <p className="text-xs mt-1.5" style={{ color: 'var(--text3)' }}>JPG or PNG, max 5MB</p>
                  <input ref={avatarRef} type="file" accept="image/*" className="hidden"
                    onChange={async e => {
                      const f = e.target.files?.[0]; if (!f) return
                      toast.loading('Uploading…')
                      const url = await uploadFile(f, 'avatar')
                      setForm((p: any) => ({ ...p, avatarUrl: url }))
                      toast.dismiss(); toast.success('Photo updated!')
                    }} />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="field-wrap">
                  <label className="field-label">Full Name</label>
                  <input className="field" value={form.name || ''} onChange={set('name')} />
                </div>
                <div className="field-wrap">
                  <label className="field-label">Phone</label>
                  <input className="field" type="tel" value={form.phone || ''} onChange={set('phone')} placeholder="+95 9 123 456 789" />
                </div>
              </div>
              <div className="field-wrap">
                <label className="field-label">Bio</label>
                <textarea className="field" rows={4} value={form.bio || ''} onChange={set('bio')}
                  placeholder="Tell collectors about yourself, your background, and inspiration…" />
              </div>
              <div className="field-wrap">
                <label className="field-label">Website</label>
                <input className="field" type="url" value={form.website || ''} onChange={set('website')}
                  placeholder="https://yourportfolio.com" />
              </div>
              {isArtist && (
                <>
                  <div className="field-wrap">
                    <label className="field-label">Art Style / Speciality</label>
                    <input className="field" value={form.artStyle || ''} onChange={set('artStyle')}
                      placeholder="e.g. Oil Painting, Water Color, Traditional Myanmar..." />
                  </div>
                  <div className="field-wrap">
                    <label className="field-label">Portfolio URL</label>
                    <input className="field" type="url" value={form.portfolioUrl || ''} onChange={set('portfolioUrl')}
                      placeholder="https://behance.net/yourname" />
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── Address tab ── */}
          {tab === 'address' && (
            <div className="card p-6 space-y-4">
              <h2 className="font-semibold" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.1rem' }}>Location</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="field-wrap">
                  <label className="field-label">Country</label>
                  <input className="field" value={form.country || ''} onChange={set('country')} placeholder="Myanmar" />
                </div>
                <div className="field-wrap">
                  <label className="field-label">City / Township</label>
                  <input className="field" value={form.city || ''} onChange={set('city')} placeholder="Yangon" />
                </div>
              </div>
              <div className="field-wrap">
                <label className="field-label">Street Address</label>
                <input className="field" value={form.addressLine1 || ''} onChange={set('addressLine1')}
                  placeholder="No. 123, Bo Yar Nyunt Street…" />
              </div>
              <div className="field-wrap">
                <label className="field-label">Postal Code</label>
                <input className="field w-32" value={form.postalCode || ''} onChange={set('postalCode')} placeholder="11221" />
              </div>
              {isArtist && (
                <div className="alert-info text-xs">
                  Your city is shown on your public profile so collectors know where your artworks ship from.
                </div>
              )}
            </div>
          )}

          {/* ── Payout tab (artist only) ── */}
          {tab === 'payout' && isArtist && (
            <div className="card p-6 space-y-5">
              <h2 className="font-semibold" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.1rem' }}>Payout Settings</h2>
              <div className="alert-warn text-xs">
                <strong>Collectors do not see your QR code.</strong> Payments go to the Kreative admin account first. Once verified, the admin sends your 85% payout using the details below.
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="field-wrap">
                  <label className="field-label">Payment Method</label>
                  <select className="field" value={form.payoutMethod || ''} onChange={set('payoutMethod')}>
                    <option value="">Select…</option>
                    {['KBZPay', 'Wave Money', 'CB Pay', 'AYA Pay', 'OK Dollar', 'AYA Bank', 'KBZ Bank', 'CB Bank', 'Bank Transfer', 'Other'].map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div className="field-wrap">
                  <label className="field-label">Account Name / Number</label>
                  <input className="field" value={form.payoutDetails || ''} onChange={set('payoutDetails')}
                    placeholder="Account name or number" />
                </div>
              </div>

              <div className="field-wrap">
                <label className="field-label flex items-center gap-1.5">
                  <QrCode size={13} /> Your Payout QR Code
                </label>
                <div className="drop-zone mt-1" onClick={() => qrRef.current?.click()}
                  onDragOver={e => e.preventDefault()}
                  onDrop={async e => {
                    e.preventDefault()
                    const f = e.dataTransfer.files[0]
                    if (f) { const url = await uploadFile(f, 'qr'); setForm((p: any) => ({ ...p, payoutQrCode: url })) }
                  }}>
                  {form.payoutQrCode ? (
                    <Image src={form.payoutQrCode} alt="QR Code" width={160} height={160}
                      className="mx-auto rounded-xl" />
                  ) : (
                    <>
                      <QrCode size={30} className="mx-auto mb-2" style={{ color: 'var(--text3)' }} />
                      <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>Upload your KBZPay / AYA Pay QR</p>
                      <p className="text-xs mt-1" style={{ color: 'var(--text3)' }}>The admin uses this to send your payout</p>
                    </>
                  )}
                  <input ref={qrRef} type="file" accept="image/*" className="hidden"
                    onChange={async e => {
                      const f = e.target.files?.[0]; if (!f) return
                      const url = await uploadFile(f, 'qr')
                      setForm((p: any) => ({ ...p, payoutQrCode: url }))
                      toast.success('QR code uploaded!')
                    }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div className="space-y-4">
          <div className="card p-5 text-center">
            {form.avatarUrl
              ? <Image src={form.avatarUrl} alt="" width={72} height={72}
                  className="w-18 h-18 rounded-xl object-cover mx-auto mb-3 border" style={{ width: 72, height: 72, borderColor: 'var(--border)' }} />
              : <div className="av-lg mx-auto mb-3">{form.name?.charAt(0)}</div>}
            <div className="font-semibold text-sm">{form.name}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>{form.email}</div>
            <div className="mt-3">
              {form.isVerified
                ? <span className="verified text-xs"><ShieldCheck size={10} /> Verified</span>
                : <span className="badge-gray text-xs">Not Verified</span>}
            </div>
          </div>

          <button onClick={save} disabled={loading} className="btn-primary w-full py-2.5">
            {loading
              ? <><Loader2 size={14} className="spin-anim" /> Saving…</>
              : <><Save size={14} /> Save Changes</>}
          </button>

          <div className="card p-4 text-xs" style={{ color: 'var(--text2)' }}>
            <div className="font-semibold mb-2 text-xs uppercase tracking-wider" style={{ color: 'var(--text3)' }}>Public Profile</div>
            <p className="mb-3">Your profile is visible to all Kreative users.</p>
            <a href={`/profile/${form.id}`} target="_blank"
              className="btn-outline text-xs py-1.5 w-full justify-center block text-center">
              View My Profile
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
