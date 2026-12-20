import { describe, expect, it } from 'vitest'
import { checkSite } from '../../app/lib/site-check'

describe('checkSite', () => {
  it('akzeptiert leere und https-Adressen', () => {
    expect(checkSite({ shopUrl: '', contactEndpoint: '' })).toEqual([])
    expect(checkSite({ shopUrl: 'https://naeilor.shop/', contactEndpoint: 'https://formspree.io/f/abc' })).toEqual([])
  })
  it('meldet http-, Leerzeichen- und Skript-Adressen mit klarer Meldung', () => {
    expect(checkSite({ shopUrl: 'http://x', contactEndpoint: '' })).toEqual(['shopUrl muss mit https:// beginnen oder leer sein'])
    expect(checkSite({ shopUrl: '', contactEndpoint: 'javascript:alert(1)' })).toEqual(['contactEndpoint muss mit https:// beginnen oder leer sein'])
    expect(checkSite({ shopUrl: 'https://a b', contactEndpoint: '' })).toHaveLength(1)
  })
})
