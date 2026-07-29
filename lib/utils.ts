export function formatPrice(amount: number | string | { toString(): string } | null | undefined): string {
  if (amount === null || amount === undefined) return 'K 0'
  const n = Number(amount)
  return 'K ' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
}
export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-GB', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date))
}
export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return '—'
  return new Intl.DateTimeFormat('en-GB', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(date))
}
export function generateOrderNumber(): string {
  const year = new Date().getFullYear()
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `KRV-${year}-${rand}`
}

export function generatePlanOrderNumber(): string {
  const year = new Date().getFullYear()
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `PLN-${year}-${rand}`
}
export function getInitials(name?: string | null): string {
  if (!name) return 'U'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}
export function truncate(text: string, len = 100): string {
  return text.length > len ? text.slice(0, len) + '…' : text
}
export const CATEGORIES = [
  { value: 'WATER_COLOR',          label: 'Water Color' },
  { value: 'OIL_PAINTING',         label: 'Oil Painting' },
  { value: 'ACRYLIC_PAINTING',     label: 'Acrylic Painting' },
  { value: 'INK_PAINTING',         label: 'Ink Painting' },
  { value: 'PASTEL_PAINTING',      label: 'Pastel Painting' },
  { value: 'TRADITIONAL_PAINTING', label: 'Traditional Painting' },
  { value: 'MIXED_MEDIA_PAINTING', label: 'Mixed Media Painting' },
] as const
