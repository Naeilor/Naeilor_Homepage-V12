<script setup lang="ts">
defineProps<{ value?: string | null }>()
</script>
<template>
  <span v-if="value">{{ value }}</span>
  <span v-else class="pending">Angabe folgt</span>
</template>
