// src/lib/seo.ts
// Constante SEO partajate: sitemap, generateStaticParams, date lastModified reale.

import type { Metadata } from "next";

export const SITE_URL = "https://salariile.ro";

/** Numele mărcii în metadate: og:site_name, sufixul titlurilor, schema.org
 *  WebSite/Organization. Domeniul (salariile.ro) e `alternateName`. BRAND.md §3. */
export const NUME_SITE = "Salariile";

/** Imaginea OG implicită (brand). Sursă unică, folosită când pagina nu are imagine proprie. */
export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Salariile, calculator salariu net",
} as const;

type OgImage = { url: string; width: number; height: number; alt: string };

/**
 * OpenGraph COMPLET pentru o pagină: titlu/descriere/url specifice paginii, dar cu
 * type, locale, siteName și imagine din brand. Sursă unică, ca nicio pagină să nu mai
 * rămână cu OG incomplet (fără imagine) sau cu OG generic de homepage.
 */
export function ogPage(opts: {
  title: string;
  description: string;
  path: string;
  image?: OgImage;
  locale?: string;
}): NonNullable<Metadata["openGraph"]> {
  return {
    type: "website",
    locale: opts.locale ?? "ro_RO",
    siteName: NUME_SITE,
    url: `${SITE_URL}${opts.path}`,
    title: opts.title,
    description: opts.description,
    images: [opts.image ?? OG_IMAGE],
  };
}

/** Twitter card complet, specific paginii (titlu/descriere/imagine). */
export function twPage(opts: {
  title: string;
  description: string;
  image?: OgImage;
}): NonNullable<Metadata["twitter"]> {
  return {
    card: "summary_large_image",
    title: opts.title,
    description: opts.description,
    images: [(opts.image ?? OG_IMAGE).url],
  };
}

/** Ultima modificare de conținut fiscal / editorial (nu la fiecare deploy). */
export const LAST_FISCAL_CONTENT_UPDATE = new Date("2026-11-19T00:00:00.000Z");

/** Pagini statice cu date de publicare cunoscute. */
export const PAGE_LAST_MODIFIED: Record<string, Date> = {
  // Date editoriale reale, schimbate numai când conținutul paginii este revizuit.
  // Data intrării în vigoare a unui regim fiscal rămâne descrisă separat în pagină.
  "/": new Date("2026-12-24T00:00:00.000Z"),
  "/salariu-minim": new Date("2026-12-24T00:00:00.000Z"),
  "/salariu-minim-constructii-2026": new Date("2026-11-19T00:00:00.000Z"),
  "/calculator-pfa": new Date("2026-12-24T00:00:00.000Z"),
  "/calculator-salariu-part-time": new Date("2026-12-24T00:00:00.000Z"),
  "/calculator-salariu-constructii": new Date("2026-12-24T00:00:00.000Z"),
  "/calculator-salariu-invatamant": new Date("2026-12-24T00:00:00.000Z"),
  "/calculator-salariu-sanatate": new Date("2026-12-24T00:00:00.000Z"),
  "/calculator-ore-suplimentare": new Date("2026-11-19T00:00:00.000Z"),
  "/calculator-indemnizatie-somaj": new Date("2026-11-19T00:00:00.000Z"),
  "/calculator-concediu-medical": new Date("2026-11-19T00:00:00.000Z"),
  "/calculator-indemnizatie-crestere-copil": new Date("2026-11-19T00:00:00.000Z"),
  "/calculator-concediu-odihna": new Date("2026-11-19T00:00:00.000Z"),
  "/calculator-vechime-munca": new Date("2026-11-19T00:00:00.000Z"),
  "/calculator-tva": new Date("2026-11-19T00:00:00.000Z"),
  "/calculator-inflatie": new Date("2026-11-19T00:00:00.000Z"),
  "/calculator-impozit-auto": new Date("2026-12-17T00:00:00.000Z"),
  "/calculator-dividende": new Date("2026-12-17T00:00:00.000Z"),
  "/calculator-pensie": new Date("2026-12-17T00:00:00.000Z"),
  "/rata-inflatiei": new Date("2026-11-18T00:00:00.000Z"),
  "/en/salary-calculator": new Date("2026-12-24T00:00:00.000Z"),
  "/salariu-mediu": new Date("2026-11-12T00:00:00.000Z"),
  "/smartbill": new Date("2026-11-19T00:00:00.000Z"),
  "/saga": new Date("2026-11-19T00:00:00.000Z"),
  "/salarii": new Date("2026-11-19T00:00:00.000Z"),
  "/salarii/clasament": new Date("2026-11-19T00:00:00.000Z"),
  "/salarii/judete": new Date("2026-11-19T00:00:00.000Z"),
  "/salarii/femei-barbati": new Date("2026-08-25T00:00:00.000Z"),
  "/salarii/locuri-vacante": new Date("2026-08-25T00:00:00.000Z"),
  "/compara": new Date("2026-11-19T00:00:00.000Z"),
  "/adauga-anunt-angajare": new Date("2026-11-15T00:00:00.000Z"),
  "/metodologie": new Date("2026-12-24T00:00:00.000Z"),
  "/deducere-personala-2026": new Date("2026-09-24T00:00:00.000Z"),
  "/zile-libere-2025": new Date("2026-09-25T00:00:00.000Z"),
  "/zile-libere-2026": new Date("2026-11-06T00:00:00.000Z"),
  "/zile-lucratoare-2026": new Date("2026-12-17T00:00:00.000Z"),
  "/zile-libere-2027": new Date("2026-12-17T00:00:00.000Z"),
  "/zile-libere-2028": new Date("2026-09-25T00:00:00.000Z"),
  "/zile-libere-2029": new Date("2026-09-25T00:00:00.000Z"),
  "/zile-libere-2030": new Date("2026-09-25T00:00:00.000Z"),
  "/zile-lucratoare-2027": new Date("2026-11-19T00:00:00.000Z"),
  "/vacante-scolare-2026-2027": new Date("2026-12-18T00:00:00.000Z"),
  "/model-cerere-demisie": new Date("2026-12-18T00:00:00.000Z"),
  "/model-cerere-concediu": new Date("2026-12-18T00:00:00.000Z"),
  "/zile-lucratoare-2025": new Date("2026-09-27T00:00:00.000Z"),
  "/zile-lucratoare-2028": new Date("2026-09-27T00:00:00.000Z"),
  "/zile-lucratoare-2029": new Date("2026-09-27T00:00:00.000Z"),
  "/zile-lucratoare-2030": new Date("2026-09-27T00:00:00.000Z"),
  "/fluturas-salariu": new Date("2026-09-24T00:00:00.000Z"),
  "/widget": new Date("2026-08-25T00:00:00.000Z"),
  "/date-salarii": new Date("2026-11-12T00:00:00.000Z"),
  "/noutati": new Date("2026-11-19T00:00:00.000Z"),
  "/despre": new Date("2026-11-19T00:00:00.000Z"),
  "/contact": new Date("2026-04-01T00:00:00.000Z"),
  "/politica-confidentialitate": new Date("2026-12-17T00:00:00.000Z"),
  "/cookies": new Date("2026-12-17T00:00:00.000Z"),
  "/termeni": new Date("2026-10-15T00:00:00.000Z"),
};

import { INS_GENERAT_LA } from "@/lib/ins-date";

export const MESERII_EDITORIAL_UPDATE = new Date("2026-11-19T00:00:00.000Z");
export const MESERII_LAST_MODIFIED = new Date(
  Math.max(new Date(INS_GENERAT_LA).getTime(), MESERII_EDITORIAL_UPDATE.getTime()),
);

export const JUDETE_EDITORIAL_UPDATE = new Date("2026-11-19T00:00:00.000Z");
export const JUDETE_LAST_MODIFIED = new Date(
  Math.max(new Date(INS_GENERAT_LA).getTime(), JUDETE_EDITORIAL_UPDATE.getTime()),
);

/** Valori brute indexate (net din brut) — aliniat cu sitemap + Ahrefs/GSC.
 *  Extins la 26 iulie 2026 pe baza GSC. Păstrăm numai valorile cu semnal real
 *  sau rol fiscal distinct, ca să evităm pagini subțiri și crawl-space infinit. */
export const CALCULATOR_BRUT_VALUES = [
  4050, 4325, 4400, 4500, 4582, 4600, 4700, 4800, 4900, 5000, 5200, 5500,
  5800, 6000, 6200, 6500, 6800, 7000, 7200, 7350, 7500, 8000, 8500, 9000,
  9500, 10000, 12000, 20000,
] as const;

/** Valori net indexate (brut din net) — doar cele cu semnal de căutare.
 *  2.574 lei este netul standard istoric al minimului de 4.050 lei din S1 2026. */
export const CALCULATOR_NET_VALUES = [
  2500, 2574, 2700, 3000, 3200, 3500, 4000, 4500, 5000, 5500, 6000, 7000,
] as const;

export function calculatorSlugBrut(v: number): string {
  return `calcul-salariu-net-${v}-brut`;
}

export function calculatorSlugNet(v: number): string {
  return `calcul-salariu-brut-${v}-net`;
}

/** Toate slug-urile calculator pentru pre-render (generateStaticParams). */
export function allCalculatorSlugs(): string[] {
  return [
    ...CALCULATOR_BRUT_VALUES.map(calculatorSlugBrut),
    ...CALCULATOR_NET_VALUES.map(calculatorSlugNet),
  ];
}
