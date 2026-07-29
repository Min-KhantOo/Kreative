'use client'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useState, useRef, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import {
  Palette, Menu, X, ChevronDown, LayoutDashboard, Package,
  Settings, LogOut, Heart, ShoppingBag, Users, Star,
  Truck, User, Search, Shield, MessageSquare, Info, Phone
} from 'lucide-react'
import { CATEGORIES } from '@/lib/utils'
import NotificationBell from '@/components/ui/notification-bell'
import CartNavBadge from '@/components/layout/cart-nav-badge'

export default function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [mob, setMob]     = useState(false)
  const [shopDd, setShopDd] = useState(false)
  const [userDd, setUserDd] = useState(false)
  const shopRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setMob(false) }, [pathname])
  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (shopRef.current && !shopRef.current.contains(e.target as Node)) setShopDd(false)
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserDd(false)
    }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const active = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <header className="glass sticky top-0 z-50 border-b" style={{ borderColor: 'var(--border)' }}>
      <div className="wrap">
        <div className="flex items-center justify-between h-[60px]">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--ink)' }}>
              <Palette size={15} className="text-white" />
            </div>
            <span className="text-lg font-semibold tracking-tight hidden sm:block" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.25rem', color: 'var(--ink)' }}>Kreative</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {/* Shop dropdown */}
            <div ref={shopRef} className="relative">
              <button
                onClick={() => { setShopDd(p => !p); setUserDd(false) }}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm transition-all ${active('/shop') ? 'font-semibold' : 'font-normal'}`}
                style={{ color: shopDd ? 'var(--ink)' : 'var(--text2)' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--ink)')}
                onMouseLeave={e => !shopDd && (e.currentTarget.style.color = 'var(--text2)')}>
                Shop <ChevronDown size={12} className={`transition-transform ${shopDd ? 'rotate-180' : ''}`} />
              </button>
              {shopDd && (
                <div className="absolute top-full left-0 mt-2 w-56 rounded-2xl bg-white border shadow-xl z-50 py-2 overflow-hidden" style={{ borderColor: 'var(--border)', boxShadow: '0 12px 40px rgba(0,0,0,0.12)' }}>
                  <Link href="/shop" className="flex items-center px-4 py-2.5 text-sm font-semibold hover:bg-gray-50 transition-colors" style={{ color: 'var(--ink)' }} onClick={() => setShopDd(false)}>All Artworks</Link>
                  <div className="my-1.5 border-t" style={{ borderColor: 'var(--border)' }} />
                  {CATEGORIES.map(c => (
                    <Link key={c.value} href={`/shop?category=${c.value}`}
                      className="flex items-center px-4 py-2 text-sm hover:bg-gray-50 transition-colors" style={{ color: 'var(--text2)' }}
                      onClick={() => setShopDd(false)}>{c.label}</Link>
                  ))}
                </div>
              )}
            </div>

            {[
              { href: '/artists',     label: 'Artists' },
              { href: '/exhibitions', label: 'Exhibitions' },
              { href: '/for-artists', label: 'For artists' },
              { href: '/about',       label: 'About' },
              { href: '/shipping',    label: 'Shipping' },
              { href: '/contact',     label: 'Contact' },
            ].map(({ href, label }) => (
              <Link key={href} href={href}
                className={`px-3.5 py-2 rounded-lg text-sm transition-all ${active(href) ? 'font-semibold' : 'font-normal'}`}
                style={{ color: 'var(--text2)' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--ink)')}
                onMouseLeave={e => (e.currentTarget.style.color = active(href) ? 'var(--ink)' : 'var(--text2)')}>
                {label}
              </Link>
            ))}
          </nav>

          {/* Right */}
          <div className="hidden lg:flex items-center gap-1">
            {session ? (
              <>
                <Link href="/dashboard/favorites" className="btn-icon" title="Saved"><Heart size={17} /></Link>
                <CartNavBadge />
                <NotificationBell />
                {/* User menu */}
                <div ref={userRef} className="relative ml-1">
                  <button onClick={() => { setUserDd(p => !p); setShopDd(false) }}
                    className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-gray-50 transition-all">
                    {session.user.image
                      ? <img src={session.user.image} className="w-8 h-8 rounded-lg object-cover" alt="" />
                      : <div className="av-sm">{session.user.name?.charAt(0)}</div>}
                    <div className="text-left hidden xl:block">
                      <div className="text-xs font-semibold leading-tight" style={{ color: 'var(--ink)' }}>{session.user.name?.split(' ')[0]}</div>
                      <div className="text-xs leading-tight capitalize" style={{ color: 'var(--text3)' }}>{session.user.role.toLowerCase()}</div>
                    </div>
                    <ChevronDown size={12} style={{ color: 'var(--text3)' }} className={`transition-transform ${userDd ? 'rotate-180' : ''}`} />
                  </button>
                  {userDd && (
                    <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-white border shadow-xl z-50 py-2 overflow-hidden" style={{ borderColor: 'var(--border)', boxShadow: '0 12px 40px rgba(0,0,0,0.12)' }} onClick={() => setUserDd(false)}>
                      <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                        <div className="text-sm font-semibold truncate" style={{ color: 'var(--ink)' }}>{session.user.name}</div>
                        <div className="text-xs truncate" style={{ color: 'var(--text3)' }}>{session.user.email}</div>
                      </div>
                      {[
                        { href: '/dashboard',         icon: LayoutDashboard, label: 'Dashboard' },
                        { href: '/dashboard/orders',   icon: Package,         label: 'My Orders' },
                        { href: '/messages',           icon: MessageSquare,   label: 'Messages' },
                        { href: '/dashboard/settings', icon: Settings,        label: 'Settings' },
                      ].map(({ href, icon: Icon, label }) => (
                        <Link key={href} href={href} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors" style={{ color: 'var(--text)' }}>
                          <Icon size={14} style={{ color: 'var(--text3)' }} /> {label}
                        </Link>
                      ))}
                      {session.user.role === 'ADMIN' && (
                        <Link href="/admin" className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-amber-50 transition-colors font-semibold" style={{ color: 'var(--gold-dk)' }}>
                          <Shield size={14} style={{ color: 'var(--gold)' }} /> Admin Panel
                        </Link>
                      )}
                      <div className="my-1 border-t" style={{ borderColor: 'var(--border)' }} />
                      <button onClick={() => signOut({ callbackUrl: '/' })} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login"    className="btn-ghost text-sm">Sign In</Link>
                <Link href="/register" className="btn-primary text-sm">Get Started</Link>
              </div>
            )}
          </div>

          {/* Mobile burger */}
          <button className="lg:hidden btn-icon" onClick={() => setMob(p => !p)}>
            {mob ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mob && (
        <div className="lg:hidden border-t pb-4 pt-2" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
          <div className="wrap space-y-0.5">
            <Link href="/shop"       className="nav-link"><ShoppingBag size={15}/> Shop All</Link>
            <Link href="/artists"    className="nav-link"><Users size={15}/> Artists</Link>
            <Link href="/exhibitions" className="nav-link"><Star size={15}/> Exhibitions</Link>
            <Link href="/for-artists" className="nav-link"><Palette size={15}/> For artists</Link>
            <Link href="/about"      className="nav-link"><Info size={15}/> About Us</Link>
            <Link href="/shipping"   className="nav-link"><Truck size={15}/> Shipping</Link>
            <Link href="/contact"    className="nav-link"><Phone size={15}/> Contact</Link>
            <div className="border-t mt-2 pt-2" style={{ borderColor: 'var(--border)' }}>
              {session ? (
                <>
                  <Link href="/dashboard"            className="nav-link"><LayoutDashboard size={15}/> Dashboard</Link>
                  <Link href="/dashboard/orders"     className="nav-link"><Package size={15}/> Orders</Link>
                  <Link href="/dashboard/favorites"  className="nav-link"><Heart size={15}/> Favorites</Link>
                  {session.user.role === 'COLLECTOR' && (
                    <Link href="/cart" className="nav-link"><ShoppingBag size={15}/> Cart</Link>
                  )}
                  <Link href="/messages"             className="nav-link"><MessageSquare size={15}/> Messages</Link>
                  <Link href="/dashboard/settings"   className="nav-link"><Settings size={15}/> Settings</Link>
                  {session.user.role === 'ADMIN' && <Link href="/admin" className="nav-link font-semibold" style={{ color: 'var(--gold-dk)' }}><Shield size={15}/> Admin</Link>}
                  <button onClick={() => signOut({ callbackUrl: '/' })} className="nav-link w-full text-left text-red-500"><LogOut size={15}/> Sign Out</button>
                </>
              ) : (
                <>
                  <Link href="/login"    className="nav-link"><User size={15}/> Sign In</Link>
                  <Link href="/register" className="nav-link font-semibold" style={{ color: 'var(--gold-dk)' }}><User size={15}/> Create Account</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
