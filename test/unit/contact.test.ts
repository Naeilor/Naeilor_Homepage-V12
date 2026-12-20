import { describe, expect, it } from 'vitest'
import { buildMailto, submitContact, validateContact } from '../../app/lib/contact'

describe('validateContact', () => {
  it('akzeptiert E-Mail mit Leerzeichen am Rand und freiwilligen Namen', () => {
    expect(validateContact({ email: ' a@b.de ', message: 'Hallo' })).toEqual({ ok: true, errors: {} })
  })
  it('meldet leere E-Mail', () => {
    expect(validateContact({ email: '', message: 'Hallo' }).errors.email).toBe('Bitte gib deine E-Mail-Adresse an.')
  })
  it('meldet unvollständige E-Mail', () => {
    expect(validateContact({ email: 'abc', message: 'Hallo' }).errors.email).toBe('Diese E-Mail-Adresse sieht nicht vollständig aus.')
    expect(validateContact({ email: 'a@b', message: 'Hallo' }).errors.email).toBe('Diese E-Mail-Adresse sieht nicht vollständig aus.')
  })
  it('meldet leere und nur aus Leerzeichen bestehende Nachricht', () => {
    expect(validateContact({ email: 'a@b.de', message: '' }).errors.message).toBe('Bitte schreib uns eine kurze Nachricht.')
    expect(validateContact({ email: 'a@b.de', message: '  \n ' }).errors.message).toBe('Bitte schreib uns eine kurze Nachricht.')
  })
  it('liefert ok=false bei einem Fehler', () => {
    expect(validateContact({ email: '', message: '' }).ok).toBe(false)
  })
})

describe('buildMailto', () => {
  const to = 'kontakt@naeilor.de'
  const parse = (href: string) => {
    const u = new URL(href)
    return { to: u.pathname, subject: u.searchParams.get('subject'), body: u.searchParams.get('body') }
  }

  it('beginnt mit mailto: und Betreff', () => {
    const { href } = buildMailto(to, { email: 'a@b.de', message: 'Hallo' })
    expect(href.startsWith('mailto:kontakt@naeilor.de?subject=')).toBe(true)
    expect(parse(href).subject).toBe('Nachricht über die Website')
  })
  it('kodiert Zeilenumbrüche und Umlaute', () => {
    const { href } = buildMailto(to, { email: 'a@b.de', message: 'Grüße\nzweite Zeile' })
    expect(href).toContain('%0A')
    expect(href).toContain('%C3%BC')
  })
  it('lässt Sonderzeichen den Text nicht zerstören', () => {
    const message = 'a & b? c# d+e = f %20'
    expect(parse(buildMailto(to, { email: 'a@b.de', message }).href).body).toContain(message)
  })
  it('hängt Name und E-Mail als Absender an', () => {
    const body = parse(buildMailto(to, { email: 'a@b.de', name: 'Mia', message: 'Hallo' }).href).body ?? ''
    expect(body).toContain('Mia')
    expect(body).toContain('a@b.de')
  })
  it('kürzt lange Nachrichten und meldet es', () => {
    const r = buildMailto(to, { email: 'a@b.de', message: 'x'.repeat(2000) })
    expect(r.truncated).toBe(true)
    expect(r.href.length).toBeLessThan(2000)
  })
  it('kürzt auch kurze Texte voller Umlaute, damit die Adresse gültig lang bleibt', () => {
    const r = buildMailto(to, { email: 'a@b.de', message: 'ä\n'.repeat(700) })
    expect(r.truncated).toBe(true)
    expect(r.href.length).toBeLessThanOrEqual(1900)
  })
  it('kürzt kurze Nachrichten nicht', () => {
    expect(buildMailto(to, { email: 'a@b.de', message: 'Hallo' }).truncated).toBe(false)
  })
})

describe('submitContact', () => {
  const input = { email: 'a@b.de', name: 'Mia', message: 'Hallo' }
  it('schickt JSON an den Endpunkt und meldet ok bei Erfolg', async () => {
    let seen: { url: string; init: RequestInit } | undefined
    const fakeFetch = (async (url: string, init: RequestInit) => {
      seen = { url, init }
      return new Response('{}', { status: 200 })
    }) as unknown as typeof fetch
    expect(await submitContact('https://formular.test/submit', input, fakeFetch)).toBe('ok')
    expect(seen?.url).toBe('https://formular.test/submit')
    expect(seen?.init.method).toBe('POST')
    expect(JSON.parse(String(seen?.init.body))).toEqual(input)
    expect((seen?.init.headers as Record<string, string>).Accept).toBe('application/json')
  })
  it('meldet error bei Serverfehler', async () => {
    const fakeFetch = (async () => new Response('x', { status: 500 })) as unknown as typeof fetch
    expect(await submitContact('https://formular.test/submit', input, fakeFetch)).toBe('error')
  })
  it('meldet error bei Netzwerkfehler', async () => {
    const fakeFetch = (async () => { throw new TypeError('offline') }) as unknown as typeof fetch
    expect(await submitContact('https://formular.test/submit', input, fakeFetch)).toBe('error')
  })
})

describe('buildMailto mit Emoji an der Kürzungsgrenze', () => {
  it('wirft nicht und liefert eine gültige Adresse', () => {
    const message = 'a'.repeat(1499) + '😀 Ende'
    const r = buildMailto('kontakt@naeilor.de', { email: 'a@b.de', message })
    expect(r.truncated).toBe(true)
    expect(() => decodeURIComponent(r.href.split('body=')[1]!)).not.toThrow()
  })
  it('kürzt auch bei Emoji-lastigem Text ohne Fehler', () => {
    const r = buildMailto('kontakt@naeilor.de', { email: 'a@b.de', message: '😀'.repeat(900) })
    expect(r.href.length).toBeLessThanOrEqual(1900)
    expect(() => decodeURIComponent(r.href.split('body=')[1]!)).not.toThrow()
  })
})
