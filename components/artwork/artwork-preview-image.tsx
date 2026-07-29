'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Palette } from 'lucide-react'

type Props = {
  src: string | null | undefined
  alt: string
  className?: string
  fill?: boolean
  sizes?: string
  priority?: boolean
}

/**
 * Reliable artwork preview: Next/Image for same-origin paths; plain &lt;img&gt; for remote URLs
 * (avoids Windows / strict network issues with the image optimizer on external hosts).
 */
export default function ArtworkPreviewImage({ src, alt, className = '', fill, sizes, priority }: Props) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 ${fill ? 'absolute inset-0' : ''} ${className}`}
      >
        <Palette className="w-8 h-8 opacity-20" aria-hidden />
      </div>
    )
  }

  const isLocal = src.startsWith('/')

  if (isLocal) {
    if (fill) {
      return (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          quality={90}
          className={className}
          onError={() => setFailed(true)}
          priority={priority}
        />
      )
    }
    return (
      <Image
        src={src}
        alt={alt}
        width={800}
        height={1000}
        quality={90}
        className={className}
        onError={() => setFailed(true)}
        priority={priority}
        unoptimized
      />
    )
  }

  // Remote: native img — no optimizer. Do not use referrerPolicy="no-referrer": many CDNs
  // (e.g. Unsplash) return 403 without a normal Referer, which triggers onError → empty palette UI.
  if (fill) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        sizes={sizes}
        className={`absolute inset-0 w-full h-full object-cover ${className}`}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
        onError={() => setFailed(true)}
      />
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}
