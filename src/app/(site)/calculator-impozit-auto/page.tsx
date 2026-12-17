import type { Metadata } from "next";
import { Breadcrumb, CardCompanion, Faq, Formula, H1, Hero, Lead, PaginiConexe, Prose, Repere, Section } from "@/app/components/ui";
import CalculatorImpozitAuto from "@/app/components/CalculatorImpozitAuto";
import { ReclamaIntreSectiuni, ReclamaMultiplex, ReclamaSubCalculator } from "@/app/components/Reclama";
import TabelArticol from "@/app/components/TabelArticol";
import { IMPOZIT_ELECTRIC_AN, TRANSE_IMPOZIT_AUTO, calculeazaImpozitAuto } from "@/lib/impozit-auto";
import { personSchema } from "@/lib/person";
import { ogPage, twPage } from "@/lib/seo";

const CALE = "/calculator-impozit-auto";
const TITLU = "Calculator Impozit Auto 2026–2027: pe cmc și normă Euro";
const DESC =
  "Calculează impozitul auto 2026–2027 după capacitatea cilindrică și norma Euro (0–6, hibrid, electric), cu bonificația de 10% și tabelul oficial pe tranșe.";

export const metadata: Metadata = {
  title: { absolute: TITLU },
  description: DESC,
  alternates: { canonical: `https://salariile.ro${CALE}` },
  openGraph: ogPage({ title: TITLU, description: DESC, path: CALE }),
  twitter: twPage({ title: TITLU, description: DESC }),
};

const lei = (n: number) => new Intl.NumberFormat("ro-RO").format(Math.round(n));
const tarif = (n: number) => n.toLocaleString("ro-RO", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const EX_1968_E6 = calculeazaImpozitAuto({ cilindreeCmc: 1968, norma: "euro6" })!;
const EX_1968_E4 = calculeazaImpozitAuto({ cilindreeCmc: 1968, norma: "euro4" })!;

const FAQ = [
  {
    q: "Unde găsesc capacitatea cilindrică și norma Euro în talon?",
    a: "În certificatul de înmatriculare (talon), capacitatea cilindrică în cm³ este la rubrica P.1, iar codul de emisii (norma Euro) apare la rubrica V.9 sau în cartea de identitate a vehiculului (CIV).",
  },
  {
    q: "Cum se numără grupele de 200 cm³ dacă motorul nu se împarte exact?",
    a: `Orice fracțiune peste un multiplu de 200 cm³ se rotunjește în sus la o grupă întreagă. De exemplu, un motor de 1.968 cm³ înseamnă 10 grupe de 200 cm³ (${lei(EX_1968_E6.impozitAnual)} lei la Euro 6 sau ${lei(EX_1968_E4.impozitAnual)} lei la Euro 4, la tariful minim din lege).`,
  },
  {
    q: "Cât este impozitul pentru mașinile electrice și hibride?",
    a: `Autovehiculele 100% electrice au un impozit anual fix de ${IMPOZIT_ELECTRIC_AN} lei/an (tarif minim legal). Hibridele folosesc coloana dedicată cu tarife reduse, iar pentru cele cu emisii de cel mult 50 g CO₂/km consiliul local poate acorda o reducere suplimentară de până la 30%.`,
  },
  {
    q: "Când se plătește impozitul auto și cum primești reducerea de 10%?",
    a: "Impozitul auto se plătește în două rate egale, până pe 31 martie și 30 septembrie. Dacă plătești integral până pe 31 martie, primăria poate acorda o bonificație de până la 10%. Impozitele anuale de până la 50 de lei se plătesc integral până pe 31 martie.",
  },
  {
    q: "De ce poate fi suma de la primărie mai mare decât cea de bază?",
    a: "Tabelul din Codul fiscal stabilește nivelurile minime naționale. Consiliul local al fiecărui oraș sau comune poate aplica cote adiționale (majorări locale) prin hotărâre anuală. Poți introduce procentul primăriei tale în opțiunile avansate ale calculatorului.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
        { "@type": "ListItem", position: 2, name: "Calculator impozit auto", item: `https://salariile.ro${CALE}` },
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
        <Breadcrumb items={[{ href: "/", label: "Acasă" }, { label: "Calculator impozit auto" }]} />
        <H1>Calculator impozit auto 2026–2027</H1>
        <Lead>
          Alege norma Euro și scrie capacitatea cilindrică din talon ca să vezi impozitul anual, plata în două rate și
          suma cu bonificația de până la 10% pentru plata până pe 31 martie.
        </Lead>
      </Hero>

      <CalculatorImpozitAuto />
      <ReclamaSubCalculator />

      <Section
        companion={
          <CardCompanion
            titlu="Repere rapide 2026–2027"
            nota="Valorile din Codul fiscal sunt praguri minime; fiecare consiliu local aprobă nivelul final și bonificația."
          >
            <Repere
              randuri={[
                ["Termen rata I (și bonificație)", "31 martie"],
                ["Termen rata II", "30 septembrie"],
                ["Bonificație plată integrală", "până la 10%"],
                ["Impozit 100% electric", `${IMPOZIT_ELECTRIC_AN} lei / an`],
                ["Reducere locală hibrid ≤50 g", "până la 30%"],
              ]}
            />
          </CardCompanion>
        }
      >
        <Prose>
          <h2>Cum se calculează impozitul auto</h2>
          <p>
            Impozitul pentru autoturisme se calculează după <strong>capacitatea cilindrică</strong> și{" "}
            <strong>norma de poluare Euro</strong> (sistemul introdus din 2026 prin modificarea Codului fiscal). Motorul
            se împarte în grupe de câte 200 cm³, iar orice fracțiune rămasă se rotunjește în sus la o grupă întreagă.
          </p>
          <Formula
            eticheta="Formula impozitului auto anual"
            randuri={[
              "Grupe 200 cm³  = rotunjire în sus (capacitate cilindrică ÷ 200)",
              "Impozit bază   = grupe × tarif tranșă și normă Euro",
              "Cu bonificație = impozit anual × (1 − procent bonificație)",
            ]}
          />
          <p>
            Cu cât norma de poluare este mai nouă, cu atât tariful pe grupă de 200 cm³ este mai mic. Diferența devine
            vizibilă mai ales la motoarele de peste 2.000 cm³, unde tranșa de tarif urcă brusc.
          </p>

          <h2>Tabel oficial impozit auto pe tranșe și normă Euro</h2>
          <p>
            Tarifele minime din Codul fiscal (lei pentru fiecare grupă de 200 cm³ sau fracțiune) pentru autoturisme:
          </p>
          <TabelArticol numeric>
            <thead>
              <tr>
                <th scope="col">Capacitate cilindrică</th>
                <th scope="col">Euro 0–3</th>
                <th scope="col">Euro 4</th>
                <th scope="col">Euro 5</th>
                <th scope="col">Euro 6</th>
                <th scope="col">Hibrid</th>
              </tr>
            </thead>
            <tbody>
              {TRANSE_IMPOZIT_AUTO.map((t) => (
                <tr key={t.id}>
                  <th scope="row">{t.label}</th>
                  <td>{tarif(t.tarife.euro0_3)}</td>
                  <td>{tarif(t.tarife.euro4)}</td>
                  <td>{tarif(t.tarife.euro5)}</td>
                  <td>{tarif(t.tarife.euro6)}</td>
                  <td>{tarif(t.tarife.hibrid)}</td>
                </tr>
              ))}
            </tbody>
          </TabelArticol>

          <h2>Când și cum se plătește</h2>
          <p>
            Impozitul se achită la direcția de taxe locale a localității de domiciliu sau online, prin{" "}
            <a href="https://www.ghiseul.ro" target="_blank" rel="noopener">Ghișeul.ro</a>. Dacă vrei să compari costul
            anual al mașinii cu bugetul tău lunar, verifică și venitul rămas după taxe în calculatorul de salariu.
          </p>
          <p className="source-note">
            Surse:{" "}
            <a href="https://legislatie.just.ro/Public/DetaliiDocument/257144" target="_blank" rel="noopener">
              Codul Fiscal (Legea 227/2015, art. 470)
            </a>
            , cu modificările aduse prin Legea nr. 239/2025 și OUG nr. 78/2025.
          </p>
        </Prose>
      </Section>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/calculator-pensie", label: "Calculator pensie", descriere: "Pensie netă, puncte de stabilitate și vârsta de pensionare." },
          { href: "/calculator-dividende", label: "Calculator dividende și SRL", descriere: "Impozit 16% și plafoane CASS." },
          { href: "/calculator-inflatie", label: "Calculator inflație", descriere: "Cât mai valorează banii tăi după scumpiri." },
          { href: "/calculator-tva", label: "Calculator TVA", descriere: "Adaugă sau scoate TVA 21% și 11%." },
          { href: "/", label: "Calculator salariu net", descriere: "Brut în net și invers pentru orice salariu." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
