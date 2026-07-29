import Link from 'next/link'
import { prisma } from '@/lib/db'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import { formatPrice } from '@/lib/utils'
import { FEATURE_PLANS } from '@/lib/feature-plans'
import {
  ArrowRight,
  BadgeCheck,
  Palette,
  Sparkles,
  Wallet,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function ForArtistsPage() {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: 'settings' },
    select: { featurePricePaid: true },
  })
  const paid = settings?.featurePricePaid ?? 5000

  return (
    <div className="min-h-screen" style={{ background: 'var(--surface)' }}>
      <Navbar />

      <section className="border-b" style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}>
        <div className="wrap py-12 md:py-16">
          <div className="max-w-3xl">
            <div className="eyebrow mb-3">For artists</div>
            <h1 className="h1 mb-4" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
              Sell paintings • Get a featured listing plan
            </h1>
            <p className="text-lg leading-relaxed" style={{ color: 'var(--text2)' }}>
              Kreative is a paintings-only marketplace. Every artist gets <strong style={{ color: 'var(--ink)' }}>one free</strong>{' '}
              featured request (admin review). After that, buy <strong style={{ color: 'var(--ink)' }}>bundles</strong> with credits
              or pay per feature — see tiers below.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap space-y-12">
          <div className="max-w-3xl space-y-4">
            <h2 className="h3" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
              Featured listing plans
            </h2>
            <p className="text-sm" style={{ color: 'var(--text2)' }}>
              When you publish a listing, you can ask for it to be featured. Featured works get extra visibility on the
              homepage and in curation — we review every request so quality stays high.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4 xl:items-stretch">
              <div className="card p-4 sm:p-5 flex flex-col min-h-0">
                <div className="flex items-center gap-1.5 mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text3)' }}>
                  <Sparkles size={13} /> Free slot
                </div>
                <div className="text-xl sm:text-2xl font-semibold leading-tight mb-1" style={{ fontFamily: "'Cormorant Garamond', serif", color: 'var(--ink)' }}>
                  1× free
                </div>
                <p className="text-[11px] sm:text-xs leading-snug mt-auto" style={{ color: 'var(--text2)' }}>
                  Once per artist · one homepage feature request · admin review
                </p>
              </div>

              {FEATURE_PLANS.map((p) => (
                <div
                  key={p.id}
                  className="card p-4 sm:p-5 border-2 flex flex-col min-h-0"
                  style={{ borderColor: 'rgba(184,146,74,0.35)', background: 'linear-gradient(165deg, rgba(255,251,235,0.55) 0%, white 70%)' }}
                >
                  <div className="flex items-center gap-1.5 mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--gold-dk)' }}>
                    <Wallet size={13} /> {p.label}
                  </div>
                  <div className="text-xl sm:text-2xl font-semibold leading-tight tabular-nums" style={{ fontFamily: "'Cormorant Garamond', serif", color: 'var(--ink)' }}>
                    {formatPrice(p.priceKyats)}
                  </div>
                  <p className="text-[11px] sm:text-xs leading-snug mt-auto pt-2" style={{ color: 'var(--text2)' }}>
                    <span className="font-medium" style={{ color: 'var(--ink)' }}>{p.featureSlots}</span>
                    {' '}homepage credit{p.featureSlots !== 1 ? 's' : ''}
                    {p.includesVerification ? (
                      <span>
                        {' '}
                        · <BadgeCheck size={11} className="inline text-blue-600 align-[-0.125em]" aria-hidden /> verification
                      </span>
                    ) : null}
                  </p>
                </div>
              ))}

              <div className="card p-4 sm:p-5 flex flex-col min-h-0">
                <div className="flex items-center gap-1.5 mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text3)' }}>
                  <Wallet size={13} /> À la carte
                </div>
                <div className="text-xl sm:text-2xl font-semibold leading-tight tabular-nums" style={{ fontFamily: "'Cormorant Garamond', serif", color: 'var(--ink)' }}>
                  {formatPrice(paid)}
                  <span className="text-sm font-normal whitespace-nowrap" style={{ color: 'var(--text3)' }}>
                    {' '}
                    / feature
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs leading-snug mt-auto pt-2" style={{ color: 'var(--text2)' }}>
                  Pay per request when your bundle balance is empty · receipt confirmed before approval
                </p>
              </div>
          </div>

          <div className="max-w-3xl">
            <p className="text-sm" style={{ color: 'var(--text2)' }}>
              Buy bundles in <Link href="/dashboard/plans" className="underline font-medium" style={{ color: 'var(--gold-dk)' }}>Dashboard → Featured plans</Link>{' '}
              (artist account): scan the platform QR, upload your receipt; after admin confirms, credits appear automatically.
              The <strong>Spotlight + verify</strong> plan also activates verification when payment is confirmed.
            </p>
          </div>

          <div className="card p-6 md:p-8 max-w-3xl">
            <div className="flex items-start gap-3 mb-3">
              <BadgeCheck className="shrink-0 text-amber-700" size={22} />
              <div>
                <h3 className="font-semibold mb-1" style={{ color: 'var(--ink)' }}>Verified artists</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
                  Verification is optional for your free slot. The <strong>Spotlight + verify</strong> bundle includes verification
                  when we confirm payment. Otherwise you can request verification separately in Settings.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <Link href="/register" className="btn-gold inline-flex justify-center items-center gap-2">
              Create artist account <ArrowRight size={16} />
            </Link>
            <Link href="/dashboard/artworks/new" className="btn-primary inline-flex justify-center items-center gap-2">
              <Palette size={16} /> New listing
            </Link>
            <Link href="/dashboard/plans" className="btn-outline inline-flex justify-center">
              Featured plans (buy bundles)
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
