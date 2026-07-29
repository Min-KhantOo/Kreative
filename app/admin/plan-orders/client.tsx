'use client'

import { useState } from 'react'
import { formatPrice, formatDateTime } from '@/lib/utils'
import { Check, X, Loader2, Wallet } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'

export default function AdminPlanOrdersClient({ orders }: { orders: any[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)
  const [note, setNote] = useState('')

  const act = async (orderId: string, action: 'confirm' | 'reject') => {
    setLoading(orderId + action)
    try {
      const res = await fetch('/api/admin/plan-orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, action, adminNote: note || undefined }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data.error || 'Failed')
        return
      }
      toast.success(action === 'confirm' ? 'Plan credited to artist' : 'Order rejected')
      setNote('')
      router.refresh()
    } finally {
      setLoading(null)
    }
  }

  const pending = orders.filter((o) => o.status === 'PAYMENT_REVIEW')

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">Featured plan purchases</h1>
          <p className="page-sub">
            {pending.length} awaiting confirmation · Confirm payment → add credits (+ verify on &quot;Spotlight + verify&quot; plan)
          </p>
        </div>
      </div>

      <div className="field-wrap max-w-xl mb-6">
        <label className="field-label">Optional note (saved with confirm / reject)</label>
        <input className="field text-sm" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Internal note…" />
      </div>

      <div className="tbl-wrap overflow-x-auto">
        <table className="tbl">
          <thead>
            <tr>
              <th className="tbl-th">Order</th>
              <th className="tbl-th">Artist</th>
              <th className="tbl-th">Plan</th>
              <th className="tbl-th">Amount</th>
              <th className="tbl-th">Proof</th>
              <th className="tbl-th">Status</th>
              <th className="tbl-th">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="tbl-tr">
                <td className="tbl-td font-mono text-xs">{o.orderNumber}</td>
                <td className="tbl-td">
                  <Link href={`/profile/${o.user.id}`} className="text-sm font-medium hover:underline" style={{ color: 'var(--ink)' }}>
                    {o.user.name}
                  </Link>
                  <div className="text-xs" style={{ color: 'var(--text3)' }}>
                    Credits: {o.user.featureCredits} · Verified: {o.user.isVerified ? 'yes' : 'no'}
                  </div>
                </td>
                <td className="tbl-td text-sm">
                  {o.planLabel}
                  {o.includesVerification && (
                    <div className="text-xs text-blue-600 mt-0.5">Includes verification</div>
                  )}
                  <div className="text-xs" style={{ color: 'var(--text3)' }}>
                    +{o.featureSlots} slots
                  </div>
                </td>
                <td className="tbl-td font-medium">{formatPrice(o.amountMmK)}</td>
                <td className="tbl-td">
                  {o.paymentScreenshotUrl ? (
                    <a
                      href={o.paymentScreenshotUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <span className="relative w-12 h-12 rounded-lg border overflow-hidden inline-block" style={{ borderColor: 'var(--border)' }}>
                        <Image src={o.paymentScreenshotUrl} alt="" fill className="object-cover" unoptimized={o.paymentScreenshotUrl.startsWith('/')} />
                      </span>
                    </a>
                  ) : (
                    '—'
                  )}
                  {o.paymentReference && (
                    <div className="text-xs font-mono mt-1" style={{ color: 'var(--text3)' }}>
                      Ref: {o.paymentReference}
                    </div>
                  )}
                </td>
                <td className="tbl-td">
                  <span className="badge-gray text-xs">{o.status.replace(/_/g, ' ')}</span>
                  {o.confirmedAt && (
                    <div className="text-xs mt-1" style={{ color: 'var(--text3)' }}>
                      {formatDateTime(o.confirmedAt)}
                    </div>
                  )}
                </td>
                <td className="tbl-td">
                  {o.status === 'PAYMENT_REVIEW' ? (
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        className="btn-success text-xs py-1 px-2 flex items-center justify-center gap-1"
                        disabled={!!loading}
                        onClick={() => act(o.id, 'confirm')}
                      >
                        {loading === o.id + 'confirm' ? <Loader2 size={11} className="spin-anim" /> : <Check size={11} />}
                        Confirm
                      </button>
                      <button
                        type="button"
                        className="btn-danger text-xs py-1 px-2 flex items-center justify-center gap-1"
                        disabled={!!loading}
                        onClick={() => act(o.id, 'reject')}
                      >
                        {loading === o.id + 'reject' ? <Loader2 size={11} className="spin-anim" /> : <X size={11} />}
                        Reject
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs muted">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {orders.length === 0 && (
        <div className="card p-12 text-center muted text-sm">
          <Wallet size={24} className="mx-auto mb-2 opacity-20" />
          No plan purchases yet.
        </div>
      )}
    </div>
  )
}
