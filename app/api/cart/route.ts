import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

const cartInclude = {
  items: {
    include: {
      artwork: {
        include: { artist: { select: { id: true, name: true, isVerified: true } } },
      },
    },
    orderBy: { createdAt: 'asc' as const },
  },
} as const

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'COLLECTOR') return NextResponse.json({ items: [], cart: null })

  const cart = await prisma.cart.findUnique({
    where: { userId: session.user.id },
    include: cartInclude,
  })
  return NextResponse.json({
    cart,
    items: cart?.items ?? [],
    count: cart?.items?.length ?? 0,
  })
}

/** Body: { artworkId: string } */
export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'COLLECTOR') return NextResponse.json({ error: 'Only collectors use the cart' }, { status: 403 })

  let body: { artworkId?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }
  const artworkId = body.artworkId?.trim()
  if (!artworkId) return NextResponse.json({ error: 'artworkId required' }, { status: 400 })

  const artwork = await prisma.artwork.findUnique({ where: { id: artworkId } })
  if (!artwork) return NextResponse.json({ error: 'Artwork not found' }, { status: 404 })
  if (artwork.status !== 'AVAILABLE') return NextResponse.json({ error: 'Artwork is not available' }, { status: 400 })
  if (artwork.artistId === session.user.id) return NextResponse.json({ error: 'Cannot add your own listing' }, { status: 400 })

  const cart = await prisma.cart.upsert({
    where: { userId: session.user.id },
    create: { userId: session.user.id },
    update: {},
  })

  await prisma.cartItem.upsert({
    where: { cartId_artworkId: { cartId: cart.id, artworkId } },
    create: { cartId: cart.id, artworkId },
    update: {},
  })

  const full = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: cartInclude,
  })
  return NextResponse.json({ cart: full, count: full?.items.length ?? 0 })
}

/** Query: ?artworkId= to remove one line; omit to clear entire cart */
export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'COLLECTOR') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const artworkId = searchParams.get('artworkId')

  const cart = await prisma.cart.findUnique({ where: { userId: session.user.id } })
  if (!cart) return NextResponse.json({ ok: true, count: 0 })

  if (artworkId) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id, artworkId } })
  } else {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } })
  }

  const remaining = await prisma.cartItem.count({ where: { cartId: cart.id } })
  if (remaining === 0) await prisma.cart.delete({ where: { id: cart.id } }).catch(() => {})

  return NextResponse.json({ ok: true, count: remaining })
}
