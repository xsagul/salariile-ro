import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { Breadcrumb, CardCompanion, Faq, Formula, H1, Hero, Lead, PaginiConexe, Prose, Repere, Section } from "@/app/components/ui";
import CalculatorDividende from "@/app/components/CalculatorDividende";
import { ReclamaIntreSectiuni, ReclamaMultiplex, ReclamaSubCalculator } from "@/app/components/Reclama";
import TabelArticol from "@/app/components/TabelArticol";
import {
  CASS_TRAPA_6,
  CASS_TRAPA_12,
  CASS_TRAPA_24,
  PLAFON_CASS_6,
  PLAFON_CASS_12,
  PLAFON_CASS_24,
  SALARIU_MINIM_PLAFOANE_2026,
  calculeazaDividende,
} from "@/lib/dividende";
import { personSchema } from "@/lib/person";
import { ogPage, twPage } from "@/lib/seo";

const CALE = "/calculator-dividende";
const TITLU = "Calculator Dividende și Taxe SRL 2026: impozit 16% și CASS";
const DESC =
  "Calculează impozitul pe dividende (16%), CASS pe praguri (6, 12, 24 salarii minime) și cât rămâne în mână dintr-un SRL micro (1%) sau pe profit (16%).";

export const metadata: Metadata = {
  title: { absolute: TITLU },
  description: DESC,
  alternates: { canonical: `https://salariile.ro${CALE}` },
  openGraph: ogPage({ title: TITLU, description: DESC, path: CALE }),
  twitter: twPage({ title: TITLU, description: DESC }),
};

const lei = (n: number) => new Intl.NumberFormat("ro-RO").format(Math.round(n));

const TRANSE = [25_000, 50_000, 60_000, 100_000, 150_000, 250_000].map((brut) => calculeazaDividende(brut)!);

const FAQ = [
  {
    q: "Impozitul de 16% se aplică și profitului din anii anteriori?",
    a: "Da, dacă hotărârea de distribuire a dividendelor este luată începând cu 1 ianuarie 2026. Cota de impozit ține de data distribuirii, nu de anul în care firma a făcut profitul.",
  },
  {
    q: "Pragurile CASS se verifică la dividendul brut sau la cel net?",
    a: `La dividendul net (după reținerea impozitului de 16%), efectiv încasat în cursul anului, cumulat cu alte venituri extrasalariale (chirii, dobânzi, bursă, drepturi de autor). Dacă totalul este sub ${lei(PLAFON_CASS_6)} lei, nu datorezi CASS.`,
  },
  {
    q: "Dacă sunt deja salariat, mai plătesc CASS la dividende?",
    a: "Da. CASS-ul reținut pe salariu nu te scutește de CASS pe dividende. Veniturile extrasalariale (dividende, chirii, dobânzi) au propriul lor plafon anual separat în Declarația Unică.",
  },
  {
    q: "Când se plătește impozitul de 16% și când se plătește CASS?",
    a: "Impozitul de 16% este reținut, declarat (D100) și virat de firmă până pe 25 ale lunii următoare plății dividendelor (sau până pe 25 ianuarie anul următor pentru dividende distribuite și neplătite până la final de an). CASS-ul se declară și se achită personal prin Declarația Unică (D212) până pe 25 mai a anului următor.",
  },
  {
    q: "Microîntreprindere (1%), SRL pe profit (16%) sau PFA: ce iese mai bine?",
    a: "Depinde de marja de cheltuieli și de plafonul de 100.000 euro pentru micro. La cheltuieli mici, microîntreprinderea (1% pe venit + 16% dividende + CASS) rămâne competitivă, dar la cheltuieli mari SRL-ul pe profit sau PFA-ul în sistem real pot lăsa mai mulți bani în mână. Poți compara direct în calculatorul PFA vs SRL.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
        { "@type": "ListItem", position: 2, name: "Calculator dividende", item: `https://salariile.ro${CALE}` },
      ],
    },
    {
      "@type": "WebApplication",
      name: TITLU,
      url: `https://salariile.ro${CALE}`,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      isAccessibleForFree: true,
      description: DESC,
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@type": "Organization",
      "@id": "https://salariile.ro/#organization",
      name: "Salariile",
      url: "https://salariile.ro",
      founder: { "@id": "https://salariile.ro/#person" },
    },
    personSchema,
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Hero peGrila>
        <Breadcrumb items={[{ href: "/", label: "Acasă" }, { label: "Calculator dividende" }]} />
        <H1>Calculator dividende și taxe SRL 2026</H1>
        <Lead>
          Calculează impozitul de 16% pe dividende, pragul CASS la care te încadrezi și câți bani îți rămân net în mână
          dintr-un dividend brut sau din încasările unui SRL.
        </Lead>
      </Hero>

      <CalculatorDividende />
      <ReclamaSubCalculator />

      <Section
        companion={
          <CardCompanion
            titlu="Praguri CASS dividende 2026"
            nota={`Plafoanele folosesc salariul minim de la 1 ianuarie (${lei(SALARIU_MINIM_PLAFOANE_2026)} lei), indiferent de creșterea din iulie.`}
          >
            <Repere
              randuri={[
                [`Sub ${lei(PLAFON_CASS_6)} lei net`, "0 lei CASS"],
                [`${lei(PLAFON_CASS_6)} – ${lei(PLAFON_CASS_12 - 1)} lei`, `${lei(CASS_TRAPA_6)} lei (6 salarii)`],
                [`${lei(PLAFON_CASS_12)} – ${lei(PLAFON_CASS_24 - 1)} lei`, `${lei(CASS_TRAPA_12)} lei (12 salarii)`],
                [`Peste ${lei(PLAFON_CASS_24)} lei net`, `${lei(CASS_TRAPA_24)} lei (24 salarii)`],
              ]}
            />
          </CardCompanion>
        }
      >
        <Prose>
          <h2>Cum se calculează impozitul pe dividende și CASS</h2>
          <p>
            Din 1 ianuarie 2026, impozitul pe dividende a urcat la <strong>16%</strong> (prin Legea nr. 141/2025). Firma
            reține acest impozit înainte să îți vireze banii în cont. Separat, dacă dividendele nete încasate într-un an
            (adunate cu eventuale chirii, dobânzi sau câștiguri la bursă) ating pragul de 6 salarii minime, datorezi{" "}
            <strong>CASS 10%</strong> pe trepte fixe.
          </p>
          <Formula
            eticheta="Formula taxelor pe dividende în 2026"
            randuri={[
              "Impozit dividende = dividend brut × 16% (reținut de SRL)",
              "Dividend net      = dividend brut − impozit dividende",
              "CASS anual        = 0 | 2.430 | 4.860 | 9.720 lei (după prag)",
              "Rămas în mână     = dividend net − CASS",
            ]}
          />
          <p>
            Dacă pornești de la încasările firmei (tabul <strong>Încasări SRL</strong> din calculator), mai apare întâi
            impozitul firmei: <strong>1% din venituri</strong> la microîntreprindere (cotă unică din 2026, sub plafonul
            de 100.000 euro, cu cel puțin un salariat) sau <strong>16% din profit</strong> la SRL plătitor de impozit pe
            profit. Pentru o comparație directă cu PFA, vezi{" "}
            <Link href="/calculator-pfa">calculatorul PFA vs SRL</Link> și analiza{" "}
            <Link href="/noutati/pfa-sau-srl-2026">PFA sau SRL în 2026</Link>.
          </p>

          <h2>Tabel taxe dividende pe sume uzuale (2026)</h2>
          <p>
            Pentru un asociat fără alte venituri extrasalariale (chirii, dobânzi). Observă cum rata efectivă scade peste
            pragul maxim CASS de {lei(PLAFON_CASS_24)} lei net:
          </p>
          <TabelArticol numeric>
            <thead>
              <tr>
                <th scope="col">Dividend brut</th>
                <th scope="col">Impozit 16%</th>
                <th scope="col">CASS</th>
                <th scope="col">Rămas în mână</th>
                <th scope="col">Rată efectivă</th>
              </tr>
            </thead>
            <tbody>
              {TRANSE.map((r) => (
                <tr key={r.dividendBrut}>
                  <th scope="row">{lei(r.dividendBrut)} lei</th>
                  <td>{lei(r.impozitDividende)} lei</td>
                  <td>{r.cassSuplimentar ? `${lei(r.cassSuplimentar)} lei` : "0 lei"}</td>
                  <td><strong>{lei(r.ramasInMana)} lei</strong></td>
                  <td>{r.rataEfectivaProcent.toLocaleString("ro-RO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%</td>
                </tr>
              ))}
            </tbody>
          </TabelArticol>

          <h2>Atenție la pragurile fixe de CASS</h2>
          <p>
            Pentru că CASS sare în trepte fixe, un singur leu încasat peste {lei(PLAFON_CASS_6)} lei,{" "}
            {lei(PLAFON_CASS_12)} lei sau {lei(PLAFON_CASS_24)} lei declanșează integral contribuția pragului următor.
            Dacă ești aproape de un prag la final de an, calculatorul îți arată în „Detalii de calcul” exact ce marjă mai
            ai până la treapta următoare.
          </p>
          <p className="source-note">
            Surse:{" "}
            <a href="https://legislatie.just.ro/Public/DetaliiDocument/257144" target="_blank" rel="noopener">
              Codul Fiscal (Legea 227/2015, art. 97, 155 și 170)
            </a>
            , Legea nr. 141/2025 și OUG nr. 89/2025.
          </p>
        </Prose>
      </Section>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/calculator-pfa", label: "Calculator taxe PFA", descriere: "Compară PFA sistem real cu SRL micro și profit." },
          { href: "/noutati/pfa-sau-srl-2026", label: "PFA sau SRL în 2026?", descriere: "Comparație pe șase praguri de încasări." },
          { href: "/calculator-tva", label: "Calculator TVA", descriere: "Adaugă sau scoate TVA 21% și 11% pe facturi." },
          { href: "/", label: "Calculator salariu net", descriere: "Costul salariului obligatoriu pe SRL micro." },
          { href: "/calculator-impozit-auto", label: "Calculator impozit auto", descriere: "Impozitul mașinii pe cmc și normă Euro." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
