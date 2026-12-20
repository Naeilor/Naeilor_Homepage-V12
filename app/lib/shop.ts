export type ShopState = { state: 'open'; href: string } | { state: 'soon' }

export function resolveShop(url: string | undefined | null): ShopState {
  if (!url || /\s/.test(url)) return { state: 'soon' }
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:') return { state: 'soon' }
    return { state: 'open', href: url }
  } catch {
    return { state: 'soon' }
  }
}
