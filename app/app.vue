<script setup lang="ts">
const abs = useAbsoluteUrl()
useSchemaOrg([
  defineOrganization({
    name: 'NAEILOR',
    legalName: 'Naeilor GbR',
    url: abs('/'),
    logo: abs('/images/brand/naeilor-logo_transparent.png'),
    email: 'kontakt@naeilor.de',
    slogan: 'Free minds. No limits.',
    address: { '@type': 'PostalAddress', streetAddress: 'Meller Straße 56', postalCode: '33613', addressLocality: 'Bielefeld', addressCountry: 'DE' },
  }),
])
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
