import { prisma } from '@/lib/db'
import type { NotificationType } from '@prisma/client'

export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  body: string,
  link?: string
) {
  return prisma.notification.create({ data: { userId, type, title, body, link: link ?? null } })
}
