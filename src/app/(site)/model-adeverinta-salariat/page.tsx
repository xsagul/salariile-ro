import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { Breadcrumb, CardCompanion, Faq, H1, Hero, Lead, PaginiConexe, Repere, Section } from "@/app/components/ui";
import GeneratorCerere from "@/app/components/GeneratorCerere";
import { ReclamaIntreSectiuni, ReclamaMultiplex, ReclamaSusContinut } from "@/app/components/Reclama";
import { personSchema } from "@/lib/person";
import { ogPage, twPage, PAGE_LAST_MODIFIED } from "@/lib/seo";

const CALE = "/model-adeverinta-salariat";
const TITLU = "Model adeverință de salariat 2027 (Word și PDF)";
const DESC =
  "Model de adeverință de salariat gata de completat, în Word și PDF: simplă, cu venitul pe trei luni sau cererea către firmă.";

export const metadata: Metadata = {
  title: { absolute: TITLU },
  description: DESC,
  alternates: { canonical: `https://salariile.ro${CALE}` },
  openGraph: ogPage({ title: TITLU, description: DESC, path: CALE }),
  twitter: twPage({ title: TITLU, description: DESC }),
};

const FAQ = [
  {
    q: "Poate firma să refuze adeverința?",
    a: "Nu. Dacă o ceri, angajatorul e obligat să îți dea un document cu activitatea, durata ei, salariul și vechimea (art. 34 alin. 5 din Codul Muncii). Obligația e valabilă și după ce ai plecat din firmă. Cere-o în scris și ia număr de înregistrare.",
  },
  {
    q: "În cât timp trebuie să o primesc?",
    a: "Codul Muncii nu pune un termen pentru o firmă care funcționează. Scrie în cerere data până la care îți trebuie. Dacă firma e în insolvență, faliment sau lichidare, cel care o administrează are cel mult 60 de zile.",
  },
  {
    q: "Cât timp e valabilă?",
    a: "Legea nu spune. Termenul îl pune cel care ți-o cere, de obicei 30 de zile. Întreabă înainte, ca să nu fie nevoie de alta.",
  },
  {
    q: "Pot folosi extrasul din REGES în locul ei?",
    a: "Uneori. Extrasul din registrul salariaților îl descarci singur și arată contractele, funcția și salariul, iar legea îl acceptă ca dovadă de vechime. O bancă sau o creșă poate cere totuși adeverința semnată de firmă.",
  },
  {
    q: "E bună și pentru concediul medical?",
    a: "Nu. Acolo firma completează alt formular, cu zilele de concediu medical pe care le-ai avut deja. Cere-l separat la resurse umane.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
        { "@type": "ListItem", position: 2, name: "Model adeverință salariat", item: `https://salariile.ro${CALE}` },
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
      datePublished: "2026-12-24",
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
        <Breadcrumb items={[{ href: "/", label: "Acasă" }, { label: "Model adeverință salariat" }]} />
        <H1>Model adeverință de salariat</H1>
        <Lead>
          Completează datele și descarcă adeverința în Word sau PDF, apoi du-o la firmă pentru semnătură. Datele rămân în
          browserul tău.
        </Lead>
      </Hero>

      <GeneratorCerere tip="adeverinta" />
      <ReclamaSusContinut format="orizontal" />

      <Section
        companion={
          <CardCompanion titlu="Ce ți se poate cere" nota="Întreabă întotdeauna instituția ce vrea să scrie în adeverință. Unele au formularul lor.">
            <Repere
              randuri={[
                ["Creșă, grădiniță, școală", "adeverința simplă"],
                ["Ajutoare de la primărie", "cu venitul"],
                ["Credit la bancă", "cu venitul"],
                ["Chirie", "de obicei cu venitul"],
                ["Concediu medical", "alt formular, de la firmă"],
              ]}
            />
          </CardCompanion>
        }
      >
        <h2>Ce trebuie să scrie în ea</h2>
        <ul>
          <li>numele și CUI-ul firmei, numărul de înregistrare și data;</li>
          <li>numele tău și CNP-ul, pe care îl treci de mână după ce tipărești;</li>
          <li>numărul contractului, funcția și data angajării;</li>
          <li>dacă lucrezi cu normă întreagă și dacă ai contract fără termen;</li>
          <li>salariul brut, iar pentru bancă și netul din ultimele luni;</li>
          <li>pentru ce îți trebuie, plus semnătura celui care reprezintă firma.</li>
        </ul>
        <p>
          Salariul din adeverință e cel brut, din contract. Dacă ți se cere netul și vrei să-l verifici, pune brutul în{" "}
          <Link href="/">calculatorul de salariu</Link>.
        </p>

        <h2>Cum o obții</h2>
        <p>
          Cere-o în scris la resurse umane sau la contabilitate. Dacă firma nu are un model, dă-i-l pe acesta gata
          completat: îi rămâne de verificat, de înregistrat și de semnat. O semnează angajatorul, nu tu.
        </p>
        <p>
          Dacă ți se tot amână, folosește varianta „Cererea către firmă” și cere număr de înregistrare. Pentru refuzul de
          a elibera adeverința, firma poate fi amendată de Inspecția Muncii.
        </p>

        <h2>Dacă ai nevoie de venitul de la ANAF</h2>
        <p>
          Unele instituții cer adeverința de venit de la ANAF, nu de la firmă. Pe aceea o iei gratuit din Spațiul Privat
          Virtual și arată veniturile pe un an întreg.
        </p>
        <p className="source-note">
          Sursa:{" "}
          <a href="https://www.rubinian.com/codul-muncii-titlul-2-capitolul-1" target="_blank" rel="noopener">
            Codul Muncii (Legea nr. 53/2003), art. 34 alin. (5)–(6¹)
          </a>
          , text actualizat la 21 decembrie 2026, și art. 260.
        </p>
      </Section>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/fluturas-salariu", label: "Fluturaș de salariu", descriere: "Ce înseamnă fiecare rând și cum verifici netul." },
          { href: "/calculator-vechime-munca", label: "Calculator vechime în muncă", descriere: "Aduni perioadele lucrate la mai multe firme." },
          { href: "/model-cerere-concediu", label: "Model cerere de concediu", descriere: "Concediu de odihnă, fără plată sau pentru evenimente de familie." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
