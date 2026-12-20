import { describe, expect, it } from 'vitest'
import { findPending } from '../../app/lib/pending'

describe('findPending', () => {
  it('meldet fehlendes Material und fehlende Größen je Produkt', () => {
    const r = findPending([{ slug: 'poncho-ocean', care: 'x' }], [])
    expect(r).toEqual([
      { where: 'poncho-ocean', field: 'material' },
      { where: 'poncho-ocean', field: 'sizes' },
    ])
  })
  it('meldet nichts bei vollständigem Produkt', () => {
    expect(findPending([{ slug: 'a', material: 'm', sizes: ['M'], care: 'c' }], [])).toEqual([])
  })
  it('meldet FAQ-Fragen ohne Antwort', () => {
    expect(findPending([], [{ q: 'Wie lange dauert der Versand?' }, { q: 'ok', a: 'ja' }])).toEqual([
      { where: 'fragen', field: 'Wie lange dauert der Versand?' },
    ])
  })
})
