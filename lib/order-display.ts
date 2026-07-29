/** Human-readable title for order rows (single, multi, or legacy without items). */
export function orderPrimaryTitle(order: {
  artwork?: { title?: string | null } | null
  items?: { artwork: { title: string } }[]
}) {
  const n = order.items?.length ?? 0
  if (n > 1) return `${n} paintings`
  if (n === 1) return order.items![0].artwork.title
  return order.artwork?.title ?? 'Order'
}

export function orderLineCount(order: { items?: { id: string }[]; artwork?: { id: string } | null }) {
  const n = order.items?.length ?? 0
  if (n > 0) return n
  return order.artwork ? 1 : 0
}
