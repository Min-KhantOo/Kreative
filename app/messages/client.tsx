'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Send, ArrowLeft, MessageSquare, ShieldCheck, User } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default function MessagesClient({ conversations, messages: initMessages, activeUser, currentUserId }: any) {
  const router = useRouter()
  const [messages, setMessages] = useState<any[]>(initMessages)
  const [text, setText]         = useState('')
  const [sending, setSending]   = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!text.trim() || !activeUser || sending) return
    setSending(true)
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverId: activeUser.id, content: text.trim() }),
      })
      if (res.ok) {
        const msg = await res.json()
        setMessages(p => [...p, msg])
        setText('')
      }
    } finally { setSending(false) }
  }

  return (
    <div className="wrap py-6">
      <div className="card overflow-hidden flex" style={{ height: 'calc(100vh - 130px)', minHeight: '520px' }}>
        {/* Sidebar */}
        <div className={`w-72 shrink-0 flex flex-col border-r ${activeUser ? 'hidden md:flex' : 'flex w-full md:w-72'}`}
          style={{ borderColor: 'var(--border)' }}>
          <div className="px-4 py-3.5 border-b flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
            <Link href="/dashboard" className="btn-icon"><ArrowLeft size={15} /></Link>
            <h2 className="font-semibold text-sm" style={{ color: 'var(--ink)' }}>Messages</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-8 text-center">
                <MessageSquare size={26} className="mx-auto mb-2" style={{ opacity: 0.15 }} />
                <p className="text-xs" style={{ color: 'var(--text3)' }}>No conversations yet</p>
                <Link href="/artists" className="btn-outline text-xs py-1.5 mt-3 inline-flex">Find Artists</Link>
              </div>
            ) : conversations.map((u: any) => (
              <Link key={u.id} href={`/messages?user=${u.id}`}
                className="flex items-center gap-3 px-4 py-3.5 border-b transition-colors"
                style={{
                  borderColor: 'var(--border)',
                  background: activeUser?.id === u.id ? 'var(--muted)' : undefined,
                }}>
                {u.avatarUrl
                  ? <Image src={u.avatarUrl} alt="" width={36} height={36}
                      className="w-9 h-9 rounded-xl object-cover border shrink-0" style={{ borderColor: 'var(--border)' }} />
                  : <div className="av-sm shrink-0">{u.name?.charAt(0)}</div>}
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-sm font-medium truncate" style={{ color: 'var(--ink)' }}>
                    {u.name}
                    {u.isVerified && <ShieldCheck size={11} className="text-blue-500 shrink-0" />}
                  </div>
                  <div className="text-xs capitalize" style={{ color: 'var(--text3)' }}>
                    {u.role?.toLowerCase()}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Chat panel */}
        <div className={`flex-1 flex flex-col ${activeUser ? 'flex' : 'hidden md:flex'}`}>
          {activeUser ? (
            <>
              {/* Chat header */}
              <div className="px-4 py-3.5 border-b flex items-center gap-3" style={{ borderColor: 'var(--border)' }}>
                <Link href="/messages" className="btn-icon md:hidden"><ArrowLeft size={15} /></Link>
                {activeUser.avatarUrl
                  ? <Image src={activeUser.avatarUrl} alt="" width={34} height={34}
                      className="w-8.5 h-8.5 rounded-lg object-cover border" style={{ borderColor: 'var(--border)', width: 34, height: 34 }} />
                  : <div className="av-sm">{activeUser.name?.charAt(0)}</div>}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 font-semibold text-sm" style={{ color: 'var(--ink)' }}>
                    {activeUser.name}
                    {activeUser.isVerified && <ShieldCheck size={12} className="text-blue-500" />}
                  </div>
                  <div className="text-xs capitalize" style={{ color: 'var(--text3)' }}>
                    {activeUser.role?.toLowerCase()}
                  </div>
                </div>
                <Link href={`/profile/${activeUser.id}`} className="btn-outline text-xs py-1.5">
                  <User size={12} /> Profile
                </Link>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                  <div className="text-center py-10 text-sm" style={{ color: 'var(--text3)' }}>
                    Start a conversation with {activeUser.name}
                  </div>
                )}
                {messages.map((m: any) => {
                  const mine = m.senderId === currentUserId
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className="max-w-xs lg:max-w-sm rounded-2xl px-4 py-2.5 text-sm"
                        style={{
                          background: mine ? 'var(--ink)' : 'var(--muted)',
                          color: mine ? 'white' : 'var(--text)',
                          borderBottomRightRadius: mine ? 4 : undefined,
                          borderBottomLeftRadius: !mine ? 4 : undefined,
                        }}>
                        <p>{m.content}</p>
                        <p className="text-xs mt-1" style={{ color: mine ? 'rgba(255,255,255,0.45)' : 'var(--text3)' }}>
                          {formatDate(m.createdAt)}
                        </p>
                      </div>
                    </div>
                  )
                })}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="px-4 py-3 border-t flex gap-2" style={{ borderColor: 'var(--border)' }}>
                <input
                  className="field flex-1 text-sm py-2.5"
                  placeholder={`Message ${activeUser.name}…`}
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
                />
                <button className="btn-primary px-4" onClick={send} disabled={sending || !text.trim()}>
                  <Send size={15} />
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
              <MessageSquare size={36} style={{ opacity: 0.12 }} />
              <p className="text-sm" style={{ color: 'var(--text3)' }}>Select a conversation</p>
              <Link href="/artists" className="btn-outline text-sm">Browse Artists</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
