import { prisma } from '@/lib/db'
import { formatPrice, formatDate } from '@/lib/utils'
import { orderPrimaryTitle } from '@/lib/order-display'
import { Users, Palette, Package, CreditCard, Flag, TrendingUp, Star, AlertTriangle } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  const [totalUsers, totalArtists, totalArtworks, totalOrders, revenue, pendingPayments, openReports, featureRequests, recentOrders] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'ARTIST' } }),
    prisma.artwork.count(),
    prisma.order.count(),
    prisma.order.aggregate({ where: { status: { in: ['APPROVED', 'PAID_TO_ARTIST', 'COMPLETED'] } }, _sum: { amount: true } }),
    prisma.payment.count({ where: { status: 'PENDING' } }),
    prisma.report.count({ where: { status: 'PENDING' } }),
    prisma.artwork.count({ where: { featureRequested: true, featured: false } }),
    prisma.order.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: {
        artwork: { select: { title: true } },
        items: { include: { artwork: { select: { title: true } } } },
        collector: { select: { name: true } },
      }
    })
  ])

  const stats = [
    { icon: Users,      label: 'Total Users',       value: totalUsers,                   href: '/admin/users',            alert: false },
    { icon: Palette,    label: 'Artists',            value: totalArtists,                 href: '/admin/users?role=ARTIST', alert: false },
    { icon: Palette,    label: 'Artworks',           value: totalArtworks,                href: '/admin/artworks',          alert: false },
    { icon: Package,    label: 'Orders',             value: totalOrders,                  href: '/admin/orders',            alert: false },
    { icon: TrendingUp, label: 'Revenue',            value: formatPrice(revenue._sum.amount || 0), href: '/admin/payments', alert: false },
    { icon: CreditCard, label: 'Pending Payments',   value: pendingPayments,              href: '/admin/payments',          alert: pendingPayments > 0 },
    { icon: Flag,       label: 'Open Reports',       value: openReports,                  href: '/admin/reports',           alert: openReports > 0 },
    { icon: Star,       label: 'Feature Requests',   value: featureRequests,              href: '/admin/feature-requests',  alert: featureRequests > 0 },
  ]

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">Admin Dashboard</h1>
          <p className="page-sub">Kreative Myanmar control centre</p>
        </div>
      </div>

      {/* Alerts */}
      {(pendingPayments > 0 || openReports > 0 || featureRequests > 0) && (
        <div className="alert-warn mb-6">
          <AlertTriangle size={15} className="shrink-0" />
          <div className="text-sm">
            <span className="font-semibold">Action required: </span>
            {[
              pendingPayments > 0 && `${pendingPayments} payment${pendingPayments > 1 ? 's' : ''} awaiting review`,
              openReports > 0     && `${openReports} open report${openReports > 1 ? 's' : ''}`,
              featureRequests > 0 && `${featureRequests} feature request${featureRequests > 1 ? 's' : ''}`,
            ].filter(Boolean).join(' · ')}
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map(({ icon: Icon, label, value, href, alert }) => (
          <Link key={label} href={href}
            className="stat-card transition-all hover:shadow-md"
            style={{ '--hover-border': 'rgba(0,0,0,0.12)' } as any}>
            <Icon size={15} style={{ color: alert ? '#dc2626' : 'var(--gold)' }} />
            <div className="stat-num text-2xl" style={{ color: alert ? '#dc2626' : 'var(--ink)' }}>{value}</div>
            <div className="stat-lbl">{label}</div>
          </Link>
        ))}
      </div>

      {/* Recent orders table */}
      <div className="tbl-wrap">
        <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-semibold text-sm" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.05rem' }}>Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                <th className="tbl-th">Order #</th>
                <th className="tbl-th">Artwork</th>
                <th className="tbl-th">Buyer</th>
                <th className="tbl-th">Amount</th>
                <th className="tbl-th">Status</th>
                <th className="tbl-th">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(o => (
                <tr key={o.id} className="tbl-tr">
                  <td className="tbl-td font-mono text-xs">{o.orderNumber}</td>
                  <td className="tbl-td text-sm">{orderPrimaryTitle(o)}</td>
                  <td className="tbl-td text-sm">{o.collector.name}</td>
                  <td className="tbl-td text-sm font-medium">{formatPrice(o.amount)}</td>
                  <td className="tbl-td">
                    <span className={`status-${o.status}`}>{o.status.replace(/_/g, ' ')}</span>
                  </td>
                  <td className="tbl-td text-xs" style={{ color: 'var(--text3)' }}>{formatDate(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
