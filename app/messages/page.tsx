import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/db'
import MessagesClient from './client'

export const dynamic = 'force-dynamic'

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ user?: string }> }) {
  const session = await getSession()
  if (!session) redirect('/login')
  const { user: activeUserId } = await searchParams

  // Get distinct conversation partners
  const [sent, received] = await Promise.all([
    prisma.message.findMany({ where: { senderId: session.user.id }, select: { receiverId: true }, distinct: ['receiverId'] }),
    prisma.message.findMany({ where: { receiverId: session.user.id }, select: { senderId: true }, distinct: ['senderId'] })
  ])
  const userIds = [...new Set([...sent.map(m => m.receiverId), ...received.map(m => m.senderId)])]
  const conversationUsers = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, name: true, avatarUrl: true, role: true, isVerified: true }
  })

  let messages: any[] = []
  let activeUser: any = null
  if (activeUserId) {
    activeUser = await prisma.user.findUnique({
      where: { id: activeUserId },
      select: { id: true, name: true, avatarUrl: true, role: true, isVerified: true }
    })
    messages = await prisma.message.findMany({
      where: { OR: [{ senderId: session.user.id, receiverId: activeUserId }, { senderId: activeUserId, receiverId: session.user.id }] },
      include: { sender: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'asc' }
    })
    // Mark as read
    await prisma.message.updateMany({ where: { senderId: activeUserId, receiverId: session.user.id, read: false }, data: { read: true } })
  }

  return <MessagesClient conversations={conversationUsers} messages={messages} activeUser={activeUser} currentUserId={session.user.id} />
}
