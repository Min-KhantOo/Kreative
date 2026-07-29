'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { formatDate } from '@/lib/utils'
import { ShieldCheck, ShieldOff, AlertTriangle, Ban, CheckCircle, Loader2, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function AdminUsersClient({ users }: { users: any[] }) {
  const router = useRouter()
  const { data: session } = useSession()
  const [loading, setLoading] = useState<string | null>(null)

  const action = async (userId: string, act: string) => {
    setLoading(userId + act)
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, action: act }),
    })
    if (res.ok) { toast.success('Done'); router.refresh() }
    else toast.error('Failed')
    setLoading(null)
  }

  const removeUser = async (userId: string) => {
    if (
      !confirm(
        'Delete this user permanently? Only use for demo/test accounts with no order history. This cannot be undone.'
      )
    ) {
      return
    }
    setLoading(userId + 'del')
    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        toast.success('User deleted')
        router.refresh()
      } else {
        toast.error(typeof data.error === 'string' ? data.error : 'Could not delete user')
      }
    } finally {
      setLoading(null)
    }
  }

  const verify = async (userId: string, v: boolean) => {
    setLoading(userId + 'v')
    const res = await fetch('/api/admin/verify-artist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, verify: v }),
    })
    if (res.ok) { toast.success(v ? 'Artist verified!' : 'Verification removed'); router.refresh() }
    else toast.error('Failed')
    setLoading(null)
  }

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">Users</h1>
          <p className="page-sub">{users.length} registered</p>
        </div>
      </div>

      <form className="flex gap-3 flex-wrap mb-6">
        <input name="search" className="field max-w-xs text-sm py-2.5" placeholder="Search by name or email…" />
        <select name="role" className="field w-36 text-sm py-2.5">
          <option value="">All Roles</option>
          <option value="ARTIST">Artists</option>
          <option value="COLLECTOR">Collectors</option>
          <option value="ADMIN">Admins</option>
        </select>
        <button type="submit" className="btn-primary text-sm py-2.5">Filter</button>
      </form>

      <div className="tbl-wrap">
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                <th className="tbl-th">User</th>
                <th className="tbl-th">Role</th>
                <th className="tbl-th">Works / Orders</th>
                <th className="tbl-th">Joined</th>
                <th className="tbl-th">Status</th>
                <th className="tbl-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="tbl-tr">
                  <td className="tbl-td">
                    <Link href={`/profile/${u.id}`} className="font-medium text-sm hover:underline" style={{ color: 'var(--ink)' }}>{u.name}</Link>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>{u.email}</div>
                  </td>
                  <td className="tbl-td"><span className="badge-gray text-xs">{u.role}</span></td>
                  <td className="tbl-td text-sm" style={{ color: 'var(--text2)' }}>
                    {u._count.artworks} / {u._count.ordersAsCollector}
                  </td>
                  <td className="tbl-td text-xs" style={{ color: 'var(--text3)' }}>{formatDate(u.createdAt)}</td>
                  <td className="tbl-td">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {u.isBlocked
                        ? <span className="badge-red text-xs">Blocked</span>
                        : u.isVerified
                          ? <span className="verified text-xs"><ShieldCheck size={10} /> Verified</span>
                          : <span className="badge-gray text-xs">Active</span>}
                      {u.warningCount > 0 && (
                        <span className="badge-amber text-xs">{u.warningCount}w</span>
                      )}
                    </div>
                  </td>
                  <td className="tbl-td">
                    <div className="flex gap-1">
                      {u.role === 'ARTIST' && (
                        <button
                          onClick={() => verify(u.id, !u.isVerified)}
                          disabled={loading === u.id + 'v'}
                          className={`btn-icon text-xs ${u.isVerified ? 'btn-outline' : 'btn-success'}`}
                          title={u.isVerified ? 'Remove verification' : 'Verify artist'}>
                          {loading === u.id + 'v'
                            ? <Loader2 size={12} className="spin-anim" />
                            : u.isVerified ? <ShieldOff size={12} /> : <ShieldCheck size={12} />}
                        </button>
                      )}
                      <button onClick={() => action(u.id, 'warn')} disabled={loading === u.id + 'warn'}
                        className="btn-icon btn-outline" title="Issue warning">
                        {loading === u.id + 'warn' ? <Loader2 size={12} className="spin-anim" /> : <AlertTriangle size={12} />}
                      </button>
                      <button
                        onClick={() => action(u.id, u.isBlocked ? 'unblock' : 'block')}
                        disabled={loading === u.id + (u.isBlocked ? 'unblock' : 'block')}
                        className={`btn-icon ${u.isBlocked ? 'btn-success' : 'btn-danger'}`}
                        title={u.isBlocked ? 'Unblock' : 'Block'}>
                        {loading === u.id + (u.isBlocked ? 'unblock' : 'block')
                          ? <Loader2 size={12} className="spin-anim" />
                          : u.isBlocked ? <CheckCircle size={12} /> : <Ban size={12} />}
                      </button>
                      {u.role !== 'ADMIN' && u.id !== session?.user?.id && (
                        <button
                          type="button"
                          onClick={() => removeUser(u.id)}
                          disabled={loading === u.id + 'del'}
                          className="btn-icon btn-danger"
                          title="Delete user (no orders)"
                        >
                          {loading === u.id + 'del'
                            ? <Loader2 size={12} className="spin-anim" />
                            : <Trash2 size={12} />}
                        </button>
                      )}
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
