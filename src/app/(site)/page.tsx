// src/app/page.tsx
import type { Metadata } from "next";
import Link from "@/app/components/Link";
import CalculatorSalariu from "@/app/components/CalculatorSalariu";
import Reclama from "@/app/components/Reclama";
import TabelArticol from "@/app/components/TabelArticol";
import { Formula, TITLU_SECTIUNE, SPATIU_SECTIUNE, SPATIU_PARAGRAF, SUB_TITLU_SECTIUNE, LISTA_FAQ, LISTA_CARD, SPATIU_TEXT_CARD } from "@/app/components/ui";
import { personSchema } from "@/lib/person";
import { calculatorSlugBrut, PAGE_LAST_MODIFIED } from "@/lib/seo";
import { brutDinNetStandard, calculStandard, SALARIU_MINIM } from "@/lib/fiscal";

const lei = (n: number) => new Intl.NumberFormat("ro-RO").format(n);

// Cifrele din text se calculează din motorul fiscal,
// ca să nu rămână în urmă la următoarea schimbare de reguli.
const PLAFON_DEDUCERE = SALARIU_MINIM + 2000;

// Metadata proprie homepage-ului (suprascrie default-ul global din layout, fără
// să atingă celelalte pagini). Țintește termenul cu cel mai mare volum din nișă,
// „calculator salariu net" (90.500/lună în snapshotul DataForSEO din 2026-07-15),
// plus head terms „salariu brut" / „brut în net".
export const metadata: Metadata = {
  title: {
    absolute: "Calculator salariu net 2027 - Brut în net și invers",
  },
  // Descrierea aleasă de proprietar. Pe 26 septembrie 2026 Google o înlocuia cu
  // eticheta formulei, rândurile CAS/CASS și linkul spre pagina engleză; acelea
  // au acum data-nosnippet, descrierea rămâne.
  description:
    "Calculează salariul net din brut sau brutul din net pentru 2027. Vezi taxele plătite de angajat și angajator în România.",
  alternates: {
    canonical: "https://salariile.ro",
    languages: {
      ro: "https://salariile.ro",
      en: "https://salariile.ro/en/salary-calculator",
      "x-default": "https://salariile.ro",
    },
  },
};

// Întrebările la care corpul paginii nu răspunde deja. Aceleași texte intră și
// în schema FAQPage, deci fiecare răspuns trebuie să se înțeleagă singur.
// Întrebarea despre salariul minim a fost scoasă (19 nov. 2026): canibaliza
// /salariu-minim în GSC (6.900+ impresii pe poziția 8,6), iar deducerea personală
// era deja explicată în cardul lateral de deasupra.
const faqData = [
  {
    q: "În contract se trece salariul brut sau net?",
    a: "Brutul. Contractul de muncă, statul de plată și declarațiile către ANAF pornesc toate de la brut, iar netul rezultă din el după taxe. Când negociezi, întreabă mereu dacă suma discutată e brută sau netă: netul e doar cam 60% din brut.",
  },
  {
    q: "Salariul de bază e același lucru cu salariul brut?",
    a: "Nu întotdeauna. Salariul de bază e partea fixă din contract. Brutul unei luni poate fi mai mare, pentru că include și sporurile, orele suplimentare sau primele din luna respectivă.",
  },
  {
    q: "Ce înseamnă avans și lichidare?",
    a: "Sunt două tranșe ale aceluiași salariu. Avansul se plătește la jumătatea lunii, lichidarea e restul, după ce se scad avansul și reținerile. Adunate, dau netul lunii.",
  },
  {
    q: "Cum se taxează tichetele de masă?",
    a: "Tichetul ajunge întreg pe card, dar pe valoarea lui se plătesc CASS și impozit, care se opresc din salariul în bani. De aceea, cu tichete, suma din cont iese puțin mai mică decât netul fără ele. Pensia (CAS) nu se plătește pe tichete.",
  },
  {
    q: "Mai există scutirea de impozit în IT și construcții?",
    a: "Nu. Scutirile pentru IT, construcții, agricultură și industria alimentară au dispărut din ianuarie 2025. Acum salariile din aceste domenii se taxează la fel ca oricare altele.",
  },
];

const homepageJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://salariile.ro/#organization",
      name: "Salariile",
      alternateName: "Salariile.ro",
      url: "https://salariile.ro",
      logo: {
        "@type": "ImageObject",
        url: "https://salariile.ro/icon-512.png",
        width: 512,
        height: 512,
      },
      founder: { "@id": "https://salariile.ro/#person" },
    },
    personSchema,
    {
      "@type": "WebSite",
      "@id": "https://salariile.ro/#website",
      url: "https://salariile.ro/",
      // Numele mărcii afișat de Google deasupra URL-ului. Trebuie să coincidă
      // cu og:site_name și cu sufixul titlurilor (NUME_SITE din src/lib/seo.ts).
      name: "Salariile",
      alternateName: ["salariile.ro", "Salariile.ro"],
      inLanguage: "ro-RO",
      publisher: { "@id": "https://salariile.ro/#organization" },
    },
    {
      "@type": "WebPage",
      "@id": "https://salariile.ro/#webpage",
      url: "https://salariile.ro/",
      name: "Calculator salariu net 2027: brut în net",
      inLanguage: "ro",
      // Aceeași dată ca lastModified din sitemap și ca „Ultima actualizare" vizibilă —
      // consistența între bylineDate / sitemap / schema e un semnal de încredere.
      dateModified: PAGE_LAST_MODIFIED["/"].toISOString().slice(0, 10),
      isPartOf: { "@id": "https://salariile.ro/#website" },
      publisher: { "@id": "https://salariile.ro/#organization" },
    },
    {
      "@type": "WebApplication",
      "@id": "https://salariile.ro/#calculator",
      name: "Calculator Salariu Net România",
      url: "https://salariile.ro/",
      description:
        "Calculator salariu net din brut pentru România. Actualizat conform legislației fiscale în vigoare: HG 146/2026, OUG 89/2025, OUG 54/2026.",
      applicationCategory: "FinanceApplication",
      operatingSystem: "All",
      // isAccessibleForFree în loc de offers – evităm cerința Google pentru
      // aggregateRating/review pe SoftwareApplication cu offers (Semrush flag).
      // Spec Schema.org: isAccessibleForFree=true semnalează clar că e gratuit
      // fără să declanșeze validarea de "produs comercial".
      isAccessibleForFree: true,
      publisher: { "@id": "https://salariile.ro/#organization" },
      featureList: [
        "Calcul net din brut",
        "Calcul brut din net",
        "Deducere personală automată",
        "Facilitate salariu minim (OUG 89/2025, OUG 54/2026)",
        "Cost total angajator (CAM 2,25%)",
        "Tichete de masă",
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: faqData.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.a,
        },
      })),
    },
  ],
};

// Calculul invers, net → brut: 24% din calculele de salariu. Stă pe homepage, nu pe o
// pagină proprie: homepage-ul e deja pe 2–4 la „calculator salariu brut”, iar o adresă
// nouă i-ar împărți traficul (semnalat de proprietar, 24 decembrie 2026).
const NET_IN_BRUT = [3000, 3500, 4000, 4500, 5000, 6000, 8000, 10000].map((net) => {
  const brut = brutDinNetStandard(net);
  const rez = calculStandard(brut);
  if (!rez || rez.netBani !== net) throw new Error(`Calcul invers invalid pentru ${net} lei net.`);
  return { net, brut, cost: rez.costTotal };
});
// Peste acest net nu mai există deducere personală, deci netul e mereu 58,5% din brut.
const PRAG_NET = calculStandard(PLAFON_DEDUCERE)!.netBani;
const EXEMPLU_NET = NET_IN_BRUT.find((x) => x.net === 4500)!;

const calculeBrutPopulare = [4325, 5000, 7000, 10000, 20000] as const;
const paragraf = `${SPATIU_PARAGRAF} text-base leading-normal tracking-[-0.01em] text-stone-600 last:mb-0`;


export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageJsonLd) }}
      />

      <div className="bg-canvas">
        <CalculatorSalariu cuPerioada dataBuild={new Date().toISOString()} />

        {/* ── Zonă de articol: trei rânduri, fiecare cu conținut (stânga,
            col-span-3, aliniat la grila calculatorului) + companion (dreapta,
            col-span-2) de aceeași înălțime prin grid-stretch. Fără sticky —
            totul scrollează împreună. Pe mobil se stivuiește. ── */}
        <section className={`rule-t ${SPATIU_SECTIUNE}`}>
          <div className="mx-auto max-w-6xl space-y-8 px-4 sm:space-y-9 sm:px-6">

            {/* Reclama de sub calculator: după rezultat și detalii, dincolo de linia
                secțiunii, niciodată în calculator (src/lib/reclame.ts). */}
            <Reclama plasare="calculator" format="orizontal" />

            {/* Rândul 1 – explicația și formula */}
            <div className="md:grid md:grid-cols-5 md:gap-6">
              <div className="md:col-span-3 [&_a]:font-medium [&_a]:text-stone-900 [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-stone-600 [&_strong]:font-semibold [&_strong]:text-stone-900">
                <h2 className={`${SUB_TITLU_SECTIUNE} ${TITLU_SECTIUNE}`}>Cum se calculează salariul net</h2>
                <div className="max-w-prose">
                  <p className={paragraf}>
                    Înainte să-ți intre banii în cont, firma oprește din brut trei taxe și le trimite la stat:
                    contribuția la pensie, cea pentru sănătate și impozitul. Primele două se calculează din brut,
                    impozitul din ce rămâne după ele.
                  </p>

                  {/* data-nosnippet: rândurile formulei, lipite, nu se citesc
                      ca descriere în rezultatele Google. */}
                  <div data-nosnippet>
                    <Formula
                      eticheta="Formula salariului net"
                      randuri={[
                        "CAS     = brut × 25%",
                        "CASS    = brut × 10%",
                        "Impozit = (brut − CAS − CASS − deducere) × 10%",
                        "Net     = brut − CAS − CASS − impozit",
                      ]}
                    />
                  </div>

                  <p className={paragraf}>
                    Ce diferă de la om la om e mai ales deducerea, adică partea din venit pe care nu se plătește
                    impozit. Peste {lei(PLAFON_DEDUCERE)} lei brut deducerea dispare,
                    așa că netul iese mereu 58,5% din brut.
                  </p>
                  <p className={paragraf}>
                    Firma mai plătește, peste brut, 2,25% pentru asigurarea de muncă (CAM). Nu se scade din banii
                    tăi, dar arată costul complet al postului.
                  </p>
                </div>
              </div>

              <aside className="mt-8 md:col-span-2 md:mt-0 md:self-start">
                <div className="flex h-full flex-col rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 [&_a]:font-medium [&_a]:text-stone-900 [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-stone-600">
                  <h3 className="text-base font-bold tracking-[-0.01em] text-stone-900">Ce mai modifică netul</h3>
                  <p className="mt-2 text-sm text-stone-600">Contează:</p>
                  <ul className={`${SPATIU_TEXT_CARD} ${LISTA_CARD} text-stone-600`}>
                    <li><strong className="font-semibold text-stone-900">Brutul, față de {lei(PLAFON_DEDUCERE)} lei.</strong> Sub acest prag primești <Link href="/deducere-personala-2026">deducerea personală</Link>, mai mare cu cât salariul e mai mic. Peste el, nu mai există.</li>
                    <li><strong className="font-semibold text-stone-900">Persoanele în întreținere.</strong> Măresc deducerea, dar doar sub {lei(PLAFON_DEDUCERE)} lei brut.</li>
                    <li><strong className="font-semibold text-stone-900">Vârsta sub 26 de ani.</strong> O deducere în plus, tot sub {lei(PLAFON_DEDUCERE)} lei brut.</li>
                    <li><strong className="font-semibold text-stone-900">Copiii la școală.</strong> 100 de lei scutiți de impozit pentru fiecare, la orice salariu.</li>
                    <li><strong className="font-semibold text-stone-900">Salariul minim.</strong> La normă întreagă, <Link href="/salariu-minim">200 de lei din brut</Link> nu se taxează deloc.</li>
                  </ul>
                  <p className="mt-auto pt-4 text-xs text-stone-600">Toate se bifează în calculatorul avansat.</p>
                </div>
              </aside>

            </div>

            {/* Rândul 2 – calculul invers, pentru cine negociază pe net */}
            <div className="md:grid md:grid-cols-5 md:gap-6">
              <div className="md:col-span-3">
                <h2 className={`${SUB_TITLU_SECTIUNE} ${TITLU_SECTIUNE}`}>Ce salariu brut îți trebuie pentru netul dorit</h2>
                <TabelArticol numeric>
                  <thead>
                    <tr>
                      <th scope="col">Net în mână</th>
                      <th scope="col">Salariu brut</th>
                      <th scope="col">Cost firmă</th>
                    </tr>
                  </thead>
                  <tbody>
                    {NET_IN_BRUT.map(({ net, brut, cost }) => (
                      <tr key={net}>
                        <th scope="row">{lei(net)}&nbsp;lei</th>
                        <td><strong>{lei(brut)}&nbsp;lei</strong></td>
                        <td>{lei(cost)}&nbsp;lei</td>
                      </tr>
                    ))}
                  </tbody>
                </TabelArticol>
                <p className="text-xs text-stone-600">
                  La locul de muncă de bază, fără tichete și fără persoane în întreținere.
                </p>
              </div>

              <aside className="mt-8 md:col-span-2 md:mt-0 md:self-start">
                <div className="flex h-full flex-col rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6">
                  <h3 className="text-base font-bold tracking-[-0.01em] text-stone-900">Cum afli brutul din net</h3>
                  <p className="mt-2 text-sm text-stone-600">
                    Peste {lei(PRAG_NET)} de lei net, împarți netul la 0,585. De exemplu, {lei(EXEMPLU_NET.net)} ÷ 0,585
                    dă {lei(EXEMPLU_NET.brut)} lei brut.
                  </p>
                  <p className="mt-2 text-sm text-stone-600">
                    Sub acest prag, deducerea personală scade impozitul, așa că îți trebuie un brut mai mic decât dă
                    împărțirea. Alege „Net → brut” în calculator și îl afli exact.
                  </p>
                  <p className="mt-2 text-sm text-stone-600">
                    Când negociezi pe net, cere ca în contract să fie trecut brutul. Dacă se schimbă taxele, netul se
                    schimbă, dar brutul rămâne cel semnat.
                  </p>
                </div>
              </aside>
            </div>

            <Reclama plasare="continut_jos" format="lat" />

            {/* Rândul 3 – FAQ + surse oficiale și linkuri */}
            <div className="md:grid md:grid-cols-5 md:gap-6">
              <div className="md:col-span-3">
                <h2 className={TITLU_SECTIUNE}>Întrebări frecvente</h2>
                <div className={LISTA_FAQ}>
                  {faqData.map((item, i) => (
                    <details key={i} name="faq" className="group border-b border-stone-200">
                      {/* min-h-11 = 44px, pragul de zona de atingere. Vezi nota
                          din componenta Faq: aceeasi corectie, alt fisier. */}
                      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-4 py-4 text-base font-medium text-stone-900 [&::-webkit-details-marker]:hidden">
                        {item.q}
                        <span className="flex-shrink-0 text-xl text-stone-900 group-open:hidden">+</span>
                        <span className="hidden flex-shrink-0 text-xl text-stone-900 group-open:inline">−</span>
                      </summary>
                      <p className="mb-4 max-w-prose text-base leading-normal tracking-[-0.01em] text-stone-600">{item.a}</p>
                    </details>
                  ))}
                </div>
              </div>

              <aside className="mt-8 md:col-span-2 md:mt-0 md:self-start">
                <div className="flex h-full flex-col rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6">
                  <h3 className="mb-2 text-base font-bold tracking-[-0.01em] text-stone-900">Surse oficiale</h3>
                  <ul className={`${LISTA_CARD} [&_a]:font-medium [&_a]:text-stone-900 [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-stone-600`}>
                    <li><a href="https://legislatie.just.ro/Public/DetaliiDocument/308231" target="_blank" rel="noopener">HG 146/2026 – salariul minim</a></li>
                    <li><a href="https://legislatie.just.ro/Public/DetaliiDocument/305817" target="_blank" rel="noopener">OUG 89/2025 – facilitate salariu minim în 2026</a></li>
                    <li><a href="https://legislatie.just.ro/Public/DetaliiDocument/317336" target="_blank" rel="noopener">OUG 54/2026 – facilitate salariu minim în 2027</a></li>
                    <li><a href="https://legislatie.just.ro/Public/DetaliiDocument/293109" target="_blank" rel="noopener">OUG 156/2024 – eliminare facilități IT/construcții</a></li>
                    <li><a href="https://legislatie.just.ro/Public/DetaliiDocument/257144" target="_blank" rel="noopener">Codul Fiscal (Legea 227/2015) – contribuții, impozit, deduceri</a></li>
                    <li><a href="https://legislatie.just.ro/Public/DetaliiDocument/75203" target="_blank" rel="noopener">Codul Muncii (Legea 53/2003) – salariul în contract</a></li>
                    <li className="text-stone-600">ANAF – Declarația 112</li>
                  </ul>

                  <p className="mt-5 border-t border-stone-200 pt-4 text-sm text-stone-600">
                    English version:{" "}
                    <Link href="/en/salary-calculator" className="font-medium text-stone-900 underline underline-offset-2 hover:text-stone-600">
                      Romanian salary calculator
                    </Link>
                  </p>

                  <p className="mt-4 text-xs text-stone-600">Ultima actualizare: {PAGE_LAST_MODIFIED["/"].toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}.</p>
                </div>
              </aside>
            </div>

            <div className="border-t border-stone-200 pt-[38px] sm:pt-[42px]">
              <h2 className={`mb-3 ${TITLU_SECTIUNE}`}>
                Calcule salariale populare
              </h2>
              <p className="mb-4 max-w-prose text-sm text-stone-600">
                Calculele gata făcute pentru sumele căutate cel mai des.
              </p>
              <ul className="flex flex-wrap gap-2">
                {calculeBrutPopulare.map((valoare) => (
                  <li key={valoare}>
                    <Link
                      href={`/calculator/${calculatorSlugBrut(valoare)}`}
                      className="inline-flex min-h-11 items-center rounded border border-stone-300 bg-surface px-4 text-sm font-medium text-stone-900 shadow-soft transition-colors hover:border-stone-400"
                    >
                      {new Intl.NumberFormat("ro-RO").format(valoare)} lei brut → net
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </section>
      </div>
    </>
  );
}
