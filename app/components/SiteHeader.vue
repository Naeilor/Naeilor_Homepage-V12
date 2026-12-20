<script setup lang="ts">
const props = defineProps<{ overlay?: boolean }>()
const solid = useState('headerSolid', () => true)
const open = ref(false)
const toggle = ref<HTMLButtonElement | null>(null)
const nav = ref<HTMLElement | null>(null)
const route = useRoute()
watch(() => route.fullPath, () => { open.value = false })

const links = [
  { to: '/marke', label: 'Marke' },
  { to: '/kollektion', label: 'Kollektion' },
  { to: '/fragen', label: 'Fragen' },
]

function focusables() {
  return Array.from(nav.value?.querySelectorAll<HTMLElement>('a[href], button') ?? [])
}
async function toggleMenu() {
  open.value = !open.value
  if (open.value) { await nextTick(); focusables()[0]?.focus() }
}
function close(returnFocus = true) {
  if (!open.value) return
  open.value = false
  if (returnFocus) toggle.value?.focus()
}
function onKeydown(e: KeyboardEvent) {
  if (!open.value) return
  if (e.key === 'Escape') { close(); return }
  if (e.key !== 'Tab') return
  const items = [toggle.value as HTMLElement, ...focusables()]
  const i = items.indexOf(document.activeElement as HTMLElement)
  if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1]?.focus() }
  else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0]?.focus() }
}
</script>

<template>
  <header :class="['site-header', { 'site-header--overlay': props.overlay, 'is-solid': solid }]" @keydown="onKeydown">
    <div class="container site-header__inner">
      <NuxtLink class="site-header__logo" to="/">
        <NuxtImg src="/images/brand/naeilor-logo_transparent.png" width="130" height="46" alt="NAEILOR, zur Startseite" />
      </NuxtLink>
      <button ref="toggle" type="button" class="menu-toggle" :aria-expanded="open" aria-controls="hauptnavigation" @click="toggleMenu">
        {{ open ? 'Schließen' : 'Menü' }}
      </button>
      <nav id="hauptnavigation" ref="nav" :class="['site-nav', { 'is-open': open }]" aria-label="Hauptnavigation">
        <ul>
          <li v-for="l in links" :key="l.to"><NuxtLink :to="l.to">{{ l.label }}</NuxtLink></li>
        </ul>
        <slot name="actions" />
      </nav>
    </div>
  </header>
</template>
