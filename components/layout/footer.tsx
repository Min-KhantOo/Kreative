import Link from 'next/link'
import { Palette, Mail, MapPin } from 'lucide-react'

export default function Footer() {
  return (
    <footer style={{ background: 'var(--ink)', color: 'rgba(255,255,255,0.5)' }}>
      <div className="wrap py-14">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.1)' }}>
                <Palette size={15} className="text-white" />
              </div>
              <span className="text-white font-semibold" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.15rem' }}>Kreative</span>
            </Link>
            <p className="text-sm leading-relaxed mb-5" style={{ color: 'rgba(255,255,255,0.4)', maxWidth: '260px' }}>
              A curated marketplace for original physical artworks by Myanmar artists.
            </p>
            <div className="space-y-2 text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
              <div className="flex items-center gap-2"><Mail size={12} /> support@kreative.mm</div>
              <div className="flex items-center gap-2"><MapPin size={12} /> Yangon, Myanmar</div>
            </div>
          </div>

          {[
            {
              title: 'Marketplace',
              links: [
                ['Shop All',       '/shop'],
                ['Exhibitions',    '/exhibitions'],
                ['Artists',        '/artists'],
                ['Shipping Info',  '/shipping'],
              ]
            },
            {
              title: 'Company',
              links: [
                ['About Us',   '/about'],
                ['For artists', '/for-artists'],
                ['Contact',    '/contact'],
              ]
            },
            {
              title: 'Account',
              links: [
                ['Sign In',         '/login'],
                ['Create Account',  '/register'],
                ['Dashboard',       '/dashboard'],
                ['Messages',        '/messages'],
              ]
            },
          ].map(({ title, links }) => (
            <div key={title}>
              <div className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: 'rgba(255,255,255,0.35)' }}>{title}</div>
              <ul className="space-y-2.5">
                {links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-sm transition-colors hover:text-white" style={{ color: 'rgba(255,255,255,0.5)' }}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs" style={{ borderColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.25)' }}>
          <span>© {new Date().getFullYear()} Kreative. All rights reserved.</span>
          <span>Physical artworks only — ships across Myanmar</span>
        </div>
      </div>
    </footer>
  )
}
