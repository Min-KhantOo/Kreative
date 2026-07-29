import { prisma } from '@/lib/db'
import AdminPaymentsClient from './client'

export const dynamic = 'force-dynamic'

export default async function AdminPaymentsPage() {
  const orders = await prisma.order.findMany({
    where: { payment: { isNot: null } },
    include: {
      artwork: { select: { id: true, title: true, imageUrl: true, artist: { select: { id: true, name: true, payoutQrCode: true, payoutMethod: true, payoutDetails: true } } } },
      items: { include: { artwork: { select: { id: true, title: true, imageUrl: true, artist: { select: { id: true, name: true, payoutQrCode: true, payoutMethod: true, payoutDetails: true } } } } } },
      collector: { select: { id: true, name: true, email: true } },
      payment: true,
      auditLogs: { orderBy: { createdAt: 'asc' } }
    },
    orderBy: { updatedAt: 'desc' }
  })
  return <AdminPaymentsClient orders={orders} />
}
