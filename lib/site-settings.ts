import { prisma } from '@/lib/db'

export async function getSiteSettings() {
  return prisma.siteSettings.upsert({
    where: { id: 'settings' },
    create: { id: 'settings' },
    update: {},
  })
}
