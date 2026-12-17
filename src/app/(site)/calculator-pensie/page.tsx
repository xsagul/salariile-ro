import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { Breadcrumb, CardCompanion, Faq, Formula, H1, Hero, Lead, PaginiConexe, Prose, Repere, Section } from "@/app/components/ui";
import CalculatorPensie from "@/app/components/CalculatorPensie";
import { ReclamaIntreSectiuni, ReclamaMultiplex, ReclamaSubCalculator } from "@/app/components/Reclama";
import TabelArticol from "@/app/components/TabelArticol";
import {
  PLAFON_TAXARE_PENSIE,
  STAGIU_COMPLET_BARBATI,
  STAGIU_MINIM_PENSIE,
  VARSTA_STANDARD_BARBATI_ANI,
  VPR_2026,
  calculeazaPensieNeta,
} from "@/lib/pensie";
import { personSchema } from "@/lib/person";
import { ogPage, twPage } from "@/lib/seo";

const CALE = "/calculator-pensie";
const TITLU = "Calculator Pensie 2026: net din brut, puncte și vârstă";
const DESC =
  "Calculează pensia netă în 2026 (CASS și impozit peste 3.000 lei), pensia din puncte de stabilitate (VPR 81 lei) și vârsta oficială de pensionare.";

export const metadata: Metadata = {
  title: { absolute: TITLU },
  description: DESC,
  alternates: { canonical: `https://salariile.ro${CALE}` },
  openGraph: ogPage({ title: TITLU, description: DESC, path: CALE }),
  twitter: twPage({ title: TITLU, description: DESC }),
};

const lei = (n: number) => new Intl.NumberFormat("ro-RO").format(Math.round(n));

const TRANSE_PENSIE = [3_000, 3_500, 4_000, 5_000, 6_000, 8_000].map((brut) => calculeazaPensieNeta(brut)!);

const FAQ = [
  {
    q: "De la ce sumă se plătesc CASS și impozit la pensie în 2026?",
    a: `De la ${lei(PLAFON_TAXARE_PENSIE)} de lei brut. Până la acest plafon nu se reține nici CASS, nici impozit. Pentru partea care depășește ${lei(PLAFON_TAXARE_PENSIE)} de lei se reține mai întâi CASS 10%, apoi impozitul de 10% se calculează pe diferența rămasă după scăderea CASS.`,
  },
  {
    q: "Cât este Valoarea Punctului de Referință (VPR) în 2026?",
    a: `VPR este ${VPR_2026} de lei. Pensia brută se obține înmulțind numărul total de puncte (punctele contributive + punctele de stabilitate + punctele pentru perioade necontributive) cu VPR. În opțiunile avansate ale calculatorului poți simula orice alt VPR.`,
  },
  {
    q: "Cum aflu câte puncte am acumulat până acum?",
    a: "Punctele contributive realizate apar pe decizia de pensionare (dacă ești deja pensionar) sau în extrasul de stagiu de cotizare, pe care îl poți descărca gratuit din contul tău online de pe site-ul Casei Naționale de Pensii Publice (cnpp.ro).",
  },
  {
    q: "Cum se acordă punctele de stabilitate?",
    a: "Pentru stagiul contributiv lucrat peste 25 de ani primești suplimentar: 0,50 puncte/an între 25 și 30 de ani, 0,75 puncte/an între 30 și 35 de ani și 1,00 punct/an pentru fiecare an peste 35 de ani. Se iau în calcul doar anii contributivi (muncă cu CAS plătit), nu facultatea sau armata.",
  },
  {
    q: "Mamele primesc reducerea vârstei de pensionare pentru copii în orice condiții?",
    a: "Reducerea de 6 luni pentru fiecare copil (până la cel mult 3 ani și 6 luni pentru 7 sau mai mulți copii) se acordă femeilor care au realizat stagiul complet de cotizare contributiv și au născut și crescut copii până la vârsta de 16 ani.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
        { "@type": "ListItem", position: 2, name: "Calculator pensie", item: `https://salariile.ro${CALE}` },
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
        <Breadcrumb items={[{ href: "/", label: "Acasă" }, { label: "Calculator pensie" }]} />
        <H1>Calculator pensie 2026</H1>
        <Lead>
          Află pensia netă după CASS și impozit, calculează pensia din puncte și puncte de stabilitate sau verifică
          vârsta standard de pensionare după data nașterii.
        </Lead>
      </Hero>

      <CalculatorPensie />
      <ReclamaSubCalculator />

      <Section
        companion={
          <CardCompanion
            titlu="Repere pensii 2026"
            nota="Vârsta standard a femeilor crește eșalonat până la 65 de ani în ianuarie 2035 (Anexa nr. 5)."
          >
            <Repere
              randuri={[
                ["Plafon scutit CASS și impozit", `${lei(PLAFON_TAXARE_PENSIE)} lei`],
                ["Valoare Punct Referință (VPR)", `${VPR_2026} lei`],
                ["Stagiu minim de cotizare", `${STAGIU_MINIM_PENSIE} ani`],
                ["Stagiu complet bărbați", `${STAGIU_COMPLET_BARBATI} ani`],
                ["Vârstă standard bărbați", `${VARSTA_STANDARD_BARBATI_ANI} ani`],
              ]}
            />
          </CardCompanion>
        }
      >
        <Prose>
          <h2>Cum se calculează pensia netă în 2026</h2>
          <p>
            Conform modificărilor fiscale din Legea nr. 141/2025, pensiile de până la{" "}
            <strong>{lei(PLAFON_TAXARE_PENSIE)} de lei brut</strong> sunt integral scutite de contribuții și impozit.
            Peste acest prag se aplică două rețineri succesive, exclusiv asupra sumei care depășește plafonul:
          </p>
          <Formula
            eticheta="Reținerile din pensia brută peste 3.000 lei"
            randuri={[
              "CASS 10%    = (pensie brută − 3.000) × 10%",
              "Impozit 10% = (pensie brută − 3.000 − CASS) × 10%",
              "Pensie netă = pensie brută − CASS − impozit",
            ]}
          />
          <TabelArticol numeric>
            <thead>
              <tr>
                <th scope="col">Pensie brută</th>
                <th scope="col">CASS 10%</th>
                <th scope="col">Impozit 10%</th>
                <th scope="col">Pensie netă</th>
              </tr>
            </thead>
            <tbody>
              {TRANSE_PENSIE.map((r) => (
                <tr key={r.pensieBruta}>
                  <th scope="row">{lei(r.pensieBruta)} lei</th>
                  <td>{r.cass ? `${lei(r.cass)} lei` : "0 lei"}</td>
                  <td>{r.impozit ? `${lei(r.impozit)} lei` : "0 lei"}</td>
                  <td><strong>{lei(r.pensieNeta)} lei</strong></td>
                </tr>
              ))}
            </tbody>
          </TabelArticol>

          <h2>Formula din puncte și vârsta de pensionare</h2>
          <p>
            În sistemul public reglementat de Legea nr. 360/2023, pensia brută este{" "}
            <strong>Total puncte × VPR ({VPR_2026} lei)</strong>. Pe lângă punctele acumulate din salarii, anii lucrați
            contributiv peste 25 de ani aduc puncte de stabilitate (0,50 pt/an între 25–30 ani, 0,75 pt/an între 30–35
            ani și 1,00 pt/an peste 35 de ani).
          </p>
          <p>
            Dacă vrei să verifici exact câți ani, luni și zile de vechime ai adunat până acum (fără perioade suprapuse),
            folosește <Link href="/calculator-vechime-munca">calculatorul de vechime în muncă</Link>.
          </p>
          <p className="source-note">
            Surse:{" "}
            <a href="https://legislatie.just.ro/Public/DetaliiDocument/276927" target="_blank" rel="noopener">
              Legea nr. 360/2023 privind sistemul public de pensii (art. 47, 51, 83–85 și Anexa nr. 5)
            </a>
            , Legea nr. 141/2025 și{" "}
            <a href="https://www.cnpp.ro" target="_blank" rel="noopener">Casa Națională de Pensii Publice (CNPP)</a>.
          </p>
        </Prose>
      </Section>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/calculator-vechime-munca", label: "Calculator vechime în muncă", descriere: "Adună perioadele lucrate fără zile dublate." },
          { href: "/salariu-mediu", label: "Salariul mediu pe economie", descriere: "Indicatorul BASS la care se raportează punctul lunar." },
          { href: "/calculator-inflatie", label: "Calculator inflație", descriere: "Cum a evoluat puterea de cumpărare în timp." },
          { href: "/", label: "Calculator salariu net", descriere: "Vezi cât plătești lunar la CAS (25%)." },
          { href: "/calculator-impozit-auto", label: "Calculator impozit auto", descriere: "Impozitul anual al mașinii după cmc și normă Euro." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
