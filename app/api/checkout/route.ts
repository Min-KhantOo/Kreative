/**
 * Checkout API — creates an order (supports same flow as POST /api/orders).
 * Prefer /api/cart for multi-item; this route accepts single artwork for legacy clients.
 */
import { NextRequest, NextResponse } from 'next/server'
import { prisma as db } from '@/lib/db'
import { getSession } from '@/lib/session'
import { z } from 'zod'
import { createOrderFromArtworkIds } from '@/lib/create-order-from-artworks'

const CheckoutSchema = z.object({
  artworkId: z.string(),
  shippingName: z.string().min(2),
  shippingEmail: z.string().email(),
  shippingAddress: z.string().min(5),
  shippingCity: z.string().min(2),
  shippingCountry: z.string().min(2),
  shippingPhone: z.string().optional(),
  notes: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const parsed = CheckoutSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })
    }

    const { artworkId, ...shipping } = parsed.data

    const collector = await db.user.findUnique({ where: { id: session.user.id } })
    if (!collector) {
      return NextResponse.json(
        {
          error:
            'Your login session does not match the database. Please sign out and sign in again.',
          code: 'SESSION_STALE',
        },
        { status: 401 }
      )
    }

    const order = await createOrderFromArtworkIds(collector.id, session.user.name, [artworkId], {
      shippingName: shipping.shippingName,
      shippingEmail: shipping.shippingEmail,
      shippingAddress: shipping.shippingAddress,
      shippingCity: shipping.shippingCity,
      shippingCountry: shipping.shippingCountry,
      shippingPhone: shipping.shippingPhone,
      notes: shipping.notes,
    })
    if (!order) return NextResponse.json({ error: 'Order failed' }, { status: 500 })

    return NextResponse.json({ order }, { status: 201 })
  } catch (err: any) {
    const msg = typeof err?.message === 'string' ? err.message : 'Internal server error'
    console.error('[CHECKOUT]', err)
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}

export async function GET() {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const role = (session.user as any).role
  const orders = await db.order.findMany({
    where:
      role === 'ARTIST'
        ? {
            OR: [
              { artwork: { artistId: session.user.id } },
              { items: { some: { artwork: { artistId: session.user.id } } } },
            ],
          }
        : { collectorId: session.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      artwork: { include: { artist: { select: { id: true, name: true, payoutQrCode: true, payoutMethod: true } } } },
      items: { include: { artwork: { include: { artist: { select: { id: true, name: true, payoutQrCode: true, payoutMethod: true } } } } } },
      collector: { select: { id: true, name: true, email: true } },
      payment: true,
    },
  })

  return NextResponse.json({ orders })
}
