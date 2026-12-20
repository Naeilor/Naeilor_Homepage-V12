<script setup lang="ts">
const { data: page } = await useAsyncData('kollektion', () => queryCollection('kollektion').first())
const { data: products } = await useAsyncData('produkte', () => queryCollection('produkte').order('order', 'ASC').all())
if (page.value) usePageSeo({ title: page.value.title, description: page.value.seoDescription, path: '/kollektion' })
useSchemaOrg([defineBreadcrumb({ itemListElement: [{ name: 'Start', item: '/' }, { name: 'Kollektion' }] })])
const category = ref('all')
const options = [
  { value: 'all', label: 'Alle' },
  { value: 'poncho', label: 'Ponchos' },
  { value: 'hoodie', label: 'Hoodies' },
  { value: 'tee', label: 'T-Shirts' },
]
const count = computed(() => (products.value ?? []).filter((p) => category.value === 'all' || p.category === category.value).length)
</script>

<template>
  <div v-if="page && products">
    <section class="section container">
      <h1>{{ page.title }}</h1>
      <p class="lead">{{ page.intro }}</p>
      <ProductFilter v-model="category" :options="options" :count="count" />
      <div class="product-grid">
        <ProductCard
          v-for="(p, i) in products"
          v-show="category === 'all' || p.category === category"
          :key="p.path"
          :title="p.title"
          :path="p.path"
          :summary="p.summary"
          :category="p.category"
          :image="p.images[0]!"
          :eager="i < 4"
          :heading-level="2"
          :delay="(i % 4) * 0.08"
        />
      </div>
    </section>
    <section class="section section--navy">
      <div class="container">
        <h2 v-reveal>{{ page.lookbookTitle }}</h2>
        <div class="lookbook">
          <NuxtImg v-for="(img, i) in page.lookbook" :key="img.src" v-reveal="i * 0.1" :src="img.src" :width="img.width" :height="img.height" sizes="(max-width: 820px) 90vw, 380px" :alt="img.alt" loading="lazy" />
        </div>
      </div>
    </section>
  </div>
</template>
