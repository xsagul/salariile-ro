import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { Breadcrumb, CardCompanion, Faq, H1, Hero, Lead, PaginiConexe, Prose, Repere, Section } from "@/app/components/ui";
import GeneratorCerere from "@/app/components/GeneratorCerere";
import { ReclamaIntreSectiuni, ReclamaMultiplex, ReclamaSusContinut } from "@/app/components/Reclama";
import { personSchema } from "@/lib/person";
import { ogPage, twPage, PAGE_LAST_MODIFIED } from "@/lib/seo";

const CALE = "/model-cerere-demisie";
const TITLU = "Model Cerere Demisie (PDF & Word): cu și fără preaviz";
const DESC =
  "Model cerere de demisie gata de completat (PDF și Word): demisie cu preaviz (20/45 zile), încetare prin acordul părților și demisie fără preaviz.";

export const metadata: Metadata = {
  title: { absolute: TITLU },
  description: DESC,
  alternates: { canonical: `https://salariile.ro${CALE}` },
  openGraph: ogPage({ title: TITLU, description: DESC, path: CALE }),
  twitter: twPage({ title: TITLU, description: DESC }),
};

const FAQ = [
  {
    q: "Trebuie să motivez demisia sau să mi-o aprobe angajatorul?",
    a: "Nu. Demisia este un act unilateral al salariatului (art. 81 Codul Muncii): nu trebuie să scrii motivul și angajatorul nu o poate refuza. Acordul angajatorului este necesar doar dacă vrei să pleci fără preaviz, prin acordul părților (art. 55 lit. b).",
  },
  {
    q: "Cum se numără cele 20 sau 45 de zile de preaviz?",
    a: "În zile lucrătoare, începând cu ziua lucrătoare următoare înregistrării demisiei. Nu se numără weekendurile și nici sărbătorile legale. Zilele de concediu medical sau concediu fără plată suspendă preavizul; concediul de odihnă nu îl prelungește, dar rămâne la acordul angajatorului.",
  },
  {
    q: "Ce fac dacă angajatorul refuză să îmi înregistreze demisia?",
    a: "Refuzul înregistrării este ilegal (art. 81 alin. 2). Dacă nu primești număr de înregistrare pe exemplarul tău, trimite demisia prin scrisoare recomandată cu confirmare de primire și conținut declarat la sediul firmei sau prin email oficial/executor judecătoresc. Ai dreptul să faci dovada demisiei prin orice mijloc de probă.",
  },
  {
    q: "Ce se întâmplă cu zilele de concediu de odihnă neefectuate la demisie?",
    a: "Angajatorul este obligat prin lege (art. 146 alin. 3 Codul Muncii) să îți plătească în bani toate zilele de concediu de odihnă rămase neefectuate (inclusiv zilele reportate din anii anteriori), la lichidarea finală.",
  },
  {
    q: "Pot demisiona pe loc, fără preaviz?",
    a: "Da, în trei situații: (1) ești încă în perioada de probă (o simplă notificare scrisă, fără preaviz); (2) angajatorul este de acord cu renunțarea la preaviz sau cu încetarea prin acordul părților; (3) angajatorul nu și-a îndeplinit obligațiile din contract (de ex. neplata salariului la termen — art. 81 alin. 8).",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
        { "@type": "ListItem", position: 2, name: "Model cerere demisie", item: `https://salariile.ro${CALE}` },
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
        <Breadcrumb items={[{ href: "/", label: "Acasă" }, { label: "Model cerere demisie" }]} />
        <H1>Model cerere demisie (PDF și Word)</H1>
        <Lead>
          Alege varianta potrivită (cu preaviz, prin acordul părților sau fără preaviz), copiază textul pentru Word sau
          descarcă PDF-ul gata de printat — gol ori completat direct în browser.
        </Lead>
      </Hero>

      <GeneratorCerere tip="demisie" />
      <ReclamaSusContinut format="orizontal" />

      <Section
        companion={
          <CardCompanion
            titlu="Termene cheie la demisie"
            nota="Durata exactă a preavizului este cea scrisă în contractul tău individual de muncă și nu poate depăși limitele maxime din lege."
          >
            <Repere
              randuri={[
                ["Preaviz funcții de execuție", "max. 20 zile lucrătoare"],
                ["Preaviz funcții de conducere", "max. 45 zile lucrătoare"],
                ["În perioada de probă", "0 zile preaviz"],
                ["Concediu neefectuat", "se plătește la lichidare"],
                ["Exemplare de depus", "2 (unul cu nr. înregistrare)"],
              ]}
            />
          </CardCompanion>
        }
      >
        <Prose>
          <h2>Ce variantă să alegi</h2>
          <ul>
            <li>
              <strong>Demisie cu preaviz (art. 81 alin. 1):</strong> varianta standard, care nu depinde de acordul
              firmei. Termenul de preaviz se calculează strict în zile lucrătoare — poți verifica zilele lucrătoare și
              sărbătorile legale din lună în <Link href="/zile-lucratoare-2027">tabelul zilelor lucrătoare 2027</Link>.
            </li>
            <li>
              <strong>Încetare cu acordul părților (art. 55 lit. b):</strong> cea mai folosită când vrei să pleci mai
              repede sau imediat. Modelul de mai sus include clauza de siguranță: dacă firma nu aprobă acordul părților,
              documentul rămâne valabil ca notificare de demisie cu preaviz, ca să nu pierzi zile.
            </li>
            <li>
              <strong>Demisie fără preaviz (art. 81 alin. 8):</strong> doar când angajatorul nu respectă obligațiile din
              contract (de exemplu, neplata salariului la data scadentă).
            </li>
          </ul>

          <h2>Cum depui corect demisia ca să ai dovadă</h2>
          <p>
            Tipărește cererea în <strong>două exemplare</strong> (PDF-ul descărcat include jos rubrica de confirmare de
            primire). Depune-o la HR sau la secretariat și cere <strong>număr de înregistrare și dată</strong> pe
            exemplarul tău. Dacă lucrezi remote, trimite cererea semnată de pe adresa oficială de email și cere confirmare
            scrisă de primire.
          </p>

          <h2>Ce bani și documente primești la plecare</h2>
          <p>
            La încetarea contractului, firma trebuie să îți plătească zilele lucrate până la ultima zi plus compensarea
            în bani a zilelor de concediu de odihnă rămase neluate — poți calcula suma exactă în{" "}
            <Link href="/calculator-concediu-odihna">calculatorul de concediu de odihnă</Link>. Tot la plecare primești
            decizia de încetare și adeverința de vechime (și poți verifica istoricul oficial în{" "}
            <Link href="/noutati/reges-online">REGES-ONLINE</Link>).
          </p>
          <p className="source-note">
            Sursa:{" "}
            <a href="https://legislatie.just.ro/Public/DetaliiDocumentAfis/128646" target="_blank" rel="noopener">
              Codul Muncii (Legea nr. 53/2003), art. 55 lit. b), art. 81 și art. 146 alin. (3)
            </a>
            .
          </p>
        </Prose>
      </Section>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/model-cerere-concediu", label: "Model cerere concediu", descriere: "Concediu de odihnă, fără plată și evenimente familiale (PDF/Word)." },
          { href: "/calculator-concediu-odihna", label: "Calculator concediu de odihnă", descriere: "Câți bani primești pe zilele rămase neluate la plecare." },
          { href: "/calculator-vechime-munca", label: "Calculator vechime în muncă", descriere: "Adună exact perioadele din adeverințele de vechime." },
          { href: "/zile-lucratoare-2027", label: "Zile lucrătoare 2027", descriere: "Numără exact cele 20 sau 45 de zile lucrătoare de preaviz." },
          { href: "/", label: "Calculator salariu net", descriere: "Compară netul ofertei noi de salariu." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
