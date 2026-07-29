import Navbar from '@/components/layout/navbar'
export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen" style={{ background: 'var(--surface)' }}><Navbar />{children}</div>
}
