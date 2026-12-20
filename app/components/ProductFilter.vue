<script setup lang="ts">
const model = defineModel<string>({ required: true })
defineProps<{ options: { value: string; label: string }[]; count: number }>()
</script>

<template>
  <div class="filter" role="group" aria-label="Kollektion filtern">
    <button v-for="o in options" :key="o.value" type="button" class="filter__btn" :aria-pressed="model === o.value" @click="model = o.value">{{ o.label }}</button>
    <p class="visually-hidden" role="status">{{ count }} {{ count === 1 ? 'Produkt' : 'Produkte' }}</p>
  </div>
</template>
