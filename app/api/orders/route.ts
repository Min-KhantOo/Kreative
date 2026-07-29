import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { orderSchema } from '@/lib/zod'
import { createOrderFromArtworkIds } from '@/lib/create-order-from-artworks'

const orderInclude = {
  artwork: { include: { artist: { select: { id: true, name: true, payoutQrCode: true, payoutMethod: true } } } },
  items: { include: { artwork: { include: { artist: { select: { id: true, name: true, payoutQrCode: true, payoutMethod: true } } } } } },
  collector: { select: { id: true, name: true, email: true } },
  payment: true,
  auditLogs: { orderBy: { createdAt: 'asc' as const } },
} as const

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const isArtist = session.user.role === 'ARTIST'
  const isAdmin = session.user.role === 'ADMIN'
  const where: any = isAdmin
    ? {}
    : isArtist
      ? {
          OR: [
            { artwork: { artistId: session.user.id } },
            { items: { some: { artwork: { artistId: session.user.id } } } },
          ],
        }
      : { collectorId: session.user.id }
  const orders = await prisma.order.findMany({
    where,
    include: orderInclude,
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(orders)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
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
    const data = orderSchema.parse(body)
    const ids = data.artworkIds?.length ? data.artworkIds : data.artworkId ? [data.artworkId] : []
    const order = await createOrderFromArtworkIds(
      collector.id,
      session.user.name,
      ids,
      {
        shippingName: data.shippingName,
        shippingEmail: data.shippingEmail,
        shippingAddress: data.shippingAddress,
        shippingCity: data.shippingCity,
        shippingCountry: data.shippingCountry,
        shippingPhone: data.shippingPhone,
        notes: data.notes,
      }
    )
    if (!order) return NextResponse.json({ error: 'Order failed' }, { status: 500 })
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
    const msg = typeof e?.message === 'string' ? e.message : 'Bad request'
    if (e?.name === 'ZodError') {
      return NextResponse.json({ error: e.errors ?? e.message }, { status: 400 })
    }
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
