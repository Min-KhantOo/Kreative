'use client'
import { useMemo, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from 'recharts'
import { formatPrice, formatDate } from '@/lib/utils'
import { Eye, TrendingUp, Package, Star, Palette, CalendarRange } from 'lucide-react'
import Link from 'next/link'

function toYmdLocal(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function defaultLast30Ymd() {
  const to = new Date()
  const from = new Date(to)
  from.setDate(from.getDate() - 29)
  return { from: toYmdLocal(from), to: toYmdLocal(to) }
}

/** Inclusive local-day bounds from `YYYY-MM-DD` inputs */
function orderCreatedInRange(createdAt: string | Date, fromYmd: string, toYmd: string) {
  const t = new Date(createdAt).getTime()
  let lo = -Infinity
  let hi = Infinity
  if (fromYmd) {
    const [y, m, d] = fromYmd.split('-').map(Number)
    lo = new Date(y, m - 1, d, 0, 0, 0, 0).getTime()
  }
  if (toYmd) {
    const [y, m, d] = toYmd.split('-').map(Number)
    hi = new Date(y, m - 1, d, 23, 59, 59, 999).getTime()
  }
  return t >= lo && t <= hi
}

export default function AnalyticsClient({ artworks, orders, totalViews }: any) {
  const [{ from: rangeFrom, to: rangeTo }, setRange] = useState(defaultLast30Ymd)

  const filteredOrders = useMemo(
    () => orders.filter((o: any) => orderCreatedInRange(o.createdAt, rangeFrom, rangeTo)),
    [orders, rangeFrom, rangeTo],
  )

  const periodEarnings = useMemo(
    () => filteredOrders.reduce((s: number, o: any) => s + Number(o.artistPayout), 0),
    [filteredOrders],
  )

  const revenueData = useMemo(() => {
    const byKey: Record<string, number> = {}
    filteredOrders.forEach((o: any) => {
      const d = new Date(o.createdAt)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      byKey[key] = (byKey[key] || 0) + Number(o.artistPayout)
    })
    return Object.keys(byKey)
      .sort()
      .map((key) => {
        const [y, m] = key.split('-').map(Number)
        const label = new Date(y, m - 1, 1).toLocaleString('en-GB', { month: 'short', year: '2-digit' })
        return { month: label, revenue: byKey[key] }
      })
  }, [filteredOrders])

  const periodLabel =
    rangeFrom && rangeTo
      ? `${formatDate(rangeFrom)} — ${formatDate(rangeTo)}`
      : rangeFrom
        ? `From ${formatDate(rangeFrom)}`
        : rangeTo
          ? `Until ${formatDate(rangeTo)}`
          : 'All time'

  const viewData = artworks.slice(0, 8).map((a: any) => ({
    name: a.title.length > 14 ? a.title.slice(0, 14) + '…' : a.title,
    views: a.viewCount,
    likes: a._count.likes,
  }))

  return (
    <div>
      <div className="page-hdr"><h1 className="page-ttl">Analytics</h1></div>

      {/* Date range for sales & earnings */}
      <div
        className="card p-4 sm:p-5 mb-6 flex flex-col gap-4"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <CalendarRange size={18} style={{ color: 'var(--gold)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
            Sales & earnings period
          </span>
          <span className="text-xs sm:text-sm" style={{ color: 'var(--text3)' }}>
            ({periodLabel})
          </span>
        </div>
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 sm:items-end">
          <div className="field-wrap flex-1 min-w-[140px]">
            <label className="field-label" htmlFor="analytics-from">
              Start date
            </label>
            <input
              id="analytics-from"
              type="date"
              className="field text-sm"
              value={rangeFrom}
              onChange={(e) => setRange((r) => ({ ...r, from: e.target.value }))}
            />
          </div>
          <div className="field-wrap flex-1 min-w-[140px]">
            <label className="field-label" htmlFor="analytics-to">
              End date
            </label>
            <input
              id="analytics-to"
              type="date"
              className="field text-sm"
              value={rangeTo}
              onChange={(e) => setRange((r) => ({ ...r, to: e.target.value }))}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-outline text-sm py-2 px-3"
              onClick={() => setRange(defaultLast30Ymd())}
            >
              Last 30 days
            </button>
            <button
              type="button"
              className="btn-outline text-sm py-2 px-3"
              onClick={() => {
                const y = new Date().getFullYear()
                setRange({ from: `${y}-01-01`, to: toYmdLocal(new Date()) })
              }}
            >
              This year
            </button>
            <button
              type="button"
              className="btn-outline text-sm py-2 px-3"
              onClick={() => setRange({ from: '', to: '' })}
            >
              All time
            </button>
          </div>
        </div>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--text3)' }}>
          Total earnings, paid sales count, and the revenue chart use orders in this date range (by order date).
          Views and the table below are lifetime totals per artwork.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: TrendingUp, label: 'Earnings (period)', value: formatPrice(periodEarnings) },
          { icon: Eye,        label: 'Total Views (all time)', value: totalViews.toLocaleString() },
          { icon: Palette,    label: 'Artworks', value: artworks.length },
          { icon: Package,    label: 'Paid Sales (period)', value: filteredOrders.length },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="stat-card">
            <Icon size={16} style={{ color: 'var(--gold)' }} />
            <div className="stat-num text-2xl">{value}</div>
            <div className="stat-lbl">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <h3 className="text-sm font-semibold mb-5" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.05rem' }}>Views & Likes</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={viewData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text3)' }} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--border)' }} />
              <Bar dataKey="views" fill="var(--ink)"  radius={[4,4,0,0]} name="Views" />
              <Bar dataKey="likes" fill="var(--gold)" radius={[4,4,0,0]} name="Likes" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h3 className="text-sm font-semibold mb-5" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.05rem' }}>Revenue Over Time</h3>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={revenueData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--text3)' }} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} />
                <Tooltip formatter={(v: any) => formatPrice(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Line type="monotone" dataKey="revenue" stroke="var(--gold)" strokeWidth={2}
                  dot={{ fill: 'var(--gold)', strokeWidth: 0, r: 4 }} name="Earnings" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-sm" style={{ color: 'var(--text3)' }}>
              No sales data yet
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="tbl-wrap">
        <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-semibold" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.05rem' }}>Artwork Performance</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                <th className="tbl-th">Title</th>
                <th className="tbl-th">Category</th>
                <th className="tbl-th">Price</th>
                <th className="tbl-th">Views</th>
                <th className="tbl-th">Likes</th>
                <th className="tbl-th">Status</th>
                <th className="tbl-th">Featured</th>
              </tr>
            </thead>
            <tbody>
              {artworks.map((a: any) => (
                <tr key={a.id} className="tbl-tr">
                  <td className="tbl-td">
                    <Link href={`/artwork/${a.id}`} className="font-medium text-sm hover:underline"
                      style={{ color: 'var(--ink)' }}>{a.title}</Link>
                  </td>
                  <td className="tbl-td">
                    <span className="badge-gray text-xs">{a.category?.replace(/_/g, ' ')}</span>
                  </td>
                  <td className="tbl-td text-sm font-medium">{formatPrice(a.price)}</td>
                  <td className="tbl-td text-sm">{a.viewCount}</td>
                  <td className="tbl-td text-sm">{a._count.likes}</td>
                  <td className="tbl-td">
                    <span className={`status-${a.status}`}>{a.status}</span>
                  </td>
                  <td className="tbl-td">
                    {a.featured
                      ? <span className="badge-gold text-xs"><Star size={10} fill="currentColor" /> Featured</span>
                      : a.featureRequested
                        ? <span className="badge-amber text-xs">Pending</span>
                        : <span className="tiny">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
