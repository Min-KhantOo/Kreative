import { prisma } from '@/lib/db'
import { generateOrderNumber } from '@/lib/utils'
import { createNotification } from '@/lib/notifications'

export type OrderShippingInput = {
  shippingName: string
  shippingEmail: string
  shippingAddress: string
  shippingCity: string
  shippingCountry: string
  shippingPhone?: string | null
  notes?: string | null
}

/** Creates one Order with OrderItems, reserves all artworks. Caller must validate session/collector. */
export async function createOrderFromArtworkIds(
  collectorId: string,
  collectorName: string | null | undefined,
  artworkIds: string[],
  shipping: OrderShippingInput
) {
  const uniqueIds = [...new Set(artworkIds)]
  if (uniqueIds.length === 0) throw new Error('No artworks')

  const artworks = await prisma.artwork.findMany({
    where: { id: { in: uniqueIds } },
    include: { artist: { select: { id: true, name: true } } },
  })
  if (artworks.length !== uniqueIds.length) throw new Error('Some artworks were not found')
  for (const a of artworks) {
    if (a.status !== 'AVAILABLE') throw new Error(`"${a.title}" is not available`)
    if (a.artistId === collectorId) throw new Error('Cannot buy your own artwork')
  }

  const lineRows = artworks.map((a) => {
    const amount = Number(a.price)
    const linePlatformFee = parseFloat((amount * 0.15).toFixed(2))
    const lineArtistPayout = parseFloat((amount * 0.85).toFixed(2))
    return { artworkId: a.id, lineAmount: amount, linePlatformFee, lineArtistPayout, artwork: a }
  })

  const amount = lineRows.reduce((s, l) => s + l.lineAmount, 0)
  const platformFee = lineRows.reduce((s, l) => s + l.linePlatformFee, 0)
  const artistPayout = lineRows.reduce((s, l) => s + l.lineArtistPayout, 0)

  const order = await prisma.$transaction(async (tx) => {
    const o = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        collectorId,
        artworkId: artworks[0].id,
        amount,
        platformFee,
        artistPayout,
        status: 'PENDING_PAYMENT',
        shippingName: shipping.shippingName,
        shippingEmail: shipping.shippingEmail,
        shippingAddress: shipping.shippingAddress,
        shippingCity: shipping.shippingCity,
        shippingCountry: shipping.shippingCountry,
        shippingPhone: shipping.shippingPhone ?? null,
        notes: shipping.notes ?? null,
      },
    })
    await tx.orderItem.createMany({
      data: lineRows.map((l) => ({
        orderId: o.id,
        artworkId: l.artworkId,
        lineAmount: l.lineAmount,
        linePlatformFee: l.linePlatformFee,
        lineArtistPayout: l.lineArtistPayout,
      })),
    })
    for (const id of uniqueIds) {
      await tx.artwork.update({ where: { id }, data: { status: 'RESERVED' } })
    }
    return o
  })

  const titles = artworks.map((a) => `"${a.title}"`).join(', ')
  const artistIds = [...new Set(artworks.map((a) => a.artistId))]
  for (const aid of artistIds) {
    const theirs = artworks.filter((a) => a.artistId === aid)
    const t = theirs.map((x) => x.title).join(', ')
    await createNotification(
      aid,
      'ORDER_NEW',
      uniqueIds.length > 1 ? 'New multi-item order!' : 'New Order!',
      `${collectorName || 'A collector'} ordered ${theirs.length} work(s): ${t}. Awaiting payment verification.`,
      '/dashboard/orders'
    )
  }
  await createNotification(
    collectorId,
    'ORDER_PAYMENT',
    uniqueIds.length > 1 ? 'Cart order placed' : 'Order Placed',
    uniqueIds.length > 1
      ? `Your order (${uniqueIds.length} paintings) is pending payment. Total ${amount}. Scan the QR to pay.`
      : `Your order for ${titles} is pending payment. Scan the QR code to pay.`,
    '/dashboard/orders'
  )

  return prisma.order.findUnique({
    where: { id: order.id },
    include: {
      items: { include: { artwork: { include: { artist: { select: { id: true, name: true } } } } } },
      artwork: { include: { artist: { select: { id: true, name: true } } } },
    },
  })
}
