import type { Metadata } from "next";
import { Breadcrumb, CardCompanion, Faq, Formula, H1, Hero, Lead, PaginiConexe, Repere, Section } from "@/app/components/ui";
import CalculatorImpozitAuto from "@/app/components/CalculatorImpozitAuto";
import { ReclamaIntreSectiuni, ReclamaMultiplex, ReclamaSubCalculator } from "@/app/components/Reclama";
import TabelArticol from "@/app/components/TabelArticol";
import {
  IMPOZIT_ELECTRIC_AN,
  PRAG_PLATA_INTEGRALA_LEI,
  PRAG_TAXA_LUX_AUTO,
  TARIFE_ALTE_VEHICULE,
  TARIF_TRACTOR_200_CMC,
  TRANSE_IMPOZIT_AUTO,
} from "@/lib/impozit-auto";
import { personSchema } from "@/lib/person";
import { ogPage, twPage } from "@/lib/seo";

const CALE = "/calculator-impozit-auto";
const TITLU = "Calculator Impozit Auto 2026–2027: cmc, Euro, hibrid, lux";
const DESC =
  "Calculează impozitul auto 2026–2027 (autoturisme, moto, autoutilitare, autobuze) după cmc și Euro, plus bonificația de 31 martie și taxa lux 0,9%.";

export const metadata: Metadata = {
  title: { absolute: TITLU },
  description: DESC,
  alternates: { canonical: `https://salariile.ro${CALE}` },
  openGraph: ogPage({ title: TITLU, description: DESC, path: CALE }),
  twitter: twPage({ title: TITLU, description: DESC }),
};

const tarif = (n: number) => n.toLocaleString("ro-RO", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmt = (n: number) => new Intl.NumberFormat("ro-RO").format(n);

const FAQ = [
  {
    q: "Cum se calculează impozitul auto din 2026–2027?",
    a: "Capacitatea cilindrică (din talon, rubrica P.1) se împarte la 200 cm³ și se rotunjește în sus la cel mai apropiat întreg (de ex., 1.598 cm³ = 8 grupe; 1.968 cm³ = 10 grupe). Numărul de grupe se înmulțește cu tariful aferent categoriei vehiculului și normei de poluare Euro.",
  },
  {
    q: "De ce diferă impozitul auto între 2026 și 2027 sau între primării?",
    a: "Codul fiscal fixează valorile minime naționale, însă fiecare consiliu local indexează anual taxele cu rata inflației și poate aplica o cotă adițională (până la 100%). În calculator poți introduce cota locală a primăriei tale în Opțiuni avansate.",
  },
  {
    q: "Când se plătește impozitul auto și ce regulă se aplică sub 50 de lei?",
    a: `Impozitul anual se achită în două rate egale, până la 31 martie și 30 septembrie. Dacă impozitul anual total este de până la ${PRAG_PLATA_INTEGRALA_LEI} de lei inclusiv, se plătește integral până la 31 martie. Pentru plata integrală până la 31 martie, majoritatea primăriilor acordă o bonificație de până la 10%.`,
  },
  {
    q: "Cât este impozitul pentru mașinile 100% electrice și hibride?",
    a: `Autovehiculele 100% electrice au un impozit anual fix de ${IMPOZIT_ELECTRIC_AN} lei (nivel de bază). Mașinile hibride cu emisii CO₂ de cel mult 50 g/km pot primi o reducere locală de până la 30%, decisă prin hotărâre de consiliu local.`,
  },
  {
    q: "Cine plătește impozitul special „taxa pe lux” de 0,9%?",
    a: `Proprietarii (persoane fizice sau juridice) de autoturisme cu valoare de achiziție individuală peste ${fmt(PRAG_TAXA_LUX_AUTO)} lei. Din 2026 (Legea 239/2025), cota este de 0,9% aplicată exclusiv asupra diferenței care depășește ${fmt(PRAG_TAXA_LUX_AUTO)} lei, timp de 5 ani de la achiziție, și se declară la ANAF prin Formularul 216 până la 31 decembrie.`,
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
          Alege tipul vehiculului, norma Euro și capacitatea cilindrică din talon ca să vezi impozitul anual, suma cu
          bonificația de până la 10% (până la 31 martie) și, dacă e cazul, impozitul special ANAF peste 375.000 lei.
        </Lead>
      </Hero>

      <CalculatorImpozitAuto />
      <ReclamaSubCalculator />

      <Section
        companion={
          <CardCompanion
            titlu="Repere rapide 2026–2027"
            nota="Valorile din Codul fiscal sunt praguri minime; fiecare consiliu local aprobă indexarea anuală și bonificația."
          >
            <Repere
              randuri={[
                ["Termen rata I (și bonificație)", "31 martie"],
                ["Termen rata II", "30 septembrie"],
                ["Sume ≤ 50 lei", "integral până la 31 mar."],
                ["Impozit 100% electric", `${IMPOZIT_ELECTRIC_AN} lei / an`],
                ["Reducere locală hibrid ≤50 g", "până la 30%"],
                ["Taxă lux (> 375.000 lei)", "0,9% la ANAF (F216)"],
              ]}
            />
          </CardCompanion>
        }
      >
        <h2>Cum se calculează impozitul auto</h2>
        <p>
          Din 2026 (Legea nr. 239/2025), impozitul pentru mijloacele de transport se stabilește după{" "}
          <strong>categoria vehiculului</strong>, <strong>capacitatea cilindrică</strong> și{" "}
          <strong>norma de poluare Euro</strong>. Motorul se împarte în grupe de câte 200 cm³, iar orice fracțiune
          rămasă se rotunjește în sus la o grupă întreagă.
        </p>
        <Formula
          eticheta="Formula impozitului auto anual"
          randuri={[
            "Grupe 200 cm³  = rotunjire în sus (capacitate cilindrică ÷ 200)",
            "Impozit bază   = grupe × tarif categorie și normă Euro",
            "Cu bonificație = impozit anual × (1 − procent bonificație)",
          ]}
        />

        <h2>Tabel oficial impozit auto pe categorii și normă Euro</h2>
        <p>
          Tarifele minime din Codul fiscal art. 470 alin. (2) (lei pentru fiecare grupă de 200 cm³ sau fracțiune):
        </p>
        <TabelArticol numeric>
          <thead>
            <tr>
              <th scope="col">Categorie / capacitate cilindrică</th>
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
                <th scope="row">Autoturisme: {t.label}</th>
                <td>{tarif(t.tarife.euro0_3)}</td>
                <td>{tarif(t.tarife.euro4)}</td>
                <td>{tarif(t.tarife.euro5)}</td>
                <td>{tarif(t.tarife.euro6)}</td>
                <td>{tarif(t.tarife.hibrid)}</td>
              </tr>
            ))}
            {[
              TARIFE_ALTE_VEHICULE.moto_peste_1600,
              TARIFE_ALTE_VEHICULE.autobuz,
              TARIFE_ALTE_VEHICULE.autoutilitara,
            ].map((t) => (
              <tr key={t.id}>
                <th scope="row">{t.label}</th>
                <td>{tarif(t.tarife.euro0_3)}</td>
                <td>{tarif(t.tarife.euro4)}</td>
                <td>{tarif(t.tarife.euro5)}</td>
                <td>{tarif(t.tarife.euro6)}</td>
                <td>{tarif(t.tarife.hibrid)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">Tractoare înmatriculate (art. 470 alin. 2²)</th>
              <td colSpan={5} className="text-right">{tarif(TARIF_TRACTOR_200_CMC)} lei / 200 cm³ (unic)</td>
            </tr>
          </tbody>
        </TabelArticol>

        <h2>Indexarea pentru 2027, plata și taxa pe lux</h2>
        <p>
          Impozitul local se achită la direcția de taxe locale sau online prin{" "}
          <a href="https://www.ghiseul.ro" target="_blank" rel="noopener">Ghișeul.ro</a>. Sumele din tabel sunt
          pragurile legale de bază; pentru anul fiscal 2027, consiliile locale ajustează impozitele prin hotărâre locală
          cu rata inflației și pot stabili cote adiționale.
        </p>
        <p>
          Separat de impozitul local, pentru autoturismele cu valoare de achiziție individuală de peste{" "}
          <strong>{fmt(PRAG_TAXA_LUX_AUTO)} lei</strong> se aplică impozitul special de <strong>0,9%</strong> asupra
          diferenței peste plafon (timp de 5 ani, declarat la ANAF prin Formularul 216 până la 31 decembrie).
        </p>
        <p className="source-note">
          Surse:{" "}
          <a href="https://legislatie.just.ro/Public/DetaliiDocument/257144" target="_blank" rel="noopener">
            Codul Fiscal (Legea 227/2015, art. 470, 472 și 500¹)
          </a>
          , cu modificările aduse prin Legea nr. 239/2025 și OUG nr. 78/2025.
        </p>
      </Section>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/rata-inflatiei", label: "Rata inflației în România", descriere: "Indicele anual INS folosit de primării la indexarea taxelor locale." },
          { href: "/calculator-inflatie", label: "Calculator inflație", descriere: "Cum se ajustează o sumă cu inflația de la un an la altul." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
