'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { LayoutDashboard, Package, Palette, Users, Flag, CreditCard, LogOut, Home, Star, Menu, X, Settings } from 'lucide-react'
import { useState } from 'react'

const LINKS = [
  { href: '/admin',                  icon: LayoutDashboard, label: 'Dashboard',        exact: true },
  { href: '/admin/users',            icon: Users,           label: 'Users' },
  { href: '/admin/artworks',         icon: Palette,         label: 'Artworks' },
  { href: '/admin/feature-requests', icon: Star,            label: 'Feature Requests' },
  { href: '/admin/orders',           icon: Package,         label: 'Orders' },
  { href: '/admin/payments',         icon: CreditCard,      label: 'Payments' },
  { href: '/admin/plan-orders',      icon: Star,            label: 'Featured Plans' },
  { href: '/admin/settings',         icon: Settings,        label: 'Site Settings' },
  { href: '/admin/reports',          icon: Flag,            label: 'Reports' },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <nav className="space-y-0.5">
      <div className="text-xs font-semibold uppercase tracking-wider px-3 mb-3" style={{ color: 'var(--gold-dk)' }}>Admin Panel</div>
      {LINKS.map(({ href, icon: Icon, label, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href)
        return (
          <Link key={href} href={href} onClick={onClick} className={active ? 'nav-link-active' : 'nav-link'}>
            <Icon size={15} className="shrink-0" /> {label}
          </Link>
        )
      })}
      <div className="border-t pt-2 mt-2" style={{ borderColor: 'var(--border)' }}>
        <Link href="/" className="nav-link" onClick={onClick}><Home size={15} /> Back to Site</Link>
        <button onClick={() => signOut({ callbackUrl: '/' })} className="nav-link w-full text-left text-red-500">
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </nav>
  )

  return (
    <>
      <aside className="w-52 shrink-0 hidden md:block">
        <div className="sticky top-24"><NavLinks /></div>
      </aside>
      <div className="md:hidden mb-5">
        <button className="btn-outline text-sm flex items-center gap-2" onClick={() => setOpen(true)}>
          <Menu size={15} /> Admin Menu
        </button>
        {open && (
          <div className="fixed inset-0 z-50 flex" onClick={() => setOpen(false)}>
            <div className="w-64 bg-white h-full p-5 shadow-2xl overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-5">
                <span className="text-sm font-semibold" style={{ color: 'var(--gold-dk)' }}>Admin</span>
                <button className="btn-icon" onClick={() => setOpen(false)}><X size={16} /></button>
              </div>
              <NavLinks onClick={() => setOpen(false)} />
            </div>
            <div className="flex-1" style={{ background: 'rgba(0,0,0,0.5)' }} />
          </div>
        )}
      </div>
    </>
  )
}
