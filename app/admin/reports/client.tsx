'use client'
import { useState } from 'react'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'
import { CheckCircle, XCircle, Loader2, Flag } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function AdminReportsClient({ reports }: { reports: any[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  const resolve = async (id: string, status: string) => {
    setLoading(id + status)
    await fetch(`/api/admin/reports/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    toast.success('Report updated')
    router.refresh()
    setLoading(null)
  }

  const pending  = reports.filter(r => r.status === 'PENDING')
  const resolved = reports.filter(r => r.status !== 'PENDING')

  const Row = ({ r }: { r: any }) => (
    <tr className="tbl-tr">
      <td className="tbl-td"><span className="badge-gray text-xs">{r.type}</span></td>
      <td className="tbl-td"><span className="badge-red text-xs">{r.reason.replace(/_/g, ' ')}</span></td>
      <td className="tbl-td text-sm">
        <Link href={`/profile/${r.reportedBy?.id}`} className="hover:underline" style={{ color: 'var(--ink)' }}>
          {r.reportedBy?.name}
        </Link>
      </td>
      <td className="tbl-td text-sm">
        {r.reportedUser
          ? <Link href={`/profile/${r.reportedUser.id}`} className="hover:underline">{r.reportedUser.name}</Link>
          : r.reportedArtwork
            ? <Link href={`/artwork/${r.reportedArtwork.id}`} className="hover:underline">{r.reportedArtwork.title}</Link>
            : '—'}
      </td>
      <td className="tbl-td text-xs max-w-xs truncate" style={{ color: 'var(--text2)' }}>
        {r.description || '—'}
      </td>
      <td className="tbl-td text-xs" style={{ color: 'var(--text3)' }}>{formatDate(r.createdAt)}</td>
      <td className="tbl-td">
        <span className={`${r.status === 'PENDING' ? 'badge-red' : r.status === 'RESOLVED' ? 'badge-green' : 'badge-gray'} text-xs`}>
          {r.status}
        </span>
      </td>
      <td className="tbl-td">
        {r.status === 'PENDING' && (
          <div className="flex gap-1">
            <button onClick={() => resolve(r.id, 'RESOLVED')} disabled={!!loading}
              className="btn-icon btn-success" title="Resolve">
              {loading === r.id + 'RESOLVED' ? <Loader2 size={12} className="spin-anim" /> : <CheckCircle size={12} />}
            </button>
            <button onClick={() => resolve(r.id, 'DISMISSED')} disabled={!!loading}
              className="btn-icon btn-outline" title="Dismiss">
              {loading === r.id + 'DISMISSED' ? <Loader2 size={12} className="spin-anim" /> : <XCircle size={12} />}
            </button>
          </div>
        )}
      </td>
    </tr>
  )

  const Head = () => (
    <thead>
      <tr>
        <th className="tbl-th">Type</th>
        <th className="tbl-th">Reason</th>
        <th className="tbl-th">Reporter</th>
        <th className="tbl-th">Target</th>
        <th className="tbl-th">Details</th>
        <th className="tbl-th">Date</th>
        <th className="tbl-th">Status</th>
        <th className="tbl-th">Actions</th>
      </tr>
    </thead>
  )

  return (
    <div>
      <div className="page-hdr">
        <div>
          <h1 className="page-ttl">Reports</h1>
          <p className="page-sub">{pending.length} pending</p>
        </div>
      </div>

      {pending.length > 0 && (
        <div className="mb-8">
          <h2 className="font-semibold text-sm mb-3 flex items-center gap-2 text-red-600">
            <Flag size={14} /> Pending ({pending.length})
          </h2>
          <div className="tbl-wrap">
            <div className="overflow-x-auto">
              <table className="tbl"><Head /><tbody>{pending.map(r => <Row key={r.id} r={r} />)}</tbody></table>
            </div>
          </div>
        </div>
      )}

      <h2 className="font-semibold text-sm mb-3">Closed Reports</h2>
      <div className="tbl-wrap">
        <div className="overflow-x-auto">
          <table className="tbl"><Head /><tbody>{resolved.map(r => <Row key={r.id} r={r} />)}</tbody></table>
        </div>
      </div>
    </div>
  )
}
