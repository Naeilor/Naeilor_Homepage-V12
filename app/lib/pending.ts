export type PendingItem = { where: string; field: string }

type ProductLike = { slug: string; material?: string; sizes?: string[]; care?: string }
type FaqLike = { q: string; a?: string }

export function findPending(products: ProductLike[], faq: FaqLike[]): PendingItem[] {
  const items: PendingItem[] = []
  for (const p of products) {
    if (!p.material) items.push({ where: p.slug, field: 'material' })
    if (!p.sizes?.length) items.push({ where: p.slug, field: 'sizes' })
    if (!p.care) items.push({ where: p.slug, field: 'care' })
  }
  for (const f of faq) if (!f.a) items.push({ where: 'fragen', field: f.q })
  return items
}
