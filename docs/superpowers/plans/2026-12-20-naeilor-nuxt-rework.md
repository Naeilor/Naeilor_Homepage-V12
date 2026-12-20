# NAEILOR Markenseite (Nuxt) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Den HTML-Prototyp durch eine statisch erzeugte Nuxt-Markenseite ersetzen (Richtung „Brandung“, Hero-Welle, Unterseiten, Kontaktformular, SEO/GEO, WCAG 2.2 AA), die unter `https://mkroke.github.io/Naeilor_Homepage-V12/index.html` weiter funktioniert.

**Architecture:** Nuxt 4 mit `nuxt generate`, Inhalte als Markdown/YAML in Nuxt Content. Alles Rechenbare (Wellenform, Shop-Zustand, Kontakt-Mailto, Platzhalter-Bericht) liegt als reine Funktionen in `app/lib/` und wird mit Vitest getestet; Verhalten im Browser (Unterpfad, Hydration, Hero-Rückfälle, Tastatur, Barrierefreiheit) prüft Playwright gegen die gebaute Seite, die lokal unter dem Unterpfad ausgeliefert wird.

**Tech Stack:** Node 24 (CI), Nuxt 4.7.1, @nuxt/content 3.17.0, @nuxt/image 2.2.1, @nuxtjs/sitemap 9.4.1, @nuxtjs/robots 7.3.1, nuxt-schema-org 7.2.0, @fontsource-variable/archivo 5.3.1, Vitest 5.1.2, @playwright/test 1.66.1, @axe-core/playwright 4.14.1.

**Spec:** `docs/superpowers/specs/2026-12-20-naeilor-website-design.md` (im Folgenden „Spec“, Abschnittsnummern wie dort)

## Global Constraints

- Nuxt, statisch erzeugt (`nuxt generate`); Versionen exakt wie oben, `package-lock.json` committed, `engines.node` = `^24.15.0 || >=26.0.0`.
- Basis-Pfad aus Umgebungsvariable `NUXT_APP_BASE_URL`: Preview exakt `/Naeilor_Homepage-V12/` (Groß-/Kleinschreibung), eigene Domain `/`.
- `…/index.html`, `impressum.html`, `datenschutz.html`, `verkaufsbedingungen.html`, `nutzungsbedingungen.html` bleiben erreichbar; `shop.html` leitet auf `/kollektion`. Dafür `nitro.prerender.autoSubfolderIndex: false`, damit jede Seite als `<name>.html` erzeugt wird.
- Eine `h1` je Seite. Keine Anfragen an Drittanbieter (Schriften, Bilder, Skripte lokal).
- Kein Shop, kein Tracking, kein Cookie-Dialog, keine Ankündigungsleiste. Keine Preise, keine Verfügbarkeit, keine Versand-/Rückgabeversprechen irgendwo (auch nicht im strukturierten Daten).
- Unbekannte Angaben erscheinen sichtbar als „Angabe folgt“; Rechtstexte werden nur aus dem Prototyp übernommen, nicht neu verfasst. `kontakt@naeilor.de` bleibt unverändert.
- Hero-Werte (Spec Abschnitt 3): Scrollabschnitt `290vh`, Welle fertig bei `0.9` der Strecke, Dämpfung `0.07` je Bild, Smoothstep, Grundlinie `0.95·H → −0.13·H`, Amplitude `0.032·H` (zweiter Sinus 40 %), Phase `4.4·Fortschritt`, Wellenlängen-Teiler `190` und `83` bezogen auf 1200 Einheiten Breite, Stützpunkte alle `20` px, Sandlinie `3` px und `22` px über der Wasserlinie.
- Farben: Hintergrund `#EEF2F3`, Navy `#14263C`, Sand `#C4A97F` und `#D8C3A0`, Weiß. Sand nie als Textfarbe auf Hell.
- Einblendung: einmalig, `22px`, `0.6s`. Alles Bewegte entfällt bei `prefers-reduced-motion: reduce`, ohne JavaScript und bei Bildschirmhöhe unter `521px` (Hero dann nicht festgehalten).
- Sprache der Oberfläche und Meldungen: Deutsch, `<html lang="de">`.

## Review Focus

1. **Direktaufruf unter dem Unterpfad:** `/Naeilor_Homepage-V12/index.html` und `/impressum.html` nach dem Laden der Skripte (kein 404, kein Fehlerbildschirm, keine Konsolenfehler, keine fehlschlagende Anfrage). Test in Task 11 (Datei `e2e/preview.spec.ts`).
2. **Unbekannter Produktname in der Adresse** (`/kollektion/gibt-es-nicht`) zeigt die 404-Seite mit Weg zurück, nicht eine leere Produktseite. Test in Task 6.
3. **Shop-Adresse kaputt oder unsicher** (`http://…`, `javascript:…`, Leerzeichen) darf nie ein Link werden. Test in Task 2 (`test/unit/shop.test.ts`).
4. **Kontaktnachricht mit Sonderzeichen, Zeilenumbrüchen, Umlauten oder über 1500 Zeichen:** Mailto bleibt gültig und wird gekürzt, nichts geht still verloren (Hinweis an die Nutzerin). Test in Task 7.
5. **Tastatur im Hero:** Fokus auf „Zur Kollektion“ und Navigation bleibt an jeder Wellenposition sichtbar; die helle Kopie nimmt nie Fokus. Test in Task 4 (`e2e/hero.spec.ts`).
6. **Sehr niedriges Fenster / Handy quer / 200 % Zoom:** Hero nicht festgehalten, nichts abgeschnitten. Test in Task 4.

---

### Task 1: Gerüst, Branch, Prototyp-Dateien umziehen

**Files:**
- Create: `package.json`, `nuxt.config.ts`, `.nvmrc` (`24`), `tsconfig.json`, `vitest.config.ts`, `app/app.vue`, `app/pages/index.vue` (vorläufig), `scripts/serve-preview.mjs`, `playwright.config.ts`, `.gitignore` (`.preview`, `node_modules`, `.nuxt`, `.output`, `.data`, `dist`, `.superpowers`, `playwright-report`, `test-results`)
- Move: `naeilor-logo*.{jpg,png}` → `public/images/brand/`; `poncho-*.jpg` → `public/images/products/`; `lookbook/*.jpg` → `public/images/lookbook/` (mit `git mv`)
- Delete: `index.html`, `shop.html`, `impressum.html`, `datenschutz.html`, `nutzungsbedingungen.html`, `verkaufsbedingungen.html`, `lookbook/.gitkeep` (Inhalt der vier Rechtstexte vorher für Task 8 sichern: er bleibt über `git show main:<datei>` abrufbar)

**Interfaces:**
- Produces: npm-Skripte `dev`, `generate`, `generate:preview` (setzt `NUXT_APP_BASE_URL=/Naeilor_Homepage-V12/`, `NUXT_PUBLIC_INDEXABLE=false`), `test` (Vitest), `test:e2e` (Playwright), `preview:static`; `runtimeConfig.public.indexable: boolean` und `runtimeConfig.public.siteUrl: string`.

- [ ] **Step 1: Branch anlegen**

Run: `git switch -c feat/nuxt-rework`
Expected: `Switched to a new branch 'feat/nuxt-rework'`

- [ ] **Step 2: Projekt mit exakten Versionen aufsetzen**

Run: `npm init -y`, danach `npm i --save-exact nuxt@4.7.1 @nuxt/content@3.17.0 @nuxt/image@2.2.1 @nuxtjs/sitemap@9.4.1 @nuxtjs/robots@7.3.1 nuxt-schema-org@7.2.0 @fontsource-variable/archivo@5.3.1 better-sqlite3` und `npm i -D --save-exact vitest@5.1.2 @playwright/test@1.66.1 @axe-core/playwright@4.14.1 sharp`. Falls `@nuxt/content` bei Node 24 kein SQLite findet, `better-sqlite3` in der von Content erwarteten Version (`^12.5.0 || ^13.0.0`) festschreiben.
Expected: `package-lock.json` entsteht, `node_modules` vorhanden.

- [ ] **Step 3: `nuxt.config.ts` schreiben**

Inhalt vorgegeben: `modules` (Content, Image, Sitemap, Robots, Schema.org), `app.baseURL` aus `process.env.NUXT_APP_BASE_URL ?? '/'`, `nitro.prerender` mit `autoSubfolderIndex: false`, `crawlLinks: true`, `routes: ['/', '/shop', '/404.html', '/llms.txt']`, `runtimeConfig.public.indexable` (Standard `false`, aus `NUXT_PUBLIC_INDEXABLE`), `runtimeConfig.public.siteUrl` (Standard `https://mkroke.github.io`). Eingebunden werden die CSS-Dateien aus Task 3.

- [ ] **Step 4: Dateien umziehen und Prototyp-HTML löschen**

Run: `git mv` für die Bilder wie oben, `git rm` für die HTML-Dateien.
Expected: `git status` zeigt nur Umzüge und Löschungen.

- [ ] **Step 5: Leerer Start läuft unter dem Unterpfad**

Run: `NUXT_APP_BASE_URL=/Naeilor_Homepage-V12/ npx nuxt generate && ls .output/public/index.html .output/public/404.html`
Expected: beide Dateien existieren, kein Fehler.

- [ ] **Step 6: Vorschau-Server und Playwright-Konfiguration anlegen**

`scripts/serve-preview.mjs` (Node-`http`, keine neue Abhängigkeit): kopiert `.output/public` nach `.preview/Naeilor_Homepage-V12/` und liefert `.preview` auf Port `4173` aus wie GitHub Pages (`/<name>` → `/<name>.html`, `index.html` für Verzeichnisse, unbekannte Pfade antworten mit `404.html` und Status 404). `playwright.config.ts`: `testDir: 'e2e'`, `baseURL: 'http://localhost:4173/Naeilor_Homepage-V12/'`, `webServer` ruft `npm run preview:static` (nach `npm run generate:preview`), Projekt Chromium. Skripte `preview:static` und `test:e2e` in `package.json`; einmalig `npx playwright install chromium`.
Run: `npm run preview:static` und `curl -sI http://localhost:4173/Naeilor_Homepage-V12/index.html`
Expected: `HTTP/1.1 200`; `curl -sI .../nicht-da` liefert `404`.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "chore: Nuxt-Gerüst, Prototyp-Dateien umgezogen"
```

---

### Task 2: Reine Logik (Shop, Platzhalter) mit Tests

**Files:**
- Create: `app/lib/shop.ts`, `app/lib/pending.ts`
- Test: `test/unit/shop.test.ts`, `test/unit/pending.test.ts`

**Interfaces:**
- Produces:
  - `type ShopState = { state: 'open'; href: string } | { state: 'soon' }`
  - `resolveShop(url: string | undefined | null): ShopState`: `open` nur bei gültiger `https:`-Adresse ohne Leerzeichen, sonst `soon`.
  - `type PendingItem = { where: string; field: string }`
  - `findPending(products: { slug: string; material?: string; sizes?: string[]; care?: string }[], faq: { q: string; a?: string }[]): PendingItem[]`: je fehlendem Feld ein Eintrag, je FAQ-Frage ohne `a` ein Eintrag (`where: 'fragen'`, `field: q`).

- [ ] **Step 1: Tests schreiben**

`shop.test.ts`: `resolveShop('https://naeilor.shop/')` → `{state:'open', href:'https://naeilor.shop/'}`; für `''`, `undefined`, `null`, `'http://naeilor.shop'`, `'javascript:alert(1)'`, `'https://na eilor.shop'`, `'naeilor.shop'` → `{state:'soon'}`.
`pending.test.ts`: Produkt ohne `material` und `sizes` ergibt zwei Einträge mit `where` = Slug; vollständiges Produkt ergibt keinen; FAQ-Eintrag ohne `a` ergibt einen Eintrag.

- [ ] **Step 2: Fehlschlag bestätigen**

Run: `npx vitest run test/unit`
Expected: FAIL, Module nicht gefunden.

- [ ] **Step 3: `resolveShop` und `findPending` mit den Signaturen oben umsetzen**

`resolveShop` über `new URL()` in try/catch, zusätzlich Leerzeichenprüfung am Rohtext.

- [ ] **Step 4: Tests bestehen**

Run: `npx vitest run test/unit`
Expected: PASS.

- [ ] **Step 5: Commit** (`feat: Shop-Zustand und Platzhalter-Bericht als reine Funktionen`)

---

### Task 3: Gestaltungsgrundlage und Seitenrahmen

**Files:**
- Create: `app/assets/css/tokens.css`, `app/assets/css/base.css`, `app/assets/css/motion.css`, `app/layouts/default.vue`, `app/components/SkipLink.vue`, `app/components/SiteHeader.vue`, `app/components/SiteFooter.vue`, `app/components/PendingText.vue`, `app/error.vue`, `scripts/make-og.mjs`, `public/og/default.png`, `public/favicon.svg`
- Modify: `app/app.vue`, `nuxt.config.ts` (CSS-Liste, `app.head` mit `htmlAttrs.lang = 'de'` und Inline-Skript, das `class="js"` auf `<html>` setzt)

**Interfaces:**
- Produces: CSS-Variablen `--bg #EEF2F3`, `--navy #14263C`, `--sand #C4A97F`, `--sand-soft #D8C3A0`, `--white`; Komponenten `<SiteHeader :overlay="boolean">`, `<SiteFooter>`, `<PendingText :value="string | undefined">` (zeigt Wert oder „Angabe folgt“); Layout mit Sprunglink „Zum Inhalt springen“ auf `#main`.
- Navigation: Marke `/marke`, Kollektion `/kollektion`, Fragen `/fragen`, Shop (Task 5); Fußbereich: Links auf `/impressum`, `/datenschutz`, `/verkaufsbedingungen`, `/nutzungsbedingungen`, Kontakt `/fragen#kontakt`.

- [ ] **Step 1: Schrift lokal einbinden**

In `base.css` `@import '@fontsource-variable/archivo/wdth.css'` und `wdth-italic.css`; `font-family: 'Archivo Variable'`. Überschriften: kursiv, `font-stretch: 118%`, Gewicht 800, Versalien, enge Laufweite; Fließtext normal, Zeilenlänge unter 70 Zeichen, Zeilenhöhe ≥ 1,6.

- [ ] **Step 2: Fokus und Bewegung in `base.css`/`motion.css`**

`:focus-visible { outline: 3px solid var(--navy); box-shadow: 0 0 0 6px var(--white); }` (doppelter Ring, sichtbar auf Hell und Navy). `motion.css` enthält nur Regeln unter `@media (prefers-reduced-motion: no-preference)`, jeweils mit Selektor `html.js …`.

- [ ] **Step 3: Rahmen bauen**

`SiteHeader` (Logo als Link zur Startseite mit Alt „NAEILOR Startseite“, Hauptnavigation mit `aria-label="Hauptnavigation"`, `aria-current="page"`; Mobilmenü als Schaltfläche mit `aria-expanded`, Fokusfalle und Escape; Variante `overlay` liegt auf dem Hero, sonst schmale feste Kopfzeile). `SiteFooter` mit Navigation `aria-label="Rechtliches"`. `error.vue` zeigt bei 404 Überschrift, Satz und Link zur Startseite; die `h1` ist die Fehlerüberschrift.

- [ ] **Step 4: Social-Bild erzeugen**

`scripts/make-og.mjs`: mit `sharp` 1200×630 Navy-Fläche, Logo (weiß invertiert) mittig → `public/og/default.png`. Einmal ausführen und Ergebnis committen.

- [ ] **Step 5: Sichtprüfung**

Run: `npx nuxt dev` und `/` öffnen.
Expected: Kopf- und Fußbereich sichtbar, Tab-Taste zeigt zuerst den Sprunglink, Archivo kursiv in den Überschriften, keine Netzwerkanfragen an fremde Hosts (Browser-Netzwerkansicht).

- [ ] **Step 6: Commit** (`feat: Gestaltungsgrundlage, Kopf- und Fußbereich`)

---

### Task 4: Hero mit Welle, Einblendungen, Startseite

**Files:**
- Create: `app/lib/wave.ts`, `app/composables/useHeroWave.ts`, `app/components/HeroLayer.vue`, `app/components/HeroWave.vue`, `app/plugins/reveal.ts`, `content/start.yml`
- Modify: `app/pages/index.vue`, `app/assets/css/motion.css`
- Test: `test/unit/wave.test.ts`, `e2e/hero.spec.ts`

**Interfaces:**
- Produces:
  - `smoothstep(t: number): number`
  - `heroProgress(sectionTop: number, sectionHeight: number, viewportHeight: number): number`: `clamp(-top / (height − viewport) / 0.9, 0, 1)`.
  - `damp(current: number, target: number, k?: number): number`: `current + (target − current)·k` (Standard `0.07`), liefert `target` bei Abstand `< 0.0005`.
  - `waveGeometry(progress: number, width: number, height: number): { area: string; line: string }`: `area` ist der geschlossene Pfad (`M…L…Z`, bis `width+20` und `height+40`), `line` der offene Pfad der Sandlinie; die Formel ist in Global Constraints festgelegt. `area` wird auch als CSS-`clip-path: path('…')` verwendet.
  - `useHeroWave(sectionEl: Ref<HTMLElement | null>, stageEl: Ref<HTMLElement | null>): { area: Ref<string>; line: Ref<string>; clip: Ref<string>; active: Ref<boolean> }`. `active` ist `false` bei `prefers-reduced-motion: reduce` oder `window.innerHeight < 521`; dann bleibt `area` leer und es wird nichts berechnet.
  - `<HeroLayer :inverted="boolean">`: gemeinsamer Inhalt (Navigation-Attrappe, Überschrift, Satz, Button). Normal: echte `h1`, Links, `ShopButton` ausgenommen. Invertiert: nur `p`/`span`, `aria-hidden`, `inert`, Logo-Alt leer.
  - Direktive `v-reveal` (optional Wert: Verzögerung in Sekunden). Setzt `data-reveal`, beobachtet mit `IntersectionObserver` (Schwelle `0.6`), setzt einmalig die Klasse `is-in`.
- Consumes: `SiteHeader` (Task 3).

- [ ] **Step 1: Tests für die Wellenfunktionen schreiben**

`wave.test.ts` mit `W=1440, H=900`: `smoothstep(0)=0`, `smoothstep(1)=1`, `smoothstep(.5)=.5`; `heroProgress` ist 0 bei `top ≥ 0`, 1 bei `top = −(height − viewport)`, steigt monoton; `damp(0,1)` = `0.07`, `damp(.9996,1)` = `1`; für `waveGeometry(0,W,H)` liegt kein Punkt von `area` über `0.9·H` (alle y-Werte der `L`-Befehle ≥ `0.9·H`); für `waveGeometry(1,W,H)` liegen alle y-Werte der Wellenpunkte `< 0` (Fläche deckt alles); `line` hat bei Fortschritt 0.5 dieselbe Punktzahl wie `area` minus die drei Schlusspunkte, und jeder y-Wert liegt 22 px (± Rundung) über dem der Fläche.

- [ ] **Step 2: Fehlschlag bestätigen**

Run: `npx vitest run test/unit/wave.test.ts`
Expected: FAIL.

- [ ] **Step 3: `app/lib/wave.ts` umsetzen**

Werte nur aus Global Constraints. Punkte mit einer Nachkommastelle runden.

- [ ] **Step 4: Tests bestehen**

Run: `npx vitest run test/unit/wave.test.ts`
Expected: PASS.

- [ ] **Step 5: Komponenten und Composable bauen**

Aufbau von `HeroWave.vue`: äußerer Abschnitt (`ref=section`, Höhe `290vh`), darin `sticky`-Bühne (`100svh`) mit Navy-Fläche (`<svg>` füllt die Bühne, `area` und `line` als Pfade), normalem `HeroLayer`, darüber der invertierte `HeroLayer` mit `clip-path` aus `useHeroWave().clip`. Das Produktfoto (`poncho-ocean`, rechts) liegt über der Welle und wird in der Kopie ausgeblendet (`visibility: hidden`, Platz bleibt). Nach dem Hero folgt unmittelbar ein Navy-Abschnitt (Task 5), in den die Fläche übergeht. Die Festhaltung (`290vh`, `sticky`) steht in `motion.css` unter `html.js` und `@media (prefers-reduced-motion: no-preference) and (min-height: 521px)`; außerhalb davon ist der Hero ein normaler, heller Block ohne zweite Ebene (die Kopie wird per CSS ausgeblendet). `useHeroWave` verwendet `requestAnimationFrame`-Schleife nur solange `|ziel − ist| > 0` und stoppt sonst, räumt beim Verlassen der Seite alle Listener ab und berechnet bei `resize` neu.

- [ ] **Step 6: Einblendungen**

Plugin registriert `v-reveal` global; in `motion.css` `html.js [data-reveal]:not(.is-in){opacity:0;transform:translateY(22px)}` und `transition: opacity .6s ease, transform .6s ease`, nur unter `prefers-reduced-motion: no-preference`. Verzögerung bei Geschwistern `(Index % 3) · 0.1s`.

- [ ] **Step 7: Startseite zusammensetzen**

`content/start.yml` (Datensammlung `start`) enthält Hero-Überschrift „Find your flow“, Hero-Satz „Surf-Ponchos, Hoodies und Tees für alle, die ihren eigenen Rhythmus leben.“, Abschnitt „Mehr Meer. Weniger Müssen.“ mit Text aus dem Prototyp („NAEILOR steht für einen freien Kopf und den eigenen Weg. Inspiriert von Wellen, Küsten und dem Leben draußen.“) und Verweis zu `/marke`. `index.vue`: `HeroWave`, Marken-Abschnitt (Navy, Text mit `v-reveal`, Bild `poncho-sunset`), drei Highlights (Task 6, hier Platzhalterbereich mit Kommentar) und Schlussabschnitt „Zum Shop“ (Task 5).

- [ ] **Step 8: Browser-Test schreiben**

`e2e/hero.spec.ts` gegen die gebaute Seite (`webServer` aus Task 1): (a) Startseite hat genau eine `h1` im DOM (`locator('h1')` Anzahl 1); (b) Die helle Kopie hat `aria-hidden="true"`, `inert`, enthält kein `h1`, kein `a`, kein `button`; (c) bei Emulation `reducedMotion: 'reduce'` ist der Hero-Abschnitt nicht höher als ein Fenster und der Kopie-Layer nicht sichtbar; (d) bei Fenstergröße `844×390` (quer) dasselbe; (e) mit `javaScriptEnabled: false` sind Überschrift und Button sichtbar; (f) Tastatur: nach Scrollen auf Fortschritt 0, 0.5, 1 hat „Zur Kollektion“ nach Tab-Fokus einen sichtbaren Outline (`outline-style` ≠ `none`) und `document.activeElement` ist nie ein Element innerhalb der Kopie.

- [ ] **Step 9: Verhalten prüfen**

Run: `npm run generate:preview && npm run test:e2e -- e2e/hero.spec.ts`
Expected: PASS. Zusätzlich von Hand unter `npm run dev` langsam scrollen: Welle steigt sanft, Text wechselt an der Wasserlinie auf Weiß, am Ende geht der Hero in den Navy-Abschnitt über.

- [ ] **Step 10: Commit** (`feat: Hero mit Welle und Einblendungen`)

---

### Task 5: Shop-Button und zentrale Einstellungen

**Files:**
- Create: `content/site.yml`, `app/composables/useSite.ts`, `app/components/ShopButton.vue`
- Modify: `content.config.ts` (Sammlung `site`), `app/components/SiteHeader.vue`, `app/pages/index.vue`
- Test: `e2e/preview.spec.ts` (erste Fälle, Rest in Task 11)

**Interfaces:**
- Consumes: `resolveShop` (Task 2).
- Produces: `content/site.yml` mit `shopUrl: ""`, `contactEmail: kontakt@naeilor.de`, `contactEndpoint: ""`, `brandName: NAEILOR`; Schema: `shopUrl` leer oder `https://…`, sonst bricht der Build mit der Meldung „shopUrl muss mit https:// beginnen oder leer sein“ ab; `contactEndpoint` genauso. `useSite(): Promise<{ shopUrl; contactEmail; contactEndpoint; brandName }>` und `<ShopButton variant="primary" | "light">`: bei `open` ein `<a href target=_blank rel="noopener">` „Zum Shop“ (mit Hinweis „öffnet in neuem Tab“ für Screenreader), bei `soon` ein `<span role="note">` „Shop öffnet bald“ ohne Link und ohne Fokus.

- [ ] **Step 1: Sammlung `site` in `content.config.ts` definieren** (Daten-Typ, genau eine Datei, Schema wie oben)

- [ ] **Step 2: Browser-Test**

In `e2e/preview.spec.ts`: Startseite enthält „Shop öffnet bald“, aber keinen Link mit Text „Zum Shop“ und kein `a[href*="naeilor.shop"]`.

- [ ] **Step 3: `useSite` und `ShopButton` umsetzen**, in Kopfzeile und Schlussabschnitt der Startseite einsetzen

- [ ] **Step 4: Prüfen**

Run: `npm run generate:preview && npx playwright test e2e/preview.spec.ts -g "Shop"`
Expected: PASS. Danach `shopUrl: "http://x"` probehalber setzen: `npm run generate` bricht mit der Meldung ab; zurücksetzen.

- [ ] **Step 5: Commit** (`feat: Shop-Hinweis mit zentraler Einstellung`)

---

### Task 6: Kollektion, Produktseiten, Highlights

**Files:**
- Create: `content/produkte/*.md` (zehn Dateien), `app/components/ProductCard.vue`, `app/components/ProductGallery.vue`, `app/components/ProductFilter.vue`, `app/pages/kollektion/index.vue`, `app/pages/kollektion/[slug].vue`, `app/pages/shop.vue`
- Modify: `content.config.ts`, `app/pages/index.vue` (Highlights)
- Test: `e2e/collection.spec.ts`

**Interfaces:**
- Produces: Sammlung `produkte` (Seitentyp, Quelle `produkte/*.md`) mit Schema `title: string`, `category: 'poncho' | 'hoodie' | 'tee'`, `summary: string`, `images: { src: string; alt: string }[]` (mindestens 1, `alt` nicht leer), `colors: string[]`, `material?: string`, `sizes?: string[]`, `care?: string`, `highlight: boolean` (Standard `false`), `order: number`. Der Dateiname ist der Slug.
- Produkte (Dateiname → Titel, Bild): `poncho-ocean` (Surf-Poncho Ocean), `poncho-palm`, `poncho-midnight`, `poncho-sunset` (jeweils `public/images/products/…`), `poncho-stripe` (Surf-Poncho Stripe Wave, `lookbook/poncho-stripe.jpg`), `hoodie-wave-stripe` (`hoodie-retro-wave.jpg`), `hoodie-horizon-patch` (`hoodie-patch-wave.jpg`), `tee-retro-wave-forest`, `tee-retro-wave-black`, `tee-minimal-wave-forest`. Kurztexte und Farben aus den Prototyp-Beschreibungen („Weicher Frottee-Poncho in Dunkelblau & Sand“ usw.), nichts darüber hinaus; `material`, `sizes`, `care` bleiben leer. Highlights: `poncho-ocean`, `hoodie-wave-stripe`, `tee-retro-wave-forest`. Alt-Texte beschreiben das Bild sachlich (z. B. „Surf-Poncho in Navy mit sandfarbener Welle“).
- Sammelbilder (`poncho-grid-a/b`, `tee-trio-pack`) erscheinen nur als Lookbook-Streifen auf `/kollektion` mit Alt-Text, nicht als Produkte.
- `shop.vue`: Seite mit `<meta http-equiv="refresh" content="0;url=…/kollektion">`, `robots: noindex`, Canonical auf `/kollektion`, und clientseitigem `navigateTo('/kollektion', { replace: true })`; sichtbarer Text „Weiter zur Kollektion“ mit Link (damit Seite ohne Skripte brauchbar ist).

- [ ] **Step 1: Browser-Tests schreiben**

`collection.spec.ts`: `/kollektion` zeigt zehn Produktkarten; Filter „Ponchos“ (`button[aria-pressed]`) lässt fünf sichtbar, setzt `aria-pressed="true"` und kündigt die Anzahl in einem `role="status"` an („5 Produkte“); `/kollektion/poncho-ocean` hat eine `h1` „Surf-Poncho Ocean“, den Text „Angabe folgt“ für Material und Größen und keinen Preis (`text=/€/` hat 0 Treffer); `/kollektion/gibt-es-nicht` liefert über den Vorschau-Server Status 404 und zeigt die 404-Seite mit Link zur Startseite; `/shop.html` landet auf `/kollektion`; Startseite zeigt genau drei Highlights.

- [ ] **Step 2: Fehlschlag bestätigen**

Run: `npm run generate:preview && npx playwright test e2e/collection.spec.ts`
Expected: FAIL.

- [ ] **Step 3: Sammlung, Dateien, Komponenten und Seiten umsetzen**

Filter funktioniert ohne Neuladen, bleibt aber ohne JavaScript (alle Karten sichtbar). Bildansicht der Galerie als natives `<dialog>` mit Schließen-Schaltfläche, Escape und Rückgabe des Fokus. Bilder über `NuxtImg` mit `sizes`, `width`, `height` (Seitenverhältnis erhalten, kein Layout-Sprung) und `loading="lazy"` außer dem ersten Bild.

- [ ] **Step 4: Tests bestehen**

Run: `npm run generate:preview && npx playwright test e2e/collection.spec.ts`
Expected: PASS.

- [ ] **Step 5: Commit** (`feat: Kollektion mit Filter und Produktseiten`)

---

### Task 7: Marke, Fragen, Kontaktformular

**Files:**
- Create: `app/lib/contact.ts`, `app/components/ContactForm.vue`, `app/pages/[slug].vue` (Textseiten aus Sammlung `seiten`), `app/pages/fragen.vue`, `content/seiten/marke.md`, `content/fragen.yml`
- Modify: `content.config.ts` (Sammlungen `seiten`, `fragen`)
- Test: `test/unit/contact.test.ts`, `e2e/contact.spec.ts`

**Interfaces:**
- Produces:
  - `type ContactInput = { email: string; name?: string; message: string }`
  - `validateContact(input: ContactInput): { ok: boolean; errors: { email?: string; message?: string } }`. Fehlermeldungen: leere E-Mail „Bitte gib deine E-Mail-Adresse an.“, ungültiges Format „Diese E-Mail-Adresse sieht nicht vollständig aus.“, leere Nachricht „Bitte schreib uns eine kurze Nachricht.“; Leerzeichen am Rand werden ignoriert.
  - `buildMailto(to: string, input: ContactInput): { href: string; truncated: boolean }`. Betreff „Nachricht über die Website“; Text enthält Nachricht, danach Absender (Name, wenn vorhanden, und E-Mail); Zeilenumbrüche und Umlaute korrekt kodiert; Nachricht wird bei mehr als 1500 Zeichen gekürzt (`truncated: true`).
  - `<ContactForm>`: liest `contactEmail` und `contactEndpoint` über `useSite()`.
  - Sammlung `fragen` (Datei `content/fragen.yml`): `items: { q: string; a?: string }[]`.
  - Sammlung `seiten` (Quelle `seiten/*.md`): `title`, `description`, optional `updated`; Slug = Dateiname; ausgeliefert durch `[slug].vue`.

- [ ] **Step 1: Unit-Tests schreiben**

`contact.test.ts`: leere/ungültige/gültige E-Mail (`' a@b.de '` ist gültig), leere und nur-Leerzeichen-Nachricht, Name optional; `buildMailto('kontakt@naeilor.de', …)` beginnt mit `mailto:kontakt@naeilor.de?subject=`, enthält `%0A` für Zeilenumbruch und `%C3%A4` für „ä“, Nachricht mit 2000 Zeichen liefert `truncated: true` und `href.length < 2000`, kurze Nachricht `truncated: false`; `&`, `?`, `#` und Leerzeichen in der Nachricht zerstören die Parameter nicht (Rückkodierung mit `URLSearchParams` ergibt den Originaltext).

- [ ] **Step 2: Fehlschlag, dann `lib/contact.ts` umsetzen, dann Pass**

Run: `npx vitest run test/unit/contact.test.ts`
Expected: erst FAIL, nach der Umsetzung PASS.

- [ ] **Step 3: Formular bauen**

Aufbau nach Spec Abschnitt 4 „Kontakt“: Felder E-Mail (`type=email`, `autocomplete=email`, Pflicht), Nachricht (Pflicht), Name (freiwillig, `autocomplete=name`), Beschriftungen über den Feldern, Fehlertext mit `aria-describedby`, `aria-invalid`, Zusammenfassung mit `role="alert"` und Fokus aufs erste fehlerhafte Feld, unsichtbares Spamfeld (aus Tab-Reihenfolge und Screenreadern genommen); Hinweis mit Link zu `/datenschutz`. Absenden: mit `contactEndpoint` per `fetch` (JSON, `Accept: application/json`), Erfolg → Bestätigungsblock mit `role="status"` und Leeren, Fehler → verständliche Meldung, Eingaben bleiben; ohne Endpunkt → `buildMailto`, Seite öffnet das Mailprogramm und zeigt „Dein Mailprogramm sollte sich öffnen. Falls nicht, schreib an kontakt@naeilor.de.“ sowie bei `truncated` den Zusatz „Deine Nachricht war lang und wurde gekürzt.“. Ist das Spamfeld gefüllt, geschieht nichts Sichtbares anderes als bei Erfolg.

- [ ] **Step 4: Inhalte und Seiten**

`marke.md` aus Prototyp-Text („Dein Leben. Deine Welle.“-Absatz und Intro), ergänzt nur um Fakten aus dem Impressum (GbR aus Bielefeld). Überschrift als `h1`. `fragen.yml`: „Wo kann ich NAEILOR kaufen?“ → „Der Shop öffnet bald. Bis dahin findest du hier alle Styles.“; „Wie erreiche ich euch?“ → Verweis auf das Formular; „Welche Größen gibt es?“, „Wie pflege ich Frottee-Produkte?“, „Wie lange dauert der Versand?“ ohne `a` (erscheinen als „Angabe folgt“). `fragen.vue` zeigt die Fragen als Liste mit `<details>`, darunter das Formular mit `id="kontakt"`.

- [ ] **Step 5: Browser-Test schreiben und bestehen lassen**

`contact.spec.ts`: leeres Absenden zeigt beide Pflichtfehler, Fokus liegt im E-Mail-Feld, jedes Feld hat ein zugeordnetes Label (`getByLabel`); gültige Eingaben ohne Endpunkt lösen eine Navigation auf eine `mailto:`-URL aus (Anfrage per `page.on('request')` bzw. `framenavigated` abgefangen) und zeigen den Hinweis. Für den `fetch`-Zweig nimmt `ContactForm` eine optionale Prop `endpoint`, die die Einstellung überschreibt. Die nur für Tests gebaute Seite `app/pages/__test/contact.vue` (gebunden an `runtimeConfig.public.testPages`, gesetzt über `NUXT_PUBLIC_TEST_PAGES=true` beim E-Mail-Test-Build) bindet das Formular mit `endpoint="https://formular.test/submit"` ein; der Test fängt diese Adresse mit `page.route` ab. Erfolg (Antwort 200) zeigt `role="status"` und leert das Formular, Fehler (Antwort 500) zeigt die Fehlermeldung und erhält die Eingaben.

Run: `npm run generate:preview && npx playwright test e2e/contact.spec.ts`
Expected: PASS.

- [ ] **Step 6: Commit** (`feat: Marke, Fragen, Kontaktformular`)

---

### Task 8: Rechtstexte übernehmen

**Files:**
- Create: `content/seiten/impressum.md`, `datenschutz.md`, `verkaufsbedingungen.md`, `nutzungsbedingungen.md`
- Test: `e2e/legal.spec.ts`

**Interfaces:**
- Consumes: Sammlung `seiten` und `[slug].vue` (Task 7).

- [ ] **Step 1: Test schreiben**

Für jede der vier Adressen: HTTP 200 über `…/<name>.html`, genau eine `h1` mit dem Seitentitel („Impressum“, „Datenschutzerklärung“, „Verkaufsbedingungen“, „Nutzungsbedingungen“), Rücklink zur Startseite, und der Impressum-Text enthält unverändert „Meller Straße 56“ und „kontakt@naeilor.de“.

- [ ] **Step 2: Texte wörtlich aus dem Prototyp übernehmen**

Quelle: `git show main:impressum.html` usw. Nur Markup in Markdown umsetzen (Überschriften, Absätze, Listen, `mailto`-Links); Wortlaut, Platzhalter in Klammern (USt-ID, Rechtsform/Anschrift) und Nummern unverändert lassen. Kein neuer Rechtstext, keine Korrekturen.

- [ ] **Step 3: Test bestehen**

Run: `npm run generate:preview && npx playwright test e2e/legal.spec.ts`
Expected: PASS.

- [ ] **Step 4: Commit** (`content: Rechtstexte aus dem Prototyp übernommen`)

---

### Task 9: SEO und GEO

**Files:**
- Create: `app/composables/usePageSeo.ts`, `server/routes/llms.txt.get.ts`
- Modify: `nuxt.config.ts` (Sitemap, Robots, Schema.org), alle Seiten (`usePageSeo` aufrufen), `app/app.vue`
- Test: `e2e/seo.spec.ts`

**Interfaces:**
- Produces: `usePageSeo(input: { title: string; description: string; path: string; image?: string; noindex?: boolean }): void`. Setzt Titel „<title> | NAEILOR“ (Startseite „NAEILOR | Surfwear für freie Köpfe“; Titel höchstens 60 Zeichen), Beschreibung (höchstens 160 Zeichen), Canonical (`siteUrl + baseURL + path`), Open-Graph und Twitter-Karte, Bild Standard `/og/default.png`; `robots: noindex, nofollow`, wenn `!runtimeConfig.public.indexable` oder `noindex`.
- Schema.org: `Organization` (Name NAEILOR, Logo, E-Mail, Adresse Bielefeld aus dem Impressum) global; `BreadcrumbList` auf Unterseiten; `Product` (Name, Beschreibung, Bild, Marke; **ohne** `offers`) auf Produktseiten; `FAQPage` auf `/fragen` nur mit Fragen, die ein `a` haben.
- `llms.txt`: Markdown mit Markenname, Ein-Satz-Beschreibung, Abschnitte „Seiten“ und „Kollektion“ mit Link und Kurztext je Eintrag aus den Inhalten; im Build vorab erzeugt.
- Sitemap enthält nur indexierbare Seiten (`shop`, `404`, Test-Seiten ausgenommen); Robots erlaubt alles, verweist auf die Sitemap, wenn `indexable`, sonst `Disallow: /`.

- [ ] **Step 1: Tests schreiben**

`seo.spec.ts` über alle Seiten aus `sitemap.xml` der Vorschau-Erzeugung (Test baut zusätzlich einmal mit `NUXT_PUBLIC_INDEXABLE=true` in ein getrenntes Verzeichnis): je Seite genau ein `<title>` ≤ 60 Zeichen, eine `meta[name=description]` ≤ 160 Zeichen, Canonical absolut, `og:title`, `og:image` absolut; JSON-LD parsebar; Produktseite hat `Product` ohne Schlüssel `offers`; `/fragen` enthält im `FAQPage` nur Fragen mit Antwort (2 Einträge); Vorschau-Build (`indexable=false`) hat `noindex` und `robots.txt` mit `Disallow: /`; Indexierbarer Build enthält `sitemap.xml` ohne `/shop` und ohne `/404`; `llms.txt` enthält alle zehn Produkttitel.

- [ ] **Step 2: Fehlschlag bestätigen, umsetzen, bestehen**

Run: `npm run test:e2e -- e2e/seo.spec.ts`
Expected: erst FAIL, nach Umsetzung PASS.

- [ ] **Step 3: Commit** (`feat: SEO, strukturierte Daten, llms.txt`)

---

### Task 10: Platzhalterbericht beim Bauen

**Files:**
- Create: `scripts/report-pending.mjs`
- Modify: `package.json` (`prebuild`/`pregenerate` ruft das Skript auf)

**Interfaces:**
- Consumes: `findPending` (Task 2), Frontmatter in `content/produkte/*.md`, `content/fragen.yml`.

- [ ] **Step 1: Skript schreiben**

Liest die Inhalte (mit `yaml` bzw. dem vorhandenen Frontmatter-Parser), ruft `findPending` auf, druckt eine gruppierte Liste („Noch offen: poncho-ocean: material, sizes, care …“) und beendet sich mit Code 0 (nur Hinweis, kein Fehlschlag).

- [ ] **Step 2: Prüfen**

Run: `npm run generate:preview 2>&1 | head -20`
Expected: Liste mit den zehn Produkten (Material, Größen, Pflege) und den drei unbeantworteten Fragen steht vor dem Build.

- [ ] **Step 3: Commit** (`chore: Bericht über offene Angaben beim Bauen`)

---

### Task 11: Unterpfad-Vorschau, Barrierefreiheit, Gesamtprüfung

**Files:**
- Create: `e2e/a11y.spec.ts`, `e2e/keyboard.spec.ts`

**Interfaces:**
- Consumes: `preview:static`, `test:e2e` und `playwright.config.ts` aus Task 1; ergänzt `e2e/preview.spec.ts` (Task 5).

- [ ] **Step 1: Unterpfad-Test vervollständigen**

`preview.spec.ts`: Für `index.html`, `marke.html`, `kollektion.html`, `kollektion/poncho-ocean.html`, `fragen.html`, die vier Rechtsseiten und `shop.html` gilt: Status 200 (bei `shop.html` am Ende `/kollektion`), nach `networkidle` keine Konsolenfehler, keine Hydration-Warnung, **jede Anfrage** der Seite (Bilder, Schriften, Skripte, Inhaltsdaten) liefert unter dem Unterpfad 200 und keine geht an einen anderen Host; die Seite zeigt ihre `h1` (nicht die Fehlerseite); `/Naeilor_Homepage-V12/nicht-da` liefert Status 404 mit der Fehlerseite. Alle internen Links (`a[href]` ohne `mailto:`/`https:`) der Startseite liefern 200.

- [ ] **Step 2: Barrierefreiheit**

`a11y.spec.ts`: Axe (`wcag2a`, `wcag2aa`, `wcag22aa`) auf jeder Seite aus Step 1, jeweils in Ruhe und in den Zuständen: Hero bei Fortschritt 0 und 1, Mobilmenü offen, Bildansicht offen, Formular mit Fehlern; 0 Verstöße. `keyboard.spec.ts`: Tab-Reihenfolge Startseite beginnt mit Sprunglink; Mobilmenü fängt den Fokus und schließt mit Escape und gibt den Fokus zurück; Bildansicht ebenso; Filterschaltflächen per Leertaste bedienbar; Zoom 200 % (Viewport 640×450 mit `deviceScaleFactor` 2 plus Seitenzoom per `page.addStyleTag({content:'html{zoom:2}'})`) ohne horizontales Scrollen.

- [ ] **Step 3: Alles laufen lassen**

Run: `npm test && npm run generate:preview && npm run test:e2e`
Expected: alle Unit- und Browser-Tests PASS. Fehlschläge hier führen zur Korrektur der betroffenen Seite, nicht zum Lockern des Tests.

- [ ] **Step 4: Lighthouse (Spec Abschnitt 9)**

Run, mit laufendem `preview:static`, für `/`, `/kollektion/`, `/kollektion/poncho-ocean`, `/fragen` (Mobil, Standardprofil), jeweils `npx lighthouse <url> --only-categories=performance,accessibility,best-practices,seo --output=json --chrome-flags="--headless=new"`. SEO-Wert für den Vorschau-Build mit `noindex` wird nicht gewertet; stattdessen gegen den indexierbaren Build (`NUXT_PUBLIC_INDEXABLE=true`) messen.
Expected: Leistung ≥ 90, Barrierefreiheit, Best Practices und SEO je ≥ 95. Werte ins README unter „Messwerte“ eintragen. Unterschreitungen beheben (Bildgrößen, Schriftladen, Layoutsprünge), nicht den Schwellenwert ändern.

- [ ] **Step 5: Commit** (`test: Unterpfad-Vorschau, Barrierefreiheit, Tastatur`)

---

### Task 12: Veröffentlichung, README, Umstellung

**Files:**
- Create: `.github/workflows/pages.yml`, `README.md`

**Interfaces:**
- Consumes: Skripte aus Task 1.

- [ ] **Step 1: Workflow schreiben**

Auslöser: Push auf `main` und manuell. Schritte: Checkout, Node 24, `npm ci`, `npm test`, `npm run generate:preview`, `actions/upload-pages-artifact` (Pfad `.output/public`), `actions/deploy-pages`. Berechtigungen `pages: write`, `id-token: write`, `contents: read`; Gleichzeitigkeitsgruppe `pages`. Der Workflow lässt Playwright aus (Laufzeit), der Browser-Lauf bleibt lokal und in einem getrennten manuellen Workflow-Job `e2e` mit `npx playwright install --with-deps chromium`.

- [ ] **Step 2: README auf Deutsch schreiben**

Inhalt: Was das ist; Starten (`npm ci`, `npm run dev`); **Inhalte pflegen auf github.com** (Produkt ergänzen: Datei in `content/produkte/` kopieren und ändern, Bilder in `public/images/products/` hochladen, Pflichtfelder, Highlight setzen; Shop-Adresse und Formular-Endpunkt in `content/site.yml` eintragen; Fragen in `content/fragen.yml`); Eigene Domain später (`NUXT_APP_BASE_URL=/`, `NUXT_PUBLIC_SITE_URL`, `NUXT_PUBLIC_INDEXABLE=true`, `CNAME`); Befehle für Tests; Messwerte; **Umstellung der Preview** in der Reihenfolge aus Spec Abschnitt 8 mit dem Hinweis, dass `mkroke` unter *Settings → Pages → Build and deployment → Source* auf „GitHub Actions“ umstellt und danach der Branch nach `main` übernommen wird; Offene Punkte aus Spec Abschnitt 11.

- [ ] **Step 3: Workflow lokal prüfen**

Run: `npx --yes actionlint .github/workflows/pages.yml` (falls verfügbar, sonst YAML durch `node -e "require('yaml')…"` parsen)
Expected: keine Fehler.

- [ ] **Step 4: Commit** (`ci: Veröffentlichung auf GitHub Pages, README`)

- [ ] **Step 5: Übergabe, kein Zusammenführen**

Keine Änderung an `main`, keine Einstellung in GitHub. Nutzerin informieren: Branch `feat/nuxt-rework` ist bereit; Reihenfolge der Umstellung steht im README; `mkroke` muss die Pages-Quelle umstellen, bevor der Branch nach `main` kommt.

---

## Selbstprüfung gegen die Spec

- **Abschnitt 1–2 (Ziele, Ansätze):** Task 1 (Nuxt, Content), Task 5 (kein Shop, Hinweis), Global Constraints.
- **Abschnitt 3 (Gestaltung, Welle, Einblendungen):** Task 3 (Farben, Schrift), Task 4 (Welle, Kopie, Rückfälle, Einblendung).
- **Abschnitt 4 (Seiten, Navigation, Highlights, Shop-Button, Entfällt, Kontakt):** Tasks 3, 5, 6, 7, 8.
- **Abschnitt 5 (Inhalte pflegen):** Task 5–7 (Schemas, Pflichtfelder), Task 10 (Bericht), Task 12 (README-Anleitung).
- **Abschnitt 6 (Barrierefreiheit):** Task 3, 4, 7, 11.
- **Abschnitt 7 (SEO/GEO):** Task 9.
- **Abschnitt 8 (Technik, Unterpfad, alte Adressen, Umstellung):** Task 1 (`autoSubfolderIndex`), 6 (`shop.html`), 11, 12.
- **Abschnitt 9 (Fertig-Kriterien):** Task 11 (Unterpfad, Axe, Tastatur), Task 4 (Welle), Task 11 Step 4 (Lighthouse).
- **Abschnitt 10/11:** Umsetzerfreiheit in den Tasks; offene Punkte im README.

**Hinweis zu Task 7, Step 5:** Der Erfolgs-/Fehlerzweig des Formulars wird über eine Prop `endpoint` und die nur im Testbetrieb gebaute Seite `app/pages/__test/contact.vue` geprüft. Diese Seite darf nicht in `sitemap.xml`, `llms.txt` oder die Produktion gelangen (Test in `seo.spec.ts` prüft das und der Build setzt sie bei `NODE_ENV=production` aus).
