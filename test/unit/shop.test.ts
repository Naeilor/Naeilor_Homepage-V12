import { describe, expect, it } from 'vitest'
import { resolveShop } from '../../app/lib/shop'

describe('resolveShop', () => {
  it('öffnet bei gültiger https-Adresse', () => {
    expect(resolveShop('https://naeilor.shop/')).toEqual({ state: 'open', href: 'https://naeilor.shop/' })
  })
  it.each(['', undefined, null, 'http://naeilor.shop', 'javascript:alert(1)', 'https://na eilor.shop', 'naeilor.shop'])(
    'bleibt bei %j im Zustand "soon"',
    (value) => {
      expect(resolveShop(value as string | undefined | null)).toEqual({ state: 'soon' })
    },
  )
})
