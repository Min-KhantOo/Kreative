import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { createNotification } from '@/lib/notifications'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { searchParams } = new URL(req.url)
  const search = searchParams.get('search') || ''
  const role   = searchParams.get('role')
  const where: any = {}
  if (search) where.OR = [{ name: { contains: search } }, { email: { contains: search } }]
  if (role) where.role = role
  const users = await prisma.user.findMany({
    where,
    include: { _count: { select: { artworks: true, ordersAsCollector: true } } },
    orderBy: { createdAt: 'desc' }
  })
  return NextResponse.json(users)
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { userId, action } = await req.json()
  if (action === 'block')   await prisma.user.update({ where: { id: userId }, data: { isBlocked: true } })
  if (action === 'unblock') await prisma.user.update({ where: { id: userId }, data: { isBlocked: false } })
  if (action === 'warn') {
    const u = await prisma.user.update({ where: { id: userId }, data: { warningCount: { increment: 1 } } })
    await createNotification(userId, 'REPORT_ACTION', 'Account Warning',
      `You have received a warning. Warning count: ${u.warningCount}. Repeated violations may result in suspension.`, '/dashboard')
  }
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  let body: { userId?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const userId = body.userId
  if (!userId) return NextResponse.json({ error: 'userId is required' }, { status: 400 })
  if (userId === session.user.id) {
    return NextResponse.json({ error: 'You cannot delete your own account' }, { status: 400 })
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  })
  if (!target) return NextResponse.json({ error: 'User not found' }, { status: 404 })
  if (target.role === 'ADMIN') {
    return NextResponse.json({ error: 'Admin accounts cannot be deleted' }, { status: 400 })
  }

  const orderCount = await prisma.order.count({
    where: {
      OR: [{ collectorId: userId }, { artwork: { artistId: userId } }],
    },
  })
  if (orderCount > 0) {
    return NextResponse.json(
      {
        error:
          'This user has orders (as buyer or seller). Resolve or remove related records before deleting the account.',
      },
      { status: 400 }
    )
  }

  await prisma.$transaction([
    prisma.report.updateMany({ where: { reportedUserId: userId }, data: { reportedUserId: null } }),
    prisma.user.delete({ where: { id: userId } }),
  ])

  return NextResponse.json({ ok: true })
}
