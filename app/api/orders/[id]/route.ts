import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { createNotification } from '@/lib/notifications'
import { addAuditLog } from '@/lib/audit'
import { orderPrimaryTitle } from '@/lib/order-display'

const VALID_TRANSITIONS: Record<string, string[]> = {
  PENDING_PAYMENT: ['PAYMENT_REVIEW', 'CANCELLED'],
  PAYMENT_REVIEW: ['APPROVED', 'PENDING_PAYMENT', 'CANCELLED'],
  APPROVED: ['PAID_TO_ARTIST', 'CANCELLED'],
  PAID_TO_ARTIST: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
}

const orderDetailInclude = {
  artwork: { include: { artist: { select: { id: true, name: true, payoutQrCode: true, payoutMethod: true, payoutDetails: true } } } },
  items: { include: { artwork: { include: { artist: { select: { id: true, name: true } } } } } },
  collector: true,
  payment: true,
  auditLogs: { orderBy: { createdAt: 'asc' as const } },
} as const

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const order = await prisma.order.findUnique({
    where: { id },
    include: orderDetailInclude,
  })
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(order)
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { status, adminNotes } = await req.json()
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      artwork: true,
      collector: true,
      items: { include: { artwork: { select: { id: true, title: true, artistId: true } } } },
    },
  })
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (status && !VALID_TRANSITIONS[order.status]?.includes(status))
    return NextResponse.json({ error: `Cannot transition from ${order.status} to ${status}` }, { status: 400 })

  if (status === 'COMPLETED') {
    if (order.items.length > 0) {
      const ok = order.items.every((i) => i.deliveryProofUrl && i.trackingNumber && i.shippingCarrier)
      if (!ok) {
        return NextResponse.json(
          { error: 'Complete only after every line has tracking and delivery proof.' },
          { status: 400 }
        )
      }
    } else if (!order.deliveryProofUrl) {
      return NextResponse.json(
        { error: 'Complete the sale only after the artist has uploaded shipping details and delivery proof.' },
        { status: 400 }
      )
    }
  }

  const extra: any = {}
  if (status === 'APPROVED') extra.approvedAt = new Date()
  if (status === 'PAID_TO_ARTIST') extra.paidToArtistAt = new Date()
  if (status === 'COMPLETED') extra.completedAt = new Date()

  const updated = await prisma.order.update({
    where: { id },
    data: {
      status: status || undefined,
      adminNotes: adminNotes ?? undefined,
      ...extra,
    },
  })

  await addAuditLog(id, `Status changed to ${status}`, session.user.name || session.user.email || 'Admin', adminNotes)

  const label = orderPrimaryTitle(order)

  if (status === 'APPROVED') {
    await createNotification(
      order.collectorId,
      'ORDER_APPROVED',
      'Payment Approved!',
      `Your payment for ${label} was verified. Artist(s) will ship soon.`,
      '/dashboard/orders'
    )
    const artistIds = new Set(
      order.items.length > 0 ? order.items.map((i) => i.artwork.artistId) : order.artwork ? [order.artwork.artistId] : []
    )
    for (const aid of artistIds) {
      await createNotification(
        aid,
        'ORDER_APPROVED',
        'Ship Now!',
        `Payment confirmed for ${label}. Please ship to ${order.collector?.name}.`,
        '/dashboard/orders'
      )
    }
  }
  if (status === 'PAID_TO_ARTIST') {
    const artistIds = new Set(
      order.items.length > 0 ? order.items.map((i) => i.artwork.artistId) : order.artwork ? [order.artwork.artistId] : []
    )
    for (const aid of artistIds) {
      await createNotification(aid, 'ORDER_PAID', 'Payout Sent!', `Payout for ${label} has been sent.`, '/dashboard/orders')
    }
  }
  if (status === 'COMPLETED') {
    if (order.items.length > 0) {
      for (const it of order.items) {
        await prisma.artwork.update({ where: { id: it.artworkId }, data: { status: 'SOLD' } })
      }
    } else if (order.artworkId) {
      await prisma.artwork.update({ where: { id: order.artworkId }, data: { status: 'SOLD' } })
    }
    await createNotification(
      order.collectorId,
      'ORDER_COMPLETED',
      'Order Complete!',
      `Your order for ${label} is complete. Enjoy your artwork!`,
      '/dashboard/orders'
    )
  }
  if (status === 'CANCELLED') {
    if (order.items.length > 0) {
      for (const it of order.items) {
        await prisma.artwork.update({ where: { id: it.artworkId }, data: { status: 'AVAILABLE' } })
      }
    } else if (order.artworkId) {
      await prisma.artwork.update({ where: { id: order.artworkId }, data: { status: 'AVAILABLE' } })
    }
  }
  return NextResponse.json(updated)
}
