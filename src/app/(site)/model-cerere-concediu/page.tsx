import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { Breadcrumb, CardCompanion, Faq, H1, Hero, Lead, PaginiConexe, Repere, Section } from "@/app/components/ui";
import GeneratorCerere from "@/app/components/GeneratorCerere";
import { ReclamaIntreSectiuni, ReclamaMultiplex, ReclamaSusContinut } from "@/app/components/Reclama";
import { personSchema } from "@/lib/person";
import { ogPage, twPage, PAGE_LAST_MODIFIED } from "@/lib/seo";

const CALE = "/model-cerere-concediu";
const TITLU = "Model cerere concediu de odihnă (Word și PDF) gratuit";
const DESC =
  "Descarcă gratuit model cerere de concediu de odihnă în Word (.docx) și PDF — completabil în browser sau gol pentru tipărit, plus fără plată și evenimente.";

export const metadata: Metadata = {
  title: { absolute: TITLU },
  description: DESC,
  alternates: { canonical: `https://salariile.ro${CALE}` },
  openGraph: ogPage({ title: TITLU, description: DESC, path: CALE }),
  twitter: twPage({ title: TITLU, description: DESC }),
};

const FAQ = [
  {
    q: "Sărbătorile legale și weekendurile se numără la zilele de concediu?",
    a: "Nu. În cererea de concediu de odihnă treci exclusiv numărul de zile lucrătoare din interval. Zilele de sâmbătă, duminică și sărbătorile legale nu se scad din concediul de odihnă anual (art. 145 alin. 3 Codul Muncii).",
  },
  {
    q: "Cu câte zile înainte trebuie depusă cererea de concediu de odihnă?",
    a: "Codul Muncii nu impune un termen fix pentru cererile individuale, ci cere programarea concediului (art. 148). Verifică regulamentul intern al companiei — în practică se depune cu 10–15 zile înainte.",
  },
  {
    q: "Poate angajatorul să îmi refuze concediul de odihnă?",
    a: "Nu poate refuza dreptul la concediu de odihnă, care este garantat de lege. Poate însă negocia sau reprograma perioada solicitată dacă activitatea firmei o cere, urmând să îți asigure efectuarea zilelor cuvenite.",
  },
  {
    q: "Pot trimite cererea de concediu pe email sau cu semnătură electronică?",
    a: "Da, dacă regulamentul intern sau fluxul HR al firmei acceptă depunerea electronică (email de serviciu, aplicație HR sau PDF cu semnătură electronică). Păstrează confirmarea scrisă a aprobării de la manager.",
  },
  {
    q: "Cum modific sau anulez o cerere de concediu deja aprobată?",
    a: "Printr-o nouă cerere scrisă de reprogramare sau anulare adresată șefului direct / HR, depusă înainte de începerea concediului. Reprogramarea se face cu acordul ambelor părți.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
        { "@type": "ListItem", position: 2, name: "Model cerere concediu", item: `https://salariile.ro${CALE}` },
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
        <Breadcrumb items={[{ href: "/", label: "Acasă" }, { label: "Model cerere concediu" }]} />
        <H1>Model cerere concediu de odihnă</H1>
        <Lead>
          Descarcă modelul standard de cerere de concediu de odihnă în Word (.docx) sau PDF, gata de completat ori
          tipărit. Găsești mai jos și variantele pentru concediu fără plată și evenimente familiale.
        </Lead>
      </Hero>

      <GeneratorCerere tip="concediu" />
      <ReclamaSusContinut format="orizontal" />

      <Section
        companion={
          <CardCompanion
            titlu="Repere concediu de odihnă"
            nota="Zilele neluate într-un an se reportează automat și trebuie acordate în următoarele 18 luni."
          >
            <Repere
              randuri={[
                ["Minim legal pe an", "20 zile lucrătoare"],
                ["Zile suplimentare (art. 147)", "+3 zile lucrătoare"],
                ["Sărbători legale în concediu", "nu se scad din sold"],
                ["Termen reportare", "18 luni în anul următor"],
                ["Compensare în bani", "doar la încetarea CIM"],
              ]}
            />
          </CardCompanion>
        }
      >
        <h2>Ce trebuie să conțină cererea de concediu</h2>
        <ul>
          <li>
            <strong>Datele salariatului și ale firmei:</strong> nume complet, funcția din contract și denumirea
            angajatorului.
          </li>
          <li>
            <strong>Perioada exactă și numărul de zile lucrătoare:</strong> numără doar zilele de lucru — weekendurile
            și sărbătorile legale din <Link href="/zile-libere-2027">calendarul zilelor libere 2027</Link> nu se scad
            din sold.
          </li>
          <li>
            <strong>Anul aferent concediului:</strong> precizează anul din care consumi zilele (important dacă folosești
            zile reportate din anul precedent).
          </li>
          <li>
            <strong>Înlocuitorul (dacă cere firma) și data depunerii:</strong> persoana care preia urgențele pe durata
            absenței, data întocmirii, semnătura ta și rubrica de aprobare a managerului.
          </li>
        </ul>

        <h2>Reguli utile din Codul Muncii</h2>
        <p>
          Durata minimă legală este de <strong>20 de zile lucrătoare pe an</strong>. Salariații care lucrează în condiții
          grele, periculoase sau vătămătoare, persoanele cu dizabilități și tinerii până la 18 ani beneficiază de{" "}
          <strong>cel puțin 3 zile lucrătoare suplimentare</strong> pe an (art. 147).
        </p>
        <p>
          Dacă vrei să verifici câți bani primești în luna cu concediu sau câte zile ți se cuvin proporțional dacă te-ai
          angajat în cursul anului, folosește{" "}
          <Link href="/calculator-concediu-odihna">calculatorul de concediu de odihnă</Link>.
        </p>
        <p className="source-note">
          Sursa:{" "}
          <a href="https://legislatie.just.ro/Public/DetaliiDocumentAfis/128646" target="_blank" rel="noopener">
            Codul Muncii (Legea nr. 53/2003), art. 145–153
          </a>
          .
        </p>
      </Section>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/calculator-concediu-odihna", label: "Calculator concediu de odihnă", descriere: "Indemnizația de concediu și zilele proporționale pe luni lucrate." },
          { href: "/zile-libere-2027", label: "Zile libere 2027", descriere: "Sărbătorile legale care nu se scad din concediu și punțile de minivacanță." },
          { href: "/zile-lucratoare-2027", label: "Zile lucrătoare 2027", descriere: "Tabelul lunar de zile lucrătoare pentru planificarea concediului." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
