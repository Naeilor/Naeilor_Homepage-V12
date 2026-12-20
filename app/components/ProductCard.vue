<script setup lang="ts">
const props = defineProps<{ title: string; path: string; summary: string; category: string; image: { src: string; alt: string; width: number; height: number } }>()
</script>

<template>
  <article class="product" data-product :data-category="category">
    <NuxtLink class="product__link" :to="path">
      <NuxtImg class="product__img" :src="image.src" :width="image.width" :height="image.height" sizes="(max-width: 600px) 90vw, (max-width: 1100px) 45vw, 380px" :alt="image.alt" loading="lazy" />
      <h3 class="product__title">{{ title }}</h3>
    </NuxtLink>
    <p class="product__summary">{{ summary }}</p>
  </article>
</template>
