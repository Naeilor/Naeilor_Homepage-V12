<script setup lang="ts">
const route = useRoute()
const isHome = computed(() => route.path === '/')
</script>
<template>
  <slot v-if="isHome" />
  <div v-else>
    <SkipLink />
    <SiteHeader />
    <main id="main" tabindex="-1"><slot /></main>
    <SiteFooter />
  </div>
</template>
