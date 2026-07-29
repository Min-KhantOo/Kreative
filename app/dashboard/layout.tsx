import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import DashSidebar from '@/components/dashboard/dash-sidebar'
import Navbar from '@/components/layout/navbar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect('/login')
  return (
    <div className="min-h-screen" style={{ background: 'var(--surface)' }}>
      <Navbar />
      <div className="wrap py-8">
        <div className="flex gap-8">
          <DashSidebar />
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  )
}
