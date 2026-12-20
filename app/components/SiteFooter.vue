<template>
  <footer class="site-footer">
    <div class="container">
      <div class="site-footer__top">
        <div>
          <NuxtImg class="site-footer__logo" src="/images/brand/naeilor-logo_transparent.png" width="170" height="60" alt="NAEILOR" />
          <p>Free minds. No limits.<br>Surfwear &amp; Lifestyle</p>
        </div>
        <nav aria-label="Seiten">
          <ul>
            <li><NuxtLink to="/marke">Marke</NuxtLink></li>
            <li><NuxtLink to="/kollektion">Kollektion</NuxtLink></li>
            <li><NuxtLink to="/fragen">Fragen</NuxtLink></li>
            <li><NuxtLink to="/fragen#kontakt">Kontakt</NuxtLink></li>
          </ul>
        </nav>
      </div>
      <div class="site-footer__legal">
        <p>© 2026 Naeilor GbR. Alle Rechte vorbehalten.</p>
        <nav aria-label="Rechtliches">
          <ul>
            <li><NuxtLink to="/impressum">Impressum</NuxtLink></li>
            <li><NuxtLink to="/datenschutz">Datenschutz</NuxtLink></li>
            <li><NuxtLink to="/verkaufsbedingungen">Verkaufsbedingungen</NuxtLink></li>
            <li><NuxtLink to="/nutzungsbedingungen">Nutzungsbedingungen</NuxtLink></li>
          </ul>
        </nav>
      </div>
    </div>
  </footer>
</template>
