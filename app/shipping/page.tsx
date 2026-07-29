import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import { Truck, Shield, Package, Clock, Phone, CheckCircle2 } from 'lucide-react'

export default function ShippingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="section-sm" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="wrap-md">
          <div className="eyebrow mb-4">Delivery</div>
          <h1 className="h2 mb-3">Shipping & Handling</h1>
          <p className="lead">Every physical artwork is carefully packed and tracked from artist to your door.</p>
        </div>
      </div>

      <div className="section">
        <div className="wrap-md">
          <div className="grid sm:grid-cols-2 gap-6 mb-14">
            {[
              { icon: Shield, title: 'Fully Insured',       desc: 'All shipments are covered up to full purchase value. Damaged on arrival? We cover it.' },
              { icon: Package, title: 'Pro Packing',        desc: 'Artists follow our packing guidelines. Canvases wrapped, ceramics bubble-wrapped, textiles rolled.' },
              { icon: Clock,   title: '7–14 Business Days', desc: 'Standard domestic delivery within Myanmar. International orders 14–28 business days.' },
              { icon: Truck,   title: 'Live Tracking',      desc: 'Tracking number sent via notification the moment the artist ships.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: 'var(--muted)' }}>
                  <Icon size={18} style={{ color: 'var(--gold)' }} />
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-sm">{title}</h3>
                  <p className="text-sm" style={{ color: 'var(--text2)' }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="card p-7 mb-8">
            <h2 className="h4 mb-5">The full process</h2>
            <div className="space-y-5">
              {[
                'You place an order and scan the admin QR code to send payment.',
                'Our team verifies your payment screenshot within 1–2 business days.',
                'Once verified, the artist is notified to pack and ship.',
                'The artist enters carrier, tracking, and a delivery photo in their dashboard (not admin).',
                'You receive tracking details by notification as soon as they save.',
                'After the platform records payout to the artist, if delivery proof is already on file the order completes automatically without waiting for buyer confirmation.',
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5 text-white"
                    style={{ background: 'var(--gold)', fontFamily: 'monospace' }}>
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <p className="text-sm pt-0.5" style={{ color: 'var(--text2)' }}>{step}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="alert-info">
            <Phone size={15} className="shrink-0 mt-0.5 text-blue-600" />
            <div>
              <div className="font-semibold mb-0.5 text-sm">Questions about your shipment?</div>
              <p className="text-xs">Email <strong>support@kreative.mm</strong> with your order number. We reply within 24 hours.</p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
