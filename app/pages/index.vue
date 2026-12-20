<script setup lang="ts">
const { data: start } = await useAsyncData('start', () => queryCollection('start').first())
if (!start.value) throw createError({ statusCode: 500, statusMessage: 'start.yml fehlt' })
usePageSeo({ title: 'NAEILOR | Surfwear für freie Köpfe', fullTitle: true, description: start.value.seoDescription, path: '/' })
const hero = start.value.hero
const brand = start.value.brand
const closing = start.value.closing
const highlights = start.value.highlights
const { data: featured } = await useAsyncData('highlights', () => queryCollection('produkte').where('highlight', '=', true).order('order', 'ASC').all())
</script>

<template>
  <div class="home">
    <SkipLink />
    <SiteHeader overlay />
    <main id="main" tabindex="-1">
      <HeroWave :title="hero.title" :text="hero.text" :cta="hero.cta" />
      <section class="section section--white">
        <div class="container split">
          <div>
            <h2 v-reveal>{{ brand.title }}</h2>
            <p v-reveal="0.1">{{ brand.text }}</p>
            <NuxtLink v-reveal="0.2" class="btn" to="/marke">{{ brand.link }}</NuxtLink>
          </div>
          <NuxtImg v-reveal="0.15" class="split__img" :src="brand.image" width="768" height="768" sizes="(max-width: 820px) 90vw, 520px" :alt="brand.imageAlt" loading="lazy" />
        </div>
      </section>
      <section class="section container highlights">
        <h2 v-reveal>{{ highlights.title }}</h2>
        <p v-reveal="0.1">{{ highlights.text }}</p>
        <div class="product-grid product-grid--three">
          <ProductCard v-for="(p, i) in featured" :key="p.path" :delay="i * 0.1" :title="p.title" :path="p.path" :summary="p.summary" :category="p.category" :image="p.images[0]!" />
        </div>
        <NuxtLink class="btn" to="/kollektion">{{ highlights.link }}</NuxtLink>
      </section>
      <section class="section closing">
        <div class="container">
          <h2 v-reveal>{{ closing.title }}</h2>
          <p v-reveal="0.1">{{ closing.text }}</p>
          <div v-reveal="0.2" class="closing__actions">
            <ShopButton />
            <NuxtLink class="btn btn--ghost" to="/kollektion">Zur Kollektion</NuxtLink>
          </div>
        </div>
      </section>
    </main>
    <SiteFooter />
  </div>
</template>
