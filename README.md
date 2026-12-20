# NAEILOR Website

Markenseite von NAEILOR, gebaut mit Nuxt und Nuxt Content, statisch erzeugt und auf GitHub Pages veröffentlicht.
Vorschau: <https://mkroke.github.io/Naeilor_Homepage-V12/index.html>

## Starten

```bash
npm ci
npm run dev          # Entwicklung auf http://localhost:3000
npm run generate:preview   # statische Seite für die Vorschau-Adresse (Unterpfad) bauen
```

Voraussetzung: Node 24 (`.nvmrc`).

## Inhalte pflegen (direkt auf github.com)

Alle Texte und Produkte liegen im Ordner `content/`. Eine Änderung dort und ein „Commit“ auf `main` genügt, die Seite baut sich danach selbst neu.

- **Neues Produkt:** Eine bestehende Datei in `content/produkte/` kopieren (z. B. `poncho-ocean.md`), umbenennen (der Dateiname wird zur Adresse) und die Angaben ändern. Bilder vorher in `public/images/products/` hochladen und unter `images:` eintragen. Jedes Bild braucht einen Alt-Text (`alt`, beschreibt das Bild in einem Satz) und Breite/Höhe in Pixeln.
- **Pflichtangaben:** `title`, `category` (`poncho`, `hoodie` oder `tee`), `summary`, `colors`, `images`, `order`. Freiwillig, aber erwünscht: `material`, `sizes`, `care`. Was fehlt, steht auf der Seite als „Angabe folgt“.
- **Highlights auf der Startseite:** `highlight: true` bei genau drei Produkten.
- **Shop-Adresse:** in `content/site.yml` bei `shopUrl` eintragen (muss mit `https://` beginnen). Solange das Feld leer ist, steht überall „Shop öffnet bald“. Sobald es gefüllt ist, werden alle Buttons zu „Zum Shop“.
- **Kontaktformular:** Ohne `contactEndpoint` öffnet „Nachricht senden“ das Mailprogramm. Mit der Adresse eines Formulardienstes (`https://…`) wird direkt gesendet. Dann muss die Datenschutzerklärung um einen Absatz zu diesem Dienst ergänzt werden.
- **Fragen:** `content/fragen.yml`. Fragen ohne `a:` (Antwort) erscheinen als „Angabe folgt“ und werden nicht an Suchmaschinen gemeldet.
- **Texte der Startseite und Kollektion:** `content/start.yml`, `content/kollektion.yml`. **Marke und Rechtstexte:** `content/seiten/*.md`.

Hinweis zu YAML-Dateien: Texte, die einen Doppelpunkt mit Leerzeichen (`: `) enthalten, müssen in Anführungszeichen stehen, sonst bricht der Bau ab.

Beim Bauen listet die Seite alle noch offenen Angaben auf.

## Tests

```bash
npm test               # Einheitentests (schnell)
npm run test:seo       # baut beide Varianten und prüft Titel, Beschreibungen, strukturierte Daten, noindex, llms.txt
npm run generate:preview && npm run test:e2e   # Browser-Tests gegen die Vorschau unter dem Unterpfad (einmalig: npx playwright install chromium)
```

Die Browser-Tests prüfen unter anderem: Direktaufruf aller Seiten unter `/Naeilor_Homepage-V12/…html`, keine Fehler, keine Anfragen an fremde Server, Barrierefreiheit (axe, WCAG 2.2 AA), Tastaturbedienung, Hero-Rückfälle.

## Eigene Domain später

Bau mit `NUXT_APP_BASE_URL=/`, `NUXT_PUBLIC_SITE_URL=https://deine-domain.de` und `NUXT_PUBLIC_INDEXABLE=true`. Dann entstehen auch `robots.txt` und die Sitemap für die Domain, und die Seite darf von Suchmaschinen indexiert werden. In der Vorschau ist sie bewusst auf `noindex` gestellt.

## Veröffentlichung und Umstellung der Vorschau

Die Vorschau zeigte bisher direkt die Dateien aus `main`. Die neue Seite wird gebaut und per GitHub Actions veröffentlicht (`.github/workflows/pages.yml`). Damit die Vorschau dazwischen nicht ausfällt, gilt diese Reihenfolge:

1. Entwicklung auf dem Branch `feat/nuxt-rework` (erledigt, lokal unter dem Unterpfad geprüft).
2. **`mkroke`** (Repo-Inhaber) stellt unter *Settings → Pages → Build and deployment → Source* auf **GitHub Actions**. Die alte Seite bleibt bis zur nächsten Veröffentlichung online.
3. Direkt danach wird der Branch nach `main` übernommen. Der Workflow baut und veröffentlicht.
4. Vorschau prüfen: `https://mkroke.github.io/Naeilor_Homepage-V12/index.html`, `…/impressum.html`, `…/kollektion`.

Alte Adressen (`index.html`, `impressum.html`, `datenschutz.html`, `verkaufsbedingungen.html`, `nutzungsbedingungen.html`) bleiben erreichbar, `shop.html` leitet auf die Kollektion.

## Noch offen (bei NAEILOR)

1. **Domain und E-Mail:** Für `naeilor.de` und `naeilor.shop` gab es am 20.12.2026 keine DNS-Einträge. `kontakt@naeilor.de` kann so noch keine Mails empfangen.
2. **Produktangaben:** Material, Größen, Pflege, später Preise.
3. **Bilder:** Echte Fotos fehlen (am Wasser, getragen). Auf einem Poncho-Etikett steht „Naellor“ statt „Naeilor“, zwei Hoodie-Bilder tragen den Claim „Contemporary Street Luxury“.
4. **Rechtliches:** Telefonnummer und USt-ID im Impressum sind Platzhalter, die Anschrift in den Verkaufsbedingungen fehlt, die Datenschutzerklärung nennt den Hoster (GitHub) und das Kontaktformular nicht, und erwähnt noch einen Cookie-Banner, den es nicht mehr gibt. Bitte fachlich prüfen lassen; die Texte wurden unverändert aus dem Prototyp übernommen.
5. **Verkaufsbedingungen:** Ohne Shop behalten oder vorerst entfernen?

## Messwerte

Lighthouse 20.12.2026, mobil, Standardprofil, indexierbarer Build lokal ausgeliefert (Leistung / Barrierefreiheit / Best Practices / SEO):

| Seite | Werte |
|---|---|
| Start | 99 / 100 / 100 / 100 |
| Kollektion | 99 / 100 / 100 / 100 |
| Produkt (Ocean) | 97 / 100 / 100 / 100 |
| Fragen | 100 / 100 / 100 / 100 |

Die lokale Auslieferung hat keine Cache-Header; auf dem echten Hosting können die Leistungswerte abweichen.
