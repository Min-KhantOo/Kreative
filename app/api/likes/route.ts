import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { artworkId } = await req.json()
  const exists = await prisma.like.findUnique({ where: { userId_artworkId: { userId: session.user.id, artworkId } } })
  if (exists) { await prisma.like.delete({ where: { id: exists.id } }); return NextResponse.json({ liked: false }) }
  await prisma.like.create({ data: { userId: session.user.id, artworkId } })
  return NextResponse.json({ liked: true })
}
