import { NextResponse } from 'next/server'
import { hash } from 'bcryptjs'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const emptyToUndef = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v)

const schema = z.object({
  name:     z.string().min(2).max(100),
  email:    z.string().email(),
  password: z.string().min(8).regex(/[A-Z]/, 'Needs uppercase').regex(/[0-9]/, 'Needs number'),
  role:     z.enum(['COLLECTOR', 'ARTIST']),
  // Artist-optional extras (collectors send empty bio — must not hit min(30))
  bio:      z.preprocess(emptyToUndef, z.string().max(2000).optional()),
  artStyle: z.preprocess(emptyToUndef, z.string().max(255).optional()),
  city:     z.preprocess(emptyToUndef, z.string().max(100).optional()),
  phone:    z.preprocess(emptyToUndef, z.string().max(50).optional()),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const data = schema.parse(body)

    // Extra validation for artists
    if (data.role === 'ARTIST') {
      if (!data.bio || data.bio.length < 30)
        return NextResponse.json({ error: 'Artist bio must be at least 30 characters.' }, { status: 400 })
      if (!data.artStyle)
        return NextResponse.json({ error: 'Please enter your art style or speciality.' }, { status: 400 })
      if (!data.city)
        return NextResponse.json({ error: 'Please enter your city.' }, { status: 400 })
    }

    const exists = await prisma.user.findUnique({ where: { email: data.email } })
    if (exists) return NextResponse.json({ error: 'That email is already registered.' }, { status: 400 })

    const hashed = await hash(data.password, 12)
    const user = await prisma.user.create({
      data: {
        name:     data.name,
        email:    data.email,
        password: hashed,
        role:     data.role,
        bio:      data.bio      ?? null,
        artStyle: data.artStyle ?? null,
        city:     data.city     ?? null,
        phone:    data.phone    ?? null,
        country:  'Myanmar',
      }
    })

    // Send welcome notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        type:   'SYSTEM',
        title:  `Welcome to Kreative, ${user.name?.split(' ')[0]}!`,
        body:   data.role === 'ARTIST'
          ? 'Your artist profile is live. Upload your first artwork to start selling.'
          : 'Browse our collection and save artworks you love.',
        link: data.role === 'ARTIST' ? '/dashboard/artworks/new' : '/shop',
      }
    })

    return NextResponse.json({ id: user.id }, { status: 201 })
  } catch (e: any) {
    const msg = e.errors?.[0]?.message ?? e.message ?? 'Registration failed'
    return NextResponse.json({ error: msg }, { status: 400 })
  }
}
