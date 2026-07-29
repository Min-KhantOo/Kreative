import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/db'
import { formatPrice, formatDate } from '@/lib/utils'
import { orderPrimaryTitle } from '@/lib/order-display'
import { Package, Palette, Heart, TrendingUp, Plus, Truck, AlertCircle, CheckCircle2, Clock, Star, ChevronRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

function ProfileCompletion({ user }: { user: any }) {
  const isArtist = user.role === 'ARTIST'
  const fields = isArtist ? [
    { label: 'Profile photo',  done: !!user.avatarUrl },
    { label: 'Bio',            done: !!user.bio && user.bio.length >= 30 },
    { label: 'Art style',      done: !!user.artStyle },
    { label: 'City',           done: !!user.city },
    { label: 'Payout QR code', done: !!user.payoutQrCode },
    { label: 'Payout method',  done: !!user.payoutMethod },
  ] : [
    { label: 'Profile photo',  done: !!user.avatarUrl },
    { label: 'Bio',            done: !!user.bio },
    { label: 'City',           done: !!user.city },
  ]
  const done = fields.filter(f => f.done).length
  const pct  = Math.round(done / fields.length * 100)
  if (pct === 100) return null

  return (
    <div className="card p-5 mb-6 border-l-4" style={{ borderLeftColor: 'var(--gold)' }}>
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>Complete your profile</div>
        <span className="text-sm font-semibold" style={{ color: 'var(--gold-dk)' }}>{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full mb-4 overflow-hidden" style={{ background: 'var(--border)' }}>
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: 'var(--gold)' }} />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-1.5 gap-x-4 text-xs mb-4">
        {fields.map(f => (
          <div key={f.label} className="flex items-center gap-1.5" style={{ color: f.done ? '#059669' : 'var(--text3)' }}>
            <CheckCircle2 size={11} /> {f.label}
          </div>
        ))}
      </div>
      <Link href="/dashboard/settings" className="btn-outline text-xs py-2">Complete profile <ChevronRight size={12} /></Link>
    </div>
  )
}

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) redirect('/login')
  const isArtist = session.user.role === 'ARTIST'

  const artistOrderWhere = isArtist
    ? {
        OR: [
          { artwork: { artistId: session.user.id } },
          { items: { some: { artwork: { artistId: session.user.id } } } },
        ],
      }
    : { collectorId: session.user.id }

  const [user, orderCount, recentOrders, pendingShipments] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.user.id } }),
    prisma.order.count({ where: artistOrderWhere }),
    prisma.order.findMany({
      where: artistOrderWhere,
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        artwork: { select: { title: true, imageUrl: true } },
        items: { include: { artwork: { select: { title: true, imageUrl: true } } } },
        collector: { select: { name: true } },
      },
    }),
    isArtist
      ? prisma.order.findMany({
          where: {
            status: 'APPROVED',
            OR: [
              { artwork: { artistId: session.user.id } },
              { items: { some: { artwork: { artistId: session.user.id } } } },
            ],
          },
          include: {
            artwork: { select: { title: true } },
            items: { include: { artwork: { select: { title: true, artistId: true } } } },
            collector: { select: { name: true } },
          },
        })
      : Promise.resolve([]),
  ])

  const artworkCount = isArtist ? await prisma.artwork.count({ where: { artistId: session.user.id } }) : 0
  const favCount     = !isArtist ? await prisma.favorite.count({ where: { userId: session.user.id } }) : 0

  const STATUS_COLOR: Record<string, string> = {
    PENDING_PAYMENT: '#d97706', PAYMENT_REVIEW: '#2563eb', APPROVED: '#059669',
    PAID_TO_ARTIST: '#7c3aed', COMPLETED: 'var(--ink)', CANCELLED: '#dc2626'
  }

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">Hi, {session.user.name?.split(' ')[0]}</h1>
          <p className="page-sub">{isArtist ? 'Artist Dashboard' : 'Collector Dashboard'}</p>
        </div>
        {isArtist && (
          <Link href="/dashboard/artworks/new" className="btn-primary text-sm">
            <Plus size={15} /> Upload Artwork
          </Link>
        )}
      </div>

      {user && <ProfileCompletion user={user} />}

      {/* Pending shipments */}
      {pendingShipments.length > 0 && (
        <div className="alert-warn mb-6">
          <Truck size={15} className="shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-sm mb-1">Ready to ship ({pendingShipments.length})</div>
            <div className="text-xs space-y-0.5">
              {pendingShipments.slice(0, 3).map((o) => (
                <div key={o.id}>
                  <strong>{orderPrimaryTitle(o)}</strong> — for {o.collector.name}
                </div>
              ))}
            </div>
            <Link href="/dashboard/orders" className="btn-outline text-xs py-1.5 mt-2 inline-flex">Manage Orders</Link>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="stat-card">
          <Package size={16} style={{ color: 'var(--gold)' }} />
          <div className="stat-num">{orderCount}</div>
          <div className="stat-lbl">Orders</div>
        </div>
        {isArtist ? (
          <>
            <div className="stat-card">
              <Palette size={16} style={{ color: 'var(--gold)' }} />
              <div className="stat-num">{artworkCount}</div>
              <div className="stat-lbl">Artworks</div>
            </div>
            <div className="stat-card">
              <TrendingUp size={16} style={{ color: 'var(--gold)' }} />
              <div className="stat-num text-2xl">{formatPrice(user?.totalEarnings)}</div>
              <div className="stat-lbl">Earned</div>
            </div>
            <div className="stat-card">
              <Star size={16} style={{ color: 'var(--gold)' }} />
              <div className="stat-num text-xl">{session.user.isVerified ? 'Yes' : 'No'}</div>
              <div className="stat-lbl">Verified</div>
            </div>
          </>
        ) : (
          <div className="stat-card">
            <Heart size={16} style={{ color: 'var(--gold)' }} />
            <div className="stat-num">{favCount}</div>
            <div className="stat-lbl">Saved</div>
          </div>
        )}
      </div>

      {/* Recent orders */}
      <div className="card">
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="text-sm font-semibold" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.05rem' }}>Recent Orders</h2>
          <Link href="/dashboard/orders" className="text-xs font-medium hover:underline" style={{ color: 'var(--gold-dk)' }}>View all</Link>
        </div>
        {recentOrders.length === 0 ? (
          <div className="p-10 text-center text-sm" style={{ color: 'var(--text2)' }}>No orders yet</div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {recentOrders.map((order) => {
              const thumb = order.items?.[0]?.artwork?.imageUrl || order.artwork?.imageUrl
              return (
              <div key={order.id} className="px-5 py-3.5 flex items-center gap-3.5 hover:bg-gray-50 transition-colors">
                <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0" style={{ background: 'var(--muted)' }}>
                  {thumb
                    ? <Image src={thumb} alt="" width={40} height={40} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center"><Palette size={14} style={{ color: 'var(--text3)' }} /></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{orderPrimaryTitle(order)}</div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>{order.orderNumber} · {formatDate(order.createdAt)}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-semibold">{formatPrice(order.amount)}</div>
                  <div className="text-xs mt-0.5" style={{ color: STATUS_COLOR[order.status] || 'var(--text3)' }}>
                    {order.status.replace(/_/g, ' ')}
                  </div>
                </div>
              </div>
            )})}
          </div>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
        {[
          { href: '/profile/' + session.user.id, label: 'My Public Profile', icon: Star },
          { href: '/dashboard/settings',         label: 'Settings',          icon: Palette },
          { href: '/shop',                        label: 'Browse Shop',       icon: Package },
          { href: '/messages',                    label: 'Messages',          icon: Heart },
        ].map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}
            className="card p-4 flex items-center gap-2.5 text-sm font-medium hover:bg-gray-50 transition-colors">
            <Icon size={15} style={{ color: 'var(--gold)' }} />
            <span style={{ color: 'var(--text2)' }}>{label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
