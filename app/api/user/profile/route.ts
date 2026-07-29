import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true, name: true, email: true, bio: true, country: true, city: true,
      postalCode: true, addressLine1: true, website: true, phone: true,
      avatarUrl: true, bannerUrl: true, role: true, isVerified: true,
      artStyle: true, portfolioUrl: true, payoutQrCode: true, payoutMethod: true,
      payoutDetails: true, totalEarnings: true, pendingPayout: true,
      warningCount: true, freeFeatureUsed: true, featureCredits: true, createdAt: true,
    }
  })
  return NextResponse.json(user)
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const data = await req.json()
  const isArtist = session.user.role === 'ARTIST'
  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name:         data.name,
      bio:          data.bio,
      country:      data.country,
      city:         data.city,
      postalCode:   data.postalCode,
      addressLine1: data.addressLine1,
      website:      data.website,
      phone:        data.phone,
      avatarUrl:    data.avatarUrl,
      bannerUrl:    data.bannerUrl,
      ...(isArtist ? {
        artStyle:     data.artStyle,
        portfolioUrl: data.portfolioUrl,
        payoutQrCode: data.payoutQrCode,
        payoutMethod: data.payoutMethod,
        payoutDetails: data.payoutDetails,
      } : {})
    }
  })
  return NextResponse.json({ ok: true })
}
