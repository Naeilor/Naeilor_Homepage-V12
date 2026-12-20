<script setup lang="ts">
defineProps<{ inverted?: boolean; title: string; text: string; cta: string }>()
</script>

<template>
  <div class="hero__layer">
    <!-- Helle Kopie: nur Attrappen, kein Heading, nichts Fokussierbares. -->
    <div v-if="inverted" class="site-header site-header--ghost">
      <div class="container site-header__inner">
        <span class="site-header__logo"><NuxtImg src="/images/brand/naeilor-logo_transparent.png" width="130" height="46" alt="" /></span>
        <span class="menu-toggle">Menü</span>
        <span class="site-nav">
          <span class="site-nav__list"><span>Marke</span><span>Kollektion</span><span>Fragen</span></span>
          <slot name="ghost-actions" />
        </span>
      </div>
    </div>
    <div class="container hero__grid">
      <div class="hero__copy">
        <p v-if="inverted" class="hero__title">{{ title }}</p>
        <h1 v-else class="hero__title">{{ title }}</h1>
        <p class="hero__text">{{ text }}</p>
        <span v-if="inverted" class="btn btn--light">{{ cta }}</span>
        <NuxtLink v-else class="btn" to="/kollektion">{{ cta }}</NuxtLink>
      </div>
      <NuxtImg
        class="hero__shot"
        :class="{ 'hero__shot--hidden': inverted }"
        src="/images/products/poncho-ocean.jpg"
        width="768"
        height="768"
        sizes="(max-width: 820px) 70vw, 560px"
        :alt="inverted ? '' : 'Surf-Poncho in Navy mit sandfarbener Welle'"
        :loading="inverted ? 'lazy' : 'eager'"
        :fetchpriority="inverted ? 'low' : 'high'"
      />
    </div>
  </div>
</template>
