// app/noutati/page.tsx
// Hub „Noutăți" — lista articolelor (blog personal). Din aici intri în fiecare articol.
// Stil aliniat cu restul site-ului (stone monocrom), dar format de listă ca pe site-urile de știri.

import type { Metadata } from "next";
import Link from "@/app/components/Link";
import Image from "next/image";
import { getAllArticles, formatDateRo } from "@/lib/noutati";
import { personSchema } from "@/lib/person";
import { ogPage, twPage } from "@/lib/seo";
import { TITLU_PAGINA, SPATIU_JOS, SPATIU_SECTIUNE, SPATIU_SUS, SUB_TITLU } from "@/app/components/ui";
import Reclama from "@/app/components/Reclama";

const NOUTATI_TITLU = "Noutăți despre salarii și taxe în România";
const NOUTATI_DESC =
  "Ghiduri și explicații pe înțelesul tuturor despre salarii, taxe, concedii, pensii și legislația muncii în România, actualizate în 2026.";

export const metadata: Metadata = {
  title: NOUTATI_TITLU,
  description: NOUTATI_DESC,
  alternates: { canonical: "https://salariile.ro/noutati" },
  openGraph: ogPage({ title: NOUTATI_TITLU, description: NOUTATI_DESC, path: "/noutati" }),
  twitter: twPage({ title: NOUTATI_TITLU, description: NOUTATI_DESC }),
};

export default function NoutatiPage() {
  const articles = getAllArticles();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
          { "@type": "ListItem", position: 2, name: "Noutăți", item: "https://salariile.ro/noutati" },
        ],
      },
      {
        "@type": "Blog",
        name: "Noutăți · salariile.ro",
        url: "https://salariile.ro/noutati",
        author: personSchema,
        blogPost: articles.map((a) => ({
          "@type": "BlogPosting",
          headline: a.title,
          datePublished: a.date,
          url: `https://salariile.ro/noutati/${a.slug}`,
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="bg-canvas">
        {/* HERO */}
        <section className="border-b border-stone-200 bg-canvas">
          <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${SPATIU_SUS} ${SPATIU_JOS}`}>
            <h1 className={TITLU_PAGINA}>Noutăți</h1>
            <p className={`${SUB_TITLU} max-w-prose text-base leading-normal tracking-[-0.01em] text-stone-600`}>
              Articole scrise pe înțelesul tuturor despre salarii, taxe, costul vieții și alte curiozități despre banii din România – pe măsură ce le descopăr și le înțeleg.
            </p>
          </div>
        </section>

        {/* LISTĂ */}
        <section className={SPATIU_SECTIUNE}>
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            {articles.length === 0 ? (
              <p className="text-base text-stone-600">Încă nu am publicat niciun articol. Revino curând.</p>
            ) : (
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {articles.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={`/noutati/${a.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-md border border-stone-200 bg-surface shadow-soft transition-colors hover:border-stone-300"
                    >
                      <div className="relative aspect-[3/2] w-full overflow-hidden bg-stone-100">
                        {a.hero ? (
                          <Image src={a.hero} alt={a.heroAlt || a.title} fill className="object-cover transition-transform duration-300 group-hover:scale-[1.02]" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
                        ) : (
                          <span className="absolute inset-0 flex items-center justify-center text-xs font-medium uppercase tracking-wide text-stone-600">Imagine articol</span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-stone-600">
                          {a.tip === "opinie" && (
                            <span className="rounded border border-stone-300 px-1.5 py-0.5 font-medium uppercase tracking-wide text-stone-700">Opinie</span>
                          )}
                          <span>{formatDateRo(a.date)} · {a.readingMin} min citire</span>
                        </div>
                        <h2 className="mb-2 text-lg font-bold leading-snug tracking-[-0.01em] text-stone-900 group-hover:text-stone-700">{a.title}</h2>
                        <p className="text-sm text-stone-600">{a.description}</p>
                        <span className="mt-4 text-sm font-medium text-stone-900 underline underline-offset-2">Citește →</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Reclama plasare="continut_jos" format="lat" className="mt-10" />
          </div>
        </section>
      </div>
    </>
  );
}
