type Rec = Record<string, unknown>
const blank = (v: unknown) => typeof v !== 'string' || v.trim() === ''
const CATEGORIES = ['poncho', 'hoodie', 'tee']

export function checkProduct(file: string, d: Rec): string[] {
  const out: string[] = []
  for (const k of ['title', 'summary']) if (blank(d[k])) out.push(`${file}: Feld "${k}" fehlt oder ist leer`)
  if (!CATEGORIES.includes(String(d.category))) out.push(`${file}: category muss poncho, hoodie oder tee sein (ist: ${JSON.stringify(d.category ?? null)})`)
  if (!Array.isArray(d.colors)) out.push(`${file}: Feld "colors" fehlt (Liste)`)
  if (typeof d.order !== 'number') out.push(`${file}: Feld "order" fehlt oder ist keine Zahl`)
  const images = Array.isArray(d.images) ? (d.images as Rec[]) : []
  if (!images.length) out.push(`${file}: mindestens ein Bild unter images nötig`)
  images.forEach((img, i) => {
    if (blank(img.src)) out.push(`${file}: images[${i}].src fehlt oder ist leer`)
    if (blank(img.alt)) out.push(`${file}: images[${i}].alt fehlt oder ist leer`)
    for (const k of ['width', 'height']) if (typeof img[k] !== 'number') out.push(`${file}: images[${i}].${k} fehlt oder ist keine Zahl`)
  })
  return out
}

export function checkHighlights(products: { highlight?: unknown }[]): string[] {
  const n = products.filter((p) => p.highlight === true).length
  return n === 3 ? [] : [`Auf der Startseite sind genau drei Produkte mit highlight: true vorgesehen (gefunden: ${n})`]
}

export function checkSeite(file: string, d: Rec): string[] {
  return ['title', 'description'].filter((k) => blank(d[k])).map((k) => `${file}: Feld "${k}" fehlt oder ist leer`)
}

export function checkFragen(d: { items?: Rec[] }): string[] {
  const out: string[] = []
  ;(d.items ?? []).forEach((it, i) => {
    if (blank(it.q)) out.push(`fragen.yml: items[${i}].q fehlt oder ist leer`)
  })
  return out
}

/** Platzhalter in Rechtstexten (eckige Klammern ohne Link, Beispiel-Telefonnummer). */
export function findLegalPlaceholders(file: string, text: string): string[] {
  const out: string[] = []
  for (const line of text.split('\n')) {
    if (/\[[^\]\n]+\](?!\()/.test(line) || /123 ?456/.test(line)) out.push(`${file}: ${line.trim()}`)
  }
  return out
}
