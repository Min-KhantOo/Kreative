import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

async function parseArtworkId(req: Request): Promise<string | null> {
  const ct = req.headers.get('content-type') || ''
  if (ct.includes('application/json')) {
    try {
      const j = await req.json()
      return typeof j?.artworkId === 'string' ? j.artworkId : null
    } catch {
      return null
    }
  }
  if (ct.includes('multipart/form-data')) {
    const form = await req.formData()
    const v = form.get('artworkId')
    return typeof v === 'string' ? v : null
  }
  if (ct.includes('application/x-www-form-urlencoded')) {
    const body = await req.text()
    const p = new URLSearchParams(body)
    const v = p.get('artworkId')
    return v
  }
  return null
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json([])
  const items = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    include: {
      artwork: {
        include: {
          artist: { select: { id: true, name: true, isVerified: true } },
          _count: { select: { likes: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(items)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const artworkId = await parseArtworkId(req)
  if (!artworkId) return NextResponse.json({ error: 'artworkId required' }, { status: 400 })
  const exists = await prisma.wishlistItem.findUnique({
    where: { userId_artworkId: { userId: session.user.id, artworkId } },
  })
  if (exists) {
    await prisma.wishlistItem.delete({ where: { id: exists.id } })
    return NextResponse.json({ wishlisted: false })
  }
  await prisma.wishlistItem.create({ data: { userId: session.user.id, artworkId } })
  return NextResponse.json({ wishlisted: true })
}
