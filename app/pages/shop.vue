<script setup lang="ts">
const base = useRuntimeConfig().app.baseURL
useSeoMeta({ robots: 'noindex, nofollow' })
useHead({
  title: 'Weiter zur Kollektion | NAEILOR',
  meta: [
    { 'http-equiv': 'refresh', content: `0;url=${base}kollektion` },
  ],
  link: [{ rel: 'canonical', href: useAbsoluteUrl()('/kollektion') }],
})
onMounted(() => navigateTo('/kollektion', { replace: true }))
</script>

<template>
  <section class="section container">
    <h1>Weiter zur Kollektion</h1>
    <p>Den Shop gibt es noch nicht. Die Styles findest du in der Kollektion.</p>
    <NuxtLink class="btn" to="/kollektion">Weiter zur Kollektion</NuxtLink>
  </section>
</template>
