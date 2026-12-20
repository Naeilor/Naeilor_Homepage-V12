<script setup lang="ts">
const route = useRoute()
const isHome = computed(() => route.path === '/')
</script>
<template>
  <div>
    <SkipLink />
    <SiteHeader v-if="!isHome" />
    <main id="main" tabindex="-1"><slot /></main>
    <SiteFooter />
  </div>
</template>
