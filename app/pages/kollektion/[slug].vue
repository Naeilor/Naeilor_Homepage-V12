<script setup lang="ts">
const route = useRoute()
const { data: p } = await useAsyncData(`produkt-${route.path}`, () => queryCollection('produkte').path(route.path.replace(/\.html$/, '')).first())
if (!p.value) throw createError({ statusCode: 404, statusMessage: 'Produkt nicht gefunden', fatal: true })
const abs = useAbsoluteUrl()
usePageSeo({
  title: p.value.title,
  description: p.value.summary,
  path: p.value.path,
  image: p.value.images[0]!.src,
})
useSchemaOrg([
  defineProduct({
    name: p.value.title,
    description: p.value.summary,
    image: p.value.images.map((i) => abs(i.src)),
    brand: { '@type': 'Brand', name: 'NAEILOR' },
    color: p.value.colors.join(', '),
  }),
  defineBreadcrumb({ itemListElement: [{ name: 'Start', item: '/' }, { name: 'Kollektion', item: '/kollektion' }, { name: p.value.title }] }),
])
</script>

<template>
  <article v-if="p" class="section container product-page">
    <NuxtLink class="back" to="/kollektion">Zur Kollektion</NuxtLink>
    <div class="split product-page__grid">
      <ProductGallery :images="p.images" />
      <div>
        <h1>{{ p.title }}</h1>
        <p class="lead">{{ p.summary }}</p>
        <dl class="facts">
          <dt>Farben</dt><dd>{{ p.colors.join(', ') }}</dd>
          <dt>Material</dt><dd><PendingText :value="p.material" /></dd>
          <dt>Größen</dt><dd><PendingText :value="p.sizes?.join(', ')" /></dd>
          <dt>Pflege</dt><dd><PendingText :value="p.care" /></dd>
        </dl>
        <ShopButton />
      </div>
    </div>
  </article>
</template>
