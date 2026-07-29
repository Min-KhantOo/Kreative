'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { Palette, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, User, Paintbrush, ArrowRight, ChevronRight } from 'lucide-react'

const PW_CHECKS = [
  { label: '8+ characters',  ok: (p: string) => p.length >= 8 },
  { label: 'Uppercase',      ok: (p: string) => /[A-Z]/.test(p) },
  { label: 'Number',         ok: (p: string) => /[0-9]/.test(p) },
]

export default function RegisterPage() {
  const router = useRouter()
  const [step, setStep]     = useState(1) // 1=role, 2=basics, 3=artist profile
  const [form, setForm]     = useState({
    role: 'COLLECTOR', name: '', email: '', password: '',
    // Artist-only profile fields collected at signup
    bio: '', artStyle: '', city: '', phone: '',
  })
  const [showPw, setShowPw] = useState(false)
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const isArtist = form.role === 'ARTIST'
  const totalSteps = isArtist ? 3 : 2
  const pwOk = PW_CHECKS.every(c => c.ok(form.password))

  const next = (e: React.FormEvent) => {
    e.preventDefault()
    if (step < totalSteps) { setStep(s => s + 1); return }
    submit()
  }

  const submit = async () => {
    if (!pwOk) { setError('Password does not meet requirements.'); return }
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); setLoading(false); return }
      await signIn('credentials', { email: form.email, password: form.password, redirect: false })
      router.push('/dashboard')
    } catch { setError('Something went wrong.'); setLoading(false) }
  }

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden" style={{ background: 'var(--ink)' }}>
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px,transparent 1px)', backgroundSize: '28px 28px' }} />

        <Link href="/" className="relative z-10 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <Palette size={17} className="text-white" />
          </div>
          <span className="text-white font-semibold" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.3rem' }}>Kreative</span>
        </Link>

        <div className="relative z-10">
          <h2 className="text-white mb-8" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '2.5rem', fontWeight: 400, lineHeight: 1.1 }}>
            Join Myanmar's<br />art marketplace.
          </h2>
          <div className="space-y-4">
            {[
              { icon: '01', title: 'For Artists',        desc: 'List and sell original physical artworks. Keep 85% of every sale.' },
              { icon: '02', title: 'For Collectors',     desc: 'Discover and acquire unique original Myanmar artworks.' },
              { icon: '03', title: 'Secure by Design',  desc: 'All payments verified by our team before any artwork ships.' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="text-xs font-bold w-7 shrink-0 mt-0.5" style={{ color: 'rgba(184,146,74,0.7)', fontFamily: 'monospace' }}>{icon}</div>
                <div>
                  <div className="text-sm font-semibold text-white">{title}</div>
                  <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>
          © {new Date().getFullYear()} Kreative Myanmar
        </div>
      </div>

      {/* Right – form */}
      <div className="flex items-center justify-center px-6 py-12 lg:px-16 overflow-y-auto" style={{ background: 'var(--surface)' }}>
        <div className="w-full max-w-[400px]">
          {/* Mobile logo */}
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--ink)' }}>
              <Palette size={15} className="text-white" />
            </div>
            <span className="font-semibold" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.2rem', color: 'var(--ink)' }}>Kreative</span>
          </Link>

          {/* Progress */}
          <div className="flex items-center gap-2 mb-7">
            {Array.from({ length: totalSteps }, (_, i) => i + 1).map(s => (
              <div key={s} className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all"
                  style={{
                    background: s < step ? 'var(--ink)' : s === step ? 'var(--gold)' : 'var(--border)',
                    color: s <= step ? 'white' : 'var(--text3)',
                  }}>
                  {s < step ? <CheckCircle2 size={14} /> : s}
                </div>
                {s < totalSteps && <div className="h-px w-8 rounded" style={{ background: s < step ? 'var(--ink)' : 'var(--border)' }} />}
              </div>
            ))}
            <span className="text-xs ml-1" style={{ color: 'var(--text3)' }}>
              {step === 1 ? 'Account type' : step === 2 ? 'Your details' : 'Artist profile'}
            </span>
          </div>

          <h1 className="h4 mb-1">
            {step === 1 ? 'Create your account' : step === 2 ? 'Your details' : 'Artist profile'}
          </h1>
          {step === 1 && (
            <p className="text-sm mb-7" style={{ color: 'var(--text2)' }}>
              Already a member?{' '}
              <Link href="/login" className="font-semibold hover:underline" style={{ color: 'var(--gold-dk)' }}>Sign in</Link>
            </p>
          )}
          {step > 1 && (
            <p className="text-sm mb-7" style={{ color: 'var(--text2)' }}>Step {step} of {totalSteps}</p>
          )}

          {error && (
            <div className="alert-err mb-5 text-sm">
              <AlertCircle size={14} className="shrink-0 mt-0.5" /> {error}
            </div>
          )}

          <form onSubmit={next} className="space-y-4">
            {/* Step 1: Role */}
            {step === 1 && (
              <>
                <div className="grid grid-cols-2 gap-3 mb-2">
                  {([
                    { val: 'COLLECTOR', Icon: User,       title: 'Collector', desc: 'Browse & buy art' },
                    { val: 'ARTIST',    Icon: Paintbrush, title: 'Artist',    desc: 'List & sell art' },
                  ] as const).map(({ val, Icon, title, desc }) => (
                    <button key={val} type="button" onClick={() => setForm(f => ({ ...f, role: val }))}
                      className="p-5 rounded-2xl border-2 text-left transition-all"
                      style={{
                        borderColor: form.role === val ? 'var(--ink)' : 'var(--border)',
                        background:  form.role === val ? 'var(--ink)' : 'white',
                      }}>
                      <Icon size={18} style={{ color: form.role === val ? 'rgba(255,255,255,0.6)' : 'var(--text3)' }} />
                      <div className="text-sm font-semibold mt-3" style={{ color: form.role === val ? 'white' : 'var(--ink)' }}>{title}</div>
                      <div className="text-xs mt-0.5" style={{ color: form.role === val ? 'rgba(255,255,255,0.45)' : 'var(--text3)' }}>{desc}</div>
                    </button>
                  ))}
                </div>
                {isArtist && (
                  <div className="rounded-xl p-4 text-xs" style={{ background: 'rgba(184,146,74,0.08)', border: '1px solid rgba(184,146,74,0.2)', color: 'var(--gold-dk)' }}>
                    As an artist, you'll complete a profile so collectors can learn about your work and background.
                  </div>
                )}
                <button type="submit" className="btn-primary w-full py-3 mt-2">
                  Continue as {form.role === 'ARTIST' ? 'Artist' : 'Collector'} <ArrowRight size={14} />
                </button>
              </>
            )}

            {/* Step 2: Basics */}
            {step === 2 && (
              <>
                <div className="field-wrap">
                  <label className="field-label">Full Name</label>
                  <input required className="field" placeholder="Ko Aung Kyaw" value={form.name} onChange={set('name')} />
                </div>
                <div className="field-wrap">
                  <label className="field-label">Email</label>
                  <input required type="email" autoComplete="email" className="field" placeholder="you@example.com"
                    value={form.email} onChange={set('email')} />
                </div>
                <div className="field-wrap">
                  <label className="field-label">Password</label>
                  <div className="relative">
                    <input type={showPw ? 'text' : 'password'} required className="field pr-11"
                      placeholder="Create a strong password"
                      value={form.password} onChange={set('password')} />
                    <button type="button" onClick={() => setShowPw(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }}>
                      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {form.password && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                      {PW_CHECKS.map(c => (
                        <span key={c.label} className="flex items-center gap-1 text-xs transition-colors"
                          style={{ color: c.ok(form.password) ? '#059669' : 'var(--text3)' }}>
                          <CheckCircle2 size={11} />
                          {c.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-2 pt-1">
                  <button type="button" onClick={() => setStep(1)} className="btn-ghost flex-1">Back</button>
                  <button type="submit" disabled={!pwOk} className="btn-primary flex-[2] py-3">
                    {isArtist ? <>Artist Profile <ChevronRight size={14} /></> : <>Create Account <ArrowRight size={14} /></>}
                  </button>
                </div>
              </>
            )}

            {/* Step 3: Artist Profile */}
            {step === 3 && isArtist && (
              <>
                <div className="rounded-xl p-3.5 text-xs mb-2" style={{ background: 'var(--muted)', color: 'var(--text2)' }}>
                  This helps collectors trust and discover your work. You can update these anytime from your dashboard.
                </div>
                <div className="field-wrap">
                  <label className="field-label">City / Township</label>
                  <input required className="field" placeholder="Yangon, Mandalay, Bagan..." value={form.city} onChange={set('city')} />
                </div>
                <div className="field-wrap">
                  <label className="field-label">Art Style / Speciality</label>
                  <input required className="field" placeholder="e.g. Oil Painting, Water Color, Traditional Myanmar..." value={form.artStyle} onChange={set('artStyle')} />
                </div>
                <div className="field-wrap">
                  <label className="field-label">Short Bio <span style={{ color: 'var(--text3)', fontWeight: 400 }}>(min 30 chars)</span></label>
                  <textarea required minLength={30} className="field" rows={4}
                    placeholder="Tell collectors about yourself — your background, training, and what inspires your work."
                    value={form.bio} onChange={set('bio')} />
                  <div className="field-hint">{form.bio.length} / 500 characters</div>
                </div>
                <div className="field-wrap">
                  <label className="field-label">Phone <span style={{ color: 'var(--text3)', fontWeight: 400 }}>(optional)</span></label>
                  <input type="tel" className="field" placeholder="+95 9 123 456 789" value={form.phone} onChange={set('phone')} />
                </div>
                <div className="flex gap-2 pt-1">
                  <button type="button" onClick={() => setStep(2)} className="btn-ghost flex-1">Back</button>
                  <button type="submit" disabled={loading || form.bio.length < 30} className="btn-primary flex-[2] py-3">
                    {loading ? <><Loader2 size={15} className="spin-anim" /> Creating…</> : <>Create Artist Account <ArrowRight size={14} /></>}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
