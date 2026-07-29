import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const withUser = searchParams.get('with')
  if (withUser) {
    const msgs = await prisma.message.findMany({
      where: { OR: [{ senderId: session.user.id, receiverId: withUser }, { senderId: withUser, receiverId: session.user.id }] },
      include: { sender: { select: { id: true, name: true, avatarUrl: true } } },
      orderBy: { createdAt: 'asc' }
    })
    await prisma.message.updateMany({ where: { senderId: withUser, receiverId: session.user.id, read: false }, data: { read: true } })
    return NextResponse.json(msgs)
  }
  const users = await prisma.user.findMany({ where: { id: { in: [] } } })
  return NextResponse.json(users)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { receiverId, content } = await req.json()
  if (!receiverId || !content?.trim()) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  const blocked = await prisma.block.findFirst({ where: { OR: [{ blockedById: receiverId, blockedUserId: session.user.id }, { blockedById: session.user.id, blockedUserId: receiverId }] } })
  if (blocked) return NextResponse.json({ error: 'Unable to send message' }, { status: 403 })
  const msg = await prisma.message.create({
    data: { senderId: session.user.id, receiverId, content: content.trim() },
    include: { sender: { select: { id: true, name: true, avatarUrl: true } } }
  })
  return NextResponse.json(msg, { status: 201 })
}
