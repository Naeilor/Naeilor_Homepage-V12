<script setup lang="ts">
import { buildMailto, submitContact, validateContact, type ContactErrors } from '~/lib/contact'

const site = await useSite()
const email = ref('')
const name = ref('')
const message = ref('')
const trap = ref('')
const errors = ref<ContactErrors>({})
const status = ref('')
const sending = ref(false)
const emailEl = ref<HTMLInputElement | null>(null)
const messageEl = ref<HTMLTextAreaElement | null>(null)

async function onSubmit() {
  status.value = ''
  const input = { email: email.value.trim(), name: name.value.trim() || undefined, message: message.value.trim() }
  const result = validateContact(input)
  errors.value = result.errors
  if (!result.ok) {
    await nextTick()
    ;(result.errors.email ? emailEl.value : messageEl.value)?.focus()
    return
  }
  if (trap.value) {
    status.value = 'Danke! Deine Nachricht ist angekommen.'
    return
  }
  if (site.contactEndpoint) {
    sending.value = true
    const r = await submitContact(site.contactEndpoint, input)
    sending.value = false
    if (r === 'ok') {
      status.value = 'Danke! Deine Nachricht ist angekommen. Wir melden uns bei dir.'
      email.value = name.value = message.value = ''
    } else {
      status.value = `Das Senden hat nicht geklappt. Deine Eingaben sind noch da, bitte versuch es gleich noch einmal oder schreib an ${site.contactEmail}.`
    }
    return
  }
  const { href, truncated } = buildMailto(site.contactEmail, input)
  status.value = `Dein Mailprogramm sollte sich öffnen. Falls nicht, schreib an ${site.contactEmail}.${truncated ? ' Deine Nachricht war lang und wurde gekürzt.' : ''}`
  window.location.href = href
}
</script>

<template>
  <div>
  <p class="contact__nojs">Ohne JavaScript geht das Formular nicht. Schreib uns einfach an <a :href="`mailto:${site.contactEmail}`">{{ site.contactEmail }}</a>.</p>
  <form class="contact" novalidate @submit.prevent="onSubmit">
    <p v-if="errors.email || errors.message" class="contact__summary" role="alert">Bitte prüfe deine Eingaben.</p>

    <div class="field">
      <label for="cf-email">E-Mail <span class="field__req">(Pflicht)</span></label>
      <input id="cf-email" ref="emailEl" v-model="email" type="email" name="email" autocomplete="email" :aria-invalid="!!errors.email" :aria-describedby="errors.email ? 'cf-email-err' : undefined">
      <p v-if="errors.email" id="cf-email-err" class="field__err">{{ errors.email }}</p>
    </div>

    <div class="field">
      <label for="cf-name">Name <span class="field__req">(freiwillig)</span></label>
      <input id="cf-name" v-model="name" type="text" name="name" autocomplete="name">
    </div>

    <div class="field">
      <label for="cf-message">Nachricht <span class="field__req">(Pflicht)</span></label>
      <textarea id="cf-message" ref="messageEl" v-model="message" name="message" rows="5" :aria-invalid="!!errors.message" :aria-describedby="errors.message ? 'cf-message-err' : undefined" />
      <p v-if="errors.message" id="cf-message-err" class="field__err">{{ errors.message }}</p>
    </div>

    <div class="contact__trap" aria-hidden="true">
      <label>Bitte leer lassen <input v-model="trap" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"></label>
    </div>

    <button class="btn btn--light" type="submit" :disabled="sending">Nachricht senden</button>
    <p class="contact__note">Mit dem Absenden stimmst du der Verarbeitung deiner Angaben zur Beantwortung zu. Mehr dazu in der <NuxtLink to="/datenschutz">Datenschutzerklärung</NuxtLink>.</p>
    <p class="contact__status" role="status">{{ status }}</p>
  </form>
  </div>
</template>
