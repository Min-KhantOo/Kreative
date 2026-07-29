import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { cartCheckoutSchema } from '@/lib/zod'
import { createOrderFromArtworkIds } from '@/lib/create-order-from-artworks'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'COLLECTOR') return NextResponse.json({ error: 'Only collectors can checkout' }, { status: 403 })

  const collector = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!collector) {
    return NextResponse.json(
      {
        error:
          'Your login session does not match the database (common after a database reset). Please sign out and sign in again.',
        code: 'SESSION_STALE',
      },
      { status: 401 }
    )
  }

  const body = await req.json()
  const parsed = cartCheckoutSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message ?? 'Invalid body' }, { status: 400 })
  }

  const cart = await prisma.cart.findUnique({
    where: { userId: session.user.id },
    include: { items: true },
  })
  if (!cart?.items.length) return NextResponse.json({ error: 'Your cart is empty' }, { status: 400 })

  const ids = cart.items.map((i) => i.artworkId)
  const shipping = parsed.data

  try {
    const order = await createOrderFromArtworkIds(collector.id, session.user.name, ids, {
      shippingName: shipping.shippingName,
      shippingEmail: shipping.shippingEmail,
      shippingAddress: shipping.shippingAddress,
      shippingCity: shipping.shippingCity,
      shippingCountry: shipping.shippingCountry,
      shippingPhone: shipping.shippingPhone,
      notes: shipping.notes,
    })
    if (!order) return NextResponse.json({ error: 'Checkout failed' }, { status: 500 })

    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } })
    await prisma.cart.delete({ where: { id: cart.id } }).catch(() => {})

    return NextResponse.json(
      {
        ...order,
        amount: Number(order.amount),
        platformFee: Number(order.platformFee),
        artistPayout: Number(order.artistPayout),
      },
      { status: 201 }
    )
  } catch (e: any) {
    return NextResponse.json({ error: typeof e?.message === 'string' ? e.message : 'Checkout failed' }, { status: 400 })
  }
}
