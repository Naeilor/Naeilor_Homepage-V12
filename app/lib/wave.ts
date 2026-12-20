const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

export function smoothstep(t: number): number {
  const x = clamp01(t)
  return x * x * (3 - 2 * x)
}

/** Fortschritt 0..1 des Hero-Abschnitts; die Welle ist bei 90 % der Scrollstrecke fertig. */
export function heroProgress(sectionTop: number, sectionHeight: number, viewportHeight: number): number {
  const run = sectionHeight - viewportHeight
  if (run <= 0) return 0
  return clamp01(-sectionTop / run / 0.9)
}

/** Ein Dämpfungsschritt pro Bild; rastet nahe am Ziel auf das Ziel ein. */
export function damp(current: number, target: number, k = 0.07): number {
  if (Math.abs(target - current) < 0.0005) return target
  return current + (target - current) * k
}

const STEP = 20
const round = (n: number) => Math.round(n * 10) / 10

export function waveGeometry(progress: number, width: number, height: number): { area: string; line: string } {
  const p = clamp01(progress)
  const base = height * 0.95 - smoothstep(p) * height * 1.08
  const amp = height * 0.032
  const phase = p * 4.4
  const y = (x: number, offset: number) => {
    const u = (x / width) * 1200
    return round(base + offset + amp * Math.sin(u / 190 + phase) + amp * 0.4 * Math.sin(u / 83 + phase * 1.7))
  }
  const trace = (offset: number) => {
    let d = ''
    for (let x = 0; x <= width + STEP; x += STEP) d += `${x === 0 ? 'M' : 'L'}${x} ${y(x, offset)}`
    return d
  }
  const area = `${trace(0)}L${width + STEP} ${height + 40}L0 ${height + 40}Z`
  return { area, line: trace(-22) }
}

export type HeroFitInput = { columns: number; childHeights: number[]; gap: number; paddingY: number; viewportHeight: number }

/** Passt der Hero-Inhalt in ein Fenster, ohne dass beim Festhalten etwas abgeschnitten wird? */
export function heroFits(i: HeroFitInput): boolean {
  const content = i.columns <= 1 ? i.childHeights.reduce((a, b) => a + b, 0) + i.gap * Math.max(0, i.childHeights.length - 1) : Math.max(0, ...i.childHeights)
  return content + i.paddingY <= i.viewportHeight
}
