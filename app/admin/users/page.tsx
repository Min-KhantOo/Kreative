import { prisma } from '@/lib/db'
import AdminUsersClient from './client'

export const dynamic = 'force-dynamic'

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ search?: string; role?: string }> }) {
  const { search = '', role } = await searchParams
  const where: any = {}
  if (search) where.OR = [{ name: { contains: search } }, { email: { contains: search } }]
  if (role) where.role = role

  const users = await prisma.user.findMany({
    where,
    include: { _count: { select: { artworks: true, ordersAsCollector: true } } },
    orderBy: { createdAt: 'desc' }
  })
  return <AdminUsersClient users={users} />
}
