import type { Metadata } from "next";
import {
  Breadcrumb,
  CardCompanion,
  Faq,
  H1,
  Lead,
  PaginiConexe,
  Repere,
  SEPARATOR_SECTIUNE,
  SPATIU_JOS,
  SPATIU_SUS,
  SUB_TITLU_SECTIUNE_CUTIE,
  TITLU_CARD,
  TITLU_SECTIUNE,
} from "@/app/components/ui";
import TabelArticol from "@/app/components/TabelArticol";
import FiltruVacantaSchi from "@/app/components/FiltruVacantaSchi";
import Reclama, { ReclamaIntreSectiuni, ReclamaMultiplex } from "@/app/components/Reclama";
import { ANI_SCOLARI, MODULE_2026_2027 } from "@/lib/vacante-scolare";
import { personSchema } from "@/lib/person";
import { ogPage, twPage, PAGE_LAST_MODIFIED } from "@/lib/seo";

const CALE = "/vacante-scolare-2026-2027";
const TITLU = "Vacanțe școlare 2026–2027: structura pe module și schi";
const DESC =
  "Structura anului școlar 2026–2027 (Ordin 3.194/2026): cele 5 module, toate vacanțele elevilor, vacanța de schi 2027 pe județe și datele examenelor.";

export const metadata: Metadata = {
  title: { absolute: TITLU },
  description: DESC,
  alternates: { canonical: `https://salariile.ro${CALE}` },
  openGraph: ogPage({ title: TITLU, description: DESC, path: CALE }),
  twitter: twPage({ title: TITLU, description: DESC }),
};

const AN_SCOLAR = ANI_SCOLARI[0];

const FAQ = [
  {
    q: "Când începe și când se termină vacanța de iarnă 2026–2027?",
    a: "Vacanța de iarnă începe miercuri, 23 decembrie 2026, și se încheie duminică, 10 ianuarie 2027 (19 zile). Elevii revin la cursuri luni, 11 ianuarie 2027, la începutul Modulului 3.",
  },
  {
    q: "Când este vacanța de schi în 2027 în București și în celelalte județe?",
    a: "În București și în alte 33 de județe (Grupa B), vacanța de schi este între 22 și 28 februarie 2027. În Bistrița-Năsăud, Cluj, Dolj și Suceava este între 15 și 21 februarie 2027, iar în Alba, Arad, Buzău și Caraș-Severin între 1 și 7 martie 2027.",
  },
  {
    q: "Când este vacanța de Paște (primăvară) în 2027?",
    a: "Vacanța de primăvară este între sâmbătă, 24 aprilie 2027, și marți, 4 mai 2027 (11 zile). Cuprinde 1 Mai, Paștele ortodox (duminică, 2 mai 2027) și a doua zi de Paște (luni, 3 mai 2027). Elevii revin la școală miercuri, 5 mai 2027.",
  },
  {
    q: "Când iau vacanța de vară clasele a VIII-a și a XII-a în 2027?",
    a: "Clasele a XII-a (zi), a XIII-a (seral și frecvență redusă) termină cursurile vineri, 4 iunie 2027 (34 de săptămâni). Clasa a VIII-a termină vineri, 11 iunie 2027 (35 de săptămâni). Restul elevilor termină pe 18 iunie 2027, iar liceele tehnologice și învățământul profesional pe 25 iunie 2027 (37 de săptămâni).",
  },
  {
    q: "Când au loc „Școala altfel” și „Săptămâna verde” în 2026–2027?",
    a: "Ambele programe se desfășoară în intervalul 7 septembrie 2026 – 23 aprilie 2027, în module diferite, pe durata a câte 5 zile lucrătoare consecutive, la alegerea fiecărei unități de învățământ. La filiera tehnologică și învățământul profesional se pot organiza activități de instruire practică.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
        { "@type": "ListItem", position: 2, name: "Zile libere 2027", item: "https://salariile.ro/zile-libere-2027" },
        { "@type": "ListItem", position: 3, name: "Vacanțe școlare 2026–2027", item: `https://salariile.ro${CALE}` },
      ],
    },
    {
      "@type": "Article",
      headline: TITLU,
      description: DESC,
      author: personSchema,
      publisher: {
        "@type": "Organization",
        name: "Salariile",
        logo: { "@type": "ImageObject", url: "https://salariile.ro/icon-512.png", width: 512, height: 512 },
      },
      image: { "@type": "ImageObject", url: "https://salariile.ro/og-image.png", width: 1200, height: 630 },
      mainEntityOfPage: `https://salariile.ro${CALE}`,
      datePublished: "2026-12-18",
      dateModified: PAGE_LAST_MODIFIED[CALE].toISOString().slice(0, 10),
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="bg-canvas">
        <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${SPATIU_SUS} ${SPATIU_JOS}`}>
          <Breadcrumb
            items={[
              { href: "/", label: "Acasă" },
              { href: "/zile-libere-2027", label: "Zile libere 2027" },
              { label: "Vacanțe școlare 2026–2027" },
            ]}
          />
          <H1>Vacanțe școlare și structura anului școlar 2026–2027</H1>
          <Lead>
            Cele 5 module de cursuri, toate vacanțele elevilor și repartizarea pe județe a vacanței de schi din
            februarie–martie 2027, conform Ordinului Ministerului Educației nr. 3.194/2026 (M. Of. nr. 126/16.02.2026).
          </Lead>

          {/* Grila 3+2 începe direct la marginea tabelului, exact ca pe /zile-libere-2027:
              fără <h2> duplicat deasupra tabelului, iar cardul din dreapta pornește de la
              exact aceeași înălțime (md:mt-6 potrivește my-6 al tabelului). */}
          <div className="md:grid md:grid-cols-5 md:gap-6">
            <div className="md:col-span-3">
              <TabelArticol>
                <thead>
                  <tr>
                    <th scope="col" className="whitespace-nowrap">Modul</th>
                    <th scope="col">Cursuri</th>
                    <th scope="col">Vacanță după modul</th>
                  </tr>
                </thead>
                <tbody>
                  {MODULE_2026_2027.map((m) => (
                    <tr key={m.modul}>
                      <th scope="row" className="whitespace-nowrap">{m.modul}</th>
                      <td>{m.cursuri}</td>
                      <td>
                        <strong className="font-semibold text-stone-900">{m.vacanta}</strong>
                        <span className="mt-0.5 block text-xs text-stone-600">{m.notaVacanta}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </TabelArticol>
            </div>

            <aside className="mt-6 md:col-span-2 md:self-start">
              <CardCompanion
                titlu="Repere rapide 2026–2027"
                nota="Anul școlar standard are 36 de săptămâni de cursuri (7 septembrie 2026 – 18 iunie 2027)."
              >
                <Repere
                  randuri={[
                    ["Vacanța de toamnă", "24 oct. – 1 nov. 2026"],
                    ["Vacanța de iarnă", "23 dec. – 10 ian. 2027"],
                    ["Vacanța de schi", "15 feb. – 7 mar. 2027"],
                    ["Vacanța de Paște", "24 apr. – 4 mai 2027"],
                    ["Vacanța de vară", "19 iun. – 5 sept. 2027"],
                    ["Clasa a XII-a / a VIII-a", "4 iun. / 11 iun. 2027"],
                  ]}
                />
              </CardCompanion>
            </aside>
          </div>

          <Reclama plasare="continut_sus" format="orizontal" className="mt-8" />

          {/* Secțiune pe toată lățimea paginii: Vacanța de schi 2027 pe județe */}
          <section className={SEPARATOR_SECTIUNE} aria-labelledby="vacanta-schi-2027">
            <h2 id="vacanta-schi-2027" className={`${SUB_TITLU_SECTIUNE_CUTIE} ${TITLU_SECTIUNE}`}>
              Vacanța de schi 2027 pe județe (15 februarie – 7 martie)
            </h2>
            <FiltruVacantaSchi />
          </section>

          {/* Secțiune pe toată lățimea paginii: două carduri echilibrate pentru excepții, programe și examene */}
          <section className={SEPARATOR_SECTIUNE} aria-labelledby="exceptii-examene-2027">
            <h2 id="exceptii-examene-2027" className={`${SUB_TITLU_SECTIUNE_CUTIE} ${TITLU_SECTIUNE}`}>
              Clase terminale, programe speciale și examene 2027
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="flex flex-col rounded-md border border-stone-200 bg-surface p-5 shadow-soft sm:p-6">
                <h3 className={TITLU_CARD}>Excepții la durata cursurilor și programe</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-stone-700">
                  {AN_SCOLAR.exceptii.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                  <li>
                    <strong className="font-semibold text-stone-900">„Școala altfel” și „Săptămâna verde”:</strong> câte
                    5 zile lucrătoare consecutive, în module diferite, între 7 septembrie 2026 și 23 aprilie 2027 (la
                    alegerea fiecărei școli).
                  </li>
                  <li>
                    <strong className="font-semibold text-stone-900">5 octombrie 2026 (Ziua Educației):</strong> nu se
                    organizează cursuri, ziua fiind dedicată activităților specifice.
                  </li>
                </ul>
              </div>

              <div className="flex flex-col rounded-md border border-stone-200 bg-surface p-5 shadow-soft sm:p-6">
                <h3 className={TITLU_CARD}>Examene naționale, Paște 2027 și surse oficiale</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-stone-700">
                  <li>
                    <strong className="font-semibold text-stone-900">Evaluarea Națională 2027 (clasa a VIII-a):</strong>{" "}
                    probele scrise au loc între 22 și 25 iunie 2027, iar rezultatele finale pe 7 iulie 2027.
                  </li>
                  <li>
                    <strong className="font-semibold text-stone-900">Bacalaureat 2027 (sesiunea iunie):</strong> probele
                    scrise încep pe 14 iunie 2027, după evaluarea competențelor din primăvară.
                  </li>
                  <li>
                    <strong className="font-semibold text-stone-900">Paștele în 2027:</strong> Paștele ortodox pică pe 2
                    mai 2027 (în vacanța de primăvară), iar Paștele catolic pe 28 martie 2027.
                  </li>
                  <li>
                    <strong className="font-semibold text-stone-900">Zile libere legale în timpul anului școlar:</strong>{" "}
                    30 noiembrie, 1 decembrie, 24 ianuarie, 1 mai, 1 iunie și a doua zi de Rusalii (21 iunie).
                  </li>
                </ul>
                <p className="mt-auto pt-4 text-xs text-stone-600">
                  Sursa oficială:{" "}
                  <a
                    href={AN_SCOLAR.sursa.url}
                    target="_blank"
                    rel="noopener"
                    className="font-medium text-stone-900 underline underline-offset-2 hover:text-stone-600"
                  >
                    {AN_SCOLAR.sursa.text}
                  </a>{" "}
                  și hotărârile inspectoratelor școlare județene / ISMB.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/zile-libere-2027", label: "Zile libere 2027", descriere: "Toate cele 17 sărbători legale, calendarul pe luni și punțile." },
          { href: "/zile-libere-2026", label: "Zile libere 2026", descriere: "Sărbătorile legale din prima parte a anului școlar (toamna 2026)." },
          { href: "/zile-lucratoare-2027", label: "Zile lucrătoare 2027", descriere: "Tabelul lunar de zile și ore lucrătoare pe 2027." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
