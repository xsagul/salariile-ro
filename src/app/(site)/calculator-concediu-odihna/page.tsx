import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { Breadcrumb, CardCompanion, Faq, Formula, H1, Hero, Lead, PaginiConexe, Repere, Section } from "@/app/components/ui";
import CalculatorConcediuOdihna from "@/app/components/CalculatorConcediuOdihna";
import { ReclamaSubCalculator } from "@/app/components/Reclama";
import { MINIM_ZILE_CONCEDIU_AN, URL_CODUL_MUNCII, calculeazaIndemnizatieCO } from "@/lib/concediu-odihna";
import { ziRo } from "@/lib/azi-ro";
import { personSchema } from "@/lib/person";
import { ogPage, twPage } from "@/lib/seo";

const TITLU = "Calculator concediu de odihnă 2027: bani și zile";
const DESC =
  "Cât primești în luna cu concediu, câte zile ți se cuvin dacă nu ai lucrat tot anul și câți bani iei pe zilele rămase la plecare.";

export const metadata: Metadata = {
  title: { absolute: TITLU },
  description: DESC,
  alternates: { canonical: "https://salariile.ro/calculator-concediu-odihna" },
  openGraph: ogPage({ title: TITLU, description: DESC, path: "/calculator-concediu-odihna" }),
  twitter: twPage({ title: TITLU, description: DESC }),
};

// Luna din momentul publicării, în ora României: prima din lista calculatorului.
const LUNA_CURENTA = new Date(ziRo(new Date())).toISOString().slice(0, 7);

const fmt = (n: number) => new Intl.NumberFormat("ro-RO").format(n);

const EX_BONUS = calculeazaIndemnizatieCO({
  salariuBrutContract: 6300,
  mediaBruta3Luni: 7500,
  zileLucratoareLuna: 21,
  zileConcediu: 10,
})!;

const FAQ = [
  {
    q: "Câte zile de concediu de odihnă am pe an?",
    a: `Cel puțin ${MINIM_ZILE_CONCEDIU_AN} de zile lucrătoare pe an, indiferent dacă lucrezi 8 ore sau part-time. Contractul de muncă poate da mai multe (de obicei 21–25). Sărbătorile legale și zilele de concediu medical nu se scad din concediul de odihnă.`,
  },
  {
    q: "De ce uneori intră mai mulți bani în luna în care ai concediu?",
    a: `Indemnizația pe zi nu poate fi mai mică decât salariul curent, dar dacă media ultimelor 3 luni e mai mare (de exemplu, din bonusuri sau ore suplimentare), se plătește media mai mare. La 6.300 lei brut cu o medie de 7.500 lei pe ultimele 3 luni, 10 zile de concediu aduc cu ${fmt(EX_BONUS.diferentaNetFataDeNormal)} lei net mai mult în acea lună.`,
  },
  {
    q: "Primesc tichete de masă în zilele de concediu?",
    a: "Nu. Tichetele se dau doar pentru zilele lucrate efectiv, așa că în luna cu concediu primești mai puține tichete pe card.",
  },
  {
    q: "Pot primi bani pe zilele de concediu neluate dacă rămân la firmă?",
    a: "Nu. Zilele rămase se pot plăti în bani doar când se încheie contractul de muncă (la demisie, acordul părților sau concediere). Altfel, se reportează și pot fi luate în următoarele 18 luni.",
  },
  {
    q: "Când se plătește indemnizația de concediu?",
    a: "Codul Muncii cere plata cu cel puțin 5 zile lucrătoare înainte să pleci în concediu. În practică, multe firme virează suma odată cu salariul lunar, dacă nu ceri plata în avans.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
        { "@type": "ListItem", position: 2, name: "Calculator concediu de odihnă", item: "https://salariile.ro/calculator-concediu-odihna" },
      ],
    },
    {
      "@type": "WebApplication",
      name: TITLU,
      url: "https://salariile.ro/calculator-concediu-odihna",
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
        <Breadcrumb items={[{ href: "/", label: "Acasă" }, { label: "Calculator concediu de odihnă" }]} />
        <H1>Calculator concediu de odihnă 2027</H1>
        <Lead>
          Scrie salariul și zilele de concediu ca să vezi cât primești în luna aceea. Dacă pleci de la firmă, află câți bani iei pe zilele neluate.
        </Lead>
      </Hero>

      <CalculatorConcediuOdihna lunaCurenta={LUNA_CURENTA} />
      <ReclamaSubCalculator />

      <Section
        companion={
          <CardCompanion titlu="Regulile de bază">
            <Repere
              randuri={[
                ["Minim pe an", `${MINIM_ZILE_CONCEDIU_AN} zile lucrătoare`],
                ["Taxe pe concediu", "La fel ca pe salariu"],
                ["Zile rămase", "Se iau în 18 luni"],
                ["Plată în bani", "Doar la plecare"],
                ["Tichete de masă", "Nu se dau în concediu"],
              ]}
            />
          </CardCompanion>
        }
      >
        <h2>Cum se calculează concediul de odihnă</h2>
        <p>
          Pentru fiecare zi de concediu iei cel puțin cât ai fi câștigat într-o zi normală pe salariul din contract (cu
          sporurile permanente). Dacă în ultimele 3 luni ai avut bonusuri sau ore suplimentare și media zilnică iese mai
          mare, primești acea medie.
        </p>
        <Formula
          eticheta="Calculul concediului"
          randuri={[
            "O zi de concediu   = brut din contract ÷ zilele lucrătoare din lună",
            "Brut pentru zile   = o zi de concediu × zilele luate",
            "Zile cuvenite      = zile pe an × luni lucrate ÷ 12",
            "Bani la plecare    = brut ÷ 21 × zilele neluate",
          ]}
        />
        <p>
          Zilele de concediu medical, maternitate sau îngrijire copil bolnav nu îți taie din concediul de odihnă. În
          schimb, concediul fără plată și concediul de creștere a copilului pun pe pauză acumularea de zile noi.
        </p>
        <p>
          Ai nevoie de cererea gata de tipărit? Descarcă gratuit în Word sau PDF un{" "}
          <Link href="/model-cerere-concediu">model de cerere de concediu de odihnă</Link> sau, dacă urmează să pleci
          de la firmă, un <Link href="/model-cerere-demisie">model de cerere de demisie</Link>.
        </p>
        <p className="source-note">
          Sursa:{" "}
          <a href={URL_CODUL_MUNCII} target="_blank" rel="noopener">Codul Muncii (Legea 53/2003)</a>, art. 145–150
          (concediul de odihnă).
        </p>
      </Section>

      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/model-cerere-concediu", label: "Model cerere concediu (PDF & Word)", descriere: "Concediu de odihnă, fără plată și evenimente familiale." },
          { href: "/model-cerere-demisie", label: "Model cerere demisie (PDF & Word)", descriere: "Cu preaviz, cu acordul părților și fără preaviz." },
          { href: "/zile-libere-2027", label: "Zile libere legale 2027", descriere: "Sărbătorile care nu se scad din concediu." },
          { href: "/zile-lucratoare-2027", label: "Zile lucrătoare 2027", descriere: "Câte zile lucrătoare are fiecare lună." },
          { href: "/calculator-concediu-medical", label: "Calculator concediu medical", descriere: "Procente, prima zi neplătită și netul estimat." },
          { href: "/", label: "Calculator salariu net", descriere: "Transformă brutul în net și vezi taxele." },
          { href: "/noutati/tichete-de-masa-2026", label: "Tichete de masă 2026–2027", descriere: "De ce nu primești tichete în concediu." },
        ]}
      />
    </>
  );
}
