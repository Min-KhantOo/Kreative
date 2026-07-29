/** Prisma `Decimal` is not always JSON-safe for React client props — normalize numbers. */
export function serializeArtworkList<T extends { price: unknown }>(items: T[]): (T & { price: number })[] {
  return items.map((a) => ({ ...a, price: Number(a.price) }))
}
