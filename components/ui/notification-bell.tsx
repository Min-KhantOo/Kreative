'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Bell, Package, CreditCard, CheckCircle2, TrendingUp, Star, MessageSquare, ShieldAlert, Info, CheckCheck } from 'lucide-react'
import { formatDate } from '@/lib/utils'

const ICONS: Record<string, any> = {
  ORDER_NEW: Package, ORDER_PAYMENT: CreditCard, ORDER_APPROVED: CheckCircle2,
  ORDER_PAID: TrendingUp, ORDER_COMPLETED: Star, MESSAGE_NEW: MessageSquare,
  REVIEW_NEW: Star, REPORT_ACTION: ShieldAlert, FEATURE_APPROVED: Star,
  FEATURE_REJECTED: ShieldAlert, SYSTEM: Info,
}
const COLORS: Record<string, string> = {
  ORDER_NEW: '#2563eb', ORDER_PAYMENT: '#d97706', ORDER_APPROVED: '#059669',
  ORDER_PAID: '#7c3aed', ORDER_COMPLETED: '#111110', REPORT_ACTION: '#dc2626',
  FEATURE_APPROVED: '#B8924A', FEATURE_REJECTED: '#dc2626', SYSTEM: '#737067',
}

export default function NotificationBell() {
  const [open, setOpen]     = useState(false)
  const [notifs, setNotifs] = useState<any[]>([])
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/notifications')
      .then(r => r.json())
      .then(d => { if (Array.isArray(d)) setNotifs(d.slice(0, 8)) })
  }, [])

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const unread = notifs.filter(n => !n.read).length

  const markAll = async () => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: 'all' })
    })
    setNotifs(p => p.map(n => ({ ...n, read: true })))
  }

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(p => !p)} className="btn-icon relative">
        <Bell size={17} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-white flex items-center justify-center text-[10px] font-bold"
            style={{ background: '#dc2626' }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 rounded-2xl bg-white border shadow-2xl z-50 overflow-hidden"
          style={{ borderColor: 'var(--border)', boxShadow: '0 16px 48px rgba(0,0,0,0.14)' }}>
          <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
            <span className="font-semibold text-sm" style={{ color: 'var(--ink)' }}>Notifications</span>
            {unread > 0 && (
              <button onClick={markAll}
                className="flex items-center gap-1 text-xs font-medium hover:underline"
                style={{ color: 'var(--gold-dk)' }}>
                <CheckCheck size={11} /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifs.length === 0 ? (
              <div className="p-8 text-center text-xs" style={{ color: 'var(--text3)' }}>No notifications</div>
            ) : notifs.map(n => {
              const Icon  = ICONS[n.type]  || Info
              const color = COLORS[n.type] || '#737067'
              const Wrap  = n.link ? Link : 'div' as any
              return (
                <Wrap key={n.id} href={n.link || '#'} onClick={() => setOpen(false)}
                  className="flex items-start gap-3 px-4 py-3 border-b transition-colors hover:bg-gray-50"
                  style={{ borderColor: 'var(--border)', background: !n.read ? 'rgba(184,146,74,0.04)' : undefined }}>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: `${color}14` }}>
                    <Icon size={13} style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>{n.title}</div>
                    <div className="text-xs mt-0.5 line-clamp-2 leading-relaxed" style={{ color: 'var(--text2)' }}>{n.body}</div>
                    <div className="text-xs mt-1" style={{ color: 'var(--text3)' }}>{formatDate(n.createdAt)}</div>
                  </div>
                  {!n.read && <div className="w-1.5 h-1.5 rounded-full shrink-0 mt-1.5" style={{ background: 'var(--gold)' }} />}
                </Wrap>
              )
            })}
          </div>

          <div className="border-t" style={{ borderColor: 'var(--border)' }}>
            <Link href="/dashboard/notifications" onClick={() => setOpen(false)}
              className="block text-center text-xs font-medium py-3 hover:bg-gray-50 transition-colors"
              style={{ color: 'var(--gold-dk)' }}>
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
