'use client'
import { useState } from 'react'
import { Flag, X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useSession } from 'next-auth/react'

const REASONS = [
  { value: 'SCAM',                  label: 'Scam / Fraud' },
  { value: 'FAKE_ARTWORK',          label: 'Fake or Counterfeit' },
  { value: 'INAPPROPRIATE_CONTENT', label: 'Inappropriate Content' },
  { value: 'HARASSMENT',            label: 'Harassment' },
  { value: 'SPAM',                  label: 'Spam' },
  { value: 'COPYRIGHT_VIOLATION',   label: 'Copyright Violation' },
  { value: 'COUNTERFEIT',           label: 'Counterfeit Artwork' },
  { value: 'OTHER',                 label: 'Other' },
]

interface Props {
  type: 'USER' | 'ARTWORK'
  artworkId?: string
  reportedId?: string
}

export default function ReportButton({ type, artworkId, reportedId }: Props) {
  const { data: session } = useSession()
  const [open, setOpen]     = useState(false)
  const [reason, setReason] = useState('SCAM')
  const [desc, setDesc]     = useState('')
  const [loading, setLoading] = useState(false)
  if (!session) return null

  const submit = async () => {
    setLoading(true)
    try {
      await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type, reason,
          description:       desc || null,
          reportedUserId:    reportedId  || null,
          reportedArtworkId: artworkId   || null,
        }),
      })
      toast.success('Report submitted. Our team will review it.')
      setOpen(false); setDesc('')
    } catch { toast.error('Failed to submit report') }
    finally { setLoading(false) }
  }

  return (
    <>
      <button onClick={() => setOpen(true)}
        className="flex items-center gap-1 text-xs transition-colors hover:text-red-600"
        style={{ color: 'var(--text3)' }}>
        <Flag size={12} /> Report
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: '1.1rem' }}>Submit Report</h3>
              <button className="btn-icon" onClick={() => setOpen(false)}><X size={16} /></button>
            </div>
            <div className="field-wrap mb-4">
              <label className="field-label">Reason</label>
              <select className="field" value={reason} onChange={e => setReason(e.target.value)}>
                {REASONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div className="field-wrap mb-5">
              <label className="field-label">Additional Details <span style={{ color: 'var(--text3)', fontWeight: 400 }}>(optional)</span></label>
              <textarea className="field" rows={3} value={desc} onChange={e => setDesc(e.target.value)}
                placeholder="Describe the issue…" />
            </div>
            <div className="flex gap-2">
              <button className="btn-outline flex-1" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn-danger flex-1" onClick={submit} disabled={loading}>
                {loading ? <Loader2 size={14} className="spin-anim" /> : 'Submit Report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
