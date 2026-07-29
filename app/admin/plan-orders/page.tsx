import { prisma } from '@/lib/db'
import AdminPlanOrdersClient from './client'

export const dynamic = 'force-dynamic'

export default async function AdminPlanOrdersPage() {
  const orders = await prisma.artistPlanOrder.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, name: true, email: true, isVerified: true, featureCredits: true } },
    },
  })
  return <AdminPlanOrdersClient orders={JSON.parse(JSON.stringify(orders))} />
}
