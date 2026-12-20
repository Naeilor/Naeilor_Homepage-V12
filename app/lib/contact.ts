export type ContactInput = { email: string; name?: string; message: string }
export type ContactErrors = { email?: string; message?: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MAX_MESSAGE = 1500
const MAX_HREF = 1900

export function validateContact(input: ContactInput): { ok: boolean; errors: ContactErrors } {
  const errors: ContactErrors = {}
  const email = input.email.trim()
  if (!email) errors.email = 'Bitte gib deine E-Mail-Adresse an.'
  else if (!EMAIL.test(email)) errors.email = 'Diese E-Mail-Adresse sieht nicht vollständig aus.'
  if (!input.message.trim()) errors.message = 'Bitte schreib uns eine kurze Nachricht.'
  return { ok: Object.keys(errors).length === 0, errors }
}

export function buildMailto(to: string, input: ContactInput): { href: string; truncated: boolean } {
  const sender = [input.name?.trim(), input.email.trim()].filter(Boolean).join(', ')
  const make = (message: string) =>
    `mailto:${to}?subject=${encodeURIComponent('Nachricht über die Website')}&body=${encodeURIComponent(`${message}\n\n--\n${sender}`)}`
  let chars = Array.from(input.message.trim())
  let truncated = false
  if (chars.length > MAX_MESSAGE) {
    chars = chars.slice(0, MAX_MESSAGE)
    truncated = true
  }
  while (chars.length > 0 && make(chars.join('')).length > MAX_HREF) {
    chars = chars.slice(0, Math.max(0, chars.length - 50))
    truncated = true
  }
  const message = chars.join('')
  return { href: make(message), truncated }
}

export async function submitContact(endpoint: string, input: ContactInput, fetchFn: typeof fetch = fetch): Promise<'ok' | 'error'> {
  try {
    const res = await fetchFn(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(input),
    })
    return res.ok ? 'ok' : 'error'
  } catch {
    return 'error'
  }
}
