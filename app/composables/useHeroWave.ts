import { damp, heroFits, heroProgress, waveGeometry } from '~/lib/wave'

/** Muss mit der Medienabfrage in hero.css übereinstimmen. */
export const HERO_MOTION_QUERY = '(prefers-reduced-motion: no-preference) and (min-height: 521px)'

export function useHeroWave(sectionEl: Ref<HTMLElement | null>, stageEl: Ref<HTMLElement | null>) {
  const area = ref('')
  const line = ref('')
  const clip = ref('none')
  const progress = ref(0)
  const active = ref(false)
  const isStatic = ref(false)
  const solid = useState<boolean>('headerSolid', () => true)

  let current = 0
  let raf = 0
  let mq: MediaQueryList | undefined

  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(frame)
  }

  function frame() {
    raf = 0
    const section = sectionEl.value
    const stage = stageEl.value
    if (!section || !stage) return
    const rect = section.getBoundingClientRect()
    if (!active.value) {
      solid.value = window.scrollY > 10
      return
    }
    const target = heroProgress(rect.top, rect.height, stage.clientHeight)
    current = damp(current, target)
    const g = waveGeometry(current, stage.clientWidth, stage.clientHeight)
    area.value = g.area
    line.value = g.line
    clip.value = `path('${g.area}')`
    progress.value = current
    solid.value = rect.bottom <= stage.clientHeight + 1
    if (current !== target) schedule()
  }

  function contentFits() {
    const grid = stageEl.value?.querySelector<HTMLElement>('.hero__grid')
    if (!grid) return true
    const cs = getComputedStyle(grid)
    return heroFits({
      columns: cs.gridTemplateColumns.split(' ').length,
      childHeights: Array.from(grid.children).map((c) => (c as HTMLElement).offsetHeight),
      gap: parseFloat(cs.rowGap) || 0,
      paddingY: (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0),
      viewportHeight: window.innerHeight,
    })
  }

  function refresh() {
    active.value = !!mq?.matches && contentFits()
    isStatic.value = !active.value
    if (!active.value) {
      area.value = ''
      line.value = ''
      clip.value = 'none'
      current = 0
      progress.value = 0
    }
    schedule()
  }

  onMounted(() => {
    mq = window.matchMedia(HERO_MOTION_QUERY)
    solid.value = false
    mq.addEventListener('change', refresh)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', refresh)
    refresh()
  })
  onBeforeUnmount(() => {
    mq?.removeEventListener('change', refresh)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', refresh)
    if (raf) cancelAnimationFrame(raf)
    solid.value = true
  })

  return { area, line, clip, progress, active, isStatic }
}
