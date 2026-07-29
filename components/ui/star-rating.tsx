'use client'
import { useState } from 'react'
import { Star } from 'lucide-react'

interface Props {
  value?: number
  onChange?: (v: number) => void
  size?: number
  readonly?: boolean
}

export default function StarRating({ value = 0, onChange, size = 18, readonly = false }: Props) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button" disabled={readonly}
          onClick={() => !readonly && onChange?.(n)}
          onMouseEnter={() => !readonly && setHover(n)}
          onMouseLeave={() => !readonly && setHover(0)}
          className={`transition-all ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}>
          <Star size={size}
            fill={n <= (hover || value) ? 'currentColor' : 'none'}
            style={{ color: n <= (hover || value) ? 'var(--gold)' : 'var(--border)' }} />
        </button>
      ))}
    </div>
  )
}
