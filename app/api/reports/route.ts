import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { type, reason, description, reportedUserId, reportedArtworkId } = await req.json()
  const report = await prisma.report.create({
    data: { type, reason, description: description || null, reportedById: session.user.id, reportedUserId: reportedUserId || null, reportedArtworkId: reportedArtworkId || null }
  })
  return NextResponse.json(report, { status: 201 })
}
