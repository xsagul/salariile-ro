// src/app/(site)/layout.tsx
// Layout pentru site-ul public: Header, Footer și analytics.
//
// Grupul `(site)` nu apare în URL — /salariu-minim rămâne /salariu-minim.
// Rostul lui e să separe paginile normale de rutele de widget din `(embed)`,
// care rulează în <iframe> pe site-uri terțe și nu trebuie să aibă nici
// navigație, nici măsurare (vizitele lor nu sunt vizitele noastre).
//
// Înainte, decizia asta se lua citind `x-pathname` din headere, în root
// layout — ceea ce făcea întregul site dinamic. Acum e o chestiune de
// structură de fișiere și nu costă nimic la runtime.
//
// Fără `nonce` pe scripturi: CSP-ul paginilor statice folosește
// `script-src 'self'`, nu `strict-dynamic`. Vezi src/lib/csp.ts pentru politica
// pe rute.


import type { Metadata } from "next";
import Script from "next/script";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import Masurare from "@/app/components/Masurare";
import { GA_MEASUREMENT_ID } from "@/lib/analytics";
import { ADSENSE_CLIENT, ADSENSE_PUBLISHER } from "@/lib/reclame";

// Meta tag-ul rămâne ca metodă suplimentară de verificare a contului.
export const metadata: Metadata = {
  other: {
    "google-adsense-account": ADSENSE_CLIENT,
  },
};

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Preconnect doar pe rutele publice (widgeturile din `(embed)` nu încarcă Google). */}
      <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
      <link rel="dns-prefetch" href="https://googleads.g.doubleclick.net" />
      <link rel="dns-prefetch" href="https://fundingchoicesmessages.google.com" />

      <div className="relative flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      {/* Scriptul AdSense (async nativ, pornit de preload scanner în paralel fără să blocheze
          randarea) publică CMP-ul Google și servește sloturile din src/lib/reclame.ts + Auto ads
          overlay-only (ancoră jos, vinietă 5 min; lateralele oprite pe 24 dec. 2026). Layout-ul embed nu-l încarcă. */}
      <script
        async
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
        crossOrigin="anonymous"
      />
      {/* Tagul oficial Google Ad Blocking Recovery (Privacy & messaging): afișează mesajul
          politicos, cu închidere, pentru vizitatorii cu blocare de reclame. Nu-l scoate, deși mesajul
          n-a convins pe nimeni: același script aduce mai repede fereastra de consimțământ, care dă
          LCP-ul pe telefon. Fără el apare cu ~0,5 s mai târziu (măsurat pe 24 decembrie 2026). */}
      <script
        async
        src={`https://fundingchoicesmessages.google.com/i/${ADSENSE_PUBLISHER}?ers=1`}
      />
      <Script id="googlefc-present" strategy="afterInteractive">
        {`(function(){function signalGooglefcPresent(){if(!window.frames['googlefcPresent']){if(document.body){var iframe=document.createElement('iframe');iframe.style='width:0;height:0;border:none;z-index:-1000;left:-1000px;top:-1000px;';iframe.style.display='none';iframe.name='googlefcPresent';document.body.appendChild(iframe);}else{setTimeout(signalGooglefcPresent,0);}}}signalGooglefcPresent();})();`}
      </Script>
      <Script
        id="ga4-loader"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      {/* Configurația GA4, afișările fără sumă și evenimentele proprii: vezi
          src/lib/analytics.ts. */}
      <Masurare />
      {/* Analytics: Cloudflare Web Analytics, injectat automat la edge
          (cookieless, fără localStorage, fără amprentare). Nu se încarcă nimic
          din cod; CSP-ul permite beacon-ul în src/lib/csp.ts. Declarat în
          /cookies și /politica-confidentialitate. GA4 respectă alegerea din
          CMP-ul Google prin Consent Mode. Vercel Analytics și Speed
          Insights au dispărut la mutarea pe Cloudflare (septembrie 2026); Core
          Web Vitals din teren rămân disponibile din CrUX (`npm run psi`). */}
    </>
  );
}
