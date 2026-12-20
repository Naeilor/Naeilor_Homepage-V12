<script setup lang="ts">
const base = useRuntimeConfig().app.baseURL
useHead({
  title: 'Weiter zur Kollektion | NAEILOR',
  meta: [
    { name: 'robots', content: 'noindex' },
    { 'http-equiv': 'refresh', content: `0;url=${base}kollektion` },
  ],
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
