import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { blockedUserId } = await req.json()
  const exists = await prisma.block.findUnique({ where: { blockedById_blockedUserId: { blockedById: session.user.id, blockedUserId } } })
  if (exists) { await prisma.block.delete({ where: { id: exists.id } }); return NextResponse.json({ blocked: false }) }
  await prisma.block.create({ data: { blockedById: session.user.id, blockedUserId } })
  return NextResponse.json({ blocked: true })
}
