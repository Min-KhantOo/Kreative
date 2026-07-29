import Link from 'next/link'
import Image from 'next/image'
import { prisma } from '@/lib/db'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import { ShieldCheck, Palette, MapPin, Search } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function ArtistsPage({
  searchParams
}: { searchParams: Promise<{ search?: string }> }) {
  const { search = '' } = await searchParams

  const artists = await prisma.user.findMany({
    where: {
      role: 'ARTIST',
      isBlocked: false,
      ...(search ? {
        OR: [
          { name:     { contains: search } },
          { artStyle: { contains: search } },
          { city:     { contains: search } },
        ]
      } : {})
    },
    include: {
      _count: { select: { artworks: true } },
      artworks: {
        where: { status: 'AVAILABLE' },
        take: 3,
        orderBy: { createdAt: 'desc' },
        select: { id: true, imageUrl: true, title: true },
      }
    },
    orderBy: [{ isVerified: 'desc' }, { createdAt: 'desc' }]
  })

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="wrap py-10">
        <div className="mb-8">
          <div className="eyebrow mb-2">Creators</div>
          <div className="flex items-end justify-between gap-4">
            <h1 className="h2">Myanmar Artists</h1>
            <span className="text-sm" style={{ color: 'var(--text3)' }}>{artists.length} artists</span>
          </div>
        </div>

        <form className="flex gap-3 mb-8">
          <div className="relative max-w-sm flex-1">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text3)' }} />
            <input type="search" name="search" defaultValue={search}
              className="field pl-9 py-2.5 text-sm" placeholder="Search by name, style, or city…" />
          </div>
          <button type="submit" className="btn-primary text-sm py-2.5">Search</button>
          {search && <a href="/artists" className="btn-ghost text-sm py-2.5">Clear</a>}
        </form>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {artists.map(artist => (
            <Link key={artist.id} href={`/profile/${artist.id}`} className="card-lift group block">
              {/* Artwork preview strip */}
              <div className="grid grid-cols-3 gap-0.5 h-32 rounded-t-2xl overflow-hidden"
                style={{ background: 'var(--muted)' }}>
                {artist.artworks.length > 0 ? artist.artworks.map((aw, i) => (
                  <div key={aw.id} className="relative overflow-hidden">
                    {aw.imageUrl
                      ? <Image src={aw.imageUrl} alt="" fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105" />
                      : <div className="w-full h-full" style={{ background: 'var(--border)' }} />}
                  </div>
                )) : (
                  <div className="col-span-3 flex items-center justify-center" style={{ background: 'var(--muted)' }}>
                    <Palette size={24} style={{ color: 'var(--border)' }} />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-4">
                <div className="flex items-center gap-2.5 mb-2">
                  {artist.avatarUrl ? (
                    <Image src={artist.avatarUrl} alt="" width={32} height={32}
                      className="w-8 h-8 rounded-lg object-cover border" style={{ borderColor: 'var(--border)' }} />
                  ) : (
                    <div className="av-sm text-xs">{artist.name?.charAt(0)}</div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold flex items-center gap-1 truncate" style={{ color: 'var(--ink)' }}>
                      {artist.name}
                      {artist.isVerified && <ShieldCheck size={11} className="text-blue-500 shrink-0" />}
                    </div>
                    {artist.artStyle && (
                      <div className="text-xs truncate" style={{ color: 'var(--text3)' }}>{artist.artStyle}</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text3)' }}>
                  {artist.city && (
                    <span className="flex items-center gap-1"><MapPin size={10} /> {artist.city}</span>
                  )}
                  <span className="flex items-center gap-1 ml-auto">
                    <Palette size={10} /> {artist._count.artworks} work{artist._count.artworks !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {artists.length === 0 && (
          <div className="card p-16 text-center">
            <p className="muted">No artists found.</p>
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}
