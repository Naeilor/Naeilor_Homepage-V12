<script setup lang="ts">
defineProps<{ title: string; text: string; cta: string }>()
defineSlots<{ 'ghost-actions'?: () => unknown }>()
const section = ref<HTMLElement | null>(null)
const stage = ref<HTMLElement | null>(null)
const { area, line, clip, progress } = useHeroWave(section, stage)
</script>

<template>
  <section ref="section" class="hero" :data-progress="progress.toFixed(2)">
    <div ref="stage" class="hero__stage">
      <svg class="hero__water" aria-hidden="true" focusable="false">
        <path :d="area" fill="#14263c" />
        <path :d="line" fill="none" stroke="#c4a97f" stroke-width="3" />
      </svg>
      <HeroLayer :title="title" :text="text" :cta="cta" />
    </div>
    <div class="hero__inv" aria-hidden="true" inert :style="{ clipPath: clip }">
      <HeroLayer inverted :title="title" :text="text" :cta="cta">
        <template #ghost-actions><slot name="ghost-actions" /></template>
      </HeroLayer>
    </div>
  </section>
</template>
