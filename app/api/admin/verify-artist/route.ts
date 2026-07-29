import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { createNotification } from '@/lib/notifications'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { userId, verify } = await req.json()
  await prisma.user.update({ where: { id: userId }, data: { isVerified: verify } })
  if (verify) await createNotification(userId, 'SYSTEM', 'Artist Verified!',
    'Your artist profile has been verified. Your artworks will show the verified badge.', '/dashboard/settings')
  else await createNotification(userId, 'SYSTEM', 'Verification Removed',
    'Your artist verification has been removed. Please contact support.', '/dashboard/settings')
  return NextResponse.json({ ok: true })
}
