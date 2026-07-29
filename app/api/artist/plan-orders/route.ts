import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { getFeaturePlan } from '@/lib/feature-plans'
import { formatPrice, generatePlanOrderNumber } from '@/lib/utils'
import { saveUpload } from '@/lib/upload'
import { createNotification } from '@/lib/notifications'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ARTIST') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const orders = await prisma.artistPlanOrder.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 40,
  })
  return NextResponse.json(orders)
}

/** Create plan purchase with payment proof — status PAYMENT_REVIEW for admin. */
export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ARTIST') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const form = await req.formData()
  const planId = (form.get('planId') as string) || ''
  const plan = getFeaturePlan(planId)
  if (!plan) return NextResponse.json({ error: 'Unknown plan' }, { status: 400 })

  const file = form.get('screenshot') as File | null
  if (!file || file.size === 0) return NextResponse.json({ error: 'Payment screenshot is required' }, { status: 400 })

  const referenceNumber = ((form.get('referenceNumber') as string) || '').trim() || null
  const amountSentRaw = form.get('amountSent') as string | null
  const amountSent = amountSentRaw ? parseFloat(amountSentRaw) : null
  if (amountSent == null || Number.isNaN(amountSent) || Math.abs(amountSent - plan.priceKyats) > 1) {
    return NextResponse.json(
      { error: `Amount must match the plan total (${formatPrice(plan.priceKyats)}).` },
      { status: 400 }
    )
  }

  const screenshotUrl = await saveUpload(file, 'payment')

  const order = await prisma.artistPlanOrder.create({
    data: {
      orderNumber: generatePlanOrderNumber(),
      userId: session.user.id,
      planId: plan.id,
      planLabel: plan.label,
      featureSlots: plan.featureSlots,
      includesVerification: plan.includesVerification,
      amountMmK: plan.priceKyats,
      status: 'PAYMENT_REVIEW',
      paymentScreenshotUrl: screenshotUrl,
      paymentReference: referenceNumber,
    },
  })

  await createNotification(
    session.user.id,
    'SYSTEM',
    'Featured plan payment submitted',
    `Order ${order.orderNumber} is awaiting platform confirmation. Credits apply after admin approves.`,
    '/dashboard/plans'
  )

  return NextResponse.json(order, { status: 201 })
}
