// src/app/(site)/salarii/judet/[judet]/page.tsx
// Salariile dintr-un judet, pe activitati economice. Server Component pur.
//
// Perspectiva e inversa fata de pagina de meserie: acolo raspundem la „cum arata
// activitatea X pe judete", aici la „cum arata judetul Y pe toate activitatile"
// — intrebarea din spatele cautarii „salariu mediu in Cluj".
//
// AVERTISMENT DE DATE, repetat in pagina: defalcarea pe judete e ANUALA si pe
// CAEN Rev.2, deci mai veche decat seria lunara de pe restul site-ului. INS nu
// publica judete lunar. Anul se scrie la vedere peste tot, ca nimeni sa nu
// creada ca sunt cifre din luna curenta.

import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { notFound } from "next/navigation";
import { Breadcrumb, Faq, H1, Lead, TITLU_SECTIUNE, SPATIU_JOS, SPATIU_SUS } from "@/app/components/ui";
import { CardCifra, LinkCard, NotaSursa, lei, procent } from "@/app/components/Salarii";
import Reclama, { ReclamaIntreSectiuni, ReclamaMultiplex } from "@/app/components/Reclama";
import { denumireScurtaCaenRev2 } from "@/lib/caen-denumiri";
import {
  AN_JUDETE,
  JUDETE,
  MATRICE_JUDETE,
  NATIONAL_JUDETE,
  activitatiInJudet,
  getJudet,
  type ActivitateInJudet,
  type Judet,
  INS_SURSA,
} from "@/lib/ins-date";
import { MESERII } from "@/lib/meserii";
import { calculStandard } from "@/lib/fiscal";
import { personSchema } from "@/lib/person";
import { ogPage, twPage, JUDETE_LAST_MODIFIED } from "@/lib/seo";
import { TABEL_STANDARD } from "@/app/components/TabelArticol";

interface Props {
  params: Promise<{ judet: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return JUDETE.map((judet) => ({ judet: judet.slug }));
}

const AN = AN_JUDETE.replace("Anul ", "");
const BRAND = " | Salariile";
const TITLU_MAX = 60;
const URL_FOM107E = INS_SURSA.url;
const URL_HG_900_2023 = "https://legislatie.just.ro/Public/DetaliiDocumentAfis/274843";
const URL_HG_598_2024 = "https://legislatie.just.ro/Public/DetaliiDocumentAfis/283807";

function titluPagina(judet: Judet) {
  const titlu = `Salariu mediu în ${judet.nume}: pe domenii`;
  return titlu.length + BRAND.length <= TITLU_MAX ? `${titlu}${BRAND}` : titlu;
}

function descrierePagina(judet: Judet) {
  const net = calculStandard(judet.brut)?.net;
  const parteNet = net ? ` (≈ ${lei(net)} lei net)` : "";
  return `Salariul mediu brut în ${judet.nume}: ${lei(judet.brut)} lei${parteNet}, media INS ${AN}. Comparație pe domenii față de media națională.`;
}

/** Meseriile din catalog care cad intr-o activitate Rev.2 data. */
function meseriiPentruActivitate(cheieRev2: string): { nume: string; slug: string }[] {
  return MESERII.filter((m) => m.caen2 === cheieRev2).map((m) => ({ nume: m.nume, slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { judet: slug } = await params;
  const judet = getJudet(slug);
  if (!judet) return {};

  const titluSocial = `Câștig salarial mediu brut în ${judet.nume}, media ${AN}`;
  const descriere = descrierePagina(judet);

  return {
    title: { absolute: titluPagina(judet) },
    description: descriere,
    alternates: { canonical: `https://salariile.ro/salarii/judet/${slug}` },
    openGraph: ogPage({ title: titluSocial, description: descriere, path: `/salarii/judet/${slug}` }),
    twitter: twPage({ title: titluSocial, description: descriere }),
  };
}

export default async function JudetPage({ params }: Props) {
  const { judet: slug } = await params;
  const judet = getJudet(slug);
  if (!judet) notFound();
  const activitati = activitatiInJudet(slug);
  if (activitati.length === 0) notFound();

  const loc = JUDETE.findIndex((j) => j.slug === slug) + 1;
  const netOrientativ = calculStandard(judet.brut)?.net ?? null;
  const abatereJudet = NATIONAL_JUDETE ? (judet.brut - NATIONAL_JUDETE) / NATIONAL_JUDETE : null;
  const ceaMaiBine = activitati[0];
  const ceaMaiProst = activitati[activitati.length - 1];
  const maxim = ceaMaiBine.brut;
  // Activitatile in care judetul sta cel mai bine RAPORTAT la media nationala a
  // aceleiasi activitati — altfel clasamentul ar repeta doar ierarhia sectoarelor.
  const punctForte = [...activitati]
    .filter((a): a is ActivitateInJudet & { national: number } => a.national !== null && a.national > 0)
    .sort((a, b) => (b.brut - b.national) / b.national - (a.brut - a.national) / a.national)[0];
  const vecine = JUDETE.filter((j) => j.slug !== slug).slice(Math.max(0, loc - 3), Math.max(0, loc - 3) + 5);

  const intrebari = [
    {
      q: `Care este salariul mediu în ${judet.nume}?`,
      a: `Ca medie a întregului an ${AN}, câștigul salarial mediu brut lunar în ${judet.nume} a fost ${lei(judet.brut)} lei${netOrientativ ? ` (aproximativ ${lei(netOrientativ)} lei net la calcul standard)` : ""}${NATIONAL_JUDETE ? `, față de ${lei(NATIONAL_JUDETE)} lei media brută lunară pe țară` : ""}${abatereJudet !== null ? `, ${abatereJudet >= 0 ? "cu " + procent(abatereJudet, 0) + "% peste" : "cu " + procent(Math.abs(abatereJudet), 0) + "% sub"} media națională` : ""}. Județul este pe locul ${loc} din ${JUDETE.length}.`,
    },
    {
      q: `În ce domenii se câștigă cel mai bine în ${judet.nume}?`,
      a: `Ca medie a întregului an ${AN}, activitatea cu cel mai mare câștig mediu brut lunar a fost ${ceaMaiBine.denumire.toLocaleLowerCase("ro-RO")} (CAEN ${ceaMaiBine.cheie}), cu ${lei(ceaMaiBine.brut)} lei, iar cea cu valoarea cea mai mică ${ceaMaiProst.denumire.toLocaleLowerCase("ro-RO")}, cu ${lei(ceaMaiProst.brut)} lei.${punctForte ? ` Raportat la media pe țară a aceleiași activități, ${judet.nume} stă cel mai bine la ${punctForte.denumire.toLocaleLowerCase("ro-RO")}: ${procent((punctForte.brut - punctForte.national) / punctForte.national, 0)}% peste nivelul național.` : ""}`,
    },
    {
      q: `De ce cifrele pe județ sunt din ${AN}, nu din luna curentă?`,
      a: `Pentru că INS publică două serii diferite. FOM107E oferă pe județe câștigul salarial mediu brut lunar ca medie a întregului an ${AN}, pe clasificarea CAEN Rev.2. Seria națională de pe paginile de meserii este lunară și mai recentă; le ținem separate.`,
    },
    {
      q: `Salariul mediu din ${judet.nume} este brut sau net?`,
      a: `INS publică în seria pe județe câștigul salarial mediu brut lunar (${lei(judet.brut)} lei, media anului ${AN}), care include salariul de bază, sporuri și prime.${netOrientativ ? ` Aplicând impozitarea standard, rezultă aproximativ ${lei(netOrientativ)} lei net.` : ""}`,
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
          { "@type": "ListItem", position: 4, name: judet.nume, item: `https://salariile.ro/salarii/judet/${slug}` },
        ],
      },
      {
        "@type": "CollectionPage",
        name: `Câștig salarial mediu brut lunar în ${judet.nume}, media ${AN}`,
        description: descrierePagina(judet),
        url: `https://salariile.ro/salarii/judet/${slug}`,
        dateModified: JUDETE_LAST_MODIFIED.toISOString().slice(0, 10),
        temporalCoverage: AN,
        isBasedOn: URL_FOM107E,
        author: personSchema,
        publisher: {
          "@type": "Organization",
          name: "Salariile",
          logo: { "@type": "ImageObject", url: "https://salariile.ro/icon-512.png", width: 512, height: 512 },
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: intrebari.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="bg-canvas">
        <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${SPATIU_SUS} ${SPATIU_JOS}`}>
          <Breadcrumb
            items={[
              { href: "/", label: "Acasă" },
              { href: "/salarii", label: "Salarii pe meserii" },
              { href: "/salarii/judete", label: "Județe" },
              { label: judet.nume },
            ]}
          />
          <H1>Salariu mediu în {judet.nume}</H1>
          <Lead>
            Ca medie a întregului an <strong>{AN}</strong>, câștigul salarial mediu brut lunar din {judet.nume} a fost{" "}
            <strong>{lei(judet.brut)} lei</strong>
            {netOrientativ ? (
              <>
                {" "}(aproximativ <strong>{lei(netOrientativ)} lei net</strong> la calculul standard)
              </>
            ) : null}
            {abatereJudet !== null && NATIONAL_JUDETE ? (
              <>
                , {abatereJudet >= 0 ? "peste" : "sub"} media pe țară de {lei(NATIONAL_JUDETE)} lei cu{" "}
                {procent(Math.abs(abatereJudet), 0)}%
              </>
            ) : null}
            . Județul este pe locul {loc} din {JUDETE.length}.
          </Lead>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <CardCifra
              accent
              eticheta={`Brut lunar mediu · ${AN}`}
              valoare={lei(judet.brut)}
              nota={
                netOrientativ
                  ? `≈ ${lei(netOrientativ)} lei net · locul ${loc} din ${JUDETE.length} județe.`
                  : `Media întregului an ${AN} · locul ${loc} din ${JUDETE.length} județe.`
              }
            />
            <CardCifra
              eticheta={`Media brută lunară pe țară · ${AN}`}
              valoare={NATIONAL_JUDETE ? lei(NATIONAL_JUDETE) : "—"}
              nota={
                abatereJudet !== null
                  ? `${judet.nume} este ${abatereJudet >= 0 ? "peste" : "sub"} cu ${procent(Math.abs(abatereJudet), 0)}%.`
                  : undefined
              }
            />
            <CardCifra
              eticheta={`Cel mai mare brut lunar pe activitate · ${AN}`}
              valoare={lei(ceaMaiBine.brut)}
              nota={`Media întregului an · CAEN ${ceaMaiBine.cheie}: ${denumireScurtaCaenRev2(ceaMaiBine.cheie, ceaMaiBine.denumire)}.`}
            />
            <CardCifra
              eticheta="Activități cu date"
              valoare={String(activitati.length)}
              unitate=""
              nota={`Din cele publicate de INS pentru ${AN}.`}
            />
          </div>

          <Reclama plasare="continut_sus" format="orizontal" className="mt-8" />

          <section className="mt-12">
            <h2 className={TITLU_SECTIUNE}>
              Câștiguri medii brute lunare pe activități în {judet.nume} ({AN})
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-normal text-stone-600">
              Coloana din dreapta compară județul cu media din toată țara a <em>aceleiași</em> activități. Unde
              o activitate are meserii în catalogul nostru, le găsești numite. Toate sunt în{" "}
              <Link href="/salarii">catalogul de salarii pe meserii</Link>.
            </p>
            <div className="my-6 overflow-x-auto">
              <table className={`${TABEL_STANDARD} min-w-[44rem]`}>
                <caption className="sr-only">
                  Câștigul salarial mediu brut lunar pe activități economice în {judet.nume}, media întregului an {AN}
                </caption>
                <thead>
                  <tr>
                    <th className="border-b border-stone-200 bg-antet px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-stone-600">
                      Activitate
                    </th>
                    <th className="border-b border-stone-200 bg-antet px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-stone-600">
                      Meserii din catalog
                    </th>
                    <th className="border-b border-stone-200 bg-antet px-3 py-3 text-right text-xs font-medium uppercase tracking-wide text-stone-600">
                      Brut lunar · media {AN}
                    </th>
                    <th className="border-b border-stone-200 bg-antet px-3 py-3 text-right text-xs font-medium uppercase tracking-wide text-stone-600">
                      Față de aceeași activitate pe țară
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {activitati.map((activitate) => {
                    const meserii = meseriiPentruActivitate(activitate.cheie);
                    const abatere =
                      activitate.national && activitate.national > 0
                        ? (activitate.brut - activitate.national) / activitate.national
                        : null;
                    return (
                      <tr key={activitate.cheie}>
                        <th
                          scope="row"
                          className="relative border-b border-stone-100 px-3 py-2 text-left font-medium text-stone-900"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-1 left-0 rounded-r bg-stone-900/[0.06]"
                            style={{ width: `${Math.max(4, (activitate.brut / maxim) * 100)}%` }}
                          />
                          <span className="relative">
                            CAEN {activitate.cheie} ·{" "}
                            {denumireScurtaCaenRev2(activitate.cheie, activitate.denumire)}
                          </span>
                        </th>
                        <td className="border-b border-stone-100 px-3 py-2 text-left text-stone-600">
                          {/* Nume, nu linkuri, decis pe 15 septembrie 2026: 89 de linkuri
                              spre meserii pe fiecare din cele 43 de pagini de județ țineau
                              autoritatea învârtindu-se în clusterul de meserii. */}
                          {meserii.length > 0 ? (
                            <>
                              {meserii.slice(0, 3).map((m) => m.nume).join(", ")}
                              {meserii.length > 3 ? ` +${meserii.length - 3}` : ""}
                            </>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="border-b border-stone-100 px-3 py-2 text-right font-semibold text-stone-900">
                          {lei(activitate.brut)} lei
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
            <NotaSursa>
              Sursa: Institutul Național de Statistică, TEMPO-Online, matricea{" "}
              <a href={URL_FOM107E} target="_blank" rel="noopener noreferrer">{MATRICE_JUDETE}</a>: câștig salarial
              nominal mediu brut lunar pe activități CAEN Rev.2 și județe, media întregului an {AN}. Netul orientativ
              este calculat standard din brut, fără persoane în întreținere; pragurile legale de salariu minim din 2024
              au fost stabilite prin{" "}
              <a href={URL_HG_900_2023} target="_blank" rel="noopener noreferrer">HG 900/2023</a> și{" "}
              <a href={URL_HG_598_2024} target="_blank" rel="noopener noreferrer">HG 598/2024</a>. Sunt medii pe județ,
              nu pe oraș. Vezi <Link href="/metodologie">metodologia</Link> și{" "}
              <Link href="/salarii/judete">toate județele</Link>.
            </NotaSursa>
          </section>

          <section className="mt-12">
            <h2 className={TITLU_SECTIUNE}>Județe din jurul lui</h2>
            <p className="mt-1 text-sm text-stone-600">Vecinii din clasament, nu vecinii geografici.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {vecine.map((alt) => (
                <LinkCard
                  key={alt.slug}
                  href={`/salarii/judet/${alt.slug}`}
                  titlu={alt.nume}
                  detaliu={`Brut lunar · media ${AN} · locul ${JUDETE.findIndex((j) => j.slug === alt.slug) + 1} din ${JUDETE.length}`}
                  valoare={`${lei(alt.brut)} lei`}
                />
              ))}
            </div>
          </section>
        </div>
      </div>

      <ReclamaIntreSectiuni />
      <Faq items={intrebari} />
      <ReclamaMultiplex />
    </>
  );
}
