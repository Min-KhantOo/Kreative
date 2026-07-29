import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/db'
import OrdersClient from './client'

export const dynamic = 'force-dynamic'

export default async function OrdersPage() {
  const session = await getSession()
  if (!session) redirect('/login')
  const isArtist = session.user.role === 'ARTIST'

  const orders = await prisma.order.findMany({
    where: isArtist
      ? {
          OR: [
            { artwork: { artistId: session.user.id } },
            { items: { some: { artwork: { artistId: session.user.id } } } },
          ],
        }
      : { collectorId: session.user.id },
    include: {
      artwork: { include: { artist: { select: { id: true, name: true, payoutQrCode: true, payoutMethod: true, payoutDetails: true } } } },
      items: {
        include: {
          artwork: {
            include: { artist: { select: { id: true, name: true, payoutQrCode: true, payoutMethod: true, payoutDetails: true } } },
          },
        },
      },
      collector: { select: { id: true, name: true, email: true } },
      payment: true,
      auditLogs: { orderBy: { createdAt: 'asc' } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return <OrdersClient orders={orders} isArtist={isArtist} userId={session.user.id} />
}
