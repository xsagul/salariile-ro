"use client";

// src/app/components/Reclama.tsx
// Sloturile AdSense pe paginile Next. Contul, unitățile dedicate, formatele și pragul de
// încărcare au un singur proprietar: src/lib/reclame.ts. Fără unitate configurată nu randează.
//
// Principii pe termen lung:
//   - Display (`orizontal`, `lat`, `dreptunghi`): dimensiune fixă pe praguri de lățime
//     rezervată din HTML (CLS = 0, fără `data-ad-format`, fără casete ascunse);
//   - Native (`in_articol`, `multiplex`): containere cu înălțime minimă rezervată (280 px),
//     plasate exclusiv sub primul ecran (în corpul articolelor și la finalul paginii);
//   - Cererea către AdSense pleacă abia când caseta ajunge la 150 px de ecran: elimină
//     impresiile „fantomă” nevăzute de sub calculatoare și ridică Active View Viewability.

import { useEffect, useRef } from "react";
import {
  ADSENSE_CLIENT,
  CLASA_ETICHETA_RECLAMA,
  CLASA_SLOT_RECLAMA,
  CLASE_FORMAT_RECLAMA,
  ETICHETA_RECLAMA,
  MARJA_INCARCARE_RECLAMA,
  unitate,
  type FormatReclama,
  type PlasareReclama,
} from "@/lib/reclame";

type FereastraCuAdsense = Window & { adsbygoogle?: { push: (o: object) => void } };

const FORMAT_IMPLICIT: Record<PlasareReclama, FormatReclama> = {
  calculator: "orizontal",
  continut_sus: "lat",
  continut_jos: "lat",
  in_articol: "in_articol",
  multiplex: "multiplex",
  anunturi_lista: "dreptunghi",
  anunturi_detaliu: "dreptunghi",
};

export default function Reclama({
  plasare,
  format,
  className = "",
  eticheta = ETICHETA_RECLAMA,
}: {
  plasare: PlasareReclama;
  format?: FormatReclama;
  className?: string;
  eticheta?: string;
}) {
  const id = unitate(plasare);
  const formatEfectiv = format ?? FORMAT_IMPLICIT[plasare];
  const slot = useRef<HTMLElement>(null);

  useEffect(() => {
    const aside = slot.current;
    if (!aside || !id) return;

    const ins = aside.querySelector<HTMLElement>("ins.adsbygoogle");
    if (!ins) return;

    const cere = () => {
      // AdSense aruncă eroare dacă aceeași casetă e cerută de două ori.
      if (ins.dataset.adsbygoogleStatus || ins.dataset.cerut) return;
      ins.dataset.cerut = "1";
      try {
        const w = window as FereastraCuAdsense;
        (w.adsbygoogle = w.adsbygoogle || ([] as unknown as { push: (o: object) => void })).push({});
      } catch {
        // Blocat de un ad blocker sau scriptul n-a ajuns: caseta rămâne goală, pagina merge la fel.
      }
    };

    if (!("IntersectionObserver" in window)) {
      cere();
      return;
    }
    const observator = new IntersectionObserver(
      (intrari) => {
        for (const i of intrari) {
          if (!i.isIntersecting) continue;
          observator.unobserve(i.target);
          cere();
          break;
        }
      },
      { rootMargin: MARJA_INCARCARE_RECLAMA },
    );
    observator.observe(ins);
    return () => observator.disconnect();
  }, [id, formatEfectiv]);

  if (!id) return null;

  if (formatEfectiv === "in_articol") {
    return (
      <aside ref={slot} aria-label={eticheta} className={`${CLASA_SLOT_RECLAMA} ${className}`} data-reclama={plasare}>
        <span className={CLASA_ETICHETA_RECLAMA}>{eticheta}</span>
        <div className="min-h-[280px] w-full">
          <ins
            className="adsbygoogle block w-full"
            style={{ display: "block", textAlign: "center" }}
            data-ad-layout="in-article"
            data-ad-format="fluid"
            data-ad-client={ADSENSE_CLIENT}
            data-ad-slot={id}
          />
        </div>
      </aside>
    );
  }

  if (formatEfectiv === "multiplex") {
    return (
      <aside
        ref={slot}
        aria-label={eticheta}
        className={`${CLASA_SLOT_RECLAMA} has-[ins[data-ad-status=unfilled]]:hidden ${className}`}
        data-reclama={plasare}
      >
        <span className={CLASA_ETICHETA_RECLAMA}>{eticheta}</span>
        <div className="min-h-[280px] w-full">
          <ins
            className="adsbygoogle block w-full"
            style={{ display: "block" }}
            data-ad-format="autorelaxed"
            data-matched-content-ui-type="image_stacked,image_stacked"
            data-matched-content-rows-num="2,1"
            data-matched-content-columns-num="2,4"
            data-ad-client={ADSENSE_CLIENT}
            data-ad-slot={id}
          />
        </div>
      </aside>
    );
  }

  const clasaIns = CLASE_FORMAT_RECLAMA[formatEfectiv];
  return (
    <aside ref={slot} aria-label={eticheta} className={`${CLASA_SLOT_RECLAMA} ${className}`} data-reclama={plasare}>
      <span className={CLASA_ETICHETA_RECLAMA}>{eticheta}</span>
      <ins
        className={clasaIns}
        style={{ display: "inline-block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={id}
      />
    </aside>
  );
}

// Un slot pe lățimea paginii, între secțiuni sau sub un calculator. Fără unitate nu lasă spațiu.
function PeLatimePaginii({
  plasare,
  format,
  eticheta,
  spatiere = "pb-[38px] sm:pb-[42px]",
}: {
  plasare: PlasareReclama;
  format?: FormatReclama;
  eticheta?: string;
  spatiere?: string;
}) {
  if (!unitate(plasare)) return null;
  return (
    <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${spatiere}`}>
      <Reclama plasare={plasare} format={format} eticheta={eticheta} />
    </div>
  );
}

/** Sub un calculator, înaintea primei secțiuni de text (970×90 / 728×90 PC, 336×280 / 300×250 mobil). */
export function ReclamaSubCalculator({ eticheta }: { eticheta?: string }) {
  return <PeLatimePaginii plasare="calculator" format="orizontal" eticheta={eticheta} />;
}

/** Prima reclamă pe lățimea paginii, după răspunsul principal al unei pagini informative. */
export function ReclamaSusContinut({
  format = "lat",
  spatiere = "py-6 sm:py-8",
}: {
  format?: "orizontal" | "lat";
  spatiere?: string;
} = {}) {
  return <PeLatimePaginii plasare="continut_sus" format={format} spatiere={spatiere} />;
}

/** Între două secțiuni ale unei pagini de conținut (de exemplu, înaintea întrebărilor frecvente). */
export function ReclamaIntreSectiuni({
  spatiere = "pb-[38px] sm:pb-[42px]",
}: {
  spatiere?: string;
} = {}) {
  return <PeLatimePaginii plasare="continut_jos" format="lat" spatiere={spatiere} />;
}

/** Reclamă nativă în corpul articolelor, între subtitluri. */
export function ReclamaInArticol({ className = "my-8" }: { className?: string }) {
  return <Reclama plasare="in_articol" format="in_articol" className={className} />;
}

/** Grilă Multiplex la finalul paginilor editoriale, de salarii și de ghiduri. */
export function ReclamaMultiplex({ className = "" }: { className?: string }) {
  if (!unitate("multiplex")) return null;
  return (
    <div className={`border-t border-stone-200 bg-canvas py-[38px] sm:py-[42px] has-[ins[data-ad-status=unfilled]]:hidden ${className}`}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reclama plasare="multiplex" format="multiplex" />
      </div>
    </div>
  );
}
