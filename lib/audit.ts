import { prisma } from '@/lib/db'

export async function addAuditLog(orderId: string, action: string, actor: string, note?: string) {
  return prisma.auditLog.create({ data: { orderId, action, actor, note: note ?? null } })
}
