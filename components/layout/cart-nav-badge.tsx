'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { ShoppingCart } from 'lucide-react'

export default function CartNavBadge() {
  const { data: session, status } = useSession()
  const pathname = usePathname()
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (status !== 'authenticated' || session?.user?.role !== 'COLLECTOR') {
      setCount(0)
      return
    }
    let cancelled = false
    fetch('/api/cart')
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setCount(typeof d.count === 'number' ? d.count : 0)
      })
      .catch(() => {
        if (!cancelled) setCount(0)
      })
    return () => {
      cancelled = true
    }
  }, [status, session?.user?.role, pathname])

  if (session?.user?.role !== 'COLLECTOR') return null

  return (
    <Link href="/cart" className="btn-icon relative" title="Shopping cart" aria-label="Shopping cart">
      <ShoppingCart size={17} />
      {count > 0 && (
        <span
          className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-amber-600 text-white text-[10px] font-semibold flex items-center justify-center px-1"
          aria-hidden
        >
          {count > 9 ? '9+' : count}
        </span>
      )}
    </Link>
  )
}
