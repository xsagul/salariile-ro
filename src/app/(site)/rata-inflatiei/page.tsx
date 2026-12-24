// app/rata-inflatiei/page.tsx
// Rata inflației în România: anul curent, fiecare an din serie și ultimele luni.
//
// Mutată de pe calculatorulinflatiei.ro pe 17 noiembrie 2026. Acolo existau o
// pagină pe an (36) și una pe lună (48), cu câteva clicuri pe lună în total
// (Search Console, 90 de zile). Aici sunt o singură pagină: fiecare an are rândul
// lui în tabel, cu ancoră (#an-2024), iar paginile vechi trimit aici cu 301.
// Paginile pe variante (an, lună) sunt conținut subțire pentru Google; un tabel
// complet răspunde la aceleași căutări dintr-un loc cu autoritate.

import type { Metadata } from "next";
import TabelArticol, { DOAR_INGUST, DOAR_LAT, Lat } from "@/app/components/TabelArticol";
import Reclama, { ReclamaIntreSectiuni, ReclamaMultiplex } from "@/app/components/Reclama";
import { Breadcrumb, CardCompanion, Faq, H1, Hero, Lead, PaginiConexe, Repere, Section } from "@/app/components/ui";
import { personSchema } from "@/lib/person";
import { ogPage, twPage } from "@/lib/seo";
import {
  aniIntregi,
  etichetaLuna,
  factorPreturi,
  inflatieAnuala,
  inflatieMedieAnuala,
  lunileAnului,
  numeLuna,
  PRIMA_LUNA,
  SURSA,
  ULTIMA_LUNA,
} from "@/lib/inflatie";

const nr = (n: number, z = 1) => n.toLocaleString("ro-RO", { minimumFractionDigits: z, maximumFractionDigits: z });
const semn = (n: number, z = 2) => `${n > 0 ? "+" : ""}${nr(n, z)}%`;

const CALE = "/rata-inflatiei";
const ACTUALIZAT = etichetaLuna(ULTIMA_LUNA);
// „oct.”, „mai”: în tabele, luna întreagă ar lăți rândul peste ecranul telefonului.
const lunaScurta = (luna: number) => (luna === 5 ? "mai" : `${numeLuna(luna).slice(0, luna === 9 ? 4 : 3)}.`);
const ANUALA = inflatieAnuala(ULTIMA_LUNA.an, ULTIMA_LUNA.luna);
const DE_LA_INCEPUT = (factorPreturi({ an: ULTIMA_LUNA.an - 1, luna: 12 }, ULTIMA_LUNA) - 1) * 100;

const TITLU = `Rata inflației în România ${ULTIMA_LUNA.an}, pe ani și pe luni`;
const DESC = `Rata anuală a inflației în ${ACTUALIZAT}: ${ANUALA !== null ? nr(ANUALA) : "—"}%. Evoluția inflației pe fiecare an din 1992 și lună de lună, din datele oficiale INS.`;

export const metadata: Metadata = {
  title: { absolute: TITLU },
  description: DESC,
  alternates: { canonical: `https://salariile.ro${CALE}` },
  openGraph: ogPage({ title: TITLU, description: DESC, path: CALE }),
  twitter: twPage({ title: TITLU, description: DESC }),
};

// Anii, cel mai nou primul. Anul în curs are rândul lui, cu ultima lună în loc de decembrie.
const ANI = aniIntregi()
  .filter((an) => an > PRIMA_LUNA.an)
  .reverse()
  .map((an) => ({ an, decembrie: inflatieAnuala(an, 12), medie: inflatieMedieAnuala(an) }));

// Ultimele 24 de luni, cea mai nouă prima.
const LUNI = [...lunileAnului(ULTIMA_LUNA.an - 1), ...lunileAnului(ULTIMA_LUNA.an)].reverse().slice(0, 24);

const REPERE = [
  ["Rata anuală", ANUALA !== null ? `${nr(ANUALA)}%` : "—"],
  ["De la începutul anului", `${nr(DE_LA_INCEPUT)}%`],
  ["Ultima lună publicată", ACTUALIZAT],
] as const;

const FAQ = [
  {
    q: "Ce înseamnă rata anuală a inflației?",
    a: `Cu cât sunt mai mari prețurile dintr-o lună față de aceeași lună de anul trecut. În ${ACTUALIZAT}, prețurile de consum erau cu ${ANUALA !== null ? nr(ANUALA) : "—"}% mai mari decât cu un an înainte.`,
  },
  {
    q: "Care e diferența dintre inflația din decembrie și media anuală?",
    a: "Decembrie față de decembrie arată cât au crescut prețurile pe parcursul anului. Media anuală compară nivelul mediu al prețurilor dintr-un an cu cel din anul precedent. Un an care începe cu scumpiri mari și se liniștește are media peste cifra din decembrie.",
  },
  {
    q: "Când publică INS rata inflației?",
    a: "În comunicatul de presă din jurul datei de 12 a fiecărei luni, pentru luna precedentă. Tabelele de aici se actualizează din comunicat.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
        { "@type": "ListItem", position: 2, name: "Rata inflației", item: `https://salariile.ro${CALE}` },
      ],
    },
    {
      "@type": "Dataset",
      name: "Indicele prețurilor de consum în România, serie lunară",
      description: `Lanțul lunar al indicelui prețurilor de consum, din ${etichetaLuna(PRIMA_LUNA)} până în ${ACTUALIZAT}.`,
      url: `https://salariile.ro${CALE}`,
      license: "https://data.gov.ro/base/images/logoinst/OGL-ROU-1.0.pdf",
      creator: { "@type": "GovernmentOrganization", name: SURSA.institutie },
      isBasedOn: SURSA.url,
      temporalCoverage: `${PRIMA_LUNA.an}-01/${ULTIMA_LUNA.an}-${String(ULTIMA_LUNA.luna).padStart(2, "0")}`,
      distribution: [
        { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: "https://salariile.ro/date/ipc-lunar.csv" },
        { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: "https://salariile.ro/date/ipc-lunar.json" },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    personSchema,
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Hero>
        <Breadcrumb items={[{ href: "/", label: "Acasă" }, { label: "Rata inflației" }]} />
        <H1>Rata inflației în România</H1>
        <Lead>
          În {ACTUALIZAT}, prețurile de consum erau cu {ANUALA !== null ? nr(ANUALA) : "—"}% mai mari decât cu un an
          înainte. Mai jos, inflația în fiecare an și ultimele luni, din datele INS.
        </Lead>
      </Hero>

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
        <Reclama plasare="continut_sus" format="orizontal" />
      </div>

      <Section
        noTopBorder
        companion={
          <CardCompanion titlu={`Inflația în ${ACTUALIZAT}`} nota="Din comunicatul lunar al INS.">
            <Repere randuri={REPERE} />
          </CardCompanion>
        }
      >
        <h2>Cum se citește rata inflației</h2>
        <p>
          Prima coloană din tabelul anual compară decembrie cu decembrie, felul în care se anunță de obicei inflația unui
          an. A doua coloană compară media prețurilor din an cu media anului dinainte. Pentru {ULTIMA_LUNA.an}, rândul
          arată rata anuală a ultimei luni publicate; anul se închide cu cifra din decembrie.
        </p>
        <p>
          În tabelul lunar, indicele arată cât la sută din prețul lunii precedente reprezintă prețul lunii curente
          (peste 100 înseamnă scumpire, sub 100 ieftinire).
        </p>
      </Section>

      <Section wide>
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2>Inflația pe ani (din 1992)</h2>
            <TabelArticol numeric>
              <thead>
                <tr>
                  <th>Anul</th>
                  <th>Dec. vs dec.</th>
                  <th>Media anuală</th>
                </tr>
              </thead>
              <tbody>
                <tr id={`an-${ULTIMA_LUNA.an}`}>
                  <th scope="row">{ULTIMA_LUNA.an}</th>
                  <td>{ANUALA !== null ? `${nr(ANUALA)}% (${lunaScurta(ULTIMA_LUNA.luna)})` : "—"}</td>
                  <td>—</td>
                </tr>
                {ANI.map(({ an, decembrie, medie }) => (
                  <tr key={an} id={`an-${an}`}>
                    <th scope="row">{an}</th>
                    <td>{decembrie !== null ? `${nr(decembrie)}%` : "—"}</td>
                    <td>{medie !== null ? `${nr(medie)}%` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </TabelArticol>
          </div>

          <div>
            <h2 id="lunar">Lună de lună (ultimele 24 de luni)</h2>
            <TabelArticol numeric>
              <thead>
                <tr>
                  <th>Luna</th>
                  <th className={DOAR_LAT}>Indice</th>
                  <th>Lunar</th>
                  <th>Anual</th>
                </tr>
              </thead>
              <tbody>
                {LUNI.map((l) => (
                  <tr key={`${l.an}-${l.luna}`}>
                    <th scope="row"><Lat>{etichetaLuna(l)}</Lat><span className={DOAR_INGUST}>{lunaScurta(l.luna)} {l.an}</span></th>
                    <td className={DOAR_LAT}>{nr(l.indice, 2)}</td>
                    <td>{semn(l.indice - 100)}</td>
                    <td>{l.anLaAn !== null ? `${nr(l.anLaAn)}%` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </TabelArticol>
          </div>
        </div>

        <h2 id="date">Datele, descărcabile</h2>
        <p>
          Seria lunară completă, din {etichetaLuna(PRIMA_LUNA)}, pe total și pe mărfuri alimentare, nealimentare și servicii:{" "}
          <a href="/date/ipc-lunar.csv">CSV</a> (se deschide în Excel) și <a href="/date/ipc-lunar.json">JSON</a>. Datele se
          reutilizează conform licenței {SURSA.licenta}, cu indicarea sursei.
        </p>

        <p className="source-note">
          Sursa: {SURSA.institutie},{" "}
          <a href={SURSA.url} target="_blank" rel="noopener">
            TEMPO-Online, matricea {SURSA.matrice}
          </a>
          , și comunicatul lunar „Indicele prețurilor de consum”.
        </p>
      </Section>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/calculator-inflatie", label: "Calculator inflație", descriere: "Cât valorează o sumă din trecut, azi." },
          { href: "/salariu-mediu", label: "Salariul mediu", descriere: "Ultimul câștig salarial mediu publicat de INS." },
          { href: "/", label: "Calculator salariu net", descriere: "Brut în net pentru orice salariu." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
