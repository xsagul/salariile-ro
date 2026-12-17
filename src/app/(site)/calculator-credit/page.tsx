import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { Breadcrumb, CardCompanion, Faq, Formula, H1, Hero, Lead, PaginiConexe, Prose, Repere, Section } from "@/app/components/ui";
import CalculatorCredit from "@/app/components/CalculatorCredit";
import { ReclamaIntreSectiuni, ReclamaMultiplex, ReclamaSubCalculator } from "@/app/components/Reclama";
import TabelArticol from "@/app/components/TabelArticol";
import { calculeazaCredit, calculeazaEligibilitateCredit } from "@/lib/credit";
import { personSchema } from "@/lib/person";
import { ogPage, twPage } from "@/lib/seo";

const CALE = "/calculator-credit";
const TITLU = "Calculator Credit 2026: rată lunară, dobândă și prag BNR";
const DESC =
  "Calculează rata lunară pentru credit ipotecar sau de nevoi personale, compară rate egale cu descrescătoare, rambursarea anticipată și creditul maxim BNR.";

export const metadata: Metadata = {
  title: { absolute: TITLU },
  description: DESC,
  alternates: { canonical: `https://salariile.ro${CALE}` },
  openGraph: ogPage({ title: TITLU, description: DESC, path: CALE }),
  twitter: twPage({ title: TITLU, description: DESC }),
};

const lei = (n: number) => new Intl.NumberFormat("ro-RO").format(Math.round(n));

const EX_EGALE = calculeazaCredit({ suma: 350_000, dobandaAnuala: 6.5, luni: 300, tipRambursare: "egale" })!;
const EX_DESCR = calculeazaCredit({ suma: 350_000, dobandaAnuala: 6.5, luni: 300, tipRambursare: "descrescatoare" })!;
const EX_ANTICIPAT = calculeazaCredit({
  suma: 350_000,
  dobandaAnuala: 6.5,
  luni: 300,
  tipRambursare: "egale",
  rambursareAnticipataLunara: 500,
})!;

const TABEL_BNR = [4_000, 5_000, 6_000, 8_000, 10_000, 12_000].map((venit) => ({
  venit,
  std: calculeazaEligibilitateCredit({ venitNetLunar: venit, dobandaAnuala: 6.5, luni: 300, primaLocuinta: false })!,
  prima: calculeazaEligibilitateCredit({ venitNetLunar: venit, dobandaAnuala: 6.5, luni: 300, primaLocuinta: true })!,
}));

const FAQ = [
  {
    q: "Ce aleg: rate egale sau rate descrescătoare?",
    a: `La rate descrescătoare plătești mai puțină dobândă pe total (de exemplu, la 350.000 lei pe 25 de ani la 6,5%, economisești ${lei(EX_EGALE.dobandaTotala - EX_DESCR.dobandaTotala)} lei față de rate egale), dar prima rată e mai mare (${lei(EX_DESCR.primaRata)} lei vs ${lei(EX_EGALE.primaRata)} lei), deci ceri un venit net mai mare ca să te încadrezi la pragul BNR.`,
  },
  {
    q: "La rambursarea anticipată e mai avantajoasă scăderea perioadei sau a ratei?",
    a: "Matematic, scăderea perioadei economisește de câteva ori mai multă dobândă, pentru că scurtezi numărul de luni în care soldul produce dobândă. Scăderea ratei ajută doar dacă ai nevoie de mai mult spațiu în bugetul lunar curent.",
  },
  {
    q: "Cum influențează cardul de credit sau overdraftul suma maximă pe care o pot împrumuta?",
    a: "Băncile scad din gradul tău de îndatorare aproximativ 3% pe lună din limita aprobată a cardurilor de credit și a descoperitului de cont, chiar dacă nu ai cheltuit niciun leu din ele. Închiderea unui card de 20.000 lei nefolosit îți eliberează cam 600 lei/lună la rata maximă.",
  },
  {
    q: "Există comision pentru rambursarea anticipată a unui credit ipotecar?",
    a: "Pentru creditele ipotecare cu dobândă variabilă (IRCC + marjă), comisionul de rambursare anticipată este 0% prin lege (OUG 52/2016). La creditele cu dobândă fixă, majoritatea băncilor din România nu mai percep comision, însă verifică contractul înainte de semnare.",
  },
  {
    q: "Ce avans minim cer băncile pentru un credit ipotecar?",
    a: "De regulă, 15% pentru prima locuință cumpărată prin credit în lei (5% prin programul Noua Casă, în limita plafonului) și 25% dacă deții deja o locuință sau iei creditul în valută.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
        { "@type": "ListItem", position: 2, name: "Calculator credit", item: `https://salariile.ro${CALE}` },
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
        <Breadcrumb items={[{ href: "/", label: "Acasă" }, { label: "Calculator credit" }]} />
        <H1>Calculator credit 2026</H1>
        <Lead>
          Simulează rata lunară și scadențarul pentru un credit ipotecar sau de nevoi personale, testează impactul
          rambursării anticipate sau află cât poți împrumuta după salariul tău net.
        </Lead>
      </Hero>

      <CalculatorCredit />
      <ReclamaSubCalculator />

      <Section
        companion={
          <CardCompanion
            titlu="Praguri BNR de îndatorare"
            nota="Pentru credite în valută, plafonul BNR coboară la 20% din venitul net."
          >
            <Repere
              randuri={[
                ["Credit în lei standard", "max. 40% din net"],
                ["Prima locuință (în lei)", "max. 45% din net"],
                ["Card credit / overdraft", "~3% / lună din limită"],
                ["Avans ipotecar uzual", "15% – 25%"],
              ]}
            />
          </CardCompanion>
        }
      >
        <Prose>
          <h2>Cum se calculează rata și cât contează rambursarea anticipată</h2>
          <p>
            La un credit cu <strong>rate egale (anuități)</strong>, suma plătită lunar rămâne constantă cât timp dobânda
            nu se schimbă: în primii ani, cea mai mare parte din rată merge spre dobândă, iar abia în a doua jumătate
            scade rapid soldul. La <strong>rate descrescătoare</strong>, rambursezi aceeași felie de principal în fiecare
            lună, deci dobânda totală e mai mică.
          </p>
          <Formula
            eticheta="Exemplu: 350.000 lei pe 25 ani, dobândă 6,5%"
            randuri={[
              `Rate egale           = ${lei(EX_EGALE.primaRata)} lei/lună | dobândă ${lei(EX_EGALE.dobandaTotala)} lei`,
              `Rate descrescătoare  = ${lei(EX_DESCR.primaRata)} → ${lei(EX_DESCR.ultimaRata)} lei | dobândă ${lei(EX_DESCR.dobandaTotala)} lei`,
              `+500 lei anticipat   = economisești ${lei(EX_ANTICIPAT.dobandaEconomisita)} lei (${EX_ANTICIPAT.luniEconomisite} luni mai puțin)`,
            ]}
          />
          <p>
            Chiar și o rambursare anticipată recurentă mică (de exemplu, 500 de lei pe lună cu scăderea perioadei) taie
            ani întregi din durata creditului, pentru că banii intră direct în principal, fără dobândă.
          </p>

          <h2>Cât credit poți lua după salariul net (regula BNR)</h2>
          <p>
            Estimare pentru un credit ipotecar în lei pe 25 de ani, la o dobândă orientativă de 6,5% pe an, fără alte
            rate active. Dacă ai doar suma brută din ofertă, află întâi netul în{" "}
            <Link href="/">calculatorul de salariu net</Link>.
          </p>
          <TabelArticol numeric>
            <thead>
              <tr>
                <th scope="col">Venit net lunar</th>
                <th scope="col">Rată max. 40%</th>
                <th scope="col">Credit max. (40%)</th>
                <th scope="col">Rată max. 45%</th>
                <th scope="col">Credit max. (45%)</th>
              </tr>
            </thead>
            <tbody>
              {TABEL_BNR.map((row) => (
                <tr key={row.venit}>
                  <th scope="row">{lei(row.venit)} lei</th>
                  <td>{lei(row.std.rataMaximaNoua)} lei</td>
                  <td><strong>{lei(row.std.sumaMaximaCredit)} lei</strong></td>
                  <td>{lei(row.prima.rataMaximaNoua)} lei</td>
                  <td><strong>{lei(row.prima.sumaMaximaCredit)} lei</strong></td>
                </tr>
              ))}
            </tbody>
          </TabelArticol>

          <p className="source-note">
            Surse: Regulamentul BNR nr. 17/2012 privind unele condiții de creditare (cu modificările ulterioare) și OUG
            nr. 52/2016 privind contractele de credit oferite consumatorilor pentru bunuri imobile.
          </p>
        </Prose>
      </Section>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />

      <PaginiConexe
        linkuri={[
          { href: "/", label: "Calculator salariu net", descriere: "Află venitul net exact luat în calcul de bancă." },
          { href: "/calculator-inflatie", label: "Calculator inflație", descriere: "Cum afectează inflația rata reală pe termen lung." },
          { href: "/calculator-dividende", label: "Calculator dividende și SRL", descriere: "Veniturile din dividende eligibile pentru credit." },
          { href: "/calculator-impozit-auto", label: "Calculator impozit auto", descriere: "Costul anual al mașinii după cilindree și normă Euro." },
          { href: "/salariu-mediu", label: "Salariul mediu pe economie", descriere: "Reperele oficiale de venit din România." },
        ]}
      />
      <ReclamaMultiplex />
    </>
  );
}
