'use client'

import { useEffect, useState, useCallback } from 'react'
import Image from 'next/image'
import { X, ZoomIn, ZoomOut } from 'lucide-react'

type Props = {
  src: string | null | undefined
  alt: string
  open: boolean
  onClose: () => void
  /** Use next/image for local paths starting with / */
  local?: boolean
}

/** Full-screen image viewer with zoom in/out (for QR codes, payment screenshots, delivery photos). */
export default function ZoomableImageLightbox({ src, alt, open, onClose, local = false }: Props) {
  const [scale, setScale] = useState(1)

  useEffect(() => {
    if (!open) setScale(1)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === '+' || e.key === '=') setScale((s) => Math.min(3, s + 0.25))
      if (e.key === '-' || e.key === '_') setScale((s) => Math.max(0.5, s - 0.25))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const zoomIn = useCallback(() => setScale((s) => Math.min(3, s + 0.25)), [])
  const zoomOut = useCallback(() => setScale((s) => Math.max(0.5, s - 0.25)), [])

  if (!open || !src) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-black/92"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Zoom image"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2">
          <button type="button" className="btn-icon text-white border border-white/20 hover:bg-white/10" onClick={zoomOut} title="Zoom out">
            <ZoomOut size={18} />
          </button>
          <span className="text-xs text-white/70 tabular-nums w-14 text-center">{Math.round(scale * 100)}%</span>
          <button type="button" className="btn-icon text-white border border-white/20 hover:bg-white/10" onClick={zoomIn} title="Zoom in">
            <ZoomIn size={18} />
          </button>
        </div>
        <button type="button" className="btn-icon text-white border border-white/20 hover:bg-white/10" onClick={onClose} title="Close">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-auto flex items-center justify-center p-4 cursor-zoom-out" onClick={onClose}>
        <div
          className="relative transition-transform duration-150 ease-out max-w-full max-h-[calc(100vh-8rem)]"
          style={{ transform: `scale(${scale})` }}
          onClick={(e) => e.stopPropagation()}
        >
          {local || src.startsWith('/') ? (
            <Image
              src={src}
              alt={alt}
              width={800}
              height={800}
              className="max-w-[90vw] max-h-[80vh] w-auto h-auto object-contain rounded-lg"
              unoptimized={src.startsWith('/')}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={alt}
              className="max-w-[90vw] max-h-[80vh] w-auto h-auto object-contain rounded-lg"
            />
          )}
        </div>
      </div>
      <p className="text-center text-xs text-white/40 pb-3 px-4 shrink-0">
        Pinch or use +/- keys · Click outside to close
      </p>
    </div>
  )
}
