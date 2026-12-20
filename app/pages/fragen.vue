<script setup lang="ts">
const { data: page } = await useAsyncData('fragen', () => queryCollection('fragen').first())
if (!page.value) throw createError({ statusCode: 500, statusMessage: 'content/fragen.yml fehlt' })
</script>

<template>
  <div v-if="page">
    <section class="section container narrow">
      <h1>{{ page.title }}</h1>
      <p class="lead">{{ page.intro }}</p>
      <div class="faq">
        <details v-for="item in page.items" :key="item.q">
          <summary>{{ item.q }}</summary>
          <p><PendingText :value="item.a" /></p>
        </details>
      </div>
    </section>
    <section id="kontakt" class="section section--navy">
      <div class="container narrow">
        <h2 v-reveal>{{ page.contact.title }}</h2>
        <p v-reveal="0.1">{{ page.contact.text }}</p>
        <ContactForm />
      </div>
    </section>
  </div>
</template>
