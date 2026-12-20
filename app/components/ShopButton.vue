<script setup lang="ts">
import { resolveShop } from '~/lib/shop'
const props = withDefaults(defineProps<{ variant?: 'primary' | 'light'; ghost?: boolean }>(), { variant: 'primary' })
const site = await useSite()
const shop = computed(() => resolveShop(site.shopUrl))
const cls = computed(() => ['btn', { 'btn--light': props.variant === 'light' }])
</script>

<template>
  <!-- ghost = reine Attrappe für die helle Hero-Kopie: nichts Fokussierbares, keine Rolle -->
  <span v-if="ghost" :class="[...cls, { 'btn--soon': shop.state === 'soon' }]">{{ shop.state === 'open' ? 'Zum Shop' : 'Shop öffnet bald' }}</span>
  <a v-else-if="shop.state === 'open'" :class="cls" :href="shop.href" target="_blank" rel="noopener">
    Zum Shop<span class="visually-hidden"> (öffnet in neuem Tab)</span>
  </a>
  <span v-else :class="[...cls, 'btn--soon']" role="note">Shop öffnet bald</span>
</template>
