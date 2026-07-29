import { redirect } from 'next/navigation'
import Link from 'next/link'
import ArtworkPreviewImage from '@/components/artwork/artwork-preview-image'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/db'
import { formatPrice, formatDate } from '@/lib/utils'
import { Plus, Pencil, Palette } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function MyArtworksPage() {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.user.role !== 'ARTIST') redirect('/dashboard')

  const artworks = await prisma.artwork.findMany({
    where: { artistId: session.user.id },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { orders: true } } },
  })

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">My Artworks</h1>
          <p className="page-sub">Create, edit, or remove your listings</p>
        </div>
        <Link href="/dashboard/artworks/new" className="btn-gold text-sm flex items-center gap-1.5">
          <Plus size={15} /> New listing
        </Link>
      </div>

      {artworks.length === 0 ? (
        <div className="card p-14 text-center">
          <Palette size={32} className="mx-auto mb-3" style={{ opacity: 0.15 }} />
          <p className="muted text-sm mb-5">You have not listed any artwork yet.</p>
          <Link href="/dashboard/artworks/new" className="btn-primary text-sm">Upload your first piece</Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {artworks.map(a => (
            <div key={a.id} className="card overflow-hidden flex flex-col">
              <Link href={`/artwork/${a.id}`} className="relative aspect-[4/5] bg-gray-100 block">
                {a.imageUrl ? (
                  <ArtworkPreviewImage src={a.imageUrl} alt="" fill className="object-cover" sizes="(max-width:1024px) 50vw, 33vw" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Palette size={28} style={{ color: 'var(--border)' }} />
                  </div>
                )}
                <span className="absolute top-2 left-2 badge-gray text-[10px]">{a.status}</span>
              </Link>
              <div className="p-4 flex-1 flex flex-col">
                <h2 className="font-semibold text-sm line-clamp-2 mb-1" style={{ fontFamily: "'Cormorant Garamond',serif" }}>
                  {a.title}
                </h2>
                <div className="text-xs mb-3 flex flex-wrap gap-2" style={{ color: 'var(--text3)' }}>
                  <span>{formatPrice(Number(a.price))}</span>
                  <span>·</span>
                  <span>{formatDate(a.createdAt)}</span>
                  {a._count.orders > 0 && (
                    <>
                      <span>·</span>
                      <span>{a._count.orders} order{a._count.orders !== 1 ? 's' : ''}</span>
                    </>
                  )}
                </div>
                <div className="mt-auto flex gap-2">
                  <Link href={`/dashboard/artworks/${a.id}/edit`} className="btn-outline text-xs py-2 flex-1 flex items-center justify-center gap-1">
                    <Pencil size={12} /> Edit
                  </Link>
                  <Link href={`/artwork/${a.id}`} className="btn-ghost text-xs py-2 flex-1 text-center">View</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
