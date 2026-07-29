'use client'
import { useState } from 'react'
import { Bell, CheckCheck, Package, CreditCard, CheckCircle2, TrendingUp, Star, MessageSquare, ShieldAlert, Info } from 'lucide-react'
import { formatDateTime } from '@/lib/utils'
import Link from 'next/link'
import { toast } from 'sonner'

const TYPE_ICON: Record<string, any> = {
  ORDER_NEW: Package, ORDER_PAYMENT: CreditCard, ORDER_APPROVED: CheckCircle2,
  ORDER_PAID: TrendingUp, ORDER_COMPLETED: Star, MESSAGE_NEW: MessageSquare,
  REVIEW_NEW: Star, REPORT_ACTION: ShieldAlert, FEATURE_APPROVED: Star,
  FEATURE_REJECTED: ShieldAlert, SYSTEM: Info,
}
const TYPE_COLOR: Record<string, string> = {
  ORDER_NEW: '#2563eb', ORDER_PAYMENT: '#d97706', ORDER_APPROVED: '#059669',
  ORDER_PAID: '#7c3aed', ORDER_COMPLETED: '#111110', REPORT_ACTION: '#dc2626',
  FEATURE_APPROVED: '#B8924A', FEATURE_REJECTED: '#dc2626', SYSTEM: '#737067',
}

export default function NotificationsClient({ initialNotifs }: { initialNotifs: any[] }) {
  const [notifs, setNotifs] = useState(initialNotifs)
  const [loading, setLoading] = useState(false)
  const unread = notifs.filter(n => !n.read).length

  const markAll = async () => {
    setLoading(true)
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: 'all' }),
    })
    setNotifs(p => p.map(n => ({ ...n, read: true })))
    toast.success('All notifications marked as read')
    setLoading(false)
  }

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">Notifications</h1>
          <p className="page-sub">{unread} unread</p>
        </div>
        {unread > 0 && (
          <button onClick={markAll} disabled={loading} className="btn-outline text-sm">
            <CheckCheck size={14} /> Mark All Read
          </button>
        )}
      </div>

      <div className="card overflow-hidden">
        {notifs.length === 0 ? (
          <div className="p-16 text-center">
            <Bell size={32} className="mx-auto mb-3" style={{ opacity: 0.15 }} />
            <p className="muted text-sm">You're all caught up</p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {notifs.map(n => {
              const Icon  = TYPE_ICON[n.type]  || Info
              const color = TYPE_COLOR[n.type] || '#737067'
              const Wrap  = n.link ? Link : 'div' as any
              return (
                <Wrap key={n.id} href={n.link || '#'}
                  className="flex items-start gap-4 px-5 py-4 transition-colors"
                  style={{ background: !n.read ? 'rgba(184,146,74,0.04)' : undefined }}
                  onMouseEnter={(e: any) => { if (e.currentTarget.style) e.currentTarget.style.background = 'var(--muted)' }}
                  onMouseLeave={(e: any) => { if (e.currentTarget.style) e.currentTarget.style.background = !n.read ? 'rgba(184,146,74,0.04)' : '' }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: `${color}12` }}>
                    <Icon size={14} style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm" style={{ color: 'var(--ink)' }}>{n.title}</div>
                    <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text2)' }}>{n.body}</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text3)' }}>{formatDateTime(n.createdAt)}</p>
                  </div>
                  {!n.read && (
                    <div className="w-2 h-2 rounded-full shrink-0 mt-1.5" style={{ background: 'var(--gold)' }} />
                  )}
                </Wrap>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
