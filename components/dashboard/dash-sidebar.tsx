'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { LayoutDashboard, Package, Palette, Heart, MessageSquare, Bell, Settings, LogOut, BarChart3, Home, Menu, X, Star, User, Bookmark, Plus } from 'lucide-react'
import { useState } from 'react'

export default function DashSidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const isArtist = session?.user?.role === 'ARTIST'
  const [open, setOpen] = useState(false)

  const links = [
    { href: '/dashboard',               icon: LayoutDashboard, label: 'Overview',      exact: true },
    ...(isArtist ? [
      { href: '/dashboard/artworks',      icon: Palette,        label: 'My Artworks' },
      { href: '/dashboard/artworks/new', icon: Plus,          label: 'Upload Artwork' },
      { href: '/dashboard/plans',        icon: Star,           label: 'Featured plans' },
      { href: '/dashboard/analytics',    icon: BarChart3,      label: 'Analytics' },
    ] : []),
    { href: '/dashboard/orders',         icon: Package,        label: 'Orders' },
    { href: '/dashboard/favorites',      icon: Heart,          label: 'Saved' },
    { href: '/dashboard/wishlist',      icon: Bookmark,       label: 'Wishlist' },
    { href: '/messages',                 icon: MessageSquare,  label: 'Messages' },
    { href: '/dashboard/notifications',  icon: Bell,           label: 'Notifications' },
    { href: '/dashboard/settings',       icon: Settings,       label: 'Settings' },
    { href: '/profile/' + (session?.user?.id ?? ''), icon: User, label: 'My Profile' },
  ]

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <nav className="space-y-0.5">
      {links.map(({ href, icon: Icon, label, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href)
        return (
          <Link key={href} href={href}
            onClick={onClick}
            className={active ? 'nav-link-active' : 'nav-link'}>
            <Icon size={15} className="shrink-0" /> {label}
          </Link>
        )
      })}
      <div className="border-t pt-2 mt-2" style={{ borderColor: 'var(--border)' }}>
        <Link href="/" className="nav-link" onClick={onClick}><Home size={15} /> Back to Shop</Link>
        <button onClick={() => signOut({ callbackUrl: '/' })} className="nav-link w-full text-left text-red-500">
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </nav>
  )

  return (
    <>
      {/* Desktop */}
      <aside className="w-52 shrink-0 hidden md:block">
        <div className="sticky top-24">
          <NavLinks />
        </div>
      </aside>

      {/* Mobile */}
      <div className="md:hidden mb-5">
        <button className="btn-outline text-sm flex items-center gap-2" onClick={() => setOpen(true)}>
          <Menu size={15} /> Menu
        </button>
        {open && (
          <div className="fixed inset-0 z-50 flex" onClick={() => setOpen(false)}>
            <div className="w-64 bg-white h-full p-5 shadow-2xl overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-5">
                <span className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>Dashboard</span>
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
