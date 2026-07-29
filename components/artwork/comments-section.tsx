'use client'
import { useState } from 'react'
import { MessageCircle, Send, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

type Comment = { id: string; body: string; createdAt: Date; user: { id: string; name: string | null; image: string | null } }

type Props = {
  artworkId: string
  comments: Comment[]
  currentUserId?: string
  currentUserRole?: string
  count: number
}

export function CommentsSection({ artworkId, comments: init, currentUserId, currentUserRole, count }: Props) {
  const [comments, setComments] = useState(init)
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!body.trim()) return
    if (!currentUserId) { window.location.href = '/login'; return }
    setLoading(true)
    try {
      const res = await fetch('/api/comments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body, artworkId }) })
      if (!res.ok) { toast.error('Failed to post comment'); return }
      const data = await res.json()
      setComments(c => [data.comment, ...c])
      setBody('')
      toast.success('Comment posted')
    } catch { toast.error('Error posting comment') }
    finally { setLoading(false) }
  }

  const deleteComment = async (id: string) => {
    if (!confirm('Delete this comment?')) return
    try {
      await fetch(`/api/comments?id=${id}`, { method: 'DELETE' })
      setComments(c => c.filter(x => x.id !== id))
      toast.success('Comment deleted')
    } catch { toast.error('Failed to delete') }
  }

  const canDelete = (c: Comment) => currentUserId === c.user.id || currentUserRole === 'ADMIN'

  return (
    <div className="mt-16 pt-10 border-t border-gray-100">
      <h2 className="section-title mb-6 flex items-center gap-2">
        <MessageCircle size={24} className="text-[#c4752a]" /> Comments <span className="text-gray-400 text-lg">({count})</span>
      </h2>

      {currentUserId ? (
        <form onSubmit={submit} className="flex gap-3 mb-8">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#c4752a] to-[#8a4a18] flex items-center justify-center text-white text-sm font-bold shrink-0">
            {currentUserId[0]?.toUpperCase()}
          </div>
          <div className="flex-1 flex gap-2">
            <textarea value={body} onChange={e => setBody(e.target.value)}
              placeholder="Share your thoughts on this piece…"
              className="input textarea flex-1 min-h-[44px] max-h-28 py-2.5" rows={2} />
            <button type="submit" disabled={loading || !body.trim()} className="btn-primary shrink-0 px-4">
              <Send size={15} />
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-gray-50 rounded-2xl p-5 mb-8 text-center text-sm text-gray-500">
          <a href="/login" className="text-[#c4752a] font-semibold">Sign in</a> to leave a comment
        </div>
      )}

      {comments.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">No comments yet. Be the first!</div>
      ) : (
        <div className="space-y-4">
          {comments.map(c => (
            <div key={c.id} className="flex gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center text-white text-sm font-bold shrink-0">
                {c.user.name?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-gray-800">{c.user.name}</span>
                  <span className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                  {canDelete(c) && (
                    <button onClick={() => deleteComment(c.id)} className="ml-auto opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all">
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{c.body}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
