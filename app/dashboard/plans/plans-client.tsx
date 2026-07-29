'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { formatPrice } from '@/lib/utils'
import {
  Loader2,
  Shield,
  Star,
  Upload,
  QrCode,
  Check,
  Wallet,
  Sparkles,
  BadgeCheck,
  Zap,
} from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

type Plan = {
  id: string
  label: string
  featureSlots: number
  includesVerification: boolean
  priceKyats: number
  description: string
}

type PayInfo = {
  adminPaymentQr: string | null
  adminPaymentMethod: string | null
  adminPaymentName: string | null
  adminPaymentNumber: string | null
}

export default function PlansClient() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState<string | null>(null)
  const [plans, setPlans] = useState<Plan[]>([])
  const [singlePrice, setSinglePrice] = useState(5000)
  const [credits, setCredits] = useState(0)
  const [freeUsed, setFreeUsed] = useState(true)
  const [payInfo, setPayInfo] = useState<PayInfo | null>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [openPlanId, setOpenPlanId] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [reference, setReference] = useState('')
  const [amountSent, setAmountSent] = useState('')

  useEffect(() => {
    ;(async () => {
      try {
        const [fp, prof, po, site] = await Promise.all([
          fetch('/api/artist/feature-plans').then((r) => r.json()),
          fetch('/api/user/profile').then((r) => r.json()),
          fetch('/api/artist/plan-orders').then((r) => r.json()),
          fetch('/api/site/payment-info').then((r) => r.json()),
        ])
        if (fp.plans) setPlans(fp.plans)
        if (typeof fp.singleFeaturePricePaid === 'number') setSinglePrice(fp.singleFeaturePricePaid)
        if (typeof prof.featureCredits === 'number') setCredits(prof.featureCredits)
        setFreeUsed(!!prof.freeFeatureUsed)
        setPayInfo(site)
        if (Array.isArray(po)) setOrders(po)
      } catch {
        toast.error('Could not load plans')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const selectPlan = (p: Plan) => {
    setOpenPlanId(p.id === openPlanId ? null : p.id)
    setFile(null)
    setReference('')
    setAmountSent(String(p.priceKyats))
  }

  const submitPlan = async (p: Plan) => {
    if (!file) {
      toast.error('Attach your payment screenshot')
      return
    }
    setSubmitting(p.id)
    try {
      const fd = new FormData()
      fd.set('planId', p.id)
      fd.set('screenshot', file)
      fd.set('referenceNumber', reference)
      fd.set('amountSent', amountSent)
      const res = await fetch('/api/artist/plan-orders', { method: 'POST', body: fd })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data.error || 'Failed')
        return
      }
      toast.success('Submitted — we will confirm your payment soon.')
      setOpenPlanId(null)
      setFile(null)
      setReference('')
      router.refresh()
      const [prof, po] = await Promise.all([
        fetch('/api/user/profile').then((r) => r.json()),
        fetch('/api/artist/plan-orders').then((r) => r.json()),
      ])
      if (typeof prof.featureCredits === 'number') setCredits(prof.featureCredits)
      if (Array.isArray(po)) setOrders(po)
    } catch {
      toast.error('Network error')
    } finally {
      setSubmitting(null)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 justify-center">
        <Loader2 className="spin-anim" size={22} style={{ color: 'var(--gold-dk)' }} />
        <p className="text-sm" style={{ color: 'var(--text2)' }}>
          Loading plans…
        </p>
      </div>
    )
  }

  const perFeature = (kyats: number, slots: number) =>
    slots > 0 ? Math.round(kyats / slots) : 0

  return (
    <div className="space-y-10 pb-8">
      <div className="page-hdr">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider mb-3 border"
            style={{ borderColor: 'rgba(184,146,74,0.35)', color: 'var(--gold-dk)', background: 'rgba(255,251,235,0.6)' }}>
            <Sparkles size={12} strokeWidth={2.25} /> Homepage visibility
          </div>
          <h1 className="page-ttl mb-2">Featured plans</h1>
          <p className="page-sub leading-relaxed">
            Buy bundles of feature credits for the shop homepage. Pay by bank transfer or KBZPay, then upload your receipt—we confirm and credit your account.
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div
          className="rounded-2xl border p-5 flex flex-col gap-1"
          style={{
            borderColor: 'var(--border)',
            background: 'linear-gradient(145deg, white 0%, var(--muted) 100%)',
          }}
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text3)' }}>
            Your credits
          </span>
          <span className="text-3xl font-semibold tabular-nums" style={{ fontFamily: "'Cormorant Garamond', serif", color: 'var(--ink)' }}>
            {credits}
          </span>
          <span className="text-xs leading-snug" style={{ color: 'var(--text2)' }}>
            Feature requests left in your balance
          </span>
        </div>
        <div
          className="rounded-2xl border p-5 flex flex-col gap-1"
          style={{
            borderColor: 'rgba(184,146,74,0.35)',
            background: 'linear-gradient(145deg, rgba(255,251,235,0.85) 0%, white 70%)',
          }}
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--gold-dk)' }}>
            <GiftDot freeUsed={freeUsed} /> Free feature
          </span>
          <span className="text-lg font-semibold" style={{ fontFamily: "'Cormorant Garamond', serif", color: 'var(--ink)' }}>
            {freeUsed ? 'Already redeemed' : 'Available once'}
          </span>
          <span className="text-xs leading-snug" style={{ color: 'var(--text2)' }}>
            One complimentary homepage feature per artist (admin review)
          </span>
        </div>
        <div
          className="rounded-2xl border p-5 flex flex-col gap-1"
          style={{ borderColor: 'var(--border)', background: 'white' }}
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text3)' }}>
            Single add-on
          </span>
          <span className="text-3xl font-semibold tabular-nums" style={{ fontFamily: "'Cormorant Garamond', serif", color: 'var(--ink)' }}>
            {formatPrice(singlePrice)}
          </span>
          <span className="text-xs leading-snug" style={{ color: 'var(--text2)' }}>
            Per feature when you have no bundle credits left
          </span>
        </div>
      </div>

      <div>
        <h2 className="text-xl sm:text-2xl font-medium mb-1" style={{ fontFamily: "'Cormorant Garamond', serif", color: 'var(--ink)' }}>
          Bundles
        </h2>
        <p className="text-sm mb-6 max-w-xl" style={{ color: 'var(--text2)' }}>
          Larger packs lower your cost per homepage placement. Verification is included only on the Spotlight bundle.
        </p>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {plans.map((p) => {
            const popular = p.id === 'growth_10'
            const verificationBundle = p.includesVerification
            const unit = perFeature(p.priceKyats, p.featureSlots)

            return (
              <div
                key={p.id}
                className={`relative flex flex-col rounded-2xl border overflow-hidden transition-shadow duration-300 ${
                  popular ? 'shadow-[0_20px_50px_-24px_rgba(0,0,0,0.18)] md:-mt-1 md:mb-1' : 'shadow-sm hover:shadow-md'
                }`}
                style={{
                  borderColor: popular ? 'rgba(184,146,74,0.45)' : 'var(--border)',
                  background: popular
                    ? 'linear-gradient(180deg, rgba(255,251,235,0.75) 0%, white 42%)'
                    : 'white',
                }}
              >
                {popular ? (
                  <div
                    className="absolute top-0 inset-x-0 h-1"
                    style={{ background: 'linear-gradient(90deg, var(--gold-lt), var(--gold), var(--gold-dk))' }}
                  />
                ) : null}

                <div className="p-6 sm:p-7 flex flex-col flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                        style={{
                          borderColor: 'rgba(184,146,74,0.3)',
                          background: 'rgba(255,251,235,0.5)',
                          color: 'var(--gold-dk)',
                        }}
                      >
                        <Wallet size={18} strokeWidth={2} />
                      </span>
                      <div>
                        <h3 className="font-semibold text-base leading-tight" style={{ color: 'var(--ink)' }}>
                          {p.label}
                        </h3>
                        <p className="text-[11px] uppercase tracking-wider font-semibold mt-0.5" style={{ color: 'var(--text3)' }}>
                          Bundle
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 justify-end">
                      {popular ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-[var(--ink)] text-white">
                          <Zap size={10} /> Popular
                        </span>
                      ) : null}
                      {verificationBundle ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border border-blue-200 bg-blue-50 text-blue-800">
                          <BadgeCheck size={10} /> Verify
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="mb-5">
                    <p className="text-4xl sm:text-[2.35rem] font-semibold tabular-nums leading-none" style={{ fontFamily: "'Cormorant Garamond', serif", color: 'var(--ink)' }}>
                      {formatPrice(p.priceKyats)}
                    </p>
                    <p className="text-xs mt-2" style={{ color: 'var(--text3)' }}>
                      ≈ {formatPrice(unit)} per feature · {p.featureSlots} placement{p.featureSlots !== 1 ? 's' : ''}
                    </p>
                  </div>

                  <div className="flex-1 flex flex-col mb-6">
                    <ul className="space-y-2.5 text-sm" style={{ color: 'var(--text2)' }}>
                      <li className="flex gap-2.5">
                        <Check size={16} className="shrink-0 mt-0.5" style={{ color: 'var(--gold-dk)' }} strokeWidth={2.5} />
                        <span>
                          {p.featureSlots} homepage feature {p.featureSlots === 1 ? 'credit' : 'credits'} after payment is confirmed
                        </span>
                      </li>
                      {verificationBundle ? (
                        <li className="flex gap-2.5">
                          <Shield size={16} className="shrink-0 mt-0.5 text-blue-600" strokeWidth={2} />
                          <span>Includes artist verification once admin confirms payment</span>
                        </li>
                      ) : null}
                    </ul>
                    <p className="text-sm leading-relaxed mt-4 pl-[1.625rem]" style={{ color: 'var(--text3)' }}>
                      {p.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    className={popular ? 'btn-gold w-full py-3 text-sm rounded-xl' : 'btn-primary w-full py-3 text-sm rounded-xl'}
                    onClick={() => selectPlan(p)}
                  >
                    {openPlanId === p.id ? 'Close payment' : 'Pay with bank / KBZPay'}
                  </button>

                  {openPlanId === p.id && (
                    <div
                      className="mt-6 pt-6 border-t space-y-5 rounded-xl p-4 -mx-1 sm:-mx-2"
                      style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white shrink-0"
                          style={{ background: 'var(--ink)' }}
                        >
                          1
                        </span>
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text3)' }}>
                            Send payment
                          </div>
                          <div className="text-sm font-medium" style={{ color: 'var(--ink)' }}>
                            {formatPrice(p.priceKyats)} to Kreative
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-center">
                        <div
                          className="w-44 h-44 rounded-2xl border-2 flex items-center justify-center overflow-hidden relative bg-white shadow-inner"
                          style={{ borderColor: 'rgba(184,146,74,0.25)' }}
                        >
                          {payInfo?.adminPaymentQr ? (
                            <Image
                              src={payInfo.adminPaymentQr}
                              alt="Payment QR"
                              width={176}
                              height={176}
                              className="object-contain"
                              unoptimized={payInfo.adminPaymentQr.startsWith('/')}
                            />
                          ) : (
                            <QrCode size={56} style={{ color: 'var(--text3)' }} />
                          )}
                        </div>
                      </div>

                      <dl className="text-xs space-y-2 rounded-xl border bg-white px-4 py-3" style={{ borderColor: 'var(--border)' }}>
                        <div className="flex justify-between gap-4">
                          <dt style={{ color: 'var(--text3)' }}>Method</dt>
                          <dd className="font-medium text-right" style={{ color: 'var(--ink)' }}>
                            {payInfo?.adminPaymentMethod || '—'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt style={{ color: 'var(--text3)' }}>Account name</dt>
                          <dd className="font-medium text-right" style={{ color: 'var(--ink)' }}>
                            {payInfo?.adminPaymentName || '—'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt style={{ color: 'var(--text3)' }}>Number</dt>
                          <dd className="font-medium text-right tabular-nums" style={{ color: 'var(--ink)' }}>
                            {payInfo?.adminPaymentNumber || '—'}
                          </dd>
                        </div>
                      </dl>

                      <div>
                        <label className="field-label">Payment screenshot *</label>
                        <label className="drop-zone flex flex-col items-center py-5 cursor-pointer rounded-xl border bg-white">
                          <Upload size={22} className="mb-1.5" style={{ color: 'var(--gold-dk)' }} />
                          <span className="text-xs font-medium" style={{ color: 'var(--text2)' }}>
                            {file ? file.name : 'Tap to attach screenshot'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                          />
                        </label>
                      </div>
                      <div className="field-wrap">
                        <label className="field-label">Reference #</label>
                        <input className="field text-sm bg-white" value={reference} onChange={(e) => setReference(e.target.value)} />
                      </div>
                      <div className="field-wrap">
                        <label className="field-label">Amount sent (kyats)</label>
                        <input
                          type="number"
                          className="field text-sm bg-white"
                          value={amountSent}
                          onChange={(e) => setAmountSent(e.target.value)}
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white shrink-0"
                          style={{ background: 'var(--gold)' }}
                        >
                          2
                        </span>
                        <div className="flex-1">
                          <button
                            type="button"
                            className="btn-gold w-full py-2.5 text-sm rounded-xl"
                            disabled={!!submitting}
                            onClick={() => submitPlan(p)}
                          >
                            {submitting === p.id ? (
                              <Loader2 size={14} className="spin-anim" />
                            ) : (
                              'Submit payment proof'
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div
        className="rounded-2xl border overflow-hidden"
        style={{ borderColor: 'var(--border)', background: 'white' }}
      >
        <div
          className="px-5 py-4 sm:px-6 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
          style={{ borderColor: 'var(--border)', background: 'linear-gradient(180deg, var(--muted) 0%, white 100%)' }}
        >
          <h3 className="font-semibold text-base flex items-center gap-2" style={{ fontFamily: "'Cormorant Garamond', serif", color: 'var(--ink)' }}>
            <Star size={17} style={{ color: 'var(--gold-dk)' }} fill="currentColor" className="opacity-90" /> Order history
          </h3>
          <p className="text-xs" style={{ color: 'var(--text3)' }}>
            Confirmed orders add credits automatically
          </p>
        </div>
        <div className="p-5 sm:p-6">
          {orders.length === 0 ? (
            <div className="text-center py-10 px-4 rounded-xl border border-dashed" style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}>
              <Wallet size={28} className="mx-auto mb-2 opacity-30" style={{ color: 'var(--ink)' }} />
              <p className="text-sm font-medium" style={{ color: 'var(--text2)' }}>
                No plan purchases yet
              </p>
              <p className="text-xs mt-1 max-w-xs mx-auto" style={{ color: 'var(--text3)' }}>
                When you complete a bundle payment, it will show up here with status updates.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--border)' }}>
              <table className="tbl w-full text-sm">
                <thead>
                  <tr style={{ background: 'var(--muted)' }}>
                    <th className="tbl-th">Order</th>
                    <th className="tbl-th">Plan</th>
                    <th className="tbl-th">Amount</th>
                    <th className="tbl-th">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="tbl-tr">
                      <td className="tbl-td font-mono text-xs">{o.orderNumber}</td>
                      <td className="tbl-td font-medium">{o.planLabel}</td>
                      <td className="tbl-td tabular-nums">{formatPrice(o.amountMmK)}</td>
                      <td className="tbl-td">
                        <span className="badge-gray text-xs">{o.status.replace(/_/g, ' ')}</span>
                        {o.status === 'CONFIRMED' && o.confirmedAt && (
                          <div className="text-xs mt-1 flex items-center gap-1" style={{ color: 'var(--text3)' }}>
                            <Check size={12} className="text-emerald-600" strokeWidth={2.5} /> Credited
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function GiftDot({ freeUsed }: { freeUsed: boolean }) {
  return (
    <span
      className="inline-block h-2 w-2 rounded-full shrink-0"
      style={{ background: freeUsed ? 'var(--text3)' : 'var(--gold)' }}
      title={freeUsed ? 'Used' : 'Available'}
    />
  )
}
