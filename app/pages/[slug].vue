<script setup lang="ts">
const route = useRoute()
const slug = String(route.params.slug).replace(/\.html$/, '')
const { data: page } = await useAsyncData(`seite-${slug}`, () => queryCollection('seiten').path(`/${slug}`).first())
if (!page.value) throw createError({ statusCode: 404, statusMessage: 'Seite nicht gefunden', fatal: true })
usePageSeo({ title: page.value.title, description: page.value.description, path: `/${slug}` })
useSchemaOrg([defineBreadcrumb({ itemListElement: [{ name: 'Start', item: '/' }, { name: page.value.title }] })])
</script>

<template>
  <article v-if="page" class="section container narrow prose">
    <NuxtLink class="back" to="/">Zurück zur Startseite</NuxtLink>
    <h1>{{ page.title }}</h1>
    <ContentRenderer :value="page" />
  </article>
</template>
