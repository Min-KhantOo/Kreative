import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { saveUpload } from '@/lib/upload'
import { addAuditLog } from '@/lib/audit'
import { createNotification } from '@/lib/notifications'
import { tryAutoCompleteAfterArtistDelivery } from '@/lib/order-completion'

/** Artist: carrier, tracking, delivery proof — per OrderItem for multi-line orders, else legacy Order row. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      artwork: true,
      collector: { select: { id: true, name: true } },
      items: { include: { artwork: { select: { id: true, title: true, artistId: true } } } },
    },
  })
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (!['APPROVED', 'PAID_TO_ARTIST'].includes(order.status)) {
    return NextResponse.json({ error: 'Shipment can only be added after payment is approved.' }, { status: 400 })
  }

  if (order.items.length === 0 && !order.artwork) {
    return NextResponse.json({ error: 'Order has no line items' }, { status: 400 })
  }
  if (order.items.length === 0 && order.artwork?.artistId !== session.user.id) {
    return NextResponse.json({ error: 'Only the listing artist can update shipment' }, { status: 403 })
  }

  const form = await req.formData()
  const orderItemId = (form.get('orderItemId') as string)?.trim() || ''
  const shippingCarrier = (form.get('shippingCarrier') as string)?.trim() || ''
  const trackingNumber = (form.get('trackingNumber') as string)?.trim() || ''
  const file = form.get('deliveryScreenshot') as File | null

  if (!shippingCarrier || !trackingNumber) {
    return NextResponse.json({ error: 'Shipping carrier and tracking number are required.' }, { status: 400 })
  }

  // —— Multi-line: update OrderItem ——
  if (order.items.length > 0) {
    const mine = order.items.filter((i) => i.artwork.artistId === session.user.id)
    if (mine.length === 0) {
      return NextResponse.json({ error: 'Only the listing artist can update shipment' }, { status: 403 })
    }
    if (mine.length > 1 && !orderItemId) {
      return NextResponse.json({ error: 'Multiple paintings in this order — select a line (orderItemId).' }, { status: 400 })
    }
    const item = orderItemId ? order.items.find((i) => i.id === orderItemId) : mine[0]
    if (!item || item.artwork.artistId !== session.user.id) {
      return NextResponse.json({ error: 'Invalid line for this artist' }, { status: 400 })
    }

    let deliveryProofUrl: string | null | undefined = item.deliveryProofUrl
    let deliveryProofName: string | null | undefined = item.deliveryProofName
    if (file && typeof file !== 'string' && file.size > 0) {
      deliveryProofUrl = await saveUpload(file, 'delivery')
      deliveryProofName = file.name
    } else if (!item.deliveryProofUrl) {
      return NextResponse.json(
        { error: 'Please upload a delivery screenshot (label, handoff, or receipt).' },
        { status: 400 }
      )
    }

    const shippedAt = item.shippedAt ?? new Date()

    await prisma.orderItem.update({
      where: { id: item.id },
      data: {
        shippingCarrier,
        trackingNumber,
        shippedAt,
        deliveryProofUrl: deliveryProofUrl ?? null,
        deliveryProofName: deliveryProofName ?? null,
      },
    })

    await addAuditLog(
      id,
      `Artist shipment: ${item.artwork.title}`,
      session.user.name || session.user.email || 'Artist',
      `${shippingCarrier} · ${trackingNumber}${deliveryProofUrl ? ' · proof uploaded' : ''}`
    )

    await createNotification(
      order.collectorId,
      'SYSTEM',
      'Your artwork has shipped',
      `"${item.artwork.title}" — ${shippingCarrier} ${trackingNumber}. Order ${order.orderNumber}.`,
      '/dashboard/orders'
    )

    const completed = await tryAutoCompleteAfterArtistDelivery(id)
    const fresh = await prisma.order.findUnique({ where: { id } })
    return NextResponse.json({ order: fresh, autoCompleted: !!completed })
  }

  // —— Legacy single-artwork order (no OrderItem rows) ——
  let deliveryProofUrl: string | null | undefined = order.deliveryProofUrl
  let deliveryProofName: string | null | undefined = order.deliveryProofName
  if (file && typeof file !== 'string' && file.size > 0) {
    deliveryProofUrl = await saveUpload(file, 'delivery')
    deliveryProofName = file.name
  } else if (!order.deliveryProofUrl) {
    return NextResponse.json(
      { error: 'Please upload a delivery screenshot (label, handoff, or receipt).' },
      { status: 400 }
    )
  }

  const shippedAt = order.shippedAt ?? new Date()

  await prisma.order.update({
    where: { id },
    data: {
      shippingCarrier,
      trackingNumber,
      shippedAt,
      deliveryProofUrl: deliveryProofUrl ?? null,
      deliveryProofName: deliveryProofName ?? null,
    },
  })

  await addAuditLog(
    id,
    'Artist updated shipment / delivery proof',
    session.user.name || session.user.email || 'Artist',
    `${shippingCarrier} · ${trackingNumber}${deliveryProofUrl ? ' · proof uploaded' : ''}`
  )

  await createNotification(
    order.collectorId,
    'SYSTEM',
    'Your artwork has shipped',
    `Tracking: ${shippingCarrier} ${trackingNumber}. Order ${order.orderNumber}.`,
    '/dashboard/orders'
  )

  const completed = await tryAutoCompleteAfterArtistDelivery(id)
  const fresh = await prisma.order.findUnique({ where: { id } })
  return NextResponse.json({ order: fresh, autoCompleted: !!completed })
}
