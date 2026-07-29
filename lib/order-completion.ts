import { prisma } from '@/lib/db'
import { createNotification } from '@/lib/notifications'
import { addAuditLog } from '@/lib/audit'

/**
 * Marks order COMPLETED and artwork(s) SOLD when payout is done and
 * every line has tracking + delivery proof (legacy: single Order row fields).
 */
export async function tryAutoCompleteAfterArtistDelivery(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      artwork: true,
      collector: true,
      items: { include: { artwork: { select: { id: true, title: true, artistId: true } } } },
    },
  })
  if (!order || order.status === 'COMPLETED' || order.status === 'CANCELLED') return null
  if (order.status !== 'PAID_TO_ARTIST') return null

  if (order.items.length > 0) {
    for (const it of order.items) {
      if (!it.deliveryProofUrl || !it.trackingNumber || !it.shippingCarrier) return null
    }
  } else {
    if (!order.artwork) return null
    if (!order.deliveryProofUrl || !order.trackingNumber || !order.shippingCarrier) return null
  }

  const now = new Date()
  const updated = await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: {
        status: 'COMPLETED',
        completedAt: now,
        collectorReceivedAt: order.collectorReceivedAt ?? now,
      },
    })
    if (order.items.length > 0) {
      for (const it of order.items) {
        await tx.artwork.update({ where: { id: it.artworkId }, data: { status: 'SOLD' } })
      }
    } else if (order.artworkId) {
      await tx.artwork.update({ where: { id: order.artworkId }, data: { status: 'SOLD' } })
    }
    return tx.order.findUnique({ where: { id: orderId } })
  })

  const titles =
    order.items.length > 0
      ? order.items.map((i) => i.artwork.title).join(', ')
      : order.artwork?.title ?? 'your artwork'

  const trackingBits =
    order.items.length > 0
      ? order.items.map((i) => `${i.shippingCarrier} ${i.trackingNumber}`).join('; ')
      : `${order.shippingCarrier} ${order.trackingNumber}`

  await addAuditLog(
    orderId,
    'Order auto-completed (all delivery proofs on file)',
    'System',
    'Buyer notified — no separate receipt step required.'
  )
  await createNotification(
    order.collectorId,
    'ORDER_COMPLETED',
    'Your order is complete',
    `${titles} — tracking: ${trackingBits}. Enjoy your artwork!`,
    '/dashboard/orders'
  )
  const artistIds = new Set(
    order.items.length > 0
      ? order.items.map((i) => i.artwork.artistId)
      : order.artwork
        ? [order.artwork.artistId]
        : []
  )
  for (const aid of artistIds) {
    await createNotification(
      aid,
      'ORDER_COMPLETED',
      'Sale completed',
      `Order ${order.orderNumber} is closed after delivery confirmation.`,
      '/dashboard/orders'
    )
  }
  return updated
}
