import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

/**
 * Full-resolution JPEGs on upload.wikimedia.org (no /thumb/) — sharp on retina cards & detail pages.
 * 250px thumbs looked blurry when scaled up. Swap URLs to your own artwork photos when going live.
 */

const IMG_STARRY =
  'https://upload.wikimedia.org/wikipedia/commons/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg'

const IMG_ALMOND =
  'https://upload.wikimedia.org/wikipedia/commons/6/68/Vincent_van_Gogh_-_Almond_blossom_-_Google_Art_Project.jpg'

const IMG_MONDRIAN =
  'https://upload.wikimedia.org/wikipedia/commons/a/a4/Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg'

const IMG_MONET_LILIES =
  'https://upload.wikimedia.org/wikipedia/commons/6/65/Claude_Monet_-_Waterlilies_-_Google_Art_Project_%28vAGI5qXsGEMS2A%29.jpg'

const IMG_KANDINSKY = 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Kandinsky_-_Jaune_Rouge_Bleu.jpg'

const IMG_PISSARRO_ROAD =
  'https://upload.wikimedia.org/wikipedia/commons/b/b1/Camille_Pissarro_-_Landscape_near_Pontoise%2C_the_Auvers_Road%2C_1881_-_Google_Art_Project.jpg'

const IMG_DEGAS_STAR =
  'https://upload.wikimedia.org/wikipedia/commons/f/fb/Edgar_Degas_-_The_Star_-_Google_Art_Project.jpg'

const IMG_ZHENG_BAMBOO =
  'https://upload.wikimedia.org/wikipedia/commons/4/47/Zheng_Xie_-_Orchids_and_Bamboo_-_1981.285.7_-_Metropolitan_Museum_of_Art.jpg'

const IMG_KLIMT_KISS =
  'https://upload.wikimedia.org/wikipedia/commons/4/40/The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg'

const IMG_POTATO_EATERS =
  'https://upload.wikimedia.org/wikipedia/commons/1/12/Vincent_van_Gogh_-_The_potato_eaters_-_Google_Art_Project.jpg'

const LEGACY_ARTIST_EMAILS = ['thida@kreative.mm', 'kyaw@kreative.mm', 'aye@kreative.mm']

async function purgeArtistDemoAccount(email: string) {
  const u = await prisma.user.findUnique({ where: { email }, select: { id: true } })
  if (!u) return
  await prisma.order.deleteMany({ where: { artwork: { artistId: u.id } } })
  await prisma.message.updateMany({
    where: { artwork: { artistId: u.id } },
    data: { artworkId: null },
  })
  await prisma.report.updateMany({
    where: { reportedArtwork: { artistId: u.id } },
    data: { reportedArtworkId: null },
  })
  await prisma.artwork.deleteMany({ where: { artistId: u.id } })
  try {
    await prisma.user.delete({ where: { id: u.id } })
  } catch {
    /* keep row if FK elsewhere — artworks already cleared */
  }
}

async function main() {
  console.log('Seeding Kreative Myanmar...')

  for (const email of LEGACY_ARTIST_EMAILS) {
    await purgeArtistDemoAccount(email)
  }

  await prisma.user.upsert({
    where: { email: 'admin@kreative.mm' },
    update: {},
    create: {
      name: 'Kreative Admin',
      email: 'admin@kreative.mm',
      password: await hash('Admin123!', 12),
      role: 'ADMIN',
      isVerified: true,
      country: 'Myanmar',
      city: 'Yangon',
    },
  })

  const nilar = await prisma.user.upsert({
    where: { email: 'nilar.tun@kreative.mm' },
    update: {
      name: 'Nilar Tun',
      bio: 'Yangon studio painter — oils and acrylics on linen and panel; evening cityscapes and botanical studies.',
      country: 'Myanmar',
      city: 'Yangon',
      artStyle: 'Contemporary landscape',
      isVerified: true,
    },
    create: {
      name: 'Nilar Tun',
      email: 'nilar.tun@kreative.mm',
      password: await hash('Artist123!', 12),
      role: 'ARTIST',
      isVerified: true,
      bio: 'Yangon studio painter — oils and acrylics on linen and panel; evening cityscapes and botanical studies.',
      country: 'Myanmar',
      city: 'Yangon',
      artStyle: 'Contemporary landscape',
      portfolioUrl: 'https://instagram.com',
      payoutMethod: 'KBZPay',
      payoutDetails: '09 700 111 222',
    },
  })

  const pyae = await prisma.user.upsert({
    where: { email: 'pyae.sone@kreative.mm' },
    update: {
      name: 'Pyae Sone Aung',
      bio: 'Mandalay-based colorist — plein-air oils, soft pastel figures, and ink studies from life.',
      country: 'Myanmar',
      city: 'Mandalay',
      artStyle: 'Color & movement',
      isVerified: true,
    },
    create: {
      name: 'Pyae Sone Aung',
      email: 'pyae.sone@kreative.mm',
      password: await hash('Artist123!', 12),
      role: 'ARTIST',
      isVerified: true,
      bio: 'Mandalay-based colorist — plein-air oils, soft pastel figures, and ink studies from life.',
      country: 'Myanmar',
      city: 'Mandalay',
      artStyle: 'Color & movement',
      payoutMethod: 'AYA Bank',
      payoutDetails: 'Pyae Sone Aung — 2030405060',
    },
  })

  const khin = await prisma.user.upsert({
    where: { email: 'khin.sandar@kreative.mm' },
    update: {
      name: 'Khin Sandar Win',
      bio: 'Taunggyi painter — mineral pigments, gold leaf accents, and mixed media on cotton and panel.',
      country: 'Myanmar',
      city: 'Taunggyi',
      artStyle: 'Traditional & mixed media',
      isVerified: false,
    },
    create: {
      name: 'Khin Sandar Win',
      email: 'khin.sandar@kreative.mm',
      password: await hash('Artist123!', 12),
      role: 'ARTIST',
      isVerified: false,
      bio: 'Taunggyi painter — mineral pigments, gold leaf accents, and mixed media on cotton and panel.',
      country: 'Myanmar',
      city: 'Taunggyi',
      artStyle: 'Traditional & mixed media',
    },
  })

  const collector = await prisma.user.upsert({
    where: { email: 'collector@kreative.mm' },
    update: { name: 'Hnin Wai Cho' },
    create: {
      name: 'Hnin Wai Cho',
      email: 'collector@kreative.mm',
      password: await hash('Collect123!', 12),
      role: 'COLLECTOR',
      country: 'Myanmar',
      city: 'Yangon',
    },
  })

  const demoArtistIds = [nilar.id, pyae.id, khin.id]

  await prisma.order.deleteMany({
    where: { artwork: { artistId: { in: demoArtistIds } } },
  })

  await prisma.message.updateMany({
    where: { artwork: { artistId: { in: demoArtistIds } } },
    data: { artworkId: null },
  })

  await prisma.report.updateMany({
    where: { reportedArtwork: { artistId: { in: demoArtistIds } } },
    data: { reportedArtworkId: null },
  })

  await prisma.artwork.deleteMany({ where: { artistId: { in: demoArtistIds } } })

  const artworks = [
    {
      artistId: nilar.id,
      title: 'Study after Van Gogh — The Starry Night',
      description:
        'A studio study after Van Gogh’s The Starry Night (1889)—the restless sky over a sleeping village, blues and yellows pushed until they almost vibrate. Oil on linen; post-impressionist motion for a wall that wants energy rather than a tame postcard.',
      medium: 'Oil on linen',
      dimensions: '24" × 30"',
      year: 2024,
      price: 385000,
      category: 'OIL_PAINTING' as const,
      artStyle: 'Post-Impressionist (after masterwork)',
      tags: JSON.stringify(['oil', 'van gogh', 'starry night', 'study']),
      imageUrl: IMG_STARRY,
      images: JSON.stringify([IMG_STARRY]),
      featured: true,
    },
    {
      artistId: nilar.id,
      title: 'Study after Van Gogh — Almond blossom',
      description:
        'Almond branches flowering against an open sky—after Van Gogh’s late canvas celebrating new life. Acrylic on canvas; crisp whites and turquoise, generous scale, optimistic without being sweet.',
      medium: 'Acrylic on canvas',
      dimensions: '30" × 40"',
      year: 2024,
      price: 195000,
      category: 'ACRYLIC_PAINTING' as const,
      artStyle: 'Post-Impressionist (after masterwork)',
      tags: JSON.stringify(['acrylic', 'van gogh', 'almond blossom', 'study']),
      imageUrl: IMG_ALMOND,
      images: JSON.stringify([IMG_ALMOND]),
    },
    {
      artistId: nilar.id,
      title: 'Study after Mondrian — Composition II',
      description:
        'Primary red, blue, and yellow locked in by black lines—after Mondrian’s 1930 composition. Acrylic on wood panel; calm, exact, and utterly modern.',
      medium: 'Acrylic on wood panel',
      dimensions: '20" × 28"',
      year: 2023,
      price: 110000,
      category: 'ACRYLIC_PAINTING' as const,
      artStyle: 'Geometric abstraction',
      tags: JSON.stringify(['geometric', 'primary', 'panel']),
      imageUrl: IMG_MONDRIAN,
      images: JSON.stringify([IMG_MONDRIAN]),
    },
    {
      artistId: nilar.id,
      title: 'Study after Monet — Water lilies',
      description:
        'Pond surface, lilies, and sky melting together—after Monet’s Giverny studies. Watercolor on paper; soft reflections and quiet color for a room that likes breathing room.',
      medium: 'Water color on paper',
      dimensions: '14" × 20"',
      year: 2024,
      price: 78000,
      category: 'WATER_COLOR' as const,
      artStyle: 'Impressionist',
      tags: JSON.stringify(['watercolor', 'pond', 'reflection']),
      imageUrl: IMG_MONET_LILIES,
      images: JSON.stringify([IMG_MONET_LILIES]),
    },
    {
      artistId: pyae.id,
      title: 'Study after Kandinsky — Jaune-Rouge-Bleu',
      description:
        'Large planes of yellow, red, and blue—after Kandinsky’s Jaune-Rouge-Bleu, where color leads and the canvas becomes its own subject. Oil and cold wax on linen.',
      medium: 'Oil and cold wax on linen',
      dimensions: '36" × 36"',
      year: 2023,
      price: 595000,
      category: 'OIL_PAINTING' as const,
      artStyle: 'Abstract expressionism',
      tags: JSON.stringify(['oil', 'abstract', 'color']),
      imageUrl: IMG_KANDINSKY,
      images: JSON.stringify([IMG_KANDINSKY]),
      featured: true,
    },
    {
      artistId: pyae.id,
      title: 'Study after Pissarro — Auvers road',
      description:
        'Country lane and trees in open air—after Pissarro’s Landscape near Pontoise, The Auvers Road (1881). Oil on linen; honest daylight and a sense of middle distance.',
      medium: 'Oil on linen',
      dimensions: '18" × 24"',
      year: 2024,
      price: 235000,
      category: 'OIL_PAINTING' as const,
      artStyle: 'Plein air',
      tags: JSON.stringify(['oil', 'landscape', 'pissarro', 'study']),
      imageUrl: IMG_PISSARRO_ROAD,
      images: JSON.stringify([IMG_PISSARRO_ROAD]),
    },
    {
      artistId: pyae.id,
      title: 'Study after Degas — The Star',
      description:
        'A dancer held mid-gesture—after Degas’s The Star, pastel softness and stage light without sentimentality. Pastel on paper for anyone who collects movement and line.',
      medium: 'Pastel on paper',
      dimensions: '12" × 16"',
      year: 2024,
      price: 92000,
      category: 'PASTEL_PAINTING' as const,
      artStyle: 'Figurative',
      tags: JSON.stringify(['pastel', 'dance', 'figure']),
      imageUrl: IMG_DEGAS_STAR,
      images: JSON.stringify([IMG_DEGAS_STAR]),
    },
    {
      artistId: pyae.id,
      title: 'Study after Zheng Xie — Orchids and bamboo',
      description:
        'Orchids and bamboo in the scholar-painter manner—after Zheng Xie’s scroll tradition: space between strokes, restraint with life. Ink on rice paper.',
      medium: 'Ink on rice paper',
      dimensions: '11" × 18"',
      year: 2023,
      price: 68000,
      category: 'INK_PAINTING' as const,
      artStyle: 'Ink wash',
      tags: JSON.stringify(['ink', 'bamboo', 'orchid']),
      imageUrl: IMG_ZHENG_BAMBOO,
      images: JSON.stringify([IMG_ZHENG_BAMBOO]),
    },
    {
      artistId: khin.id,
      title: 'Study after Klimt — The Kiss',
      description:
        'Patterned gold and a folded embrace—after Klimt’s The Kiss. Traditional pigments on panel; decorative warmth with a private, timeless mood.',
      medium: 'Traditional pigments on panel',
      dimensions: '16" × 20"',
      year: 2023,
      price: 210000,
      category: 'TRADITIONAL_PAINTING' as const,
      artStyle: 'Decorative',
      tags: JSON.stringify(['traditional', 'gold', 'panel']),
      imageUrl: IMG_KLIMT_KISS,
      images: JSON.stringify([IMG_KLIMT_KISS]),
      featureRequested: false,
    },
    {
      artistId: khin.id,
      title: 'Study after Van Gogh — The Potato Eaters',
      description:
        'After Van Gogh’s The Potato Eaters (1885)—peasants around a rough table under lamplight, faces carved out of shadow and earth tones. Mixed media on cotton. This is the Nuenen supper he fought to paint—raw hunger and dignity, not a tidy “family dinner” stock scene.',
      medium: 'Mixed media on cotton',
      dimensions: '14" × 22"',
      year: 2023,
      price: 128000,
      category: 'MIXED_MEDIA_PAINTING' as const,
      artStyle: 'Figurative',
      tags: JSON.stringify(['mixed media', 'van gogh', 'potato eaters', 'study']),
      imageUrl: IMG_POTATO_EATERS,
      images: JSON.stringify([IMG_POTATO_EATERS]),
      featureRequested: true,
    },
  ]

  for (const aw of artworks) {
    await prisma.artwork.create({
      data: {
        ...aw,
        status: 'AVAILABLE',
        featured: (aw as any).featured || false,
        featureRequested: (aw as any).featureRequested || false,
      },
    })
  }

  await prisma.siteSettings.upsert({
    where: { id: 'settings' },
    create: {
      id: 'settings',
      adminPaymentMethod: 'KBZPay',
      adminPaymentName: 'Kreative Myanmar',
      adminPaymentNumber: '09 000 000 000',
      featurePricePaid: 5000,
    },
    update: {},
  })

  await prisma.notification.createMany({
    skipDuplicates: true,
    data: [
      {
        userId: nilar.id,
        type: 'SYSTEM',
        title: 'Welcome, Nilar!',
        body: 'Your verified artist profile is live. Upload more paintings to reach collectors.',
        link: '/dashboard/artworks/new',
      },
      {
        userId: khin.id,
        type: 'SYSTEM',
        title: 'Welcome, Khin Sandar!',
        body: 'Your artist profile is live. Complete your profile to apply for verification.',
        link: '/dashboard/settings',
      },
      {
        userId: collector.id,
        type: 'SYSTEM',
        title: 'Welcome to Kreative!',
        body: 'Browse original Myanmar paintings and save favourites.',
        link: '/shop',
      },
    ],
  })

  console.log('\n=== Seed Complete ===')
  console.log('Admin:     admin@kreative.mm       / Admin123!')
  console.log('Artist 1:  nilar.tun@kreative.mm   / Artist123!')
  console.log('Artist 2:  pyae.sone@kreative.mm   / Artist123!')
  console.log('Artist 3:  khin.sandar@kreative.mm / Artist123!')
  console.log('Collector: collector@kreative.mm   / Collect123!')
  console.log('\n10 sample listings — preview art uses open-access collection images for development.')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
