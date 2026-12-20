import { describe, expect, it } from 'vitest'
import { damp, heroFits, heroProgress, smoothstep, waveGeometry } from '../../app/lib/wave'

const W = 1440
const H = 900

/** y-Werte der Wellenpunkte eines Pfads (ohne die beiden Schlusspunkte der geschlossenen Fläche). */
function waveYs(path: string, closed: boolean): number[] {
  const pts = [...path.matchAll(/[ML]\s?(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => Number(m[2]))
  return closed ? pts.slice(0, -2) : pts
}

describe('smoothstep', () => {
  it('ist 0, 0.5 und 1 an den Stützstellen', () => {
    expect(smoothstep(0)).toBe(0)
    expect(smoothstep(0.5)).toBe(0.5)
    expect(smoothstep(1)).toBe(1)
  })
  it('begrenzt Werte außerhalb von 0 bis 1', () => {
    expect(smoothstep(-3)).toBe(0)
    expect(smoothstep(7)).toBe(1)
  })
})

describe('heroProgress', () => {
  it('ist 0 solange der Abschnitt nicht nach oben gescrollt ist', () => {
    expect(heroProgress(120, 2600, 900)).toBe(0)
    expect(heroProgress(0, 2600, 900)).toBe(0)
  })
  it('erreicht 1 bei 90 Prozent der Scrollstrecke', () => {
    const run = 2600 - 900
    expect(heroProgress(-run * 0.9, 2600, 900)).toBeCloseTo(1, 10)
    expect(heroProgress(-run, 2600, 900)).toBe(1)
  })
  it('steigt monoton', () => {
    let last = -1
    for (let top = 0; top >= -1700; top -= 100) {
      const p = heroProgress(top, 2600, 900)
      expect(p).toBeGreaterThanOrEqual(last)
      last = p
    }
  })
  it('liefert 0, wenn der Abschnitt nicht höher als das Fenster ist', () => {
    expect(heroProgress(-50, 900, 900)).toBe(0)
  })
})

describe('damp', () => {
  it('geht pro Bild 7 Prozent des Wegs', () => {
    expect(damp(0, 1)).toBeCloseTo(0.07, 10)
  })
  it('rastet nahe am Ziel auf das Ziel ein', () => {
    expect(damp(0.9996, 1)).toBe(1)
  })
})

describe('waveGeometry', () => {
  it('liegt bei Fortschritt 0 komplett im unteren Bildbereich', () => {
    const ys = waveYs(waveGeometry(0, W, H).area, true)
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0.9 * H)
  })
  it('deckt bei Fortschritt 1 die ganze Fläche', () => {
    const ys = waveYs(waveGeometry(1, W, H).area, true)
    expect(Math.max(...ys)).toBeLessThan(0)
  })
  it('schließt die Fläche unterhalb des Bildes', () => {
    const { area } = waveGeometry(0.5, W, H)
    expect(area.endsWith('Z')).toBe(true)
    expect(area).toContain(`L${W + 20} ${H + 40}`)
    expect(area).toContain(`L0 ${H + 40}`)
  })
  it('legt die Sandlinie 22 px über die Wasserlinie', () => {
    const g = waveGeometry(0.5, W, H)
    const a = waveYs(g.area, true)
    const l = waveYs(g.line, false)
    expect(l).toHaveLength(a.length)
    l.forEach((y, i) => expect(a[i]! - y).toBeCloseTo(22, 0))
  })
})

describe('heroFits', () => {
  it('passt bei zwei Spalten, wenn die höhere Spalte plus Abstände ins Fenster passt', () => {
    expect(heroFits({ columns: 2, childHeights: [400, 560], gap: 48, paddingY: 136, viewportHeight: 800 })).toBe(true)
    expect(heroFits({ columns: 2, childHeights: [400, 700], gap: 48, paddingY: 136, viewportHeight: 800 })).toBe(false)
  })
  it('addiert bei einer Spalte alle Höhen und die Lücken', () => {
    expect(heroFits({ columns: 1, childHeights: [300, 262], gap: 16, paddingY: 136, viewportHeight: 553 })).toBe(false)
    expect(heroFits({ columns: 1, childHeights: [300, 262], gap: 16, paddingY: 136, viewportHeight: 844 })).toBe(true)
  })
})
