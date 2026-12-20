<script setup lang="ts">
const props = defineProps<{ images: { src: string; alt: string; width: number; height: number }[] }>()
const dialog = ref<HTMLDialogElement | null>(null)
const current = ref(0)
let opener: HTMLElement | null = null

function open(i: number, e: Event) {
  current.value = i
  opener = e.currentTarget as HTMLElement
  dialog.value?.showModal()
}
function close() {
  dialog.value?.close()
}
function onClose() {
  opener?.focus()
}
</script>

<template>
  <div class="gallery">
    <button v-for="(img, i) in images" :key="img.src" v-reveal="i * 0.1" type="button" class="gallery__thumb" :aria-label="`Bild vergrößern: ${img.alt}`" aria-haspopup="dialog" @click="open(i, $event)">
      <NuxtImg :src="img.src" :width="img.width" :height="img.height" sizes="(max-width: 820px) 90vw, 520px" :alt="img.alt" :loading="i === 0 ? 'eager' : 'lazy'" :fetchpriority="i === 0 ? 'high' : 'auto'" />
    </button>
    <dialog ref="dialog" class="lightbox" aria-label="Bildansicht" @close="onClose" @click="(e) => e.target === dialog && close()">
      <button type="button" class="lightbox__close btn btn--light" @click="close">Schließen</button>
      <NuxtImg v-if="images[current]" :src="images[current].src" :width="images[current].width" :height="images[current].height" :alt="images[current].alt" :style="{ '--ar': images[current].width / images[current].height }" loading="lazy" />
    </dialog>
  </div>
</template>
