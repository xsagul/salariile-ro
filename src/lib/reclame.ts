// src/lib/reclame.ts
//
// Proprietarul unic al reclamelor: contul AdSense, unitățile de anunț, formatele și
// felul în care arată un slot. Paginile Next folosesc componenta Reclama, paginile
// Worker-ului (hubul de anunțuri) folosesc htmlReclama; amândouă citesc de aici.
//
// Mandatul proprietarului (15 octombrie 2026, optimizat pe termen lung 17 decembrie 2026):
// maximizarea veniturilor din AdSense pe termen lung fără să afecteze traficul organic,
// Core Web Vitals (CLS = 0) sau siguranța contului:
//   - unități dedicate per tip de plasare (izolează scorul Active View Viewability și oferă
//     raportare exactă în AdSense pe fiecare zonă);
//   - formate adaptate lățimii ecranului (970×90 / 970×250 / 728×90 pe desktop, 336×280 /
//     300×250 pe mobil, In-article nativ și Multiplex la final de pagină) cu spațiu rezervat;
//   - lazy-loading la 150 px de viewport, ca sloturile nevăzute să nu ardă impresii și să nu
//     tragă în jos Active View Viewability;
//   - nu în calculator, nu între date și rezultat, nu în formulare, widgeturi (layout-ul
//     embed nu încarcă AdSense) sau pe paginile legale și de contact;
//   - eticheta „Publicitate” deasupra, ca reclama să nu se confunde cu conținutul.
//
// Auto ads (overlay-only: ancoră doar jos, vinietă la 5 min, laterale desktop; fără In-page
// și fără Ad intents) + Ad Blocking Recovery sunt configurate în contul AdSense.

export const ADSENSE_PUBLISHER = "pub-5894290637571256";
export const ADSENSE_CLIENT = `ca-${ADSENSE_PUBLISHER}`;

/**
 * Întrerupătorul sloturilor din cod. `false` le scoate pe toate, la următorul deploy,
 * fără să atingă unitățile de mai jos (de exemplu, dacă Core Web Vitals din teren se strică).
 */
export const RECLAME_PORNITE = true;

/**
 * Unitățile de anunț dedicate din contul AdSense (Ads → By ad unit).
 * Valoarea e `data-ad-slot`, numai cifre; un slot fără unitate nu randează nimic.
 * Unitatea inițială „salariile” (5847831779) rămâne activă în cont pentru compatibilitate
 * cu HTML-ul vechi din cache, dar codul nou folosește exclusiv unitățile dedicate de mai jos.
 */
export const UNITATI = {
  /** Sub calculatoare: după rezultat și detalii, niciodată în calculator (salariile-calc-sub). */
  calculator: "1626805103",
  /** Prima plasare din paginile informative, salarii, calendare și comparații (salariile-continut-sus). */
  continut_sus: "2549325331",
  /** A doua plasare / între secțiuni pe paginile informative (salariile-continut-jos). */
  continut_jos: "1236243664",
  /** Reclamă nativă In-article în articole și ghiduri (salariile-in-article). */
  in_articol: "9860518342",
  /** Grilă Multiplex la finalul paginilor editoriale și de salarii (salariile-multiplex). */
  multiplex: "1044671975",
  /** Hubul de locuri de muncă: în lista de anunțuri (salariile-anunturi-lista). */
  anunturi_lista: "4061396752",
  /** Hubul de locuri de muncă: sub descrierea unui anunț (salariile-anunturi-detaliu). */
  anunturi_detaliu: "7282777269",
} as const;

export type PlasareReclama = keyof typeof UNITATI;

export type FormatReclama = "orizontal" | "lat" | "dreptunghi" | "in_articol" | "multiplex";

/** ID-ul unității pentru o plasare, sau null când slotul nu se afișează. */
export function unitate(plasare: PlasareReclama): string | null {
  const id: string = UNITATI[plasare];
  return RECLAME_PORNITE && /^\d{6,}$/.test(id) ? id : null;
}

export const ETICHETA_RECLAMA = "Publicitate";

export const CLASA_SLOT_RECLAMA = "flex w-full flex-col items-center gap-1";
export const CLASA_ETICHETA_RECLAMA = "text-xs text-stone-600";

/**
 * Dimensiuni fixe pe praguri de lățime (metoda AdSense „dimensiune exactă pe lățime”, fără
 * `data-ad-format` pe unitățile Display): rezervate din HTML, deci CLS = 0 și fără overflow.
 * Praguri calculate cu paddingul paginii (`px-4` = 32 px, `sm:px-6` = 48 px + 15 px scrollbar):
 *   - < 368 px:   300×250
 *   - >= 368 px:  336×280
 *   - >= 784 px:  728×90  (doar pe lățimea întreagă a paginii)
 *   - >= 1040 px: 970×90  (`orizontal`, sub calculatoare — încape sus, viewability mare)
 *                 970×250 (`lat`, billboard între secțiuni — acceptă și 970×90 / 728×90)
 */
export const CLASE_FORMAT_RECLAMA: Record<Exclude<FormatReclama, "in_articol" | "multiplex">, string> = {
  dreptunghi: "adsbygoogle inline-block h-[250px] w-[300px] min-[368px]:h-[280px] min-[368px]:w-[336px]",
  orizontal:
    "adsbygoogle inline-block h-[250px] w-[300px] min-[368px]:h-[280px] min-[368px]:w-[336px] min-[784px]:h-[90px] min-[784px]:w-[728px] min-[1040px]:h-[90px] min-[1040px]:w-[970px]",
  lat:
    "adsbygoogle inline-block h-[250px] w-[300px] min-[368px]:h-[280px] min-[368px]:w-[336px] min-[784px]:h-[90px] min-[784px]:w-[728px] min-[1040px]:h-[250px] min-[1040px]:w-[970px]",
};

/** Distanța în pixeli înainte de viewport la care pornește cererea AdSense (protejează Active View). */
export const MARJA_INCARCARE_RECLAMA = "150px 0px";

/**
 * Slotul pentru paginile randate ca text de Worker (hubul de anunțuri). Cererea către AdSense
 * pornește prin IntersectionObserver la 150 px de viewport (ca în Reclama.tsx), pentru a păstra
 * Active View Viewability ridicat. `element` e `li` când slotul stă într-o listă de anunțuri.
 */
export function htmlReclama(
  plasare: "anunturi_lista" | "anunturi_detaliu",
  clasa = "",
  element: "aside" | "li" = "aside",
): string {
  const id = unitate(plasare);
  if (!id) return "";
  const clasaIns = CLASE_FORMAT_RECLAMA.dreptunghi;
  return `<${element} aria-label="${ETICHETA_RECLAMA}" class="${CLASA_SLOT_RECLAMA} ${clasa}" data-reclama="${plasare}"><span class="${CLASA_ETICHETA_RECLAMA}">${ETICHETA_RECLAMA}</span><ins class="${clasaIns}" style="display:inline-block" data-ad-client="${ADSENSE_CLIENT}" data-ad-slot="${id}"></ins><script>(function(){var s=document.currentScript,ins=s&&s.previousElementSibling;if(!ins)return;function cere(){if(ins.dataset.adsbygoogleStatus||ins.dataset.cerut)return;ins.dataset.cerut="1";try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){}}if(!("IntersectionObserver" in window)){cere();return;}var o=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++){if(!es[i].isIntersecting)continue;o.unobserve(ins);cere();break;}},{rootMargin:"${MARJA_INCARCARE_RECLAMA}"});o.observe(ins);})();</script></${element}>`;
}
