import { prisma } from '@/lib/db'
import AdminOrdersClient from './client'

export const dynamic = 'force-dynamic'

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: {
      artwork: { select: { id: true, title: true, imageUrl: true } },
      items: { include: { artwork: { select: { id: true, title: true, imageUrl: true } } } },
      collector: { select: { id: true, name: true, email: true } },
      payment: { select: { status: true } },
      auditLogs: { orderBy: { createdAt: 'asc' } }
    },
    orderBy: { createdAt: 'desc' }
  })
  return <AdminOrdersClient orders={orders} />
}
