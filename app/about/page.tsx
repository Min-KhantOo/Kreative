import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import Link from 'next/link'
import { ArrowRight, Heart, ShieldCheck, Star, Users } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="section-sm" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="wrap-md">
          <div className="eyebrow mb-4">Our Story</div>
          <h1 className="h1 mb-6">We built Kreative to help<br />Myanmar artists earn fairly</h1>
          <p className="lead max-w-2xl">
            Kreative started from a simple observation: Myanmar has extraordinary artists —
            painters trained in the classical Burmese tradition, sculptors preserving ancient craft,
            textile weavers keeping ethnic heritage alive — yet too few of them could reach the
            collectors who would love their work.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="section">
        <div className="wrap-md">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="h3 mb-5">What we believe</h2>
              <div className="space-y-5">
                {[
                  { icon: Heart,       title: 'Artists deserve fair pay',      desc: 'We take only 15%. Artists keep 85% of every sale — not the other way around. We succeed when our artists succeed.' },
                  { icon: ShieldCheck, title: 'Collectors deserve protection', desc: 'Every payment is held in escrow and manually verified. No art ships until we\'ve confirmed the funds. No exceptions.' },
                  { icon: Star,        title: 'Physical art has real value',    desc: 'We focus exclusively on original physical artworks. No prints, no digital files — only genuine objects that belong in homes and galleries.' },
                  { icon: Users,       title: 'Community matters',              desc: 'We verify every artist personally. We review every feature request. We answer every support message. This platform is small and we intend to keep it human.' },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ background: 'var(--muted)' }}>
                      <Icon size={15} style={{ color: 'var(--gold)' }} />
                    </div>
                    <div>
                      <div className="font-semibold text-sm mb-1" style={{ color: 'var(--ink)' }}>{title}</div>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-gray-100">
                <img src="/uploads/artwork/artwork_shwedagon.jpg" alt="Myanmar art" className="w-full h-full object-cover" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl overflow-hidden aspect-square bg-gray-100">
                  <img src="/uploads/artwork/artwork_vessel.jpg" alt="" className="w-full h-full object-cover" />
                </div>
                <div className="rounded-2xl overflow-hidden aspect-square bg-gray-100">
                  <img src="/uploads/artwork/artwork_textile.jpg" alt="" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Numbers */}
      <section className="section-sm" style={{ background: 'white', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="wrap">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              ['9', 'Art categories'],
              ['85%', 'Artist payout'],
              ['100%', 'Physical artworks'],
              ['1–2 days', 'Payment verification'],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="text-4xl font-medium mb-1" style={{ fontFamily: "'Cormorant Garamond', serif", color: 'var(--ink)' }}>{n}</div>
                <div className="text-sm" style={{ color: 'var(--text2)' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-sm">
        <div className="wrap-md text-center">
          <h2 className="h3 mb-4">Ready to join Kreative?</h2>
          <p className="muted mb-7 max-w-md mx-auto">Whether you create or collect — we'd love to have you.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/shop" className="btn-primary">Browse Artworks <ArrowRight size={15} /></Link>
            <Link href="/register" className="btn-outline">Create Account</Link>
            <Link href="/contact" className="btn-ghost">Get in Touch</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
