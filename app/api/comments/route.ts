import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { artworkId, body } = await req.json()
  if (!body?.trim()) return NextResponse.json({ error: 'Comment is empty' }, { status: 400 })
  const comment = await prisma.comment.create({
    data: { artworkId, userId: session.user.id, body: body.trim() },
    include: { user: { select: { id: true, name: true, avatarUrl: true } } }
  })
  return NextResponse.json(comment, { status: 201 })
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await req.json()
  const comment = await prisma.comment.findUnique({ where: { id } })
  if (!comment) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (comment.userId !== session.user.id && session.user.role !== 'ADMIN')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await prisma.comment.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
