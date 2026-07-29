import { NextResponse } from 'next/server'
import { getSiteSettings } from '@/lib/site-settings'

/** Public payment QR + labels for checkout (no secrets). */
export async function GET() {
  const s = await getSiteSettings()
  return NextResponse.json({
    adminPaymentQr:     s.adminPaymentQr,
    adminPaymentMethod: s.adminPaymentMethod,
    adminPaymentName:   s.adminPaymentName,
    adminPaymentNumber: s.adminPaymentNumber,
    featurePricePaid:   s.featurePricePaid,
  })
}
