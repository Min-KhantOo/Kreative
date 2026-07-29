import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { createNotification } from '@/lib/notifications'
import { addAuditLog } from '@/lib/audit'
import { saveUpload } from '@/lib/upload'
import { tryAutoCompleteAfterArtistDelivery } from '@/lib/order-completion'
import { orderPrimaryTitle } from '@/lib/order-display'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      artwork: true,
      items: { include: { artwork: { select: { artistId: true, title: true } } } },
    },
  })
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  if (order.collectorId !== session.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (order.status !== 'PENDING_PAYMENT') return NextResponse.json({ error: 'Order is not awaiting payment' }, { status: 400 })

  const form = await req.formData()
  const file = form.get('screenshot') as File | null
  const paymentMethod = (form.get('paymentMethod') as string) || ''
  const referenceNumber = (form.get('referenceNumber') as string) || null
  const amountSent = parseFloat((form.get('amountSent') as string) || '0') || null

  if (referenceNumber) {
    const dup = await prisma.payment.findFirst({ where: { referenceNumber, NOT: { orderId: id } } })
    if (dup) return NextResponse.json({ error: 'This reference number has already been used. Possible duplicate payment.' }, { status: 400 })
  }

  let screenshotUrl = null,
    screenshotName = null
  if (file && file.size > 0) {
    screenshotUrl = await saveUpload(file, 'payment')
    screenshotName = file.name
  }

  await prisma.payment.upsert({
    where: { orderId: id },
    create: { orderId: id, screenshotUrl, screenshotName, paymentMethod, referenceNumber, amountSent },
    update: { screenshotUrl, screenshotName, paymentMethod, referenceNumber, amountSent, status: 'PENDING' },
  })
  await prisma.order.update({ where: { id }, data: { status: 'PAYMENT_REVIEW' } })
  await addAuditLog(id, 'Payment screenshot submitted', session.user.name || session.user.email || 'Collector')

  const artistIds = new Set(
    order.items.length > 0 ? order.items.map((i) => i.artwork.artistId) : order.artwork ? [order.artwork.artistId] : []
  )
  const label = orderPrimaryTitle(order)
  for (const aid of artistIds) {
    await createNotification(
      aid,
      'ORDER_PAYMENT',
      'Payment Submitted',
      `Payment for order ${order.orderNumber} (${label}) is under admin review.`,
      '/dashboard/orders'
    )
  }
  await createNotification(
    session.user.id,
    'ORDER_PAYMENT',
    'Payment Submitted',
    'Your payment receipt is under review. We will notify you once confirmed.',
    '/dashboard/orders'
  )
  return NextResponse.json({ ok: true })
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { action, adminNote, verifiedAmount } = await req.json()
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      artwork: true,
      collector: true,
      payment: true,
      items: { include: { artwork: { select: { artistId: true, title: true } } } },
    },
  })
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (action === 'paid_to_artist' && (order.status === 'PAID_TO_ARTIST' || order.status === 'COMPLETED')) {
    return NextResponse.json({ error: 'Payout already recorded for this order' }, { status: 400 })
  }

  let mismatchWarning = ''
  if (action === 'approve' && verifiedAmount && order.payment?.amountSent) {
    const diff = Math.abs(Number(verifiedAmount) - Number(order.payment.amountSent))
    if (diff > 1) mismatchWarning = `Warning: Verified amount differs from submitted amount`
  }

  const label = orderPrimaryTitle(order)

  if (action === 'approve') {
    await prisma.payment.update({
      where: { orderId: id },
      data: {
        status: 'APPROVED',
        adminNote,
        verifiedAmount: verifiedAmount ? parseFloat(verifiedAmount) : null,
        reviewedAt: new Date(),
        reviewedBy: session.user.name || session.user.email,
      },
    })
    await prisma.order.update({ where: { id }, data: { status: 'APPROVED', approvedAt: new Date() } })
    await addAuditLog(id, 'Payment APPROVED', session.user.name || 'Admin', adminNote)
    await createNotification(
      order.collectorId,
      'ORDER_APPROVED',
      'Payment Approved!',
      `Your payment for ${label} is verified. The artist(s) will ship soon.`,
      '/dashboard/orders'
    )
    const artistIds = new Set(
      order.items.length > 0 ? order.items.map((i) => i.artwork.artistId) : order.artwork ? [order.artwork.artistId] : []
    )
    for (const aid of artistIds) {
      await createNotification(
        aid,
        'ORDER_APPROVED',
        'Ship the Artwork',
        `Payment for ${label} confirmed. Please ship to ${order.collector?.name}.`,
        '/dashboard/orders'
      )
    }
  } else if (action === 'reject') {
    await prisma.payment.update({
      where: { orderId: id },
      data: {
        status: 'REJECTED',
        adminNote,
        reviewedAt: new Date(),
        reviewedBy: session.user.name || session.user.email,
      },
    })
    await prisma.order.update({ where: { id }, data: { status: 'PENDING_PAYMENT' } })
    await addAuditLog(id, 'Payment REJECTED', session.user.name || 'Admin', adminNote)
    await createNotification(
      order.collectorId,
      'ORDER_PAYMENT',
      'Payment Rejected',
      `Your payment for ${label} was rejected. Reason: ${adminNote || 'Please resubmit.'}`,
      '/dashboard/orders'
    )
  } else if (action === 'paid_to_artist') {
    await prisma.order.update({ where: { id }, data: { status: 'PAID_TO_ARTIST', paidToArtistAt: new Date() } })

    if (order.items.length > 0) {
      for (const it of order.items) {
        await prisma.user.update({
          where: { id: it.artwork.artistId },
          data: { totalEarnings: { increment: Number(it.lineArtistPayout) } },
        })
        await prisma.orderItem.update({
          where: { id: it.id },
          data: { paidToArtistAt: new Date() },
        })
        await createNotification(
          it.artwork.artistId,
          'ORDER_PAID',
          'Payout Sent!',
          `Payout for "${it.artwork.title}" in order ${order.orderNumber} has been sent.`,
          '/dashboard/orders'
        )
      }
    } else if (order.artwork) {
      await prisma.user.update({
        where: { id: order.artwork.artistId },
        data: { totalEarnings: { increment: Number(order.artistPayout) } },
      })
      await createNotification(
        order.artwork.artistId,
        'ORDER_PAID',
        'Payout Sent!',
        `₱${order.artistPayout} has been sent for "${order.artwork.title}".`,
        '/dashboard/orders'
      )
    }

    await addAuditLog(id, 'Marked PAID_TO_ARTIST', session.user.name || 'Admin', adminNote)
    await tryAutoCompleteAfterArtistDelivery(id)
  }
  return NextResponse.json({ ok: true, mismatchWarning })
}
