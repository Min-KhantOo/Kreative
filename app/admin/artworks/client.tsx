'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { formatPrice, formatDate } from '@/lib/utils'
import { Star, Trash2, Loader2, ShieldCheck, Palette } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function AdminArtworksClient({ artworks }: { artworks: any[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  const toggleFeatured = async (id: string, featured: boolean) => {
    setLoading(id + 'f')
    await fetch(`/api/artworks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ featured: !featured }),
    })
    toast.success(!featured ? 'Marked as featured' : 'Removed from featured')
    router.refresh()
    setLoading(null)
  }

  const remove = async (id: string) => {
    if (!confirm('Delete this artwork permanently?')) return
    setLoading(id + 'd')
    const res = await fetch(`/api/artworks/${id}`, { method: 'DELETE' })
    if (res.ok) { toast.success('Artwork deleted'); router.refresh() }
    else toast.error('Failed to delete')
    setLoading(null)
  }

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">Artworks</h1>
          <p className="page-sub">{artworks.length} total</p>
        </div>
      </div>

      <div className="tbl-wrap">
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                <th className="tbl-th">Artwork</th>
                <th className="tbl-th">Artist</th>
                <th className="tbl-th">Category</th>
                <th className="tbl-th">Price</th>
                <th className="tbl-th">Status</th>
                <th className="tbl-th">Featured</th>
                <th className="tbl-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {artworks.map(a => (
                <tr key={a.id} className="tbl-tr">
                  <td className="tbl-td">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden border shrink-0 flex items-center justify-center"
                        style={{ background: 'var(--muted)', borderColor: 'var(--border)' }}>
                        {a.imageUrl
                          ? <Image src={a.imageUrl} alt="" width={40} height={40} className="w-full h-full object-cover" />
                          : <Palette size={14} style={{ color: 'var(--text3)' }} />}
                      </div>
                      <div>
                        <Link href={`/artwork/${a.id}`} target="_blank"
                          className="text-sm font-medium hover:underline" style={{ color: 'var(--ink)' }}>
                          {a.title}
                        </Link>
                        {a.featureRequested && !a.featured && (
                          <div className="text-xs mt-0.5" style={{ color: 'var(--gold-dk)' }}>Feature requested</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="tbl-td">
                    <div className="flex items-center gap-1.5 text-sm">
                      <Link href={`/profile/${a.artist.id}`}
                        className="hover:underline" style={{ color: 'var(--ink)' }}>
                        {a.artist.name}
                      </Link>
                      {a.artist.isVerified && <ShieldCheck size={11} className="text-blue-500" />}
                    </div>
                  </td>
                  <td className="tbl-td">
                    <span className="badge-gray text-xs">{a.category?.replace(/_/g, ' ')}</span>
                  </td>
                  <td className="tbl-td text-sm font-medium">{formatPrice(a.price)}</td>
                  <td className="tbl-td">
                    <span className={`status-${a.status}`}>{a.status}</span>
                  </td>
                  <td className="tbl-td">
                    {a.featured
                      ? <span className="badge-gold text-xs"><Star size={9} fill="currentColor" /> Featured</span>
                      : <span className="tiny">—</span>}
                  </td>
                  <td className="tbl-td">
                    <div className="flex gap-1">
                      <button onClick={() => toggleFeatured(a.id, a.featured)}
                        disabled={loading === a.id + 'f'}
                        className={`btn-icon text-xs ${a.featured ? 'btn-gold' : 'btn-outline'}`}
                        title={a.featured ? 'Remove featured' : 'Mark featured'}>
                        {loading === a.id + 'f' ? <Loader2 size={12} className="spin-anim" /> : <Star size={12} />}
                      </button>
                      <button onClick={() => remove(a.id)}
                        disabled={loading === a.id + 'd'}
                        className="btn-icon btn-danger" title="Delete">
                        {loading === a.id + 'd' ? <Loader2 size={12} className="spin-anim" /> : <Trash2 size={12} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
