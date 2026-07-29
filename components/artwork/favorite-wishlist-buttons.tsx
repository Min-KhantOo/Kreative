'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Heart, Bookmark } from 'lucide-react'
import { toast } from 'sonner'

type Props = {
  artworkId: string
  initialFavorited: boolean
  initialWishlisted: boolean
}

export default function FavoriteWishlistButtons({ artworkId, initialFavorited, initialWishlisted }: Props) {
  const { data: session } = useSession()
  const router = useRouter()
  const [favorited, setFavorited] = useState(initialFavorited)
  const [wishlisted, setWishlisted] = useState(initialWishlisted)
  const [busy, setBusy] = useState<'fav' | 'wish' | null>(null)

  if (!session) return null

  const toggle = async (kind: 'fav' | 'wish') => {
    setBusy(kind)
    try {
      const url = kind === 'fav' ? '/api/favorites' : '/api/wishlist'
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ artworkId }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Something went wrong')
        return
      }
      if (kind === 'fav') {
        setFavorited(!!data.favorited)
        toast.success(data.favorited ? 'Saved to favorites' : 'Removed from favorites')
      } else {
        setWishlisted(!!data.wishlisted)
        toast.success(data.wishlisted ? 'Added to wishlist' : 'Removed from wishlist')
      }
      router.refresh()
    } catch {
      toast.error('Network error')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={busy === 'fav'}
        onClick={() => toggle('fav')}
        className={`btn-outline text-sm ${favorited ? 'text-red-500' : ''}`}
      >
        <Heart size={14} fill={favorited ? 'currentColor' : 'none'} />
        {favorited ? 'Saved' : 'Save'}
      </button>
      <button
        type="button"
        disabled={busy === 'wish'}
        onClick={() => toggle('wish')}
        className={`btn-outline text-sm ${wishlisted ? 'text-amber-600' : ''}`}
      >
        <Bookmark size={14} fill={wishlisted ? 'currentColor' : 'none'} />
        {wishlisted ? 'Wishlisted' : 'Wishlist'}
      </button>
    </div>
  )
}
