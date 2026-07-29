import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const notifs = await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50
  })
  return NextResponse.json(notifs)
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { ids } = await req.json()
  if (ids === 'all') {
    await prisma.notification.updateMany({ where: { userId: session.user.id }, data: { read: true } })
  } else if (Array.isArray(ids)) {
    await prisma.notification.updateMany({ where: { id: { in: ids }, userId: session.user.id }, data: { read: true } })
  }
  return NextResponse.json({ ok: true })
}
