import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { Breadcrumb, CardCompanion, Faq, H1, Hero, Lead, PaginiConexe, Prose, Repere, Section } from "@/app/components/ui";
import TabelArticol from "@/app/components/TabelArticol";
import FiltruVacantaSchi from "@/app/components/FiltruVacantaSchi";
import Reclama, { ReclamaIntreSectiuni, ReclamaMultiplex } from "@/app/components/Reclama";
import { ANI_SCOLARI, MODULE_2026_2027, VACANTA_SCHI_2027 } from "@/lib/vacante-scolare";
import { personSchema } from "@/lib/person";
import { ogPage, twPage, PAGE_LAST_MODIFIED } from "@/lib/seo";

const CALE = "/vacante-scolare-2026-2027";
const TITLU = "Vacanțe școlare 2026–2027: structura pe module și schi";
const DESC =
  "Structura anului școlar 2026–2027 (Ordin 3.194/2026): cele 5 module, toate vacanțele elevilor și vacanța de schi 2027 pe județe (15 feb. – 7 mar.).";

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
    a: "Vacanța de iarnă începe miercuri, 23 decembrie 2026, și se încheie duminică, 10 ianuarie 2027. Elevii revin la cursuri luni, 11 ianuarie 2027 (începutul Modulului 3).",
  },
  {
    q: "Când este vacanța de schi în 2027 în București și în celelalte județe?",
    a: "În București și în alte 33 de județe (Grupa B), vacanța de schi este între 22 și 28 februarie 2027. În Cluj, Bistrița-Năsăud, Dolj și Suceava este între 15 și 21 februarie 2027, iar în Alba, Arad, Buzău și Caraș-Severin între 1 și 7 martie 2027.",
  },
  {
    q: "Când este vacanța de Paște (primăvară) în 2027?",
    a: "Vacanța de primăvară este între sâmbătă, 24 aprilie 2027, și marți, 4 mai 2027. Cuprinde atât 1 Mai (Ziua Muncii), cât și Paștele ortodox (duminică, 2 mai 2027) și a doua zi de Paște (luni, 3 mai 2027). Elevii se întorc la școală miercuri, 5 mai 2027.",
  },
  {
    q: "Când iau vacanța de vară clasele a VIII-a și a XII-a în 2027?",
    a: "Clasele a XII-a (zi), a XIII-a (seral/frecvență redusă) termină cursurile vineri, 4 iunie 2027 (34 de săptămâni). Clasa a VIII-a termină vineri, 11 iunie 2027 (35 de săptămâni). Restul elevilor termină pe 18 iunie 2027, iar liceele tehnologice și învățământul profesional pe 25 iunie 2027.",
  },
  {
    q: "Când au loc „Școala altfel” și „Săptămâna verde” în 2026–2027?",
    a: "Ambele programe se desfășoară în intervalul 7 septembrie 2026 – 23 aprilie 2027, în module diferite, pe durata a câte 5 zile lucrătoare consecutive, la alegerea fiecărei școli.",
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

      <Hero peGrila>
        <Breadcrumb
          items={[
            { href: "/", label: "Acasă" },
            { href: "/zile-libere-2027", label: "Zile libere 2027" },
            { label: "Vacanțe școlare 2026–2027" },
          ]}
        />
        <H1>Vacanțe școlare și structura anului școlar 2026–2027</H1>
        <Lead>
          Cele 5 module de cursuri, toate cele 5 vacanțe ale elevilor și repartizarea oficială pe județe a vacanței de
          schi din februarie–martie 2027, conform Ordinului Ministerului Educației nr. 3.194/2026.
        </Lead>
      </Hero>

      <Section
        companion={
          <CardCompanion
            titlu="Repere rapide 2026–2027"
            nota="Durata standard a anului școlar este de 36 de săptămâni de cursuri."
          >
            <Repere
              randuri={[
                ["Vacanța de iarnă", "23 dec. – 10 ian. 2027"],
                ["Vacanța de schi", "15 feb. – 7 mar. 2027"],
                ["Vacanța de Paște", "24 apr. – 4 mai 2027"],
                ["Vacanța de vară", "din 19 iunie 2027"],
                ["Clasa a XII-a / a VIII-a", "4 iun. / 11 iun. 2027"],
              ]}
            />
          </CardCompanion>
        }
      >
        <Prose>
          <h2>Structura anului școlar 2026–2027 pe module</h2>
          <TabelArticol>
            <thead>
              <tr>
                <th scope="col">Modul</th>
                <th scope="col">Cursuri</th>
                <th scope="col">Vacanță după modul</th>
              </tr>
            </thead>
            <tbody>
              {MODULE_2026_2027.map((m) => (
                <tr key={m.modul}>
                  <th scope="row">{m.modul}</th>
                  <td>{m.cursuri}</td>
                  <td>
                    <strong className="font-semibold text-stone-900">{m.vacanta}</strong>
                    <span className="mt-0.5 block text-xs text-stone-600">{m.notaVacanta}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </TabelArticol>

          <Reclama plasare="continut_sus" format="dreptunghi" className="my-6" />

          <h2>Vacanța de schi 2027 pe județe (15 februarie – 7 martie)</h2>
          <p>
            Fiecare inspectorat școlar județean (și ISMB pentru București) a ales una dintre cele trei săptămâni
            disponibile. Caută județul tău mai jos sau consultă cele trei grupe complete:
          </p>
          <FiltruVacantaSchi />

          <div className="my-5 space-y-3">
            {VACANTA_SCHI_2027.map((g) => (
              <div key={g.id} className="rounded-md border border-stone-200 bg-surface p-4 shadow-soft">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200 pb-2">
                  <h3 className="text-base font-bold text-stone-900">{g.perioada}</h3>
                  <span className="text-xs font-medium text-stone-600">
                    Grupa {g.id} · {g.judete.length} {g.judete.length === 1 ? "județ" : "județe / municipii"}
                  </span>
                </div>
                <p className="mt-2.5 mb-0 text-sm text-stone-700">{g.judete.join(", ")}.</p>
              </div>
            ))}
          </div>

          <h2>Excepții și legătura cu concediul părinților</h2>
          <ul>
            {AN_SCOLAR.exceptii.map((e) => (
              <li key={e}>{e}</li>
            ))}
            <li>
              <strong>„Școala altfel” și „Săptămâna verde”:</strong> câte 5 zile lucrătoare consecutive, în module
              diferite, în perioada 7 septembrie 2026 – 23 aprilie 2027.
            </li>
          </ul>
          <p>
            Dacă planifici concediul de odihnă în jurul vacanțelor copiilor, vezi cum se leagă cu sărbătorile legale în{" "}
            <Link href="/zile-libere-2027">calendarul zilelor libere 2027</Link> și descarcă direct un{" "}
            <Link href="/model-cerere-concediu">model de cerere de concediu (PDF/Word)</Link>.
          </p>
          <p className="source-note">
            Sursa:{" "}
            <a href={AN_SCOLAR.sursa.url} target="_blank" rel="noopener">
              {AN_SCOLAR.sursa.text}
            </a>{" "}
            și centralizarea deciziilor inspectoratelor școlare județene / ISMB.
          </p>
        </Prose>
      </Section>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/zile-libere-2027", label: "Zile libere 2027", descriere: "Toate cele 17 sărbători legale, punțile și minivacanțele." },
          { href: "/zile-lucratoare-2027", label: "Zile lucrătoare 2027", descriere: "Tabelul lunar de zile și ore lucrătoare pe 2027." },
          { href: "/model-cerere-concediu", label: "Model cerere concediu", descriere: "Copiază textul pentru Word sau descarcă PDF gata de semnat." },
          { href: "/calculator-concediu-odihna", label: "Calculator concediu de odihnă", descriere: "Cât primești în luna în care îți iei concediu." },
          { href: "/calculator-salariu-invatamant", label: "Calculator salarii învățământ", descriere: "Grila de salarizare a profesorilor și cadrelor didactice." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
