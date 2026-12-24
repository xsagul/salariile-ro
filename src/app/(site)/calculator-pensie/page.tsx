import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { Breadcrumb, CardCompanion, Faq, Formula, H1, Hero, Lead, PaginiConexe, Repere, Section } from "@/app/components/ui";
import CalculatorPensie from "@/app/components/CalculatorPensie";
import { ReclamaIntreSectiuni, ReclamaMultiplex, ReclamaSubCalculator } from "@/app/components/Reclama";
import TabelArticol, { Lat, Lei } from "@/app/components/TabelArticol";
import {
  CASTIG_MEDIU_BASS_2026,
  PENSIE_MINIMA_2026,
  PLAFON_TAXARE_PENSIE,
  REDUCERI_PENSIE_ANTICIPATA,
  STAGIU_COMPLET_BARBATI,
  STAGIU_MINIM_PENSIE,
  VARSTA_STANDARD_BARBATI_ANI,
  VPR_2026,
  calculeazaPensieDinSalariu,
  calculeazaPensieNeta,
} from "@/lib/pensie";
import { SALARIU_MINIM } from "@/lib/fiscal";
import { personSchema } from "@/lib/person";
import { ogPage, twPage } from "@/lib/seo";

const CALE = "/calculator-pensie";
const TITLU = "Calculator pensie 2026: netă din brut și din salariu";
const DESC =
  "Vezi cât rămâne din pensia brută după taxe, cât ai putea primi la pensie după salariu și anii lucrați și la ce vârstă ieși.";

export const metadata: Metadata = {
  title: { absolute: TITLU },
  description: DESC,
  alternates: { canonical: `https://salariile.ro${CALE}` },
  openGraph: ogPage({ title: TITLU, description: DESC, path: CALE }),
  twitter: twPage({ title: TITLU, description: DESC }),
};

const lei = (n: number) => new Intl.NumberFormat("ro-RO").format(Math.round(n));

const SALARIU_15X = Math.round(CASTIG_MEDIU_BASS_2026 * 1.5);
const MATRICE_VECHIME = [15, 20, 25, 30, 35, 40].map((ani) => ({
  ani,
  minim: calculeazaPensieDinSalariu({ salariuBrut: SALARIU_MINIM, aniContributivi: ani, participaPilon2: false })!,
  mediu: calculeazaPensieDinSalariu({ salariuBrut: CASTIG_MEDIU_BASS_2026, aniContributivi: ani, participaPilon2: false })!,
  pesteMediu: calculeazaPensieDinSalariu({ salariuBrut: SALARIU_15X, aniContributivi: ani, participaPilon2: false })!,
}));

const TRANSE_NET = [3_000, 3_500, 4_000, 5_000, 6_000, 8_000].map((brut) => calculeazaPensieNeta(brut)!);

const FAQ = [
  {
    q: "Cum se calculează pensia de stat în 2026?",
    a: `Pensia brută se obține înmulțind numărul total de puncte (puncte contributive + puncte de stabilitate + puncte pentru perioade asimilate) cu Valoarea Punctului de Referință (VPR = ${VPR_2026} lei în 2026). Punctajul anual se calculează împărțind salariul brut lunar la câștigul salarial mediu brut (${lei(CASTIG_MEDIU_BASS_2026)} lei în 2026).`,
  },
  {
    q: "Cât este pensia minimă garantată în 2026?",
    a: `Indemnizația socială pentru pensionari („pensia minimă”) este de ${lei(PENSIE_MINIMA_2026)} de lei. Dacă ai cel puțin 15 ani de stagiu minim și din formula pe puncte iese o sumă mai mică, statul completează diferența până la ${lei(PENSIE_MINIMA_2026)} lei.`,
  },
  {
    q: "Cum influențează Pilonul II pensia de la stat?",
    a: "Din contribuția de 25% la pensii (CAS), 4,75% merg în contul tău privat de Pilon II, iar 20,25% la pensia publică (Pilonul I). Prin urmare, punctajul anual pentru pensia de stat se reduce proporțional (la 81%), dar primești separat suma acumulată în Pilonul II la pensionare.",
  },
  {
    q: "Cum se acordă punctele de stabilitate?",
    a: "Pentru stagiul contributiv lucrat peste 25 de ani primești suplimentar: 0,50 puncte/an între 25 și 30 de ani, 0,75 puncte/an între 30 și 35 de ani și 1,00 punct/an pentru fiecare an peste 35 de ani. Se iau în calcul doar anii contributivi cu CAS plătit, nu facultatea sau armata.",
  },
  {
    q: "Ce puncte aduc facultatea, armata sau concediul de creștere a copilului?",
    a: "Perioadele asimilate (studii superioare la zi absolvite, stagiul militar, concediul pentru creșterea copilului) primesc 0,25 puncte pentru fiecare an, fără a genera însă puncte de stabilitate.",
  },
  {
    q: "De la ce sumă se rețin CASS și impozit din pensie în 2026?",
    a: `De la ${lei(PLAFON_TAXARE_PENSIE)} de lei brut. Până la acest plafon nu se reține nimic. Peste ${lei(PLAFON_TAXARE_PENSIE)} lei se reține mai întâi CASS 10% din diferență, apoi impozit 10% pe suma rămasă după scăderea CASS.`,
  },
  {
    q: "Când te poți pensiona anticipat și ce penalizare se aplică?",
    a: "Te poți pensiona anticipat cu cel mult 5 ani înainte de vârsta standard dacă ai realizat cel puțin stagiul complet contributiv (35 de ani). Penalizarea este între 0,40% și 0,20% pentru fiecare lună de anticipare (în funcție de anii lucrați peste stagiul complet) și dispare automat la atingerea vârstei standard. Dacă ai cel puțin 5 ani peste stagiul complet, te poți retrage cu până la 5 ani mai devreme fără penalizare.",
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
          Scrie pensia brută și vezi cât primești în mână. Dacă încă lucrezi, estimează pensia din salariu sau află la ce
          vârstă ieși.
        </Lead>
      </Hero>

      <CalculatorPensie />
      <ReclamaSubCalculator />

      <Section
        companion={
          <CardCompanion
            titlu="Repere pensii 2026"
            nota="Vârsta standard a femeilor crește eșalonat până la 65 de ani în ianuarie 2035."
          >
            <Repere
              randuri={[
                ["Valoare Punct Referință (VPR)", `${VPR_2026} lei`],
                ["Câștig mediu brut BASS 2026", `${lei(CASTIG_MEDIU_BASS_2026)} lei`],
                ["Pensie minimă garantată", `${lei(PENSIE_MINIMA_2026)} lei`],
                ["Plafon scutit CASS / impozit", `${lei(PLAFON_TAXARE_PENSIE)} lei`],
                ["Stagiu minim / complet", `${STAGIU_MINIM_PENSIE} / ${STAGIU_COMPLET_BARBATI} ani`],
                ["Vârstă standard bărbați", `${VARSTA_STANDARD_BARBATI_ANI} ani`],
              ]}
            />
          </CardCompanion>
        }
      >
        <h2>Formula pe puncte, stabilitate și perioade asimilate</h2>
        <p>
          În sistemul public de pensii, pensia brută este produsul dintre numărul total de puncte și{" "}
          <strong>Valoarea Punctului de Referință ({VPR_2026} lei)</strong>. Peste 25 de ani de stagiu contributiv se
          adaugă <strong>puncte de stabilitate</strong> (0,50 pt/an între 25–30 ani, 0,75 pt/an între 30–35 ani și 1,00
          pt/an peste 35 de ani), iar perioadele asimilate (facultate la zi, armată, creștere copil) aduc câte{" "}
          <strong>0,25 puncte/an</strong>.
        </p>
        <p>
          Dacă vrei să îți aduni exact perioadele lucrate fără zile suprapuse, folosește{" "}
          <Link href="/calculator-vechime-munca">calculatorul de vechime în muncă</Link>.
        </p>

        <h2>Ce se reține din pensie în 2026 (CASS și impozit)</h2>
        <p>
          Pensiile până la <strong>{lei(PLAFON_TAXARE_PENSIE)} de lei brut</strong> sunt integral scutite. Peste acest
          prag se aplică două rețineri succesive, doar pe suma care depășește plafonul:
        </p>
        <Formula
          eticheta="Reținerile din pensia brută peste 3.000 lei"
          randuri={[
            "CASS 10%    = (pensie brută − 3.000) × 10%",
            "Impozit 10% = (pensie brută − 3.000 − CASS) × 10%",
            "Pensie netă = pensie brută − CASS − impozit",
          ]}
        />
      </Section>

      <Section wide>
        <h2>Ce pensie estimezi la 15–40 de ani vechime</h2>
        <p>
          Tabelul orientativ de mai jos arată pensia brută de stat (Pilonul I, fără Pilon II) estimată la{" "}
          <strong>VPR = {VPR_2026} lei</strong> și câștigul salarial mediu brut din 2026 (
          <strong>{lei(CASTIG_MEDIU_BASS_2026)} lei</strong>), cu punctele de stabilitate incluse peste 25 de ani și
          pragul pensiei minime de <strong>{lei(PENSIE_MINIMA_2026)} lei</strong>:
        </p>
        <TabelArticol numeric lei>
          <thead>
            <tr>
              <th scope="col">Vechime</th>
              <th scope="col"><Lat>Salariu </Lat>minim<Lat> ({lei(SALARIU_MINIM)})</Lat></th>
              <th scope="col"><Lat>Salariu </Lat>mediu<Lat> ({lei(CASTIG_MEDIU_BASS_2026)})</Lat></th>
              <th scope="col">1,5× mediu<Lat> ({lei(SALARIU_15X)})</Lat></th>
            </tr>
          </thead>
          <tbody>
            {MATRICE_VECHIME.map((r) => (
              <tr key={r.ani}>
                <th scope="row">{r.ani} ani</th>
                <td>
                  {lei(r.minim.net.pensieBruta)}<Lei />
                  {r.minim.aplicaPensieMinima ? "*" : ""}
                </td>
                <td><strong>{lei(r.mediu.net.pensieBruta)}<Lei /></strong></td>
                <td>{lei(r.pesteMediu.net.pensieBruta)}<Lei /></td>
              </tr>
            ))}
          </tbody>
        </TabelArticol>
        <p className="source-note">
          * Completată la indemnizația socială minimă de {lei(PENSIE_MINIMA_2026)} lei. Pentru participanții la Pilonul II
          (4,75% din CAS), punctele contributive din Pilonul I sunt cu 19% mai mici, diferența acumulându-se în contul
          privat de pensie.
        </p>

        <h2>Exemple pensie brută → pensie netă și pensia anticipată</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <TabelArticol numeric lei>
              <thead>
                <tr>
                  <th scope="col"><Lat>Pensie </Lat>brută</th>
                  <th scope="col">CASS<Lat> 10%</Lat></th>
                  <th scope="col">Impozit<Lat> 10%</Lat></th>
                  <th scope="col"><Lat>Pensie </Lat>netă</th>
                </tr>
              </thead>
              <tbody>
                {TRANSE_NET.map((r) => (
                  <tr key={r.pensieBruta}>
                    <th scope="row">{lei(r.pensieBruta)}<Lei /></th>
                    <td>{lei(r.cass)}<Lei /></td>
                    <td>{lei(r.impozit)}<Lei /></td>
                    <td><strong>{lei(r.pensieNeta)}<Lei /></strong></td>
                  </tr>
                ))}
              </tbody>
            </TabelArticol>
          </div>
          <div>
            <TabelArticol numeric>
              <thead>
                <tr>
                  <th scope="col">Ani peste 35</th>
                  <th scope="col">Minus pe lună</th>
                </tr>
              </thead>
              <tbody>
                {REDUCERI_PENSIE_ANTICIPATA.map((row) => (
                  <tr key={row.stagiuPesteComplet}>
                    <th scope="row">{row.stagiuPesteComplet}</th>
                    <td>{row.procentPeLuna.toLocaleString("ro-RO", { minimumFractionDigits: 2 })}%</td>
                  </tr>
                ))}
              </tbody>
            </TabelArticol>
          </div>
        </div>
        <p>
          Cu stagiul complet contributiv (35 de ani) te poți pensiona anticipat cu până la 5 ani mai devreme (diminuarea
          dispare automat la împlinirea vârstei standard). Perioadele lucrate în{" "}
          <strong>condiții deosebite sau speciale de muncă</strong> reduc separat vârsta standard și adaugă puncte
          suplimentare (0,25 pt/an pentru condiții deosebite, 0,50 pt/an pentru condiții speciale).
        </p>

        <p className="source-note">
          Surse:{" "}
          <a href="https://legislatie.just.ro/Public/DetaliiDocument/276927" target="_blank" rel="noopener">
            Legea nr. 360/2023 privind sistemul public de pensii (art. 47, 51, 58, 83–85 și Anexa nr. 5)
          </a>
          , Legea nr. 141/2025, Legea BASS nr. 44/2026 și{" "}
          <a href="https://www.cnpp.ro" target="_blank" rel="noopener">Casa Națională de Pensii Publice (CNPP)</a>.
        </p>
      </Section>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/calculator-vechime-munca", label: "Calculator vechime în muncă", descriere: "Adună perioadele lucrate fără zile dublate." },
          { href: "/salariu-mediu", label: "Salariul mediu pe economie", descriere: "Indicatorul BASS la care se raportează punctul lunar." },
          { href: "/calculator-inflatie", label: "Calculator inflație", descriere: "Cum a evoluat puterea de cumpărare în timp." },
          { href: "/", label: "Calculator salariu net", descriere: "Vezi cât plătești lunar la CAS (25%)." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
