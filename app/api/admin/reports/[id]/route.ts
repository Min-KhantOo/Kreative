import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const reports = await prisma.report.findMany({
    include: {
      reportedBy: { select: { id: true, name: true, email: true } },
      reportedUser: { select: { id: true, name: true, email: true } },
      reportedArtwork: { select: { id: true, title: true } }
    },
    orderBy: { createdAt: 'desc' }
  })
  return NextResponse.json(reports)
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { status, adminNote } = await req.json()
  const report = await prisma.report.update({
    where: { id },
    data: { status, adminNote: adminNote || null, resolvedAt: status !== 'PENDING' ? new Date() : null, updatedAt: new Date() }
  })
  return NextResponse.json(report)
}
