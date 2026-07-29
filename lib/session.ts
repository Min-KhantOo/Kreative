import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function getSession() {
  return getServerSession(authOptions)
}
export async function getCurrentUser() {
  const s = await getSession()
  return s?.user ?? null
}
export async function requireAuth() {
  const u = await getCurrentUser()
  if (!u) throw new Error('Unauthorized')
  return u
}
export async function requireAdmin() {
  const u = await requireAuth()
  if (u.role !== 'ADMIN') throw new Error('Forbidden')
  return u
}
