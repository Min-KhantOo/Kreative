'use client'
/**
 * ArtistDashboard — overview with revenue chart, artwork grid with edit links, recent sales
 */
import Link from 'next/link'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { DollarSign, Package, Palette, TrendingUp, PlusSquare, ArrowRight, Clock, Edit3, Eye, BadgeCheck, Star } from 'lucide-react'

type Props = {
  user: { id: string; name: string | null; isVerified?: boolean }
  artworks: any[]
  recentOrders: any[]
  totalEarnings: number
  pendingOrders: number
  monthlyData: { month: string; revenue: number }[]
}

const STATUS_CLS: Record<string, string> = {
  PENDING_PAYMENT: 'status-pending',
  PAYMENT_REVIEW:  'status-review',
  APPROVED:        'status-approved',
  PAID_TO_ARTIST:  'status-paid',
  COMPLETED:       'status-completed',
  CANCELLED:       'status-cancelled',
}

const STATUS_LABEL: Record<string, string> = {
  PENDING_PAYMENT: 'Awaiting Payment',
  PAYMENT_REVIEW:  'Under Review',
  APPROVED:        'Approved',
  PAID_TO_ARTIST:  'Paid to Artist',
  COMPLETED:       'Completed',
  CANCELLED:       'Cancelled',
}

export function ArtistDashboard({ user, artworks, recentOrders, totalEarnings, pendingOrders, monthlyData }: Props) {
  const available = artworks.filter(a => a.status === 'AVAILABLE').length
  const sold      = artworks.filter(a => a.status === 'SOLD').length

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-sm">
            Hello, <em>{user.name?.split(' ')[0]}</em>
            {user.isVerified && <BadgeCheck size={20} className="inline ml-2 text-blue-500" />}
          </h1>
          <p className="page-subtitle mt-1">Artist dashboard — your creative hub</p>
        </div>
        <Link href="/dashboard/artworks/new" className="btn-primary flex items-center gap-2">
          <PlusSquare size={16} /> Upload Artwork
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: DollarSign, label: 'Total Earnings',   value: `$${totalEarnings.toLocaleString()}`,  cls: 'text-emerald-600', bg: 'bg-emerald-50', sub: 'After 15% fee' },
          { icon: Package,    label: 'Total Sales',      value: recentOrders.length,                   cls: 'text-blue-600',    bg: 'bg-blue-50',    sub: `${pendingOrders} under review` },
          { icon: Palette,    label: 'Artworks',         value: artworks.length,                       cls: 'text-gold-dark',   bg: 'bg-gold/10',    sub: `${available} available · ${sold} sold` },
          { icon: TrendingUp, label: 'Pending Review',   value: pendingOrders,                         cls: 'text-amber-600',   bg: 'bg-amber-50',   sub: 'Awaiting admin check' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
              <s.icon size={18} className={s.cls} />
            </div>
            <div>
              <div className="stat-lbl">{s.label}</div>
              <div className={`stat-val ${s.cls}`}>{s.value}</div>
              <div className="stat-sub">{s.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue chart */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="heading-sm text-xl">Revenue <em>Overview</em></h2>
            <p className="body-sm mt-0.5">Monthly earnings (after platform fee)</p>
          </div>
          <Link href="/dashboard/analytics" className="btn-ghost text-sm">
            Full Analytics <ArrowRight size={13} />
          </Link>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={monthlyData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0ece4" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6b6660', fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#6b6660', fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} width={50} />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontFamily: 'DM Sans', fontSize: 12 }}
              formatter={(v: any) => [`$${Number(v).toLocaleString()}`, 'Revenue']}
            />
            <Bar dataKey="revenue" fill="#C9A84C" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">

        {/* Artworks grid — with edit links */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="heading-sm text-xl">Your <em>Works</em></h2>
            <Link href="/dashboard/artworks/new" className="btn-ghost text-sm">
              <PlusSquare size={14} /> Add New
            </Link>
          </div>
          {artworks.length > 0 ? (
            <div className="space-y-2">
              {artworks.map(a => {
                const statusCls = a.status === 'AVAILABLE' ? 'badge-green' : a.status === 'SOLD' ? 'badge-red' : 'badge-yellow'
                return (
                  <div key={a.id} className="flex items-center gap-3 p-3 rounded-2xl border border-black/4 hover:border-black/10 hover:bg-cream/50 transition-all group">
                    {/* Artwork thumbnail */}
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold/30 to-gold/10 flex items-center justify-center shrink-0 overflow-hidden">
                      {a.imageUrl
                        ? <img src={a.imageUrl} alt="" className="w-full h-full object-cover" />
                        : <span className="font-serif text-gold font-semibold text-base">{a.title[0]}</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate">{a.title}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={statusCls}>{a.status}</span>
                        <span className="text-xs text-ink/40">${Number(a.price).toLocaleString()}</span>
                        {a._count && (
                          <span className="text-xs text-ink/30">
                            ♥ {a._count.likes} · 👁 {a.viewCount ?? 0}
                          </span>
                        )}
                      </div>
                    </div>
                    {/* Actions (visible on hover) */}
                    <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link href={`/artwork/${a.id}`}
                        className="w-8 h-8 rounded-xl border border-black/8 flex items-center justify-center text-ink/40 hover:text-ink hover:border-black/20 transition-all">
                        <Eye size={13} />
                      </Link>
                      <Link href={`/dashboard/artworks/${a.id}/edit`}
                        className="w-8 h-8 rounded-xl border border-black/8 flex items-center justify-center text-ink/40 hover:text-gold hover:border-gold/30 transition-all">
                        <Edit3 size={13} />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-14 text-ink/35">
              <Palette size={36} className="mx-auto mb-3 text-ink/15" />
              <p className="text-sm mb-4">No artworks yet. Upload your first piece!</p>
              <Link href="/dashboard/artworks/new" className="btn-gold">Upload Artwork</Link>
            </div>
          )}
        </div>

        {/* Recent sales */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="heading-sm text-xl">Recent <em>Sales</em></h2>
            <Link href="/dashboard/orders" className="btn-ghost text-sm">
              All Sales <ArrowRight size={13} />
            </Link>
          </div>
          {recentOrders.length > 0 ? (
            <div className="space-y-3">
              {recentOrders.map(o => (
                <div key={o.id} className="flex items-center gap-3 py-3 border-b border-black/4 last:border-0">
                  <div className="w-10 h-10 rounded-xl bg-cream-2 flex items-center justify-center shrink-0">
                    <Package size={16} className="text-ink/40" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-ink truncate">{o.artwork.title}</div>
                    <div className="text-xs text-ink/40">from {o.collector.name} · #{o.orderNumber}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-emerald-600">${Number(o.amount).toLocaleString()}</div>
                    <span className={`${STATUS_CLS[o.status] ?? 'badge-gray'} text-[10px]`}>
                      {STATUS_LABEL[o.status] ?? o.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-14 text-ink/35">
              <Clock size={32} className="mx-auto mb-3 text-ink/15" />
              <p className="text-sm">Sales will appear here once you get orders.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
