# NAEILOR Markenseite: Konzept

Stand 20.12.2026. Status: Entwurf, wartet auf Freigabe.

Kennzeichnung: **[entschieden]** wurde im Designgespräch festgelegt, **[Vorschlag]** habe ich ergänzt und kann geändert werden.

## 1. Ziel

Eine Markenseite für das Mode-Startup NAEILOR, die informiert und Interesse weckt. Die Marke soll cool und kreativ wirken, am Ende steht der Absprung in den Shop. Der heutige Prototyp dient nur als Inspiration. **[entschieden]**

**Ziele**
- Deutlich professionellerer Auftritt, gebaut mit Nuxt.
- Cleaner Hero mit ruhigen, seriösen Scroll-Animationen und dezentem Wellenmotiv.
- Barrierefrei, gut für Suchmaschinen (SEO) und KI-Assistenten (GEO).
- Die Preview `https://mkroke.github.io/Naeilor_Homepage-V12/index.html` funktioniert weiter.

**Nicht-Ziele**
- Kein Shop, Warenkorb oder Checkout. Der Demo-Shop `shop.html` entfällt.
- Kein CMS, keine weiteren Sprachen, kein Tracking.

**Gescheitert wäre das Ergebnis, wenn** es verspielt wirkt, die Animation das Lesen stört, Buttons ins Leere führen oder erfundene Angaben als Fakten dastehen.

## 2. Ansätze

| Variante | Abwägung | Ergebnis |
|---|---|---|
| Daten im Code | schlank, aber Pflege braucht Code-Kenntnisse | verworfen |
| Textdateien mit Nuxt Content | pro Produkt/Seite eine Datei, auf github.com bearbeitbar | **gewählt** |
| Redaktionssystem (CMS) | bequem, aber zusätzlicher Dienst, Datenschutz, Kosten | später nachrüstbar |

Seitenaufbau: statt einer langen Seite eine **kompakte Markenseite mit Unterseiten**, weil jedes Thema eine eigene auffindbare Adresse bekommt. **[entschieden]**

## 3. Gestaltung: Richtung „Brandung“ [entschieden]

- Hell und ruhig. Hintergrund `#EEF2F3`, Navy `#14263C`, Sand `#C4A97F` / `#D8C3A0`, Weiß.
- Archivo (variabel). Überschriften kursiv, breit (ca. 118–125 %), fett, in Versalien. Fließtext normal. **[Vorschlag, so im Entwurf gezeigt]**
- Hero: links „Find your flow“, ein Satz und der Button, rechts ein Produktfoto. Mobil untereinander.
- Produktfotos nicht über ihre Originalgröße hinaus skalieren.
- **[Vorschlag]** Zusätzliche Labels über Überschriften und Mittelpunkt-Ketten aus dem Prototyp entfallen.

### Hero-Welle [entschieden]

Der Hero bleibt beim Scrollen stehen, während eine Welle von unten über die ganze Fläche steigt. Unterhalb der Wasserlinie werden Navigation, Logo, Überschrift, Text weiß und der Button weiß mit Navy-Schrift, auch mitten durch einen Buchstaben. Das Produktfoto bleibt über dem Wasser. Danach geht die Fläche nahtlos in den nächsten, navyfarbenen Abschnitt über.

Werte des freigegebenen Entwurfs („sehr gut, nur etwas sanfter“, die sanftere Fassung lag danach vor):

- Scrollstrecke: Abschnitt 290 vh hoch, Welle fertig bei 90 % der Strecke.
- Dämpfung: je Bild `ist += (soll − ist) × 0,07`.
- Verlauf: Smoothstep. Grundlinie von `0,95 H` bis `−0,13 H`.
- Form: zwei überlagerte Sinus (Wellenlängen bezogen auf 1200 Einheiten Breite: Teiler 190 und 83), Amplitude `0,032 H` und 40 % davon, Phasenlauf `4,4 × Fortschritt` (nach Rückmeldung kräftiger als zuerst; Steiggeschwindigkeit unverändert).
- Feine Sandlinie (3 px) 22 px über der Wasserlinie.

Technik: eine zweite, helle Kopie von Navigation und Hero-Inhalt, mit `clip-path` auf die Wellenform beschnitten.

- Die Kopie ist `aria-hidden` und `inert`, enthält keine zweite `h1` und nichts Fokussierbares.
- Die Seite hat nur eine echte Navigation. Ist eine Stelle unter Wasser, muss auch der Fokusrahmen dort sichtbar bleiben.
- Bei `prefers-reduced-motion`: keine Welle über den Inhalt, keine verlängerte Scrollstrecke.
- Ohne JavaScript: normaler, heller Hero, alle Inhalte sichtbar.
- Auf niedrigen Bildschirmen (z. B. Handy quer), auf denen der Hero nicht in die Höhe passt, wird nicht festgehalten. **[Vorschlag]**

### Einblendungen [entschieden]

Texte blenden beim Scrollen kurz mit Fade und Slide-in ein. **[Vorschlag]** Einmalig, ca. 22 px, 0,6 s. Ohne JavaScript oder bei reduzierter Bewegung sind die Texte sofort sichtbar.

## 4. Seiten

| Adresse | Inhalt |
|---|---|
| `/` | Hero mit Welle → Marke in Kürze → drei Highlights → Zum Shop |
| `/marke` | Wer NAEILOR ist, Haltung, Herkunft (Bielefeld) |
| `/kollektion` | Lookbook mit Filter: Ponchos, Hoodies, T-Shirts |
| `/kollektion/<produkt>` | Bilder, Beschreibung, Material, Größen, Shop-Button |
| `/fragen` | Größen, Pflege, Versand, Kontaktformular |
| `/impressum`, `/datenschutz`, `/verkaufsbedingungen`, `/nutzungsbedingungen` | Texte aus dem Prototyp |
| 404 | Hinweis mit Weg zurück |

Navigation **[Vorschlag]**: Marke, Kollektion, Fragen, Shop. Im Hero liegt sie wie im Entwurf auf der Fläche, danach bleibt sie als schmale Kopfzeile oben. Rechtliches steht im Fußbereich.

Highlights **[Vorschlag]**: je ein Poncho, Hoodie und T-Shirt, in den Produktdateien markiert.

Produkte zum Start **[Vorschlag]**, aus dem Prototyp: Ponchos Ocean, Palm, Midnight, Sunset, Stripe Wave; Hoodies Wave Stripe, Horizon Patch; Tees Retro Wave Forest, Retro Wave Black, Minimal Wave Forest. Die Sammelbilder (Colorways, Tee Trio) erscheinen nur im Lookbook.

**Shop-Button [entschieden]:** Solange es keinen Shop gibt, steht dort „Shop öffnet bald“. Die Shop-Adresse wird an genau einer Stelle gepflegt; ist sie eingetragen, werden alle Buttons zu Links. **[Vorschlag]** Vorher ist der Hinweis kein klickbarer Button, und der Hero führt mit „Zur Kollektion“ weiter.

**Entfällt [Vorschlag]:** Ankündigungsleiste (die Weihnachtsfrist ist abgelaufen, Versand- und Rückgabeversprechen gelten ohne Shop nicht) und Cookie-Dialog (ohne Tracking nicht nötig). Versandangaben erscheinen auf `/fragen` erst, wenn sie feststehen.

### Kontakt [entschieden: Formular und E-Mail-Adresse bleiben]

Das Kontaktformular bleibt, wird aber schöner und niedrigschwellig. Die Adresse `kontakt@naeilor.de` bleibt unverändert; sie wird laut NAEILOR noch aktiv geschaltet.

- **Ort [Vorschlag]:** fest eingebaut auf `/fragen` statt als Pop-up (zugänglicher). „Kontakt“ in Kopfzeile und Fuß springt dorthin.
- **Felder [Vorschlag]:** nur E-Mail und Nachricht sind Pflicht, Name ist freiwillig. Beschriftungen stehen über den Feldern, Fehler erscheinen am Feld und werden vorgelesen. Danach eine klare Bestätigung, Eingaben bleiben bei einem Fehler erhalten. Ein unsichtbares Spamfeld, kein CAPTCHA.
- **Versand [Vorschlag]:** Das Formular schickt an einen Dienst, dessen Adresse in der zentralen Einstellungsdatei steht (der Prototyp sah Formspree vor). Solange dort nichts eingetragen ist, öffnet „Nachricht senden“ das Mailprogramm mit vorausgefüllter Nachricht an `kontakt@naeilor.de`. Die Seite ist so ohne Konto sofort nutzbar.
- **Datenschutz:** Ein kurzer Hinweis mit Link zur Datenschutzerklärung steht am Formular. Der Absatz zum Formulardienst muss von NAEILOR kommen (Abschnitt 11).

## 5. Inhalte pflegen [entschieden: Nuxt Content]

- Je Produkt eine Datei mit Name, Kategorie, Kurztext, Bildern samt Alt-Text, Farben, Material, Größen, Highlight-Markierung.
- Je Textseite eine Markdown-Datei. Zentrale Einstellungen (Shop-Adresse, Kontakt) in einer Datei.
- Fehlende Pflichtfelder brechen den Build mit verständlicher Meldung ab.
- Unbekannte Angaben werden sichtbar als „Angabe folgt“ gezeigt und beim Build aufgelistet. Nichts wird erfunden. Rechtstexte werden nur übernommen, nicht neu verfasst.
- Eine kurze Anleitung im README erklärt, wie man auf github.com ein Produkt ergänzt.

## 6. Barrierefreiheit

Maßstab WCAG 2.2 AA: semantische Struktur mit einer `h1` je Seite, Sprunglink, vollständige Tastaturbedienung mit sichtbarem Fokus, Mobilmenü und Bildansicht mit Fokusführung und Escape, Filter mit angesagtem Zustand, Formular mit zugeordneten Beschriftungen und vorgelesenen Fehlern und Bestätigungen, Alt-Texte, ausreichende Kontraste (Sand nicht für Text auf Hell), reduzierte Bewegung, Zoom bis 200 %.

## 7. SEO und GEO

- Alle Seiten werden vorab als vollständiges HTML erzeugt.
- Je Seite eigener Titel, Beschreibung, Canonical, Vorschaubild für soziale Netze; Sitemap.
- Strukturierte Daten: `Organization`, `BreadcrumbList`, `Product` (ohne Preise und Verfügbarkeit, solange unbestätigt), `FAQPage` nur mit echten Antworten.
- Texte beantworten konkret: Was ist NAEILOR, woher, was gibt es, woraus.
- `robots.txt` und `llms.txt` werden erzeugt, wirken aber erst auf eigener Domain (auf `github.io` liegen sie im Unterordner).
- **[Vorschlag]** Die Preview steht auf `noindex`, bis eine eigene Domain existiert. So konkurriert sie nicht mit der späteren Seite und Platzhalter landen nicht in Suchmaschinen. Umschaltbar über eine Einstellung.

## 8. Technik und Veröffentlichung

- Nuxt (aktuelle stabile Version), Nuxt Content, statisch erzeugt. Versionen und Lockfile festgeschrieben.
- Schriften und Bilder liegen im Projekt; keine Anfragen an Drittanbieter. Bilder in passenden Größen und modernen Formaten.
- Basis-Pfad einstellbar: `/Naeilor_Homepage-V12/` für die Preview (Groß-/Kleinschreibung beachten), `/` für eine eigene Domain.
- Alte Adressen bleiben erreichbar: `index.html`, `impressum.html`, `datenschutz.html`, `verkaufsbedingungen.html`, `nutzungsbedingungen.html`; `shop.html` leitet auf die Kollektion.
- GitHub Actions baut und veröffentlicht bei jedem Stand auf `main`.

**Reihenfolge der Umstellung** (sonst ist die Preview zwischenzeitlich kaputt, denn sie zeigt heute direkt die Dateien aus `main`):

1. Entwicklung auf einem eigenen Branch, lokal unter dem Unterpfad geprüft.
2. `mkroke` (Repo-Inhaber) stellt unter *Settings → Pages* die Quelle auf „GitHub Actions“. Die alte Seite bleibt bis zur nächsten Veröffentlichung online.
3. Direkt danach wird der Branch nach `main` übernommen und veröffentlicht.
4. Preview prüfen.

## 9. Fertig ist es, wenn

- Die erzeugte Seite lokal unter dem Unterpfad läuft und `…/index.html` sowie die alten Adressen auch nach dem Laden der Skripte die richtige Seite zeigen.
- Alle internen Links, Bilder und Schriften unter dem Unterpfad laden.
- Die Hero-Welle sich wie im Entwurf verhält, auf Desktop und Handy, und die Rückfälle (reduzierte Bewegung, ohne JavaScript) greifen.
- Eine automatische Prüfung keine Barrierefreiheitsfehler meldet und eine Tastatur-Runde durchläuft.
- Lighthouse mobil mindestens 90 bei Leistung und je 95 bei Barrierefreiheit, Best Practices und SEO erreicht (SEO mit abgeschaltetem `noindex` geprüft). **[Vorschlag]**

## 10. Dem Umsetzer überlassen

Komponentenschnitt, Module für Bilder, Schriften und SEO, Testwerkzeuge, Gestaltung der Unterseiten innerhalb der Richtung oben, Textentwürfe auf Basis des Prototyps.

## 11. Offen, liegt bei NAEILOR

Blockiert den Bau nicht, aber den echten Start:

1. **Domain und E-Mail:** Für `naeilor.de` und `naeilor.shop` gab es am 20.12.2026 keine DNS-Einträge. `kontakt@naeilor.de` kann so noch keine Mails empfangen. Die Adresse bleibt bis zur Freischaltung im Text stehen, Nachrichten gehen vorher verloren.
   Für das Formular: Welchen Dienst wollt ihr nutzen (Konto und Datenschutzabsatz nötig), oder reicht zunächst der Weg über das Mailprogramm?
2. **Produktangaben:** Material, Größen, Pflege, später Preise.
3. **Bilder:** Echte Fotos fehlen (am Wasser, getragen). Die vorhandenen wirken wie Entwürfe; auf einem Poncho-Etikett steht „Naellor“ statt „Naeilor“, ein Hoodie-Bild trägt den Claim „Contemporary Street Luxury“.
4. **Rechtliches:** Telefonnummer und USt-ID im Impressum sind Platzhalter, die Anschrift in den Verkaufsbedingungen fehlt, die Datenschutzerklärung nennt den Hoster (GitHub) nicht. Bitte fachlich prüfen lassen.
5. **Verkaufsbedingungen:** ohne Shop behalten oder vorerst entfernen? Bis dahin bleiben sie.
