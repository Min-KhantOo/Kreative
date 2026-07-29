import { prisma } from '@/lib/db'
import AdminReportsClient from './client'

export const dynamic = 'force-dynamic'

export default async function AdminReportsPage() {
  const reports = await prisma.report.findMany({
    include: {
      reportedBy:      { select: { id: true, name: true, email: true } },
      reportedUser:    { select: { id: true, name: true, email: true } },
      reportedArtwork: { select: { id: true, title: true } }
    },
    orderBy: { createdAt: 'desc' }
  })
  return <AdminReportsClient reports={reports} />
}
