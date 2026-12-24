import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { Breadcrumb, CardCompanion, Faq, H1, Hero, Lead, PaginiConexe, Repere, Section } from "@/app/components/ui";
import GeneratorCerere from "@/app/components/GeneratorCerere";
import { ReclamaIntreSectiuni, ReclamaMultiplex, ReclamaSusContinut } from "@/app/components/Reclama";
import { personSchema } from "@/lib/person";
import { ogPage, twPage, PAGE_LAST_MODIFIED } from "@/lib/seo";

const CALE = "/model-cerere-demisie";
const TITLU = "Model cerere demisie, cu calculator de preaviz";
const DESC =
  "Descarci cererea de demisie în Word sau PDF, cu sau fără preaviz. Scrii data și zilele de preaviz și vezi ultima zi lucrată.";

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
    a: "Nu. Demisia este un act unilateral al salariatului (art. 81 Codul Muncii): nu trebuie să scrii motivul și angajatorul nu o poate refuza. Acordul angajatorului este necesar doar dacă vrei încetarea imediată prin acordul părților (art. 55 lit. b) sau renunțarea la preaviz.",
  },
  {
    q: "Cum se numără exact cele 20 sau 45 de zile de preaviz?",
    a: "În zile lucrătoare, începând din ziua lucrătoare următoare înregistrării demisiei. De exemplu, dacă o depui luni, prima zi de preaviz este marți. Nu se numără weekendurile și sărbătorile legale. Concediul medical sau concediul fără plată suspendă preavizul — zilele rămase se reiau la întoarcere.",
  },
  {
    q: "Ce fac dacă angajatorul refuză să îmi înregistreze demisia?",
    a: "Refuzul înregistrării este ilegal (art. 81 alin. 2). Dacă nu primești număr de înregistrare pe exemplarul tău, trimite demisia prin scrisoare recomandată cu confirmare de primire și conținut declarat la sediul firmei, prin email de serviciu cu confirmare sau prin executor judecătoresc.",
  },
  {
    q: "Pot să îmi retrag demisia după ce am depus-o?",
    a: "Doar cu acordul scris al angajatorului. Odată comunicată și înregistrată, demisia este irevocabilă unilateral; renunțarea la ea depinde exclusiv de acceptul firmei.",
  },
  {
    q: "Ce se întâmplă cu zilele de concediu de odihnă neefectuate la demisie?",
    a: "Angajatorul este obligat prin lege (art. 146 alin. 3 Codul Muncii) să îți plătească în bani toate zilele de concediu de odihnă rămase neluate (inclusiv cele reportate din anii anteriori), la lichidarea finală.",
  },
  {
    q: "Pot demisiona pe loc, fără preaviz?",
    a: "Da, în trei situații: (1) ești încă în perioada de probă (notificare simplă în temeiul art. 31 alin. 3, fără preaviz); (2) angajatorul este de acord cu încetarea prin acordul părților (art. 55 lit. b) sau renunță la preaviz (art. 81 alin. 7); (3) angajatorul nu și-a îndeplinit obligațiile din contract, de ex. neplata salariului (art. 81 alin. 8).",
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
        <H1>Model cerere de demisie</H1>
        <Lead>
          Alege varianta, completează datele și descarcă cererea în Word sau PDF. Ultima zi de preaviz se calculează singură.
        </Lead>
      </Hero>

      <GeneratorCerere tip="demisie" />
      <ReclamaSusContinut format="orizontal" />

      <Section
        companion={
          <CardCompanion
            titlu="Termene cheie la demisie"
            nota="Durata exactă a preavizului este cea din contractul tău individual de muncă și nu poate depăși maximul legal."
          >
            <Repere
              randuri={[
                ["Preaviz funcții de execuție", "max. 20 zile lucrătoare"],
                ["Preaviz funcții de conducere", "max. 45 zile lucrătoare"],
                ["În perioada de probă", "0 zile preaviz"],
                ["Concediu medical în preaviz", "suspendă preavizul"],
                ["Concediu neefectuat", "se plătește la lichidare"],
                ["Exemplare de depus", "2 (cu nr. înregistrare)"],
              ]}
            />
          </CardCompanion>
        }
      >
        <h2>Ce variantă de cerere să alegi</h2>
        <ul>
          <li>
            <strong>Demisie cu preaviz:</strong> varianta standard, care nu depinde de acordul firmei. Termenul de
            preaviz începe în <strong>ziua lucrătoare următoare</strong> înregistrării (de ex., depusă luni → prima zi
            de preaviz este marți). Poți număra exact zilele lucrătoare și sărbătorile legale în{" "}
            <Link href="/zile-lucratoare-2027">tabelul zilelor lucrătoare 2027</Link>.
          </li>
          <li>
            <strong>Încetare cu acordul părților:</strong> când ambele părți convin plecarea mai devreme sau imediat.
            Dacă firma nu semnează acordul părților, depune imediat varianta cu preaviz ca să nu pierzi zile.
          </li>
          <li>
            <strong>În perioada de probă:</strong> în primele cel mult 90 de zile calendaristice (execuție) sau 120 de
            zile (conducere), contractul încetează printr-o simplă notificare scrisă, fără preaviz.
          </li>
          <li>
            <strong>Demisie fără preaviz:</strong> exclusiv când angajatorul nu respectă obligațiile din contract (de
            exemplu, neplata salariului la data scadentă).
          </li>
        </ul>
      </Section>

      <Section>
        <h2>Demisie fără preaviz: când se poate</h2>
        <p>
          Poți pleca pe loc în două situații din art. 81 al Codului Muncii. La <strong>alin. (7)</strong>, firma acceptă
          să renunțe la preaviz, în întregime sau în parte. Ai nevoie de acordul ei scris, altfel zilele în care nu vii
          sunt absențe. La <strong>alin. (8)</strong>, firma nu și-a respectat obligațiile din contract, de exemplu nu
          ți-a plătit salariul la timp. Atunci nu-ți trebuie acordul nimănui, dar scrie în cerere ce anume n-a respectat
          și păstrează dovezile.
        </p>
        <p>
          Dacă firma e de acord să pleci mai repede, cea mai simplă e încetarea cu acordul părților: alegeți împreună
          ziua și semnați amândoi.
        </p>
      </Section>

      <Section wide>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h2>Cum depui corect demisia ca să ai dovadă</h2>
            <p>
              Tipărește cererea în <strong>două exemplare</strong> (modelele Word și PDF includ rubrica de număr de
              înregistrare și confirmare de primire). Depune-o la HR sau secretariat și cere <strong>număr de înregistrare
              și dată</strong> pe exemplarul tău.
            </p>
            <p>
              Dacă lucrezi remote, poți transmite cererea semnată pe adresa oficială de email a angajatorului și cere
              confirmare scrisă. Dacă firma refuză înregistrarea, trimite documentul prin{" "}
              <strong>scrisoare recomandată cu confirmare de primire și conținut declarat</strong> la sediul social.
            </p>
          </div>
          <div>
            <h2>Ce bani și acte primești la plecare</h2>
            <p>
              La lichidare, angajatorul îți plătește zilele lucrate până la ultima zi plus compensarea în bani a zilelor
              de concediu de odihnă rămase neluate — poți verifica suma în{" "}
              <Link href="/calculator-concediu-odihna">calculatorul de concediu de odihnă</Link>. Tot la plecare primești
              decizia de încetare a contractului și adeverința de vechime.
            </p>
            <p className="source-note">
              Sursa:{" "}
              <a href="https://legislatie.just.ro/Public/DetaliiDocumentAfis/128646" target="_blank" rel="noopener">
                Codul Muncii (Legea nr. 53/2003), art. 31 alin. (3), art. 55 lit. b), art. 81 și art. 146 alin. (3)
              </a>
              .
            </p>
          </div>
        </div>
      </Section>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/zile-lucratoare-2027", label: "Zile lucrătoare 2027", descriere: "Numără exact cele 20 sau 45 de zile lucrătoare de preaviz." },
          { href: "/zile-libere-2027", label: "Zile libere 2027", descriere: "Sărbătorile legale care nu intră în calculul preavizului." },
          { href: "/calculator-concediu-odihna", label: "Calculator concediu de odihnă", descriere: "Câți bani primești la lichidare pe zilele rămase neluate." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
