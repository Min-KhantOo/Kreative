'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import { formatPrice } from '@/lib/utils'
import { Loader2, Trash2, ShoppingBag, MapPin, Info } from 'lucide-react'
import { toast } from 'sonner'
import { signOut } from 'next-auth/react'

type CartItem = {
  id: string
  artwork: {
    id: string
    title: string
    imageUrl: string | null
    price: unknown
    artist: { name: string | null }
  }
}

export default function CartPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    city: '',
    country: 'Myanmar',
    phone: '',
    notes: '',
  })

  const load = () => {
    fetch('/api/cart')
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
      return
    }
    if (status === 'authenticated') {
      if (session?.user?.role !== 'COLLECTOR') {
        setLoading(false)
        return
      }
      setForm((f) => ({ ...f, name: session.user.name || '', email: session.user.email || '' }))
      load()
    }
  }, [status, session, router])

  const remove = async (artworkId: string) => {
    const res = await fetch(`/api/cart?artworkId=${encodeURIComponent(artworkId)}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Removed from cart')
      load()
    } else toast.error('Could not remove')
  }

  const total = items.reduce((s, it) => s + Number(it.artwork.price), 0)

  const checkout = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) return
    setCheckoutLoading(true)
    try {
      const res = await fetch('/api/cart/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shippingName: form.name,
          shippingEmail: form.email,
          shippingAddress: form.address,
          shippingCity: form.city,
          shippingCountry: form.country,
          shippingPhone: form.phone || undefined,
          notes: form.notes || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.code === 'SESSION_STALE') {
          toast.error(data.error || 'Please sign in again.')
          await signOut({ callbackUrl: '/login' })
          return
        }
        toast.error(typeof data.error === 'string' ? data.error : 'Checkout failed')
        return
      }
      toast.success(`Order ${data.orderNumber} created — pay from My Orders.`)
      router.push('/dashboard/orders')
      router.refresh()
    } catch {
      toast.error('Checkout failed')
    } finally {
      setCheckoutLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="spin-anim" size={28} />
      </div>
    )
  }

  if (!session || session.user.role !== 'COLLECTOR') {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="wrap py-20 text-center">
          <p className="text-sm" style={{ color: 'var(--text2)' }}>
            The shopping cart is for collector accounts.{' '}
            <Link href="/shop" className="underline font-medium">
              Continue shopping
            </Link>
          </p>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="wrap py-10">
        <h1 className="h2 mb-2">Shopping cart</h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text3)' }}>
          Add several paintings, then checkout once with a single payment for the total.
        </p>

        {items.length === 0 ? (
          <div className="card p-12 text-center">
            <ShoppingBag size={36} className="mx-auto mb-3 opacity-20" />
            <p className="text-sm mb-4" style={{ color: 'var(--text2)' }}>
              Your cart is empty.
            </p>
            <Link href="/shop" className="btn-gold inline-flex">
              Browse shop
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-3">
              {items.map((it) => (
                <div key={it.id} className="card p-4 flex gap-4 items-start">
                  <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border bg-gray-50 relative" style={{ borderColor: 'var(--border)' }}>
                    {it.artwork.imageUrl ? (
                      <Image src={it.artwork.imageUrl} alt="" fill className="object-cover" sizes="80px" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No img</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm">{it.artwork.title}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>
                      {it.artwork.artist.name}
                    </div>
                    <div className="mt-2 font-medium" style={{ color: 'var(--gold-dk)' }}>
                      {formatPrice(Number(it.artwork.price))}
                    </div>
                  </div>
                  <button type="button" className="btn-icon shrink-0 text-red-600" title="Remove" onClick={() => remove(it.artwork.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <div>
              <div className="card p-6 sticky top-24">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-sm font-medium">Total ({items.length} works)</span>
                  <span className="text-xl font-semibold" style={{ color: 'var(--gold-dk)', fontFamily: "'Cormorant Garamond', serif" }}>
                    {formatPrice(total)}
                  </span>
                </div>

                <form onSubmit={checkout} className="space-y-3">
                  <div className="rounded-xl p-3 text-xs border mb-4" style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}>
                    <div className="flex items-start gap-2">
                      <Info size={12} className="mt-0.5 shrink-0" style={{ color: 'var(--gold)' }} />
                      <span style={{ color: 'var(--text2)' }}>
                        One platform payment covers this whole cart (15% fee · 85% to artists). Each artist ships their own line after approval.
                      </span>
                    </div>
                  </div>

                  <div className="field-wrap">
                    <label className="field-label">Full name *</label>
                    <input required className="field text-sm" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
                  </div>
                  <div className="field-wrap">
                    <label className="field-label">Email *</label>
                    <input required type="email" className="field text-sm" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
                  </div>
                  <div className="field-wrap">
                    <label className="field-label flex items-center gap-1">
                      <MapPin size={11} /> Address *
                    </label>
                    <input required className="field text-sm" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="field-wrap">
                      <label className="field-label">City *</label>
                      <input required className="field text-sm" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
                    </div>
                    <div className="field-wrap">
                      <label className="field-label">Phone</label>
                      <input className="field text-sm" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
                    </div>
                  </div>
                  <div className="field-wrap">
                    <label className="field-label">Country *</label>
                    <input required className="field text-sm" value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} />
                  </div>
                  <div className="field-wrap">
                    <label className="field-label">Notes</label>
                    <textarea className="field text-sm" rows={2} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
                  </div>
                  <button type="submit" disabled={checkoutLoading} className="btn-gold w-full py-3">
                    {checkoutLoading ? <Loader2 className="spin-anim mx-auto" size={18} /> : 'Checkout & create order'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}
