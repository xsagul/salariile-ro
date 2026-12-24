import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { Breadcrumb, CardCompanion, Faq, Formula, H1, Hero, Lead, PaginiConexe, Repere, Section } from "@/app/components/ui";
import CalculatorConcediuMedical from "@/app/components/CalculatorConcediuMedical";
import { ReclamaSubCalculator } from "@/app/components/Reclama";
import {
  CASTIG_MEDIU_BASS,
  PLAFON_BAZA_LUNARA,
  calculeazaDinCertificat,
} from "@/lib/concediu-medical";
import { personSchema } from "@/lib/person";
import { ogPage, twPage } from "@/lib/seo";

const TITLU = "Calculator concediu medical 2027: cât primești net";
const DESC =
  "Scrii datele de pe certificat și vezi cât primești în mână: 55%, 65% sau 75%, prima zi neplătită, taxele și cât plătesc firma și statul.";

export const metadata: Metadata = {
  title: { absolute: TITLU },
  description: DESC,
  alternates: { canonical: "https://salariile.ro/calculator-concediu-medical" },
  openGraph: ogPage({ title: TITLU, description: DESC, path: "/calculator-concediu-medical" }),
  twitter: twPage({ title: TITLU, description: DESC }),
};

const fmt = (n: number) => new Intl.NumberFormat("ro-RO").format(n);

// O săptămână de luni până duminică, respectiv o lună întreagă de maternitate.
const EX_5Z = calculeazaDinCertificat({ venitBrutMediu6Luni: 6000, cod: "01", deLa: "2027-02-01", panaLa: "2027-02-07" })!;
const EX_MAT = calculeazaDinCertificat({ venitBrutMediu6Luni: 6000, cod: "08", deLa: "2027-03-01", panaLa: "2027-03-31" })!;

const FAQ = [
  {
    q: "Cu cât se plătește concediul medical pentru boală obișnuită (cod 01)?",
    a: `Procentul crește cu durata bolii: 55% până la 7 zile calendaristice, 65% între 8 și 14 zile și 75% de la 15 zile în sus. La un salariu de 6.000 lei brut și o săptămână de concediu, de luni până duminică, se plătesc 4 zile: ${fmt(EX_5Z.indemnizatieBruta)} lei brut, adică ${fmt(EX_5Z.indemnizatieNeta)} lei în mână.`,
  },
  {
    q: "Se mai plătește prima zi de concediu medical?",
    a: "Pentru majoritatea certificatelor emise până la finalul lui 2027, nu: prima zi lucrătoare a episodului de boală rămâne neplătită, o singură dată pe episod. Fac excepție maternitatea, riscul maternal, îngrijirea unui pacient oncologic, programele naționale de sănătate și internarea în spital.",
  },
  {
    q: "Cine plătește concediul medical: angajatorul sau Casa de Sănătate?",
    a: "La boală obișnuită, firma plătește zilele 2–6, iar statul de la a 7-a încolo. Zilele se numără în calendar, cu tot cu weekend, dar se plătesc doar cele lucrătoare. La maternitate, copil bolnav, risc maternal și îngrijirea unui pacient oncologic plătește numai statul. Banii îți vin prin firmă în toate cazurile.",
  },
  {
    q: "Ce taxe se opresc din concediul medical?",
    a: `Pensia (CAS 25%) se calculează pe o bază fixată de lege, 35% din câștigul salarial mediu brut BASS (${fmt(CASTIG_MEDIU_BASS)} lei), proporțional cu zilele plătite. Sănătatea (CASS 10%) se oprește la boală obișnuită (cod 01), nu și la urgențe, maternitate, copil bolnav sau oncologic. Impozitul de 10% nu se oprește la maternitate, copil bolnav, risc maternal și oncologic.`,
  },
  {
    q: "Cât iei în mână în concediul de maternitate (cod 08)?",
    a: `Indemnizația de maternitate este 85% din brutul mediu, fără prima zi neplătită, fără CASS și fără impozit (rămâne doar CAS-ul plafonat). La 6.000 lei brut, pentru toată luna martie 2027 primești în mână ${fmt(EX_MAT.indemnizatieNeta)} lei.`,
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
        { "@type": "ListItem", position: 2, name: "Calculator concediu medical", item: "https://salariile.ro/calculator-concediu-medical" },
      ],
    },
    {
      "@type": "WebApplication",
      name: TITLU,
      url: "https://salariile.ro/calculator-concediu-medical",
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
        <Breadcrumb items={[{ href: "/", label: "Acasă" }, { label: "Calculator concediu medical" }]} />
        <H1>Calculator concediu medical 2027</H1>
        <Lead>
          Scrie salariul și datele de pe certificat. Numărăm zilele lucrătoare și îți spunem cât primești în mână.
        </Lead>
      </Hero>

      <CalculatorConcediuMedical />
      <ReclamaSubCalculator />

      <Section
        companion={
          <CardCompanion titlu="Cât se plătește pe fiecare cod">
            <Repere
              randuri={[
                ["Cod 01 (1–7 zile)", "55%"],
                ["Cod 01 (8–14 zile)", "65%"],
                ["Cod 01 (15+ zile)", "75%"],
                ["Cod 06 (urgență)", "100%"],
                ["Cod 08 (maternitate)", "85%"],
                ["Cod 09 (copil bolnav)", "85%"],
                ["Cod 15 (risc maternal)", "75%"],
              ]}
            />
          </CardCompanion>
        }
      >
        <h2>Cum se calculează concediul medical</h2>
        <p>
          Calculul pornește de la salariul brut din ultimele 6 luni, dar cel mult {fmt(PLAFON_BAZA_LUNARA)} lei pe lună (12 salarii minime). Se plătesc numai zilele lucrătoare din certificat.
        </p>
        <Formula
          eticheta="Formula concediului medical"
          randuri={[
            "O zi de concediu  = brut pe 6 luni ÷ zilele lucrătoare din ele",
            "Indemnizație brută= o zi × procentul codului × zilele plătite",
            `Baza pentru CAS   = 35% × ${fmt(CASTIG_MEDIU_BASS)} lei × zile plătite ÷ zilele lunii`,
            "În mână           = brut − CAS 25% − CASS 10% (cod 01) − impozit 10%",
          ]}
        />
        <p>
          La boala obișnuită (cod 01), procentul de 55%, 65% sau 75% se alege după cât durează tot episodul de boală, chiar dacă medicul îți dă două certificate legate. În plus, prima zi lucrătoare nu se plătește, cu excepția maternității, riscului maternal, îngrijirii unui pacient oncologic, programelor naționale de sănătate și internării în spital.
        </p>
        <p>
          Lista tuturor codurilor, de la 01 la 17, și condiția de 6 luni de cotizare sunt în{" "}
          <Link href="/noutati/concediu-medical-2026">ghidul codurilor de concediu medical</Link>.
        </p>
        <p className="source-note">
          Surse:{" "}
          <a href="https://legislatie.just.ro/Public/DetaliiDocument/66611" target="_blank" rel="noopener">OUG 158/2005</a>,
          Legea 141/2025, OUG 91/2025, Legea 64/2026 și{" "}
          <a href="https://legislatie.just.ro/Public/DetaliiDocument/171282" target="_blank" rel="noopener">Codul Fiscal (art. 62, 143, 154–155)</a>.
          Suma de {fmt(CASTIG_MEDIU_BASS)} lei e câștigul mediu brut din bugetul asigurărilor sociale pe 2026 (Legea 44/2026).
        </p>
      </Section>

      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/noutati/concediu-medical-2026", label: "Codurile de concediu medical", descriere: "Lista 01–17, excepțiile și condiția de 6 luni." },
          { href: "/calculator-indemnizatie-crestere-copil", label: "Calculator creștere copil", descriere: "85% din net, plafoane și reținerea de 10%." },
          { href: "/calculator-concediu-odihna", label: "Calculator concediu de odihnă", descriere: "Indemnizația de concediu și zilele rămase." },
          { href: "/", label: "Calculator salariu net", descriere: "Transformă brutul în net și vezi taxele." },
          { href: "/zile-lucratoare-2027", label: "Zile lucrătoare 2027", descriere: "Câte zile lucrătoare are fiecare lună." },
        ]}
      />
    </>
  );
}
