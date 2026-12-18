// app/noutati/[slug]/page.tsx
// Șablonul UNIC de pagină de articol. Conținutul vine din content/noutati/<slug>.md.
// Adaugi un articol nou = adaugi un fișier .md. Nicio pagină nu se hardcodează.

import type { Metadata } from "next";
import Link from "@/app/components/Link";
import Image from "next/image";
import { notFound } from "next/navigation";
import Reclama, { ReclamaInArticol } from "@/app/components/Reclama";
import { getArticle, getAllSlugs, getAllArticles, formatDateRo } from "@/lib/noutati";
import { personSchema } from "@/lib/person";
import { NUME_SITE, OG_IMAGE } from "@/lib/seo";
import { SHARE_INALTIME, SHARE_LATIME, caleShare } from "@/lib/image-loader";
import { Prose, TITLU_CARD, TITLU_PAGINA, SPATIU_JOS, SPATIU_SUS, SUB_BREADCRUMB, SUB_TITLU, SEPARATOR_SECTIUNE, SUB_TITLU_SECTIUNE_CUTIE } from "@/app/components/ui";

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return {};
  const url = `https://salariile.ro/noutati/${a.slug}`;
  // Imaginea de share: hero-ul articolului dacă există, altfel imaginea de brand.
  // Hero-ul pleacă în JPG, cu dimensiuni: Facebook nu arăta WebP-ul în previzualizare.
  const image = a.hero
    ? { url: caleShare(a.hero), width: SHARE_LATIME, height: SHARE_INALTIME, type: "image/jpeg", alt: a.heroAlt ?? a.title }
    : OG_IMAGE.url;
  return {
    title: a.title,
    description: a.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "ro_RO",
      siteName: NUME_SITE,
      title: a.title,
      description: a.description,
      url,
      publishedTime: a.date,
      modifiedTime: a.updated ?? a.date,
      authors: ["https://salariile.ro/despre"],
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: a.title,
      description: a.description,
      images: [image],
    },
  };
}

const ARTICOLE_CONEXE: Record<string, string[]> = {
  "indexarea-salariului-inflatie-2026": ["cosul-minim-de-consum", "salariu-peste-minim-1-iulie-2026", "cum-citesti-fluturasul-de-salariu"],
  "tichete-de-masa-2026": ["prima-de-craciun-2026", "cum-citesti-fluturasul-de-salariu", "concediu-medical-2026"],
  "concediu-medical-2026": ["cum-citesti-fluturasul-de-salariu", "tichete-de-masa-2026", "salariu-peste-minim-1-iulie-2026"],
  "cum-citesti-fluturasul-de-salariu": ["tichete-de-masa-2026", "concediu-medical-2026", "salariu-peste-minim-1-iulie-2026"],
  "salariul-minim-1-iulie-2026": ["salariu-peste-minim-1-iulie-2026", "salariul-minim-romania-vs-uniunea-europeana-2026", "cosul-minim-de-consum"],
  "salariu-peste-minim-1-iulie-2026": ["salariul-minim-1-iulie-2026", "indexarea-salariului-inflatie-2026", "tichete-de-masa-2026"],
  "salariul-minim-romania-vs-uniunea-europeana-2026": ["salariul-minim-1-iulie-2026", "cosul-minim-de-consum", "salariu-peste-minim-1-iulie-2026"],
  "cosul-minim-de-consum": ["indexarea-salariului-inflatie-2026", "salariul-minim-romania-vs-uniunea-europeana-2026", "legea-salarizarii-2026"],
  "legea-salarizarii-2026": ["transparenta-salariala-2026", "tineri-neet-romania-2026", "salariul-minim-1-iulie-2026"],
  "transparenta-salariala-2026": ["legea-salarizarii-2026", "tineri-neet-romania-2026", "cum-citesti-fluturasul-de-salariu"],
  "tineri-neet-romania-2026": ["transparenta-salariala-2026", "cosul-minim-de-consum", "legea-salarizarii-2026"],
  "zile-libere-ramase-2026-minivacante": ["salariul-minim-1-iulie-2026", "cum-citesti-fluturasul-de-salariu", "tichete-de-masa-2026"],
  "pfa-sau-srl-2026": ["salariu-peste-minim-1-iulie-2026", "cum-citesti-fluturasul-de-salariu", "transparenta-salariala-2026"],
  "prima-de-craciun-2026": ["tichete-de-masa-2026", "brut-peste-minim-net-mai-mic", "cum-citesti-fluturasul-de-salariu"],
  "reges-online": ["munca-fara-contract", "cum-citesti-fluturasul-de-salariu", "concediu-medical-2026"],
  "munca-fara-contract": ["reges-online", "salariu-part-time-4-ore-2026", "cum-citesti-fluturasul-de-salariu"],
  "brut-peste-minim-net-mai-mic": ["salariu-peste-minim-1-iulie-2026", "salariul-minim-1-iulie-2026", "cum-citesti-fluturasul-de-salariu"],
  "impozit-salariu-2026": ["cum-citesti-fluturasul-de-salariu", "taxarea-muncii-ue", "salariul-minim-1-iulie-2026"],
  "interval-salarial-brut-net": ["transparenta-salariala-2026", "cum-citesti-fluturasul-de-salariu", "salariu-1000-euro-net"],
  "locuri-de-munca-anofm-18-noiembrie-2026": ["tineri-neet-romania-2026", "salariul-minim-2027", "interval-salarial-brut-net"],
  "salariu-1000-euro-net": ["impozit-salariu-2026", "interval-salarial-brut-net", "taxarea-muncii-ue"],
  "salariul-minim-2027": ["salariul-minim-1-iulie-2026", "salariu-peste-minim-1-iulie-2026", "cosul-minim-de-consum"],
  "salariu-part-time-4-ore-2026": ["suprataxare-part-time", "munca-fara-contract", "salariul-minim-1-iulie-2026"],
  "suprataxare-part-time": ["salariu-part-time-4-ore-2026", "munca-fara-contract", "impozit-salariu-2026"],
  "taxarea-muncii-ue": ["salariul-minim-romania-vs-uniunea-europeana-2026", "impozit-salariu-2026", "salariu-1000-euro-net"],
};

function articoleConexePentru(slug: string) {
  const preferate = ARTICOLE_CONEXE[slug] ?? [];
  const toate = getAllArticles();
  const indexate = new Map(toate.map((art) => [art.slug, art]));
  const gasite = preferate
    .map((s) => indexate.get(s))
    .filter((art): art is NonNullable<typeof art> => Boolean(art));

  if (gasite.length >= 3) return gasite.slice(0, 3);
  const restul = toate.filter((x) => x.slug !== slug && !preferate.includes(x.slug));
  return [...gasite, ...restul].slice(0, 3);
}

// Reclama din corpul articolului stă înaintea celui de-al doilea subtitlu: după ce cititorul a
// primit răspunsul de sus, nu înaintea lui. Un articol cu un singur subtitlu nu o primește.
function imparteLaAlDoileaSubtitlu(html: string): [string, string] {
  const primul = html.indexOf("<h2");
  const alDoilea = primul === -1 ? -1 : html.indexOf("<h2", primul + 3);
  return alDoilea === -1 ? [html, ""] : [html.slice(0, alDoilea), html.slice(alDoilea)];
}

export default async function ArticolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();

  // Articole conexe tematice: conectare editorială relevantă pe clustere, nu doar data publicării.
  const related = articoleConexePentru(a.slug);
  const [inceputArticol, restArticol] = imparteLaAlDoileaSubtitlu(a.html);

  const url = `https://salariile.ro/noutati/${a.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
          { "@type": "ListItem", position: 2, name: "Noutăți", item: "https://salariile.ro/noutati" },
          { "@type": "ListItem", position: 3, name: a.title, item: url },
        ],
      },
      {
        "@type": "BlogPosting",
        headline: a.title,
        description: a.description,
        datePublished: a.date,
        dateModified: a.updated ?? a.date,
        url,
        mainEntityOfPage: url,
        ...(a.hero ? { image: `https://salariile.ro${a.hero}` } : {}),
        // Distincția opinie/referință, citibilă și de mașină, nu doar de om.
        ...(a.tip === "opinie" ? { genre: "Opinie" } : {}),
        author: personSchema,
        publisher: { "@type": "Organization", name: "salariile.ro", url: "https://salariile.ro" },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article className="bg-canvas">
        <div className={`mx-auto max-w-3xl px-4 sm:px-6 ${SPATIU_SUS} ${SPATIU_JOS}`}>
          {/* Antet articol */}
          <nav className={`${SUB_BREADCRUMB} flex flex-wrap gap-2 text-xs text-stone-600`} aria-label="Breadcrumb">
            <Link href="/noutati" className="hover:text-stone-700">Noutăți</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-stone-600">Articol</span>
          </nav>

          {/* Marcarea opiniei nu e decor: restul site-ului sunt texte factuale
              pe baza cărora oamenii iau decizii cu bani. Cine intră din Google
              trebuie să vadă din prima că aici autorul susține o poziție. */}
          {a.tip === "opinie" && (
            <p className="mb-3 inline-flex items-center rounded border border-stone-300 bg-surface px-2 py-1 text-xs font-medium uppercase tracking-wide text-stone-700">
              Opinie
            </p>
          )}
          <div className={`${SUB_BREADCRUMB} text-xs uppercase tracking-wide text-stone-600`}>
            {formatDateRo(a.date)}
            {a.updated && <> · Actualizat {formatDateRo(a.updated)}</>}
            {" "}· {a.readingMin} min citire
          </div>
          <h1 className={TITLU_PAGINA}>{a.title}</h1>
          {a.description && (
            <p className={`${SUB_TITLU} max-w-prose text-base leading-normal tracking-[-0.01em] text-stone-600`}>{a.description}</p>
          )}

          {/* Imagine principală */}
          <div className="relative mt-6 aspect-[3/2] w-full overflow-hidden rounded-md border border-stone-200 bg-stone-100">
            {a.hero ? (
              <Image src={a.hero} alt={a.heroAlt || a.title} fill priority className="object-cover" sizes="(max-width: 768px) 100vw, 768px" />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center text-xs font-medium uppercase tracking-wide text-stone-600">Imagine articol</span>
            )}
          </div>

          {/* Corp articol */}
          <Prose className="mt-8">
            <div dangerouslySetInnerHTML={{ __html: inceputArticol }} />
            {restArticol && <ReclamaInArticol className="my-8" />}
            {restArticol && <div dangerouslySetInnerHTML={{ __html: restArticol }} />}
          </Prose>

          <Reclama plasare="continut_jos" format="dreptunghi" className="mt-10" />

          {/* Articole conexe — funnel intern, ține cititorul în cluster */}
          {related.length > 0 && (
            <aside className={SEPARATOR_SECTIUNE} aria-label="Articole conexe">
              <h2 className={`${SUB_TITLU_SECTIUNE_CUTIE} ${TITLU_CARD}`}>Citește și</h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`/noutati/${r.slug}`}
                      className="group flex h-full gap-4 overflow-hidden rounded-md border border-stone-200 bg-surface p-3 shadow-soft transition-colors hover:border-stone-300"
                    >
                      <div className="relative aspect-square w-20 flex-shrink-0 overflow-hidden rounded bg-stone-100">
                        {r.hero ? (
                          <Image src={r.hero} alt={r.heroAlt || r.title} fill className="object-cover" sizes="80px" />
                        ) : null}
                      </div>
                      <div className="flex min-w-0 flex-col">
                        <div className="mb-1 text-xs text-stone-600">{formatDateRo(r.date)} · {r.readingMin} min citire</div>
                        <h3 className="text-sm font-bold leading-snug tracking-[-0.01em] text-stone-900 group-hover:text-stone-700">{r.title}</h3>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          )}

          <Reclama plasare="multiplex" format="multiplex" className="mt-10" />

          {/* Subsol */}
          <div className="mt-10 border-t border-stone-200 pt-6">
            <p className="text-sm text-stone-600">
              Scris de <Link href="/despre" className="font-medium text-stone-900 underline underline-offset-2 hover:text-stone-600">Sorin</Link>.
              {" "}
              <Link href="/noutati" className="font-medium text-stone-900 underline underline-offset-2 hover:text-stone-600">← Toate articolele</Link>
            </p>
          </div>
        </div>
      </article>
    </>
  );
}
