import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { Breadcrumb, CardCompanion, Faq, H1, Hero, Lead, PaginiConexe, Prose, Repere, Section } from "@/app/components/ui";
import GeneratorCerere from "@/app/components/GeneratorCerere";
import { ReclamaIntreSectiuni, ReclamaMultiplex, ReclamaSusContinut } from "@/app/components/Reclama";
import { personSchema } from "@/lib/person";
import { ogPage, twPage, PAGE_LAST_MODIFIED } from "@/lib/seo";

const CALE = "/model-cerere-concediu";
const TITLU = "Model Cerere Concediu de Odihnă (PDF & Word), fără plată";
const DESC =
  "Model cerere concediu de odihnă, concediu fără plată și zile libere pentru evenimente familiale: copiază textul pentru Word sau descarcă PDF gratuit.";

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
    a: "Nu. În cererea de concediu treci doar numărul de zile lucrătoare din interval. Sărbătorile legale în care nu se lucrează și zilele de weekend nu se scad din concediul de odihnă anual (art. 145 alin. 3 Codul Muncii).",
  },
  {
    q: "Cu câte zile înainte trebuie depusă cererea de concediu?",
    a: "Codul Muncii nu impune un număr fix de zile pentru cererile individuale, dar cere ca concediul să fie programat (art. 148). Verifică regulamentul intern al firmei — uzual se cere depunerea cu 5–15 zile înainte.",
  },
  {
    q: "Câte zile libere plătite se dau pentru evenimente familiale deosebite?",
    a: "Numărul exact este stabilit în contractul colectiv de muncă sau regulamentul intern (uzual: 5 zile pentru căsătoria salariatului, 2–3 zile pentru căsătoria unui copil sau decesul unei rude apropiate). Separat, tații au dreptul legal la 10 zile lucrătoare de concediu paternal (15 zile cu curs de puericultură), plătite integral.",
  },
  {
    q: "Concediul fără plată îmi afectează vechimea și concediul de odihnă?",
    a: "Da. Pe durata concediului fără plată (art. 153) contractul individual de muncă se suspendă, deci perioada nu se pune la vechimea în muncă, la stagiul de pensie și nici la acumularea de zile de concediu de odihnă.",
  },
  {
    q: "Primesc tichete de masă pe zilele de concediu de odihnă?",
    a: "Nu. Tichetele de masă se acordă numai pentru zilele efectiv lucrate. Indemnizația de concediu de odihnă este însă cel puțin egală cu salariul din contract (sau media ultimelor 3 luni, dacă e mai mare).",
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
        <H1>Model cerere concediu de odihnă (PDF și Word)</H1>
        <Lead>
          Modele pregătite pentru concediu de odihnă, concediu fără plată și zile libere plătite pentru evenimente
          familiale. Copiază textul în Word sau descarcă PDF-ul gata de semnat.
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
                ["Sărbători legale în concediu", "nu se scad din sold"],
                ["Termen reportare", "18 luni în anul următor"],
                ["Concediu paternal", "10 zile (+5 cu curs)"],
                ["Compensare în bani", "doar la încetarea CIM"],
              ]}
            />
          </CardCompanion>
        }
      >
        <Prose>
          <h2>Cum completezi corect cererea de concediu</h2>
          <p>
            Înainte să treci numărul de zile lucrătoare în cerere, verifică dacă în intervalul ales pică vreo sărbătoare
            legală — acea zi nu se scade din soldul tău. Poți verifica imediat toate sărbătorile și punțile din{" "}
            <Link href="/zile-libere-2027">calendarul zilelor libere 2027</Link> (iar dacă ai copii la școală, le poți
            lega cu <Link href="/vacante-scolare-2026-2027">vacanțele școlare 2026–2027</Link>).
          </p>
          <p>
            Dacă vrei să știi exact cât primești în luna cu concediu sau câte zile ți se cuvin proporțional dacă te-ai
            angajat în cursul anului, folosește{" "}
            <Link href="/calculator-concediu-odihna">calculatorul de concediu de odihnă</Link>.
          </p>

          <h2>Diferența dintre cele 3 tipuri de cereri</h2>
          <ul>
            <li>
              <strong>Concediu de odihnă (art. 145–150):</strong> plătit cel puțin la nivelul salariului normal;
              minimum 20 de zile lucrătoare pe an.
            </li>
            <li>
              <strong>Concediu fără plată (art. 153):</strong> necesită acordul angajatorului; nu este plătit și suspendă
              contractul pe perioada respectivă.
            </li>
            <li>
              <strong>Evenimente familiale deosebite (art. 152):</strong> zile libere plătite în plus față de concediul
              de odihnă, pentru căsătorie, naștere sau deces în familie (cu act doveditor atașat).
            </li>
          </ul>
          <p className="source-note">
            Sursa:{" "}
            <a href="https://legislatie.just.ro/Public/DetaliiDocumentAfis/128646" target="_blank" rel="noopener">
              Codul Muncii (Legea nr. 53/2003), art. 145–153
            </a>
            .
          </p>
        </Prose>
      </Section>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/calculator-concediu-odihna", label: "Calculator concediu de odihnă", descriere: "Indemnizația de concediu și zilele proporționale." },
          { href: "/zile-libere-2027", label: "Zile libere 2027", descriere: "Sărbătorile legale și punțile pentru minivacanțe." },
          { href: "/vacante-scolare-2026-2027", label: "Vacanțe școlare 2026–2027", descriere: "Cele 5 module și vacanța de schi 2027 pe județe." },
          { href: "/model-cerere-demisie", label: "Model cerere demisie", descriere: "Demisie cu preaviz, acordul părților și fără preaviz (PDF/Word)." },
          { href: "/", label: "Calculator salariu net", descriere: "Brut în net pentru orice salariu." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
