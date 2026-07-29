'use client'
import Link from 'next/link'
import { Eye, Star, ShieldCheck } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import ArtworkPreviewImage from '@/components/artwork/artwork-preview-image'

export default function ArtworkCard({ artwork }: { artwork: any }) {
  return (
    <Link href={`/artwork/${artwork.id}`} className="card-lift group block">
      {/* Image */}
      <div className="relative overflow-hidden rounded-t-2xl border-b"
        style={{ aspectRatio: '3/4', background: 'var(--muted)', borderColor: 'var(--border)' }}>
        <ArtworkPreviewImage
          src={artwork.imageUrl}
          alt={artwork.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 45vw, (max-width: 1536px) 30vw, 420px"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />

        {artwork.featured && (
          <div className="absolute top-3 left-3">
            <span className="badge-gold text-xs flex items-center gap-1">
              <Star size={9} fill="currentColor" /> Featured
            </span>
          </div>
        )}

        {artwork.status !== 'AVAILABLE' && (
          <div className="absolute inset-0 flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.5)' }}>
            <span className="badge-dark">{artwork.status === 'SOLD' ? 'Sold' : 'Reserved'}</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3.5">
        <h3 className="font-semibold text-sm leading-tight truncate mb-0.5" style={{ color: 'var(--ink)' }}>
          {artwork.title}
        </h3>
        <p className="text-xs mb-3 flex items-center gap-1 truncate" style={{ color: 'var(--text3)' }}>
          {artwork.artist?.name}
          {artwork.artist?.isVerified && <ShieldCheck size={10} className="text-blue-500 shrink-0" />}
        </p>
        <div className="flex items-center justify-between">
          <span className="font-semibold" style={{ color: 'var(--gold-dk)', fontFamily: "'Cormorant Garamond',serif", fontSize: '1rem' }}>
            {formatPrice(artwork.price)}
          </span>
          <div className="flex items-center gap-2" style={{ color: 'var(--text3)' }}>
            {Number(artwork.avgRating) > 0 && (
              <span className="flex items-center gap-0.5 text-xs">
                <Star size={10} fill="currentColor" style={{ color: 'var(--gold)' }} />
                {Number(artwork.avgRating).toFixed(1)}
              </span>
            )}
            <span className="flex items-center gap-0.5 text-xs">
              <Eye size={10} /> {artwork.viewCount ?? 0}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
