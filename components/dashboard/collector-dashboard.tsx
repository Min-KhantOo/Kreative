'use client'
/**
 * CollectorDashboard — purchase history, wishlist, order tracking
 */
import Link from 'next/link'
import ArtworkCard from '@/components/artwork/artwork-card'
import { ShoppingBag, Heart, DollarSign, Clock, ArrowRight, Package, QrCode } from 'lucide-react'
import QrPaymentModal from '@/components/payment/qr-payment-modal'
import { useState } from 'react'

type Props = {
  user: { id: string; name: string | null }
  orders: any[]
  favorites: any[]
  totalSpent: number
}

const STATUS_INFO: any = {
  PENDING_PAYMENT: { cls: 'status-pending', label: 'Awaiting Payment', icon: '⏳' },
  PAYMENT_REVIEW:  { cls: 'status-review',  label: 'Under Review',     icon: '🔍' },
  APPROVED:        { cls: 'status-approved', label: 'Approved',         icon: '✅' },
  PAID_TO_ARTIST:  { cls: 'status-paid',     label: 'Processing',       icon: '💸' },
  COMPLETED:       { cls: 'status-completed',label: 'Completed',        icon: '🎉' },
  CANCELLED:       { cls: 'status-cancelled',label: 'Cancelled',        icon: '❌' },
}

export function CollectorDashboard({ user, orders, favorites, totalSpent }: Props) {
  const [paymentOrder, setPaymentOrder] = useState<any | null>(null)

  return (
    <div className="space-y-7">
      <div>
        <h1 className="heading-sm">My <em>Collection</em></h1>
        <p className="page-subtitle">Welcome back, {user.name?.split(' ')[0]}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          [ShoppingBag, 'Total Orders',  orders.length,                  'text-blue-600', 'bg-blue-50'],
          [DollarSign,  'Total Spent',   `$${totalSpent.toLocaleString()}`, 'text-emerald-600', 'bg-emerald-50'],
          [Heart,       'Saved Works',   favorites.length,               'text-red-500', 'bg-red-50'],
        ].map(([Icon, label, val, cls, bg]: any) => (
          <div key={label} className="stat-card">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
              <Icon size={18} className={cls} />
            </div>
            <div>
              <div className="stat-lbl">{label}</div>
              <div className={`stat-val ${cls}`}>{val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Orders */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="heading-sm text-xl">My <em>Orders</em></h2>
          <Link href="/dashboard/orders" className="btn-ghost text-sm">All Orders <ArrowRight size={13} /></Link>
        </div>
        {orders.length === 0 ? (
          <div className="text-center py-14 text-ink/35">
            <Package size={36} className="mx-auto mb-3 text-ink/15" />
            <p className="text-sm mb-4">No orders yet. Browse artworks to start collecting.</p>
            <Link href="/shop" className="btn-gold">Browse Art</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map(o => {
              const info = STATUS_INFO[o.status] ?? {}
              return (
                <div key={o.id} className="flex items-center gap-4 p-4 rounded-2xl bg-cream/60 border border-black/4">
                  <div className="text-xl shrink-0">{info.icon}</div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/artwork/${o.artworkId}`} className="text-sm font-semibold hover:text-gold truncate block">
                      {o.artwork.title}
                    </Link>
                    <div className="text-xs text-ink/40">by {o.artwork.artist.name} · #{o.orderNumber}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-sm">${Number(o.amount).toLocaleString()}</div>
                    <span className={info.cls + ' text-xs'}>{info.label}</span>
                  </div>
                  {/* Show QR pay button if pending payment */}
                  {o.status === 'PENDING_PAYMENT' && (
                    <button
                      onClick={() => setPaymentOrder(o)}
                      className="btn-gold text-xs px-3 py-2 shrink-0 flex items-center gap-1.5">
                      <QrCode size={13} /> Pay Now
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Wishlist */}
      {favorites.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="heading-sm text-xl">My <em>Wishlist</em></h2>
            <Link href="/dashboard/favorites" className="btn-ghost text-sm">View All <ArrowRight size={13} /></Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {favorites.map(f => <ArtworkCard key={f.id} artwork={f.artwork} />)}
          </div>
        </div>
      )}

      {/* QR payment modal */}
      {paymentOrder && (
        <QrPaymentModal
          order={paymentOrder}
          onClose={() => setPaymentOrder(null)}
          onSuccess={() => setPaymentOrder(null)}
        />
      )}
    </div>
  )
}
