<script setup lang="ts">
const props = defineProps<{ error: { statusCode: number; message?: string } }>()
const notFound = computed(() => props.error.statusCode === 404)
useHead({ title: notFound.value ? 'Seite nicht gefunden | NAEILOR' : 'Fehler | NAEILOR', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
</script>
<template>
  <NuxtLayout>
    <section class="section container">
      <h1>{{ notFound ? 'Seite nicht gefunden' : 'Etwas ist schiefgelaufen' }}</h1>
      <p>{{ notFound ? 'Diese Adresse gibt es bei uns nicht (mehr).' : 'Bitte versuch es gleich noch einmal.' }}</p>
      <NuxtLink class="btn" to="/" @click="clearError()">Zur Startseite</NuxtLink>
    </section>
  </NuxtLayout>
</template>
