import { describe, expect, it } from 'vitest'
import { checkFragen, checkHighlights, checkProduct, checkSeite, findLegalPlaceholders } from '../../app/lib/content-check'

const ok = {
  title: 'Surf-Poncho Ocean', category: 'poncho', summary: 'Text', colors: ['Blau'], order: 1, highlight: false,
  images: [{ src: '/a.jpg', alt: 'Beschreibung', width: 10, height: 10 }],
}

describe('checkProduct', () => {
  it('akzeptiert ein vollständiges Produkt', () => {
    expect(checkProduct('a.md', ok)).toEqual([])
  })
  it('meldet fehlende Zusammenfassung mit Datei und Feld', () => {
    expect(checkProduct('poncho-palm.md', { ...ok, summary: '' })).toEqual(['poncho-palm.md: Feld "summary" fehlt oder ist leer'])
  })
  it('meldet falsche Kategorie', () => {
    expect(checkProduct('x.md', { ...ok, category: 'ponchos' })).toEqual(['x.md: category muss poncho, hoodie oder tee sein (ist: "ponchos")'])
  })
  it('meldet fehlenden Alt-Text und fehlende Bildgröße', () => {
    const bad = { ...ok, images: [{ src: '/a.jpg', alt: '', width: 10 }] }
    expect(checkProduct('x.md', bad)).toEqual(['x.md: images[0].alt fehlt oder ist leer', 'x.md: images[0].height fehlt oder ist keine Zahl'])
  })
  it('meldet ein Produkt ohne Bilder', () => {
    expect(checkProduct('x.md', { ...ok, images: [] })).toEqual(['x.md: mindestens ein Bild unter images nötig'])
  })
})

describe('checkHighlights', () => {
  it('verlangt genau drei Highlights', () => {
    expect(checkHighlights([{ highlight: true }, { highlight: true }, { highlight: true }, { highlight: false }])).toEqual([])
    expect(checkHighlights([{ highlight: true }])).toEqual(['Auf der Startseite sind genau drei Produkte mit highlight: true vorgesehen (gefunden: 1)'])
  })
})

describe('checkSeite / checkFragen', () => {
  it('meldet fehlenden Titel oder Beschreibung', () => {
    expect(checkSeite('marke.md', { title: 'Marke', description: '' })).toEqual(['marke.md: Feld "description" fehlt oder ist leer'])
  })
  it('meldet Fragen ohne Text', () => {
    expect(checkFragen({ items: [{ q: '' }] })).toEqual(['fragen.yml: items[0].q fehlt oder ist leer'])
  })
})

describe('findLegalPlaceholders', () => {
  it('findet Platzhalter in eckigen Klammern, aber keine Markdown-Links', () => {
    const text = 'a\n[DE123456789 – oder weglassen]\n[Mail](mailto:a@b.de)\nTelefon: 0521 123 456'
    expect(findLegalPlaceholders('impressum.md', text)).toEqual([
      'impressum.md: [DE123456789 – oder weglassen]',
      'impressum.md: Telefon: 0521 123 456',
    ])
  })
})
