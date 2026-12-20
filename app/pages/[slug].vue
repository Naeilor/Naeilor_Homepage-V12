<script setup lang="ts">
const route = useRoute()
</script>
<template><section class="section container"><h1>{{ route.params.slug }}</h1></section></template>
