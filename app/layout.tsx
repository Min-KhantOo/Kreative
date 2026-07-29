import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/providers'

export const metadata: Metadata = {
  title: {
    default:  'Kreative — Myanmar Art Marketplace',
    template: '%s | Kreative',
  },
  description: 'Discover and buy original physical artworks by verified Myanmar artists. Paintings, sculptures, ceramics, textiles and more.',
  keywords: ['Myanmar art', 'art marketplace', 'original artwork', 'Myanmar artists', 'buy art Myanmar', 'Yangon art'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
