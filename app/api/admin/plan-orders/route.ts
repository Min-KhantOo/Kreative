import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { createNotification } from '@/lib/notifications'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const orders = await prisma.artistPlanOrder.findMany({
    orderBy: { createdAt: 'asc' },
    include: {
      user: { select: { id: true, name: true, email: true, isVerified: true, featureCredits: true } },
    },
  })
  return NextResponse.json(orders)
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { orderId, action, adminNote } = await req.json()
  if (!orderId || !action) return NextResponse.json({ error: 'orderId and action required' }, { status: 400 })

  const order = await prisma.artistPlanOrder.findUnique({
    where: { id: orderId },
    include: { user: true },
  })
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (order.status === 'CONFIRMED') return NextResponse.json({ error: 'Already confirmed' }, { status: 400 })
  if (order.status === 'CANCELLED') return NextResponse.json({ error: 'Order cancelled' }, { status: 400 })

  if (action === 'confirm') {
    if (order.status !== 'PAYMENT_REVIEW') {
      return NextResponse.json({ error: 'Only payment-under-review orders can be confirmed this way' }, { status: 400 })
    }
    await prisma.$transaction([
      prisma.artistPlanOrder.update({
        where: { id: orderId },
        data: {
          status: 'CONFIRMED',
          confirmedAt: new Date(),
          adminNote: adminNote || null,
        },
      }),
      prisma.user.update({
        where: { id: order.userId },
        data: {
          featureCredits: { increment: order.featureSlots },
          ...(order.includesVerification && !order.user.isVerified ? { isVerified: true } : {}),
        },
      }),
    ])
    await createNotification(
      order.userId,
      'SYSTEM',
      'Featured plan activated',
      `Order ${order.orderNumber}: +${order.featureSlots} feature credits${order.includesVerification ? ' and your profile is now verified.' : '.'} Use credits when requesting homepage features on your listings.`,
      '/dashboard/artworks'
    )
    return NextResponse.json({ ok: true })
  }

  if (action === 'reject') {
    await prisma.artistPlanOrder.update({
      where: { id: orderId },
      data: { status: 'CANCELLED', adminNote: adminNote || null },
    })
    await createNotification(
      order.userId,
      'SYSTEM',
      'Featured plan payment declined',
      `Order ${order.orderNumber} was not approved.${adminNote ? ` Note: ${adminNote}` : ''}`,
      '/dashboard/plans'
    )
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
