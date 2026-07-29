import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import PlansClient from './plans-client'

export const dynamic = 'force-dynamic'

export default async function DashboardPlansPage() {
  const session = await getSession()
  if (!session) redirect('/login')
  if (session.user.role !== 'ARTIST') redirect('/dashboard')
  return <PlansClient />
}
