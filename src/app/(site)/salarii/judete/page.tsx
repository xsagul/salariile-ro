// src/app/(site)/salarii/judete/page.tsx
// Harta salariala a tarii: toate judetele, ordonate. Server Component pur.
//
// Ruta statica bate ruta dinamica `/salarii/[meserie]`, deci „judete" nu intra
// in conflict cu slug-urile de meserii.

import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { Breadcrumb, Faq, H1, Lead, TITLU_SECTIUNE, SPATIU_JOS, SPATIU_SUS } from "@/app/components/ui";
import { CardCifra, NotaSursa, lei, procent } from "@/app/components/Salarii";
import { AN_JUDETE, JUDETE, MATRICE_JUDETE, NATIONAL_JUDETE, INS_SURSA } from "@/lib/ins-date";
import { calculStandard } from "@/lib/fiscal";
import { personSchema } from "@/lib/person";
import { ogPage, twPage, PAGE_LAST_MODIFIED } from "@/lib/seo";
import { TABEL_STANDARD } from "@/app/components/TabelArticol";
import Reclama, { ReclamaIntreSectiuni, ReclamaMultiplex } from "@/app/components/Reclama";

const AN = AN_JUDETE.replace("Anul ", "");
const PRIMUL = JUDETE[0];
const ULTIMUL = JUDETE[JUDETE.length - 1];
const RAPORT = PRIMUL.brut / ULTIMUL.brut;
const URL_FOM107E = INS_SURSA.url;
const URL_HG_900_2023 = "https://legislatie.just.ro/Public/DetaliiDocumentAfis/274843";
const URL_HG_598_2024 = "https://legislatie.just.ro/Public/DetaliiDocumentAfis/283807";
// Copia locala e necesara: ingustarea de tip a lui NATIONAL_JUDETE nu
// supravietuieste in interiorul callback-ului.
const MEDIA_TARA = NATIONAL_JUDETE;
const PESTE_MEDIE = MEDIA_TARA === null ? 0 : JUDETE.filter((j) => j.brut > MEDIA_TARA).length;

const TITLU = "Salariu mediu pe județe în România";
const DESCRIERE = `Salariul mediu brut și net orientativ în toate cele ${JUDETE.length} de județe, pe baza datelor INS (media ${AN}): clasament complet de la ${PRIMUL.nume} la ${ULTIMUL.nume}.`;

export const metadata: Metadata = {
  title: { absolute: `${TITLU} | Salariile` },
  description: DESCRIERE,
  alternates: { canonical: "https://salariile.ro/salarii/judete" },
  openGraph: ogPage({
    title: TITLU,
    description: DESCRIERE,
    path: "/salarii/judete",
  }),
  twitter: twPage({ title: TITLU, description: DESCRIERE }),
};

const FAQ = [
  {
    q: "În ce județ se câștigă cel mai bine în România?",
    a: `Ca medie a întregului an ${AN}, cel mai mare câștig salarial mediu brut lunar a fost în ${PRIMUL.nume}: ${lei(PRIMUL.brut)} lei. Urmează ${JUDETE.slice(1, 4)
      .map((j) => `${j.nume} (${lei(j.brut)} lei)`)
      .join(", ")}. La celălalt capăt este ${ULTIMUL.nume}, cu ${lei(ULTIMUL.brut)} lei, un raport de ${RAPORT.toLocaleString("ro-RO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} la 1 între primul și ultimul.`,
  },
  {
    q: "Câte județe sunt peste media națională?",
    a: NATIONAL_JUDETE
      ? `${PESTE_MEDIE} din ${JUDETE.length}. Media națională a aceleiași serii a fost ${lei(NATIONAL_JUDETE)} lei brut lunar, ca medie a întregului an ${AN}. Distribuția e puternic asimetrică: câteva județe cu poli economici mari trag media în sus, iar majoritatea rămân sub ea.`
      : "Datele naționale de comparație nu sunt disponibile pentru această serie.",
  },
  {
    q: "De ce datele pe județe sunt mai vechi decât cele de pe restul site-ului?",
    a: `Pentru că INS publică două serii diferite. FOM107E oferă pe județe câștigul salarial mediu brut lunar ca medie a întregului an ${AN}, pe clasificarea CAEN Rev.2. Seria națională de pe paginile de meserii este lunară și mai recentă; nu le amestecăm.`,
  },
  {
    q: "Cifrele sunt pe județ sau pe oraș?",
    a: "Pe județ. INS nu publică la nivel de localitate în această serie. Într-un județ cu un singur angajator mare, media poate să nu se regăsească în restul localităților, de aceea păstrăm nivelul de județ raportat de INS.",
  },
  {
    q: "Sumele din seria INS sunt brute sau nete?",
    a: `INS publică în FOM107E câștigul salarial mediu brut lunar, ca medie pentru întregul an ${AN}. Coloana „Net orientativ” aplică impozitarea standard pe acel brut, fără persoane în întreținere, ca reper de comparare.`,
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
        { "@type": "ListItem", position: 2, name: "Salarii pe meserii", item: "https://salariile.ro/salarii" },
        { "@type": "ListItem", position: 3, name: "Județe", item: "https://salariile.ro/salarii/judete" },
      ],
    },
    {
      "@type": "CollectionPage",
      name: TITLU,
      description: DESCRIERE,
      url: "https://salariile.ro/salarii/judete",
      dateModified: PAGE_LAST_MODIFIED["/salarii/judete"].toISOString().slice(0, 10),
      temporalCoverage: AN,
      isBasedOn: URL_FOM107E,
      author: personSchema,
      publisher: {
        "@type": "Organization",
        name: "Salariile",
        logo: { "@type": "ImageObject", url: "https://salariile.ro/icon-512.png", width: 512, height: 512 },
      },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: JUDETE.length,
        itemListElement: JUDETE.map((judet, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: judet.nume,
          url: `https://salariile.ro/salarii/judet/${judet.slug}`,
        })),
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ],
};

export default function JudetePage() {
  const maxim = PRIMUL.brut;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="bg-canvas">
        <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${SPATIU_SUS} ${SPATIU_JOS}`}>
          <Breadcrumb
            items={[
              { href: "/", label: "Acasă" },
              { href: "/salarii", label: "Salarii pe meserii" },
              { label: "Județe" },
            ]}
          />
          <H1>Salariu mediu pe județe în România</H1>
          <Lead>
            Valorile oficiale INS sunt <strong>câștiguri salariale medii brute lunare</strong>, ca media întregului an{" "}
            <strong>{AN}</strong>, completate în tabel cu netul orientativ la impozitarea standard. Defalcarea este pe
            județ, nu pe oraș.
          </Lead>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <CardCifra
              accent
              eticheta="Cel mai mare brut lunar mediu"
              valoare={lei(PRIMUL.brut)}
              nota={`${PRIMUL.nume} · media întregului an ${AN}.`}
            />
            <CardCifra
              eticheta="Cel mai mic brut lunar mediu"
              valoare={lei(ULTIMUL.brut)}
              nota={`${ULTIMUL.nume} · media întregului an ${AN}.`}
            />
            <CardCifra
              eticheta="Raport primul / ultimul"
              valoare={RAPORT.toLocaleString("ro-RO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
              unitate="× "
              nota={NATIONAL_JUDETE ? `Media brută lunară pe țară în ${AN}: ${lei(NATIONAL_JUDETE)} lei.` : undefined}
            />
            <CardCifra
              eticheta="Peste media brută pe țară"
              valoare={String(PESTE_MEDIE)}
              unitate={`din ${JUDETE.length}`}
              nota="Distribuția e asimetrică: câțiva poli trag media în sus."
            />
          </div>

          <Reclama plasare="continut_sus" format="orizontal" className="mt-8" />

          <div className="my-8 overflow-x-auto">
            <table className={`${TABEL_STANDARD} min-w-[34rem]`}>
              <caption className="sr-only">
                Câștigul salarial mediu brut lunar pe județe, media întregului an {AN}, ordonat descrescător
              </caption>
              <thead>
                <tr>
                  <th className="border-b border-stone-200 bg-antet px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-stone-600">
                    Loc
                  </th>
                  <th className="border-b border-stone-200 bg-antet px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-stone-600">
                    Județ
                  </th>
                  <th className="border-b border-stone-200 bg-antet px-3 py-3 text-right text-xs font-medium uppercase tracking-wide text-stone-600">
                    Brut lunar · media {AN}
                  </th>
                  <th className="border-b border-stone-200 bg-antet px-3 py-3 text-right text-xs font-medium uppercase tracking-wide text-stone-600">
                    Net orientativ
                  </th>
                  <th className="border-b border-stone-200 bg-antet px-3 py-3 text-right text-xs font-medium uppercase tracking-wide text-stone-600">
                    Față de media brută pe țară
                  </th>
                </tr>
              </thead>
              <tbody>
                {JUDETE.map((judet, index) => {
                  const abatere = NATIONAL_JUDETE ? (judet.brut - NATIONAL_JUDETE) / NATIONAL_JUDETE : null;
                  const netEst = calculStandard(judet.brut)?.net ?? null;
                  return (
                    <tr key={judet.slug}>
                      <td className="border-b border-stone-100 px-3 py-2 text-left text-stone-600">{index + 1}</td>
                      <th
                        scope="row"
                        className="relative border-b border-stone-100 px-3 py-2 text-left font-medium text-stone-900"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-1 left-0 rounded-r bg-stone-900/[0.06]"
                          style={{ width: `${Math.max(4, (judet.brut / maxim) * 100)}%` }}
                        />
                        <Link
                          href={`/salarii/judet/${judet.slug}`}
                          className="relative underline underline-offset-2 hover:text-stone-600"
                        >
                          {judet.nume}
                        </Link>
                      </th>
                      <td className="border-b border-stone-100 px-3 py-2 text-right font-semibold tabular-nums text-stone-900">
                        {lei(judet.brut)} lei
                      </td>
                      <td className="border-b border-stone-100 px-3 py-2 text-right tabular-nums text-stone-700">
                        {netEst ? `≈ ${lei(netEst)} lei` : "—"}
                      </td>
                      <td className="border-b border-stone-100 px-3 py-2 text-right text-stone-600">
                        {abatere === null ? (
                          "—"
                        ) : (
                          <>
                            {abatere >= 0 ? "+" : "−"}
                            {procent(Math.abs(abatere), 0)}%
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <section className="max-w-3xl">
            <h2 className={TITLU_SECTIUNE}>
              Ce spune și ce nu spune harta
            </h2>
            <p className="mt-4 text-base leading-normal text-stone-600">
              Diferența dintre primul și ultimul județ este de{" "}
              {RAPORT.toLocaleString("ro-RO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ori, dar ea nu
              măsoară cât valorează aceeași muncă în locuri diferite. Măsoară, în bună parte, ce fel de activități se
              află acolo: un județ cu servicii IT și financiare va sta mereu peste unul cu agricultură și industrie
              ușoară, chiar dacă un contabil câștigă asemănător în amândouă.
            </p>
            <p className="mt-4 text-base leading-normal text-stone-600">
              De aceea, pe pagina fiecărui județ, comparația se face cu media națională a <em>aceleiași</em>{" "}
              activități, nu cu media generală. Așa se vede unde județul chiar plătește peste nivelul sectorului, nu
              doar unde are sectoare bine plătite.
            </p>
            <NotaSursa>
              Sursa: Institutul Național de Statistică, TEMPO-Online, matricea{" "}
              <a href={URL_FOM107E} target="_blank" rel="noopener noreferrer">{MATRICE_JUDETE}</a>: câștig salarial
              nominal mediu brut lunar pe activități CAEN Rev.2 și județe, media întregului an {AN}. Netul orientativ
              este calculat standard din brut; în 2024, pragurile legale de salariu minim au fost stabilite prin{" "}
              <a href={URL_HG_900_2023} target="_blank" rel="noopener noreferrer">HG 900/2023</a> și{" "}
              <a href={URL_HG_598_2024} target="_blank" rel="noopener noreferrer">HG 598/2024</a>. Vezi{" "}
              <Link href="/metodologie">metodologia</Link>, <Link href="/salarii">toate meseriile</Link> și{" "}
              <Link href="/salarii/clasament">clasamentul meseriilor</Link>.
            </NotaSursa>
          </section>
        </div>
      </div>

      <ReclamaIntreSectiuni />
      <Faq items={FAQ} />
      <ReclamaMultiplex />
    </>
  );
}
