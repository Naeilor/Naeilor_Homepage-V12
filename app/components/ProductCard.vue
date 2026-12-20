<script setup lang="ts">
const props = withDefaults(defineProps<{ title: string; path: string; summary: string; category: string; image: { src: string; alt: string; width: number; height: number }; eager?: boolean; headingLevel?: 2 | 3; delay?: number }>(), { headingLevel: 3, delay: 0 })
</script>

<template>
  <article v-reveal="delay" class="product" data-product :data-category="category">
    <NuxtLink class="product__link" :to="path">
      <NuxtImg class="product__img" :src="image.src" :width="image.width" :height="image.height" sizes="(max-width: 600px) 90vw, (max-width: 1100px) 45vw, 380px" :alt="image.alt" :loading="eager ? 'eager' : 'lazy'" :fetchpriority="eager ? 'high' : 'auto'" />
      <component :is="`h${headingLevel}`" class="product__title">{{ title }}</component>
    </NuxtLink>
    <p class="product__summary">{{ summary }}</p>
  </article>
</template>
