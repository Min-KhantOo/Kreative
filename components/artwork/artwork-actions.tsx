'use client'
import { useState } from 'react'
import { Heart, Bookmark, Share2, Check } from 'lucide-react'
import { toast } from 'sonner'
import { useSession } from 'next-auth/react'

interface Props {
  artworkId: string
  initialLiked?: boolean
  initialFavorited?: boolean
  likeCount?: number
}

export default function ArtworkActions({ artworkId, initialLiked = false, initialFavorited = false, likeCount = 0 }: Props) {
  const { data: session } = useSession()
  const [liked,     setLiked]     = useState(initialLiked)
  const [favorited, setFavorited] = useState(initialFavorited)
  const [likes,     setLikes]     = useState(likeCount)
  const [copied,    setCopied]    = useState(false)

  const like = async () => {
    if (!session) { toast.error('Sign in to like artworks'); return }
    const res = await fetch('/api/likes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ artworkId }) })
    const data = await res.json()
    setLiked(data.liked)
    setLikes(c => data.liked ? c + 1 : c - 1)
    toast.success(data.liked ? 'Liked' : 'Like removed')
  }

  const favorite = async () => {
    if (!session) { toast.error('Sign in to save artworks'); return }
    const res = await fetch('/api/favorites', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ artworkId }) })
    const data = await res.json()
    setFavorited(data.favorited)
    toast.success(data.favorited ? 'Saved to favorites' : 'Removed from favorites')
  }

  const share = () => {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    toast.success('Link copied to clipboard')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex items-center gap-2">
      <button onClick={like} className={`btn-icon btn-ghost transition-colors ${liked ? 'text-red-500' : ''}`} title="Like">
        <Heart size={17} fill={liked ? 'currentColor' : 'none'} />
      </button>
      <button onClick={favorite} className={`btn-icon btn-ghost ${favorited ? '' : ''}`} title="Save" style={favorited ? { color: 'var(--gold)' } : {}}>
        <Bookmark size={17} fill={favorited ? 'currentColor' : 'none'} />
      </button>
      <button onClick={share} className="btn-icon btn-ghost" title="Share">
        {copied ? <Check size={17} className="text-emerald-600" /> : <Share2 size={17} />}
      </button>
    </div>
  )
}
