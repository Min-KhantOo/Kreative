import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const [totalUsers, totalArtists, totalArtworks, totalOrders, revenue, pendingPayments, openReports, featureRequests] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'ARTIST' } }),
    prisma.artwork.count(),
    prisma.order.count(),
    prisma.order.aggregate({ where: { status: { in: ['APPROVED','PAID_TO_ARTIST','COMPLETED'] } }, _sum: { amount: true } }),
    prisma.payment.count({ where: { status: 'PENDING' } }),
    prisma.report.count({ where: { status: 'PENDING' } }),
    prisma.artwork.count({ where: { featureRequested: true, featured: false } }),
  ])
  return NextResponse.json({ totalUsers, totalArtists, totalArtworks, totalOrders, revenue: revenue._sum.amount || 0, pendingPayments, openReports, featureRequests })
}
