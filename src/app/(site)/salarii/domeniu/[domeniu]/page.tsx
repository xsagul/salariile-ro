// src/app/(site)/salarii/domeniu/[domeniu]/page.tsx
// Pagina unui domeniu de activitate. Server Component pur.
//
// De ce exista: pe hub-ul /salarii, categoriile sunt doar ancore intr-o lista.
// Concurenta trateaza categoria ca document — la paylab, pagina de categorie IT
// are peste 6.000 de cuvinte si 109 linkuri interne, si de acolo isi distribuie
// autoritatea catre paginile de pozitie. Aici facem acelasi lucru, dar cu
// etichetarea corecta: fiecare cifra spune ce masoara si din ce luna vine.
//
// Ruta e `/salarii/domeniu/{slug}`, nu `/salarii/{slug}`, pentru ca al doilea
// segment de sub /salarii e deja luat de meserii si doua rute dinamice nu pot
// sta pe acelasi nivel.

import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { notFound } from "next/navigation";
import { Breadcrumb, Faq, H1, Lead, TITLU_SECTIUNE, SPATIU_JOS, SPATIU_SUS } from "@/app/components/ui";
import { CardCifra, LinkCard, NotaSursa, lei, lunaLunga, procent } from "@/app/components/Salarii";
import { denumireScurtaCaen } from "@/lib/caen-denumiri";
import { AN_JUDETE, LUNA_REFERINTA, MATRICE_BRUT, MATRICE_JUDETE, MATRICE_NET, TOTAL_ECONOMIE } from "@/lib/ins-date";
import { CATEGORII, COMPARATII, dateMeserie, getCategorie, meseriiDinCategorie, type DateMeserie } from "@/lib/meserii";
import { concluzieMeserie } from "@/app/components/SalariuConcluzie";
import { netDeStart } from "@/app/components/SalariuGrila";
import { netOficialDeStart } from "@/app/components/SalariuOficial";
import { netDeclarat } from "@/app/components/SalariuDeclarat";
import Reclama, { ReclamaIntreSectiuni, ReclamaMultiplex } from "@/app/components/Reclama";
import { personSchema } from "@/lib/person";
import { ogPage, twPage } from "@/lib/seo";
import { TABEL_STANDARD } from "@/app/components/TabelArticol";

interface Props {
  params: Promise<{ domeniu: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORII.map((categorie) => ({ domeniu: categorie.slug }));
}

const LUNA = lunaLunga(LUNA_REFERINTA);
const AN_JUDETE_SCURT = AN_JUDETE.replace("Anul ", "");

type CifraDomeniu = { net: number; text: string; sursa: string };

function cifraDomeniu(slug: string): CifraDomeniu | null {
  const c = concluzieMeserie(slug);
  if (c) return { net: c.net, text: `${lei(c.net)} lei`, sursa: c.sursa === "platit" ? "plătit la stat" : "anunțuri verificate" };
  const g = netDeStart(slug);
  if (g) return { net: g, text: `de la ${lei(g)} lei`, sursa: "grila legii" };
  const o = netOficialDeStart(slug);
  if (o) return { net: o, text: `de la ${lei(o)} lei`, sursa: "tabel oficial" };
  const d = netDeclarat(slug);
  if (d) return { net: d, text: `${lei(d)} lei`, sursa: "reper declarat" };
  return null;
}

/**
 * Numele domeniului asa cum se scrie in mijlocul unei fraze.
 *
 * Nu se poate folosi `toLocaleLowerCase` pe tot: „IT și telecomunicații" ar
 * deveni „it și telecomunicații", iar „HoReCa și turism" ar deveni „hoReCa".
 * Coboram prima litera doar cand primul cuvant nu are alte majuscule in el,
 * adica atunci cand e cuvant obisnuit, nu acronim.
 */
function numeInFraza(nume: string): string {
  const primulCuvant = nume.split(" ")[0];
  const areMajusculeInInterior = /[A-ZĂÂÎȘȚ]/.test(primulCuvant.slice(1));
  if (areMajusculeInInterior) return nume;
  return nume.charAt(0).toLocaleLowerCase("ro-RO") + nume.slice(1);
}

type IntrareDomeniu = DateMeserie & { cifra: CifraDomeniu | null };

/** Meseriile domeniului, cu date, ordonate descrescator dupa reperul net verificat (apoi brutul sectorului). */
function meseriileDomeniului(slug: string): IntrareDomeniu[] {
  return meseriiDinCategorie(slug)
    .map((meserie) => {
      const d = dateMeserie(meserie);
      return d ? { ...d, cifra: cifraDomeniu(meserie.slug) } : null;
    })
    .filter((date): date is IntrareDomeniu => date !== null)
    .sort((a, b) => (b.cifra?.net ?? 0) - (a.cifra?.net ?? 0) || b.sector.brutCurent - a.sector.brutCurent);
}

/** Activitatile CAEN distincte atinse de domeniu, cu cate meserii cad in fiecare. */
function activitatiDomeniu(date: DateMeserie[]) {
  const harta = new Map<string, { cheie: string; denumire: string; brut: number; meserii: string[] }>();
  for (const intrare of date) {
    const cheie = intrare.sector.cheie;
    if (!harta.has(cheie)) {
      harta.set(cheie, { cheie, denumire: intrare.sector.denumire, brut: intrare.sector.brutCurent, meserii: [] });
    }
    harta.get(cheie)!.meserii.push(intrare.meserie.nume);
  }
  return [...harta.values()].sort((a, b) => b.brut - a.brut);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { domeniu: slug } = await params;
  const categorie = getCategorie(slug);
  if (!categorie) return {};
  const date = meseriileDomeniului(slug);
  if (date.length === 0) return {};

  const descriere = `Salarii nete în ${numeInFraza(categorie.nume)}: ${date.length} meserii din România, cu repere verificate, evoluție pe județe și context INS (${LUNA}).`;
  // Titlul nu poarta anul: cu el, domeniile cu nume lung trec de 60 de caractere.
  const titlu = `Salarii în ${numeInFraza(categorie.nume)}`;

  return {
    title: { absolute: `${titlu} | Salariile` },
    description: descriere,
    alternates: { canonical: `https://salariile.ro/salarii/domeniu/${slug}` },
    openGraph: ogPage({ title: titlu, description: descriere, path: `/salarii/domeniu/${slug}` }),
    twitter: twPage({ title: titlu, description: descriere }),
  };
}

export default async function DomeniuPage({ params }: Props) {
  const { domeniu: slug } = await params;
  const categorie = getCategorie(slug);
  if (!categorie) notFound();
  const date = meseriileDomeniului(slug);
  if (date.length === 0) notFound();

  const numeMic = numeInFraza(categorie.nume);
  const activitati = activitatiDomeniu(date);
  const dupaSector = [...date].sort((a, b) => b.sector.brutCurent - a.sector.brutCurent);
  const ceaMaiBine = dupaSector[0];
  const ceaMaiProst = dupaSector[dupaSector.length - 1];
  const cuCifra = date.filter((d) => d.cifra !== null);
  const topMeserii = cuCifra.slice(0, 3);
  const mediaDomeniu = Math.round(activitati.reduce((suma, d) => suma + d.brut, 0) / activitati.length);
  const fataDeEconomie = (mediaDomeniu - TOTAL_ECONOMIE.brutCurent) / TOTAL_ECONOMIE.brutCurent;
  const slugurile = new Set(date.map((d) => d.meserie.slug));
  const comparatii = COMPARATII.filter((c) => slugurile.has(c.a.slug) || slugurile.has(c.b.slug)).slice(0, 6);
  const alteDomenii = CATEGORII.filter((c) => c.slug !== slug);

  const intrebari = [
    {
      q: `Cât se câștigă în ${numeMic} în România?`,
      a: `Cele ${date.length} meserii din ${numeMic} acoperă ${activitati.length} ${activitati.length === 1 ? "activitate economică" : "activități economice"} INS. În ${LUNA}, câștigul salarial mediu brut al acestor activități a mers de la ${lei(ceaMaiProst.sector.brutCurent)} lei (${ceaMaiProst.sector.denumire.toLocaleLowerCase("ro-RO")}) până la ${lei(ceaMaiBine.sector.brutCurent)} lei (${ceaMaiBine.sector.denumire.toLocaleLowerCase("ro-RO")}). Media lor simplă este ${lei(mediaDomeniu)} lei brut, ${fataDeEconomie >= 0 ? "peste" : "sub"} media pe economie cu ${procent(Math.abs(fataDeEconomie), 0)}%.`,
    },
    {
      q: `Care sunt cele mai bine plătite meserii din ${numeMic}?`,
      a: topMeserii.length > 0
        ? `După reperele nete verificate din catalog, în vârful domeniului sunt ${topMeserii.map((m) => `${m.meserie.nume} (${m.cifra!.text} net, ${m.cifra!.sursa})`).join(", ")}. Fiecare sursă măsoară o populație diferită, iar pe pagina meseriei vezi exact detalii despre vechime, sporuri și oraș.`
        : `Mediile INS pe sector urcă până la ${lei(ceaMaiBine.sector.brutCurent)} lei brut în ${ceaMaiBine.sector.denumire.toLocaleLowerCase("ro-RO")}.`,
    },
    {
      q: `De ce au meseriile același brut de sector, dar nete diferite?`,
      a: `INS publică media lunară pe activitatea economică a angajatorului (CAEN), deci meseriile din același sector împart același context statistic. Reperul net al fiecărei meserii vine însă separat, din salarii plătite la stat, grile legale, anunțuri verificate sau repere declarate pe ocupația exactă.`,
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
          { "@type": "ListItem", position: 3, name: categorie.nume, item: `https://salariile.ro/salarii/domeniu/${slug}` },
        ],
      },
      {
        "@type": "CollectionPage",
        name: `Salarii în ${numeMic}`,
        url: `https://salariile.ro/salarii/domeniu/${slug}`,
        author: personSchema,
        publisher: {
          "@type": "Organization",
          name: "Salariile",
          logo: { "@type": "ImageObject", url: "https://salariile.ro/icon-512.png", width: 512, height: 512 },
        },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: date.length,
          itemListElement: date.map((intrare, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: intrare.meserie.nume,
            url: `https://salariile.ro/salarii/${intrare.meserie.slug}`,
          })),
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
              { label: categorie.nume },
            ]}
          />
          <H1>Salarii în {numeMic}</H1>
          <Lead>
            {categorie.descriere} Sunt <strong>{date.length} meserii</strong>, împărțite pe {activitati.length}{" "}
            {activitati.length === 1 ? "activitate economică" : "activități economice"} din clasificarea CAEN, cu
            datele INS din <strong>{LUNA}</strong>. Cifrele sunt mediile acestor activități, nu salariul unei anumite
            persoane.
          </Lead>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <CardCifra
              accent
              eticheta={`Medie neponderată CAEN, ${LUNA}`}
              valoare={lei(mediaDomeniu)}
              nota={`Media simplă a celor ${activitati.length} activități. ${fataDeEconomie >= 0 ? "Peste" : "Sub"} media pe economie cu ${procent(Math.abs(fataDeEconomie), 0)}%.`}
            />
            <CardCifra
              eticheta="Cel mai bine plătit sector"
              valoare={lei(ceaMaiBine.sector.brutCurent)}
              nota={`CAEN ${ceaMaiBine.sector.cheie}: ${denumireScurtaCaen(ceaMaiBine.sector.cheie, ceaMaiBine.sector.denumire)}.`}
            />
            <CardCifra
              eticheta="Cel mai prost plătit sector"
              valoare={lei(ceaMaiProst.sector.brutCurent)}
              nota={`CAEN ${ceaMaiProst.sector.cheie}: ${denumireScurtaCaen(ceaMaiProst.sector.cheie, ceaMaiProst.sector.denumire)}.`}
            />
            <CardCifra
              eticheta="Meserii urmărite"
              valoare={String(date.length)}
              unitate=""
              nota={`Din ${activitati.length} ${activitati.length === 1 ? "activitate CAEN" : "activități CAEN"} distincte.`}
            />
          </div>

          <Reclama plasare="continut_sus" format="orizontal" className="mt-8" />

          <section className="mt-12">
            <h2 className={TITLU_SECTIUNE}>
              Toate meseriile din {numeMic}
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-normal text-stone-600">
              Ordonate după reperul net lunar verificat de pe pagina fiecărei meserii. Coloana de sector arată media brută INS din {LUNA}, iar intervalul arată minimul și maximul brut pe județe din {AN_JUDETE_SCURT}.
            </p>
            <div className="my-6 overflow-x-auto">
              <table className={`${TABEL_STANDARD} min-w-[48rem]`}>
                <caption className="sr-only">
                  Meseriile din {numeMic}, cu reperul net lunar, brutul sectorului CAEN și intervalul pe județe
                </caption>
                <thead>
                  <tr>
                    <th className="border-b border-stone-200 bg-antet px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-stone-600">
                      Meserie
                    </th>
                    <th className="border-b border-stone-200 bg-antet px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-stone-600">
                      Ce face
                    </th>
                    <th className="border-b border-stone-200 bg-antet px-3 py-3 text-right text-xs font-medium uppercase tracking-wide text-stone-600">
                      Reper net
                    </th>
                    <th className="border-b border-stone-200 bg-antet px-3 py-3 text-right text-xs font-medium uppercase tracking-wide text-stone-600">
                      Brut sector
                    </th>
                    <th className="border-b border-stone-200 bg-antet px-3 py-3 text-right text-xs font-medium uppercase tracking-wide text-stone-600">
                      Interval județe
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {date.map((intrare) => (
                    <tr key={intrare.meserie.slug}>
                      <th scope="row" className="border-b border-stone-100 px-3 py-3 text-left align-top font-medium">
                        <Link
                          href={`/salarii/${intrare.meserie.slug}`}
                          className="text-stone-900 underline underline-offset-2 hover:text-stone-600"
                        >
                          {intrare.meserie.nume}
                        </Link>
                        <span className="mt-1 block text-xs font-normal text-stone-600">
                          CAEN {intrare.sector.cheie} ·{" "}
                          {denumireScurtaCaen(intrare.sector.cheie, intrare.sector.denumire)}
                        </span>
                      </th>
                      <td className="border-b border-stone-100 px-3 py-3 align-top text-stone-600">
                        {intrare.meserie.ceFace}
                      </td>
                      <td className="border-b border-stone-100 px-3 py-3 text-right align-top tabular-nums">
                        {intrare.cifra ? (
                          <>
                            <span className="block whitespace-nowrap font-semibold text-stone-900">{intrare.cifra.text}</span>
                            <span className="block text-xs text-stone-500">{intrare.cifra.sursa}</span>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="border-b border-stone-100 px-3 py-3 text-right align-top whitespace-nowrap tabular-nums text-stone-700">
                        {lei(intrare.sector.brutCurent)} lei
                      </td>
                      <td className="border-b border-stone-100 px-3 py-3 text-right align-top whitespace-nowrap tabular-nums text-stone-600">
                        {intrare.interval
                          ? `${lei(intrare.interval.minim.brut)}–${lei(intrare.interval.maxim.brut)}`
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-12 max-w-3xl">
            <h2 className={TITLU_SECTIUNE}>
              Ce activități economice acoperă domeniul
            </h2>
            <p className="mt-4 text-base leading-normal text-stone-600">
              Domeniile sunt grupările noastre, ca să găsești ușor meseriile. INS publică însă salariile pe activități
              economice, așa că meseriile din aceeași activitate împart același brut de sector.
            </p>
            <ul className="mt-4 list-disc pl-5 text-base leading-normal text-stone-600 [&_li]:mb-2">
              {activitati.map((activitate) => (
                <li key={activitate.cheie}>
                  <strong className="font-semibold text-stone-900">CAEN {activitate.cheie}</strong>,{" "}
                  {activitate.denumire.toLocaleLowerCase("ro-RO")}: {lei(activitate.brut)} lei brut în {LUNA}
                  {activitate.meserii.length > 1
                    ? `, comun pentru ${activitate.meserii.length} meserii (${activitate.meserii.join(", ")})`
                    : ` (${activitate.meserii[0]})`}
                  .
                </li>
              ))}
            </ul>
            <NotaSursa>
              Sursa: Institutul Național de Statistică, TEMPO-Online, matricele {MATRICE_BRUT} și {MATRICE_NET}{" "}
              (serie lunară pe activități CAEN Rev.3, ultima lună {LUNA}) și {MATRICE_JUDETE} (defalcarea pe județe,
              CAEN Rev.2, {AN_JUDETE_SCURT}). Gruparea pe domenii aparține Salariile.ro, nu INS. Vezi{" "}
              <Link href="/metodologie">metodologia</Link> și <Link href="/salarii">toate meseriile</Link>.
            </NotaSursa>
          </section>

          {comparatii.length > 0 && (
            <section className="mt-12">
              <h2 className={TITLU_SECTIUNE}>
                Comparații care ating domeniul
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {comparatii.map((comparatie) => (
                  <LinkCard
                    key={comparatie.slug}
                    href={`/compara/${comparatie.slug}`}
                    titlu={`${comparatie.a.nume} vs ${comparatie.b.nume}`}
                  />
                ))}
              </div>
            </section>
          )}

          <section className="mt-12">
            <h2 className={TITLU_SECTIUNE}>Celelalte domenii</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {alteDomenii.map((alta) => (
                <LinkCard
                  key={alta.slug}
                  href={`/salarii/domeniu/${alta.slug}`}
                  titlu={alta.nume}
                  detaliu={alta.descriere}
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
