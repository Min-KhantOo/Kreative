import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { senderId } = await req.json()
  await prisma.message.updateMany({ where: { senderId, receiverId: session.user.id, read: false }, data: { read: true } })
  return NextResponse.json({ ok: true })
}
