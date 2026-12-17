// src/lib/csp.ts
//
// Proprietarul unic al politicii CSP și al header-ului `Link`.
//
// Pe Cloudflare site-ul e static: nu există middleware și nici server care să
// genereze un nonce per cerere. scripts/genereaza-cloudflare.mts scrie aceste
// politici în out/_headers, iar Cloudflare le aplică la edge.
//
// Istoric: până pe 10 septembrie 2026 CSP-ul se punea din src/proxy.ts la
// fiecare cerere HTML (o invocare de funcție pe Vercel, boți incluși), apoi din
// next.config.ts. La mutarea pe Cloudflare (septembrie 2026) proxy-ul a dispărut.

/**
 * Header `Link` (RFC 8288) pentru descoperirea de către agenți AI:
 * sitemap-ul și llms.txt.
 */
export const LINK_HEADER =
  '</sitemap.xml>; rel="sitemap", </llms.txt>; rel="describedby"; type="text/markdown"';

/** Beacon-ul Cloudflare Web Analytics (cookieless), injectat automat la edge. */
export const CLOUDFLARE_INSIGHTS = "https://static.cloudflareinsights.com";
export const GOOGLE_TAG_MANAGER = "https://www.googletagmanager.com";
const GOOGLE_ANALYTICS_CONNECT =
  "https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com";
// Reclamele AdSense (15 octombrie 2026, src/lib/reclame.ts): pe lângă CMP, reclama vine într-un
// iframe de pe *.doubleclick.net sau dintr-un SafeFrame de pe *.safeframe.googlesyndication.com,
// iar verificarea antifraudă („sodar”) încarcă script și iframe de pe *.adtrafficquality.google.
// Google nu publică o listă fixă și avertizează că domeniile se schimbă, deci aici sunt familiile
// de domenii, nu gazdele una câte una. Un domeniu lipsă nu dă nicio eroare în contul AdSense:
// reclama pur și simplu nu apare (lecția din 13 august 2026). Se verifică în consola browserului.
const ADSENSE_SCRIPT =
  "https://*.googlesyndication.com https://*.googleadservices.com https://www.googletagservices.com https://adservice.google.com https://adservice.google.ro https://*.adtrafficquality.google https://fundingchoicesmessages.google.com https://*.fundingchoicesmessages.google.com https://www.google.com https://*.gstatic.com https://*.2mdn.net";
const ADSENSE_FRAME =
  "blob: https: https://*.doubleclick.net https://*.googlesyndication.com https://*.googleadservices.com https://*.adtrafficquality.google https://*.google.com https://fundingchoicesmessages.google.com https://*.fundingchoicesmessages.google.com";
const ADSENSE_CONNECT =
  "https://*.googlesyndication.com https://*.doubleclick.net https://*.googleadservices.com https://adservice.google.com https://adservice.google.ro https://csi.gstatic.com https://*.gstatic.com https://*.2mdn.net https://*.googlevideo.com https://*.gvt1.com https://*.adtrafficquality.google https://fundingchoicesmessages.google.com https://*.fundingchoicesmessages.google.com https://*.google.com";
const GOOGLE_FONTS_STYLE = "https://fonts.googleapis.com";
const GOOGLE_FONTS_ASSET = "https://fonts.gstatic.com";

/**
 * Construiește politica CSP.
 *
 * `scriptSrc` și `frameAncestors` sunt singurele care diferă între rutele
 * publice și cele embeddabile. Restul directivelor sunt identice peste tot.
 */
export function construiesteCsp({
  scriptSrc,
  frameAncestors,
  development = false,
  imgSrc = "'self' blob: data:",
  mediaSrc,
  workerSrc,
  connectSrc,
  frameSrc,
  styleSrc = "'self' 'unsafe-inline'",
  fontSrc = "'self' data:",
}: {
  scriptSrc: string;
  frameAncestors: string;
  development?: boolean;
  imgSrc?: string;
  mediaSrc?: string;
  workerSrc?: string;
  connectSrc?: string;
  frameSrc?: string;
  styleSrc?: string;
  fontSrc?: string;
}): string {
  return `
    default-src 'self';
    script-src ${scriptSrc}${development ? " 'unsafe-eval'" : ""};
    style-src ${styleSrc};
    img-src ${imgSrc};
    ${mediaSrc ? `media-src ${mediaSrc};` : ""}
    ${workerSrc ? `worker-src ${workerSrc};` : ""}
    ${connectSrc ? `connect-src ${connectSrc};` : ""}
    ${frameSrc ? `frame-src ${frameSrc};` : ""}
    font-src ${fontSrc};
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors ${frameAncestors};
    upgrade-insecure-requests;
  `
    .replace(/\s{2,}/g, " ")
    .trim();
}

/**
 * Politica pentru paginile publice.
 *
 * De ce `'unsafe-inline'` și nu nonce: un nonce e prin definiție incompatibil
 * cu o pagină statică — același HTML servit la o mie de oameni are un singur
 * nonce, deci nonce-ul nu mai e secret. Iar paginile publice NU primesc input
 * de la utilizator (fără conturi, fără bază de date, `/calculator/[valoare]` e
 * allowlist-only), deci nu există vector de injecție pe care `'unsafe-inline'`
 * să-l deschidă.
 *
 * Beacon-ul Web Analytics raportează la /cdn-cgi/rum pe același domeniu, deci
 * `default-src 'self'` îl acoperă fără connect-src separat.
 */
export const CSP_PAGINI_PUBLICE = construiesteCsp({
  scriptSrc: `'self' 'unsafe-inline' ${CLOUDFLARE_INSIGHTS} ${GOOGLE_TAG_MANAGER} ${ADSENSE_SCRIPT}`,
  frameAncestors: "'none'",
  styleSrc: `'self' 'unsafe-inline' ${GOOGLE_FONTS_STYLE}`,
  imgSrc: `'self' blob: data: https:`,
  mediaSrc: `'self' blob: data: https:`,
  workerSrc: `'self' blob:`,
  connectSrc: `'self' ${GOOGLE_ANALYTICS_CONNECT} ${ADSENSE_CONNECT}`,
  frameSrc: `'self' ${ADSENSE_FRAME}`,
  fontSrc: `'self' data: ${GOOGLE_FONTS_ASSET}`,
  development: process.env.NODE_ENV === "development",
});

/**
 * Politica pentru hubul de anunțuri (/locuri-de-munca*, servit de Worker, 28 septembrie 2026):
 * aceeași ca a paginilor publice, plus harta OpenStreetMap din pagina anunțului. Turnstile a fost
 * scos din formulare pe 29 septembrie 2026 (oamenii nu reușeau să posteze).
 */
export const CSP_ANUNTURI = construiesteCsp({
  scriptSrc: `'self' 'unsafe-inline' ${CLOUDFLARE_INSIGHTS} ${GOOGLE_TAG_MANAGER} ${ADSENSE_SCRIPT}`,
  frameAncestors: "'none'",
  styleSrc: `'self' 'unsafe-inline' ${GOOGLE_FONTS_STYLE}`,
  imgSrc: `'self' blob: data: https:`,
  mediaSrc: `'self' blob: data: https:`,
  workerSrc: `'self' blob:`,
  connectSrc: `'self' ${GOOGLE_ANALYTICS_CONNECT} ${ADSENSE_CONNECT}`,
  // Harta de pe pagina anunțului: OpenStreetMap, nu Google Maps încorporat (fără cookies Google).
  frameSrc: `'self' ${ADSENSE_FRAME} https://www.openstreetmap.org`,
  fontSrc: `'self' data: ${GOOGLE_FONTS_ASSET}`,
});

/**
 * Politica pentru iframe-urile /widget/frame*: încadrabile pe orice site.
 *
 * Pe Vercel aveau nonce per cerere și `'strict-dynamic'`, fiind singurele rute
 * dinamice. Pe găzduirea statică nonce-ul nu mai e posibil. Riscul rămâne închis
 * altfel: singurul input e `?brut=`, acceptat doar ca 3–6 cifre și randat de
 * React, care escapează textul. Fără analytics în iframe: afișările de pe
 * site-urile altora nu sunt vizitele noastre.
 */
export const CSP_WIDGET = construiesteCsp({
  scriptSrc: "'self' 'unsafe-inline'",
  frameAncestors: "*",
});
