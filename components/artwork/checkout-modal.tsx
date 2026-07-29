'use client'
import { useState } from 'react'
import { ShoppingCart, X, Check, Loader2, CreditCard } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

type Props = { artwork: { id: string; title: string; price: number; artist: string } }

export function CheckoutModal({ artwork }: Props) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<'form' | 'pay' | 'done'>('form')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ shippingName: '', shippingEmail: '', shippingAddress: '', shippingCity: '', shippingCountry: '' })
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStep('pay')
    setLoading(true)
    try {
      // Simulate payment processing delay
      await new Promise(r => setTimeout(r, 1500))
      const res = await fetch('/api/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ artworkId: artwork.id, ...form }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); setStep('form'); return }
      setStep('done')
      toast.success('🎉 Purchase successful!')
    } catch { toast.error('Payment failed. Please try again.'); setStep('form') }
    finally { setLoading(false) }
  }

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(prev => ({ ...prev, [k]: e.target.value }))

  if (!open) return (
    <button onClick={() => setOpen(true)} className="btn-primary-lg" id="purchase">
      <ShoppingCart size={18} /> Purchase Artwork
    </button>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => step !== 'done' && setOpen(false)} />
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-up">
        {/* Header */}
        <div className="bg-[#1a1612] text-white px-7 py-5 flex items-center justify-between">
          <div>
            <div className="font-display italic text-lg">{artwork.title}</div>
            <div className="text-white/50 text-xs">by {artwork.artist}</div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-white/40">Total</div>
              <div className="font-display text-xl text-[#d9934a]">${artwork.price.toLocaleString()}</div>
            </div>
            {step !== 'done' && (
              <button onClick={() => setOpen(false)} className="text-white/40 hover:text-white transition-colors"><X size={20} /></button>
            )}
          </div>
        </div>

        {/* Steps */}
        {step === 'form' && (
          <form onSubmit={handleSubmit} className="p-7 space-y-4">
            <h3 className="font-display text-xl mb-5">Shipping Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group col-span-2">
                <label className="label">Full Name</label>
                <input required className="input" value={form.shippingName} onChange={f('shippingName')} placeholder="Jane Smith" />
              </div>
              <div className="form-group col-span-2">
                <label className="label">Email</label>
                <input required type="email" className="input" value={form.shippingEmail} onChange={f('shippingEmail')} placeholder="jane@example.com" />
              </div>
              <div className="form-group col-span-2">
                <label className="label">Address</label>
                <input required className="input" value={form.shippingAddress} onChange={f('shippingAddress')} placeholder="123 Main Street, Apt 4B" />
              </div>
              <div className="form-group">
                <label className="label">City</label>
                <input required className="input" value={form.shippingCity} onChange={f('shippingCity')} placeholder="New York" />
              </div>
              <div className="form-group">
                <label className="label">Country</label>
                <input required className="input" value={form.shippingCountry} onChange={f('shippingCountry')} placeholder="United States" />
              </div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700">
              🔒 This is a demo checkout. No real payment will be processed.
            </div>
            <button type="submit" className="btn-primary w-full py-3 text-base mt-2">
              <CreditCard size={16} /> Continue to Payment
            </button>
          </form>
        )}

        {step === 'pay' && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-[#c4752a]/10 rounded-full flex items-center justify-center mx-auto mb-5">
              <Loader2 size={30} className="text-[#c4752a] animate-spin" />
            </div>
            <div className="font-display text-xl mb-2">Processing Payment</div>
            <div className="text-sm text-gray-500">Please wait while we confirm your order…</div>
          </div>
        )}

        {step === 'done' && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <Check size={30} className="text-emerald-600" />
            </div>
            <div className="font-display text-2xl mb-2">Order Confirmed!</div>
            <p className="text-sm text-gray-500 mb-7">
              Thank you for your purchase of <em className="italic">{artwork.title}</em>.
              The artist will be in touch regarding shipping.
            </p>
            <div className="flex gap-3">
              <button onClick={() => { setOpen(false); router.push('/dashboard/orders') }}
                className="btn-primary flex-1">View My Orders</button>
              <button onClick={() => setOpen(false)} className="btn-ghost border border-gray-200 flex-1 rounded-xl">Close</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
