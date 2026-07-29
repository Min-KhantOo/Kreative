'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Palette, Eye, EyeOff, Loader2, AlertCircle, ArrowRight } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm]     = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await signIn('credentials', { email: form.email, password: form.password, redirect: false })
    if (res?.error) { setError('Incorrect email or password.'); setLoading(false); return }
    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left – artwork panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden" style={{ background: 'var(--ink)' }}>
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px,transparent 1px)', backgroundSize: '28px 28px' }} />

        <Link href="/" className="relative z-10 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <Palette size={17} className="text-white" />
          </div>
          <span className="text-white font-semibold" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.3rem' }}>Kreative</span>
        </Link>

        <div className="relative z-10">
          <blockquote className="text-white mb-8" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '2.25rem', lineHeight: 1.15, fontWeight: 400 }}>
            "Art is not what you see, but what you make others see."
          </blockquote>
          <div className="text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>— Edgar Degas</div>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-2.5">
          {['artwork_shwedagon', 'artwork_inle', 'artwork_bagan', 'artwork_vessel', 'artwork_textile', 'artwork_riverfront'].map(name => (
            <div key={name} className="aspect-square rounded-lg overflow-hidden bg-white/5">
              <img src={`/uploads/artwork/${name}.jpg`} alt="" className="w-full h-full object-cover opacity-60" />
            </div>
          ))}
        </div>
      </div>

      {/* Right – form */}
      <div className="flex items-center justify-center px-6 py-12 lg:px-16" style={{ background: 'var(--surface)' }}>
        <div className="w-full max-w-[380px]">
          {/* Mobile logo */}
          <Link href="/" className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--ink)' }}>
              <Palette size={15} className="text-white" />
            </div>
            <span className="font-semibold" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.2rem', color: 'var(--ink)' }}>Kreative</span>
          </Link>

          <h1 className="h3 mb-1">Welcome back</h1>
          <p className="text-sm mb-8" style={{ color: 'var(--text2)' }}>
            New here?{' '}
            <Link href="/register" className="font-semibold hover:underline" style={{ color: 'var(--gold-dk)' }}>Create an account</Link>
          </p>

          {error && (
            <div className="alert-err mb-5 text-sm">
              <AlertCircle size={14} className="shrink-0 mt-0.5" /> {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div className="field-wrap">
              <label className="field-label">Email</label>
              <input type="email" required autoComplete="email" className="field" placeholder="you@example.com"
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="field-wrap">
              <label className="field-label">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} required autoComplete="current-password"
                  className="field pr-11" placeholder="Your password"
                  value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                <button type="button" onClick={() => setShowPw(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: 'var(--text3)' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm mt-2">
              {loading ? <><Loader2 size={15} className="spin-anim" /> Signing in…</> : <>Sign In <ArrowRight size={14} /></>}
            </button>
          </form>

          <div className="divider my-6" />
          <div className="rounded-xl p-4 text-xs space-y-1.5" style={{ background: 'var(--muted)', color: 'var(--text2)' }}>
            <div className="font-semibold text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text3)' }}>Demo Accounts</div>
            <div><strong>Admin:</strong> admin@kreative.mm / Admin123!</div>
            <div><strong>Artist:</strong> nilar.tun@kreative.mm / Artist123!</div>
            <div className="text-[11px] pl-1">pyae.sone@ · khin.sandar@ kreative.mm — same password</div>
            <div><strong>Collector:</strong> collector@kreative.mm / Collect123!</div>
          </div>
        </div>
      </div>
    </div>
  )
}
