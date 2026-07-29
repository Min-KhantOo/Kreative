'use client'
import { useState } from 'react'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import { Mail, MapPin, Clock, Send, Loader2, CheckCircle2, MessageSquare, ShoppingBag, Palette, HelpCircle } from 'lucide-react'

export default function ContactPage() {
  const [form, setForm]       = useState({ name: '', email: '', subject: 'General', message: '' })
  const [loading, setLoading] = useState(false)
  const [sent, setSent]       = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    // Simulate send (integrate email service in production)
    await new Promise(r => setTimeout(r, 1200))
    setSent(true)
    setLoading(false)
  }

  if (sent) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="wrap-sm py-24 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 size={28} className="text-emerald-600" />
          </div>
          <h2 className="h3 mb-3">Message sent!</h2>
          <p className="muted mb-7">Thank you for reaching out. We typically reply within 24 hours on business days.</p>
          <button onClick={() => { setSent(false); setForm({ name: '', email: '', subject: 'General', message: '' }) }}
            className="btn-outline text-sm">Send Another Message</button>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="section-sm" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="wrap-md">
          <div className="eyebrow mb-4">Contact Us</div>
          <h1 className="h2 mb-3">We'd love to hear from you</h1>
          <p className="lead">Have a question about an order, artwork, or your account? We're here to help.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap-md">
          <div className="grid md:grid-cols-5 gap-12">
            {/* Form */}
            <div className="md:col-span-3">
              <form onSubmit={submit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="field-wrap">
                    <label className="field-label">Your Name</label>
                    <input required className="field" placeholder="Ko Aung" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                  </div>
                  <div className="field-wrap">
                    <label className="field-label">Email Address</label>
                    <input required type="email" className="field" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                  </div>
                </div>

                <div className="field-wrap">
                  <label className="field-label">Topic</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { val: 'General',   icon: MessageSquare, label: 'General' },
                      { val: 'Order',     icon: ShoppingBag,   label: 'Orders' },
                      { val: 'Artist',    icon: Palette,       label: 'Artists' },
                      { val: 'Support',   icon: HelpCircle,    label: 'Support' },
                    ].map(({ val, icon: Icon, label }) => (
                      <button key={val} type="button" onClick={() => setForm(f => ({ ...f, subject: val }))}
                        className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all justify-center"
                        style={{
                          borderColor: form.subject === val ? 'var(--ink)' : 'var(--border)',
                          background:  form.subject === val ? 'var(--ink)' : 'white',
                          color:       form.subject === val ? 'white' : 'var(--text2)',
                        }}>
                        <Icon size={13} /> {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field-wrap">
                  <label className="field-label">Message</label>
                  <textarea required className="field" rows={6} placeholder="Tell us how we can help..." value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} />
                </div>

                <button type="submit" disabled={loading} className="btn-primary py-3 px-7">
                  {loading ? <><Loader2 size={15} className="spin-anim" /> Sending…</> : <><Send size={15} /> Send Message</>}
                </button>
              </form>
            </div>

            {/* Info sidebar */}
            <div className="md:col-span-2 space-y-6">
              <div className="card p-6 space-y-5">
                {[
                  { icon: Mail,    label: 'Email',           value: 'support@kreative.mm',       sub: 'We reply within 24 hours' },
                  { icon: Clock,   label: 'Business Hours',  value: 'Mon–Fri, 9am–6pm MMT',      sub: 'Myanmar Time (UTC+6:30)' },
                  { icon: MapPin,  label: 'Based in',        value: 'Yangon, Myanmar',            sub: 'Serving all of Myanmar' },
                ].map(({ icon: Icon, label, value, sub }) => (
                  <div key={label} className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'var(--muted)' }}>
                      <Icon size={16} style={{ color: 'var(--gold)' }} />
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider mb-0.5" style={{ color: 'var(--text3)' }}>{label}</div>
                      <div className="text-sm font-medium" style={{ color: 'var(--ink)' }}>{value}</div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>{sub}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card p-6" style={{ background: 'var(--ink)' }}>
                <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>Quick Help</div>
                <div className="space-y-2.5 text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                  <p>For <strong className="text-white">order issues</strong>, include your order number (e.g. KRV-2024-1234).</p>
                  <p>For <strong className="text-white">payment questions</strong>, attach your payment reference number.</p>
                  <p>For <strong className="text-white">artist inquiries</strong>, message the artist directly via the platform.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
