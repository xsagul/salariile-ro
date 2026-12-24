// Șablonul paginilor /zile-libere-<an>. Pornit din pagina 2026, cerut de proprietar pe
// 25 septembrie 2026, după zileliberelegale.ro (locul 2 în Google), care are file pe
// ani cu același șablon. Tot ce era scris de mână pentru 2026 (întrebările, lista de
// minivacanțe) se calculează din calendarul legal, deci fiecare an iese corect.
// Server Component; interactive sunt doar calendarul și cardurile din dreapta.

import type { Metadata } from "next";
import Link from "@/app/components/Link";
import { personSchema } from "@/lib/person";
import { ogPage, twPage, PAGE_LAST_MODIFIED } from "@/lib/seo";
import { ANI_CALENDAR, pasteOrtodox, sarbatoriAn } from "@/lib/sarbatori";
import { interval, puntiAn, sarbatoriIntre, weekenduriPrelungite, zile, ZI_MS, type Minivacanta, type Punte } from "@/lib/punti";
import TabelArticol, { DOAR_INGUST, DOAR_LAT } from "@/app/components/TabelArticol";
import UrmatoareaZiLibera from "@/app/components/UrmatoareaZiLibera";
import CalendarAn, { type CelulaZi, type LunaCalendar } from "@/app/components/CalendarAn";
import DescarcaZileLibere from "@/app/components/DescarcaZileLibere";
import { aniScolariPentru } from "@/lib/vacante-scolare";
import Reclama from "@/app/components/Reclama";
import { CARD_TITLU, LISTA_CARD, TITLU_CARD, TITLU_PAGINA, TITLU_SECTIUNE, SEPARATOR_SECTIUNE, SPATIU_JOS, SPATIU_SUS, SUB_TITLU, LISTA_FAQ, INAINTE_DE_SECTIUNE } from "@/app/components/ui";

export type AnZileLibere = (typeof ANI_CALENDAR)[number];
type CaleAn = `/zile-libere-${AnZileLibere}`;

const cale = (an: AnZileLibere): CaleAn => `/zile-libere-${an}`;
// Anii care au și tabel de zile lucrătoare.
const ZILE_LUCRATOARE = new Set<number>(ANI_CALENDAR);
// Prima publicare a fiecărei pagini; anii noi au apărut odată cu șablonul.
const PUBLICAT: Partial<Record<AnZileLibere, string>> = { 2026: "2026-05-19", 2027: "2026-09-07" };

// Zilele lucrătoare date libere personalului bugetar prin HG nr. 1.060/2026, cu pauza
// care iese împreună cu sărbătorile și weekendul alăturat.
const ZILE_BUGETARI_2027 = [
  { zi: "8 ianuarie", pauza: "6–10 ianuarie", zile: 5 },
  { zi: "31 mai", pauza: "29 mai – 1 iunie", zile: 4 },
  { zi: "29 noiembrie", pauza: "27 nov. – 1 dec.", zile: 5 },
] as const;

// Zilele din 2027 despre care oamenii întreabă în Google „e zi liberă?” (Search Console,
// 26 noiembrie – 24 decembrie 2026). Răspunsul se calculează din calendarul legal și din
// zilele bugetarilor, nu se scrie de mână.
const ZILE_INTREBATE_2027 = ["1-4", "1-5", "1-8", "4-30", "5-4", "5-31", "6-21", "11-29", "12-24", "12-31"];
const LIBERE_LA_STAT_2027 = new Set(["1-8", "5-31", "11-29"]);

const LUNI_NUME = ["Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie", "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie"];
const LUNI_SCURT = ["ian.", "feb.", "mar.", "apr.", "mai", "iun.", "iul.", "aug.", "sept.", "oct.", "nov.", "dec."];
const ZILE_LUNG = ["luni", "marți", "miercuri", "joi", "vineri", "sâmbătă", "duminică"];
const NUMERE = ["Niciuna", "Una", "Două", "Trei", "Patru", "Cinci", "Șase", "Șapte", "Opt"];

// Index Luni-first (0=Luni … 6=Duminică) pentru o zi calendaristică.
const dowMonday = (y: number, m: number, d: number) => (new Date(Date.UTC(y, m, d)).getUTCDay() + 6) % 7;
const dataLunga = (t: number) => `${ZILE_LUNG[(new Date(t).getUTCDay() + 6) % 7]}, ${new Date(t).getUTCDate()} ${LUNI_NUME[new Date(t).getUTCMonth()].toLowerCase()}`;
// Numele din tabel, în mijlocul unei fraze: „a doua zi de Paște”, „Paștele” fără
// „(ortodox)”, care lângă o paranteză cu data ar da două paranteze la rând.
const inFraza = (nume: string) => nume.replace(/(^|\/ )A doua/g, "$1a doua").replace(" (ortodox)", "");
// „Anul Nou, a doua zi de Anul Nou și Bobotează”
const enumerare = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} și ${xs[xs.length - 1]}`);
// Titlul unei minivacanțe: sărbătorile principale din ea, fără „a doua zi de…”, fără
// Vinerea Mare (merge cu Paștele) și Sfântul Ioan (merge cu Boboteaza).
function numeMinivacanta(s: number, e: number) {
  const toate = sarbatoriIntre(s, e).flatMap((n) => n.split(" / ")).map((n) => n.replace(" (ortodox)", ""));
  const principale = toate.filter((n) => !n.startsWith("A doua zi") && n !== "Vinerea Mare" && n !== "Sfântul Ioan Botezătorul");
  return enumerare([...new Set(principale.length ? principale : toate)]);
}

export function metadataZileLibere(an: AnZileLibere): Metadata {
  const titlu = `Zile libere ${an}: calendar și sărbători legale`;
  const descriere = `Calendar ${an} cu datele sărbătorilor legale și zilele de concediu propuse pentru minivacanțe.`;
  const description =
    an === 2027
      ? "8 ianuarie 2027 e zi liberă la stat, nu și la privat. Vezi cele 17 sărbători legale din 2027, pe zile, și ce concediu îți iei pentru minivacanțe."
      : `Zile libere ${an} în România: sărbătorile legale pe date și zile ale săptămânii, calendarul pe luni și minivacanțele, cu zilele de concediu propuse.`;
  return {
    title: { absolute: an === 2027 ? "Zile libere 2027: calendar, minivacanțe și 8 ianuarie" : `Zile libere ${an}: calendarul sărbătorilor legale` },
    // Construită ca descrierea de la zile lucrătoare (proprietar, 27 sept. 2026, varianta B).
    description,
    alternates: { canonical: `https://salariile.ro${cale(an)}` },
    openGraph: ogPage({ title: titlu, description: descriere, path: cale(an) }),
    twitter: twPage({ title: titlu, description: descriere }),
  };
}

function dateAn(an: AnZileLibere) {
  const sarbatori = sarbatoriAn(an);

  const luni: LunaCalendar[] = Array.from({ length: 12 }, (_, m) => {
    const zileLuna = new Date(Date.UTC(an, m + 1, 0)).getUTCDate();
    const cells: CelulaZi[] = Array.from({ length: dowMonday(an, m, 1) }, () => null);
    let lucr = 0;
    for (let d = 1; d <= zileLuna; d++) {
      const weekend = dowMonday(an, m, d) >= 5;
      const name = sarbatori[`${m + 1}-${d}`];
      cells.push({ day: d, weekend, name });
      if (!weekend && !name) lucr++;
    }
    return { luna: m + 1, nume: LUNI_NUME[m], cells, lucr, libere: zileLuna - lucr };
  });
  const zileAn = Math.round((Date.UTC(an + 1, 0, 1) - Date.UTC(an, 0, 1)) / ZI_MS);
  const totalLibere = zileAn - luni.reduce((s, x) => s + x.lucr, 0);

  // Lista sărbătorilor (în ordine), cu ziua săptămânii calculată.
  const lista = Object.entries(sarbatori).map(([key, nume]) => {
    const [m, d] = key.split("-").map(Number);
    const dow = dowMonday(an, m - 1, d);
    return { t: Date.UTC(an, m - 1, d), d, m, nume, zi: ZILE_LUNG[dow], weekend: dow >= 5 };
  });
  const inSaptamana = lista.filter((h) => !h.weekend).length;
  const inWeekend = lista.filter((h) => h.weekend);

  // Minivacanțele: un card pe sărbătoare, cu varianta fără concediu și cu zilele de
  // concediu propuse (proprietar, 25 septembrie 2026: „punte” nu e cuvânt pe care îl
  // știe oricine, iar două carduri pentru aceeași sărbătoare se repetau). Rămân și
  // variantele cu 4 zile de concediu: oamenii le iau. Până în aceeași zi lista era
  // scrisă de mână și greșea 5 ianuarie 2026 („3–7 ianuarie, 5 zile”, în loc de 7).
  const carduri: { s: number; e: number; fara?: Minivacanta; cu?: Punte }[] = puntiAn(an).map((p) => ({ s: p.s, e: p.e, cu: p }));
  for (const w of weekenduriPrelungite(an)) {
    const c = carduri.find((x) => x.cu && !x.fara && x.s <= w.s && w.e <= x.e);
    if (c) c.fara = w;
    else carduri.push({ s: w.s, e: w.e, fara: w });
  }
  const minivacante = carduri.sort((a, b) => a.s - b.s).map((c) => ({ ...c, titlu: numeMinivacanta(c.s, c.e) }));

  // Zilele de concediu propuse, marcate și în calendar (6 noiembrie 2026: primele două
  // rezultate la „zile libere 2027” le arată direct în grilă, nu doar în carduri).
  const concediu = new Set(minivacante.flatMap((c) => c.cu?.concediu ?? []).filter((t) => new Date(t).getUTCFullYear() === an).map((t) => `${new Date(t).getUTCMonth() + 1}-${new Date(t).getUTCDate()}`));
  for (const l of luni) for (const c of l.cells) if (c && concediu.has(`${l.luna}-${c.day}`)) c.concediu = true;

  const paste = pasteOrtodox(an);
  const numeLa = (t: number) => sarbatori[`${new Date(t).getUTCMonth() + 1}-${new Date(t).getUTCDate()}`];
  const luniRusalii = paste + 50 * ZI_MS;
  const cuZiuaCopilului = numeLa(luniRusalii)?.includes("Ziua Copilului") ? ", chiar de Ziua Copilului" : "";
  const rusaliiDeZiuaCopilului = numeLa(paste + 49 * ZI_MS)?.includes("Ziua Copilului") ? ", chiar de Ziua Copilului" : "";

  const faq = [
    {
      q: `Câte zile libere are ${an} în România?`,
      a: `${totalLibere}: cele ${totalLibere - inSaptamana} zile de weekend și ${inSaptamana} sărbători legale care pică în timpul săptămânii.`,
    },
    {
      q: `Când este Paștele ortodox în ${an}?`,
      a: `${dataLunga(paste)[0].toUpperCase()}${dataLunga(paste).slice(1)} ${an}. Vinerea Mare e pe ${dataLunga(paste - 2 * ZI_MS).split(", ")[1]}, iar a doua zi de Paște ${dataLunga(paste + ZI_MS)}. Rusaliile sunt pe ${dataLunga(paste + 49 * ZI_MS).split(", ")[1]}${rusaliiDeZiuaCopilului}, iar a doua zi de Rusalii ${dataLunga(luniRusalii)}${cuZiuaCopilului}.`,
    },
    {
      q: `Ce sărbători legale cad în weekend în ${an}?`,
      a: inWeekend.length
        ? `${NUMERE[inWeekend.length] ?? inWeekend.length}: ${enumerare(inWeekend.map((h) => `${inFraza(h.nume)} (${dataLunga(h.t)})`))}. Nu se recuperează în altă zi.`
        : "Niciuna: toate cad în timpul săptămânii.",
    },
    {
      q: "Cum se plătește lucrul în zilele de sărbătoare?",
      a: "Primești o zi liberă plătită în următoarele 30 de zile. Dacă angajatorul nu ți-o poate da, îți plătește orele lucrate cu un spor de cel puțin 100%.",
    },
    {
      q: "Dacă o sărbătoare pică în concediul meu de odihnă, pierd ziua?",
      a: "Nu. Sărbătorile legale în care nu se lucrează nu se socotesc în zilele de concediu de odihnă. Dacă îți iei o săptămână de concediu care cuprinde o sărbătoare, consumi o zi de concediu mai puțin. Pe asta se bazează și zilele de concediu propuse în calendar.",
    },
    {
      q: "Sunt incluse zilele libere date de Guvern bugetarilor?",
      a:
        an === 2027
          ? "Nu. Tabelul și calendarul arată doar sărbătorile din Codul Muncii, valabile pentru toți angajații. Zilele de 8 ianuarie, 31 mai și 29 noiembrie 2027 sunt libere numai în sectorul public și se recuperează, deci nu schimbă numărul zilelor lucrătoare. Dacă aparții altui cult creștin, Vinerea Mare, Paștele și Rusaliile ți se acordă după calendarul cultului tău."
          : "Nu. Calendarul arată doar sărbătorile din Codul Muncii. Zilele libere în plus pe care Guvernul le dă uneori în sectorul public le adăugăm abia după ce hotărârea e publicată. Dacă aparții altui cult creștin, Vinerea Mare, Paștele și Rusaliile ți se acordă după calendarul cultului tău.",
    },
    {
      q: "Numărul zilelor lucrătoare din lună îmi schimbă salariul?",
      a: "Nu, dacă ai salariu lunar. Primești aceeași sumă într-o lună cu 18 zile lucrătoare ca într-una cu 23. Diferă doar cât valorează o oră, lucru care contează la plata cu ora și la orele suplimentare.",
    },
  ];

  return { luni, lista, inSaptamana, minivacante, faq };
}

// ─── Stiluri ─────────────────────────────────────────────────────────────────

const card = "rounded-md border border-stone-200 bg-surface p-5 shadow-soft sm:p-6";
const links =
  "[&_a]:font-medium [&_a]:text-stone-900 [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-stone-600";

// Filele cu anii, ca la zileliberelegale.ro: fiecare e un link spre pagina anului.
// Pe telefon umplu lățimea, cu margini mici: șase ani încap în 343 px doar așa.
// Pe ecranele mari stau cât le e textul.
function AniZileLibere({ an }: { an: AnZileLibere }) {
  return (
    <nav aria-label="Zile libere pe ani" className="mt-5 flex w-full rounded-md border border-stone-300 bg-surface p-1 shadow-soft sm:inline-flex sm:w-auto">
      {ANI_CALENDAR.map((x) => (
        <Link
          key={x}
          href={cale(x)}
          aria-current={x === an ? "page" : undefined}
          className={`flex min-h-11 min-w-0 flex-1 items-center justify-center rounded px-1 text-sm font-medium tabular-nums transition-colors sm:flex-none sm:px-4 ${
            x === an ? "bg-stone-900 text-white" : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
          }`}
        >
          {x}
        </Link>
      ))}
    </nav>
  );
}

// ─── Pagina ──────────────────────────────────────────────────────────────────

export default function PaginaZileLibere({ an }: { an: AnZileLibere }) {
  const { luni, lista, inSaptamana, minivacante, faq } = dateAn(an);
  // Descărcările, cu rândurile tabelului de mai jos (DescarcaZileLibere.tsx).
  const descarcari = {
    an,
    luni,
    lista: lista.map((h) => ({ data: `${h.d} ${LUNI_NUME[h.m - 1].toLowerCase()}`, zi: h.zi, nume: h.nume, weekend: h.weekend })),
  };
  const url = `https://salariile.ro${cale(an)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Acasă", item: "https://salariile.ro" },
          { "@type": "ListItem", position: 2, name: `Zile libere ${an}`, item: url },
        ],
      },
      {
        "@type": "Article",
        headline: `Zile libere ${an} în România: calendar și sărbători legale`,
        description: `Calendar ${an} cu sărbătorile legale prevăzute de Codul Muncii art. 139 și zilele de concediu propuse pentru minivacanțe.`,
        author: personSchema,
        publisher: {
          "@type": "Organization",
          name: "Salariile",
          logo: { "@type": "ImageObject", url: "https://salariile.ro/icon-512.png", width: 512, height: 512 },
        },
        image: { "@type": "ImageObject", url: "https://salariile.ro/og-image.png", width: 1200, height: 630 },
        mainEntityOfPage: url,
        datePublished: PUBLICAT[an] ?? PAGE_LAST_MODIFIED[cale(an)].toISOString().slice(0, 10),
        dateModified: PAGE_LAST_MODIFIED[cale(an)].toISOString().slice(0, 10),
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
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

          {/* PRIMA PARTE — ce caută omul: care zile sunt libere. Decis de proprietar pe
              24 septembrie 2026, după primele două rezultate din Google (zilelibere.com,
              zileliberelegale.ro): răspunsul într-o frază, apoi tabelul, apoi calendarul.
              Tabelul urmează modelul Pluxee: zilele libere lucrătoare îngroșate, cele din
              weekend estompate, fiindcă pe ele nu primești o zi liberă. */}
          <h1 className={TITLU_PAGINA}>Zile libere {an}</h1>
          {/* Fără autor și dată sus: e pagină-instrument, nu articol (proprietar, 24 sept. 2026). */}
          <p className={`${SUB_TITLU} text-base leading-normal tracking-[-0.01em] text-stone-700`}>
            În {an} sunt <strong className="font-semibold text-stone-900">{lista.length} sărbători legale</strong>:{" "}
            <strong className="font-semibold text-stone-900">{inSaptamana} în timpul săptămânii</strong> și{" "}
            {lista.length - inSaptamana} în weekend.
            {an === 2027 ? (
              <>
                {" "}Bugetarii mai au liber, cu recuperare, pe{" "}
                <a href="#bugetari" className="font-medium text-stone-900 underline underline-offset-2 hover:text-stone-600">
                  8 ianuarie, 31 mai și 29 noiembrie
                </a>. La privat sunt zile lucrătoare.
              </>
            ) : null}
          </p>
          <AniZileLibere an={an} />
          {/* Grila începe la tabel: titlul și fraza stau deasupra, pe toată lățimea,
              iar cardurile din dreapta pornesc de la nivelul tabelului, nu de lângă
              titlu (proprietar, 25 septembrie 2026). În HTML cardurile vin după
              calendar: tabel → calendar → carduri. */}
          <div className="md:grid md:grid-cols-5 md:gap-6">
          <div className="md:col-span-3">

            {/* Fiecare sărbătoare stă pe un singur rând, și pe telefon (proprietar, 24 decembrie
                2026): luna și ziua se scurtează când tabelul e îngust, nu trec dedesubt. */}
            <TabelArticol>
              <thead>
                <tr>
                  <th scope="col">Data</th>
                  <th scope="col">Ziua</th>
                  <th scope="col">Sărbătoarea</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((h) => {
                  const ton = h.weekend ? "text-stone-600" : "font-semibold text-stone-900";
                  return (
                    <tr key={`${h.m}-${h.d}`}>
                      <th scope="row" className={`whitespace-nowrap align-top ${h.weekend ? "!font-normal !text-stone-600" : "!font-semibold"}`}>
                        {h.d} <span className={DOAR_LAT}>{LUNI_NUME[h.m - 1].toLowerCase()}</span>
                        <span className={DOAR_INGUST}>{LUNI_SCURT[h.m - 1]}</span>
                      </th>
                      <td className={`align-top ${ton}`}>{h.zi}</td>
                      <td className={`align-top ${ton}`}>{h.nume}</td>
                    </tr>
                  );
                })}
              </tbody>
            </TabelArticol>
            {/* Ca pe zile lucrătoare: lista în PDF (proprietar, 6 noiembrie 2026). */}
            <DescarcaZileLibere {...descarcari} ce="tabel" />

            {/* Sub tabel, ce primești dacă lucrezi de sărbătoare, ca la primul rezultat din
                Google. Formulat după Codul Muncii, art. 142: întâi zi liberă în 30 de zile,
                abia apoi sporul de cel puțin 100% („plătită dublu” e doar a doua variantă). */}
            <p className="text-base leading-normal tracking-[-0.01em] text-stone-700">
              Potrivit Codului Muncii, angajații care lucrează într-o zi de sărbătoare legală primesc o zi liberă în
              următoarele 30 de zile sau, dacă aceasta nu poate fi acordată, ziua lucrată plătită cel puțin dublu.
            </p>
            {/* După răspuns (tabelul), înaintea calendarului: src/lib/reclame.ts. */}
            <Reclama plasare="continut_sus" format="dreptunghi" className="mt-8" />
          </div>

          {/* CALENDAR — 12 luni */}
          <div className={`${SEPARATOR_SECTIUNE} md:col-span-5`}>
            <h2 className={TITLU_SECTIUNE}>Calendarul anului {an}</h2>
            <CalendarAn an={an} luni={luni} dataBuild={new Date().toISOString()} numara="libere" />
            <DescarcaZileLibere {...descarcari} ce="calendar" />
          </div>
          <aside className="mt-8 md:col-span-2 md:col-start-4 md:row-start-1 md:mt-6 md:self-start">
            <UrmatoareaZiLibera an={an} dataBuild={new Date().toISOString()} />
          </aside>
          </div>

          {/* ZILELE LIBERE ALE BUGETARILOR ÎN 2027 — HG 1.060/2026, MO 1043 din 21 decembrie 2026.
              Stă imediat după calendar: din 14 decembrie 2026, „8 ianuarie 2027 zi liberă” e
              cea mai frecventă căutare care ajunge pe pagină, iar răspunsul diferă la stat și la privat. */}
          {an === 2027 ? (
            <div id="bugetari" className={`${SEPARATOR_SECTIUNE} scroll-mt-24 md:grid md:grid-cols-5 md:gap-6`}>
              <div className="md:col-span-3">
              <h2 className={TITLU_SECTIUNE}>8 ianuarie 2027 e zi liberă doar pentru bugetari</h2>
              <p className="mt-3 max-w-prose text-base leading-normal tracking-[-0.01em] text-stone-600">
                Dacă lucrezi la stat, vineri, 8 ianuarie, ai liber și faci cinci zile la rând, cu Boboteaza, Sfântul Ioan
                și weekendul. Dacă lucrezi la privat, e o zi lucrătoare obișnuită, dacă firma nu hotărăște altfel.
              </p>
              <p className="mt-3 max-w-prose text-base leading-normal tracking-[-0.01em] text-stone-600">
                Guvernul a dat bugetarilor trei astfel de zile în 2027:
              </p>
              <TabelArticol tableClassName="[&_td]:whitespace-nowrap [&_th]:whitespace-nowrap">
                <thead>
                  <tr>
                    <th scope="col">Zi liberă</th>
                    <th scope="col">Toată pauza</th>
                    <th scope="col" className="text-right">Zile</th>
                  </tr>
                </thead>
                <tbody>
                  {ZILE_BUGETARI_2027.map((z) => (
                    <tr key={z.zi}>
                      <th scope="row">{z.zi}</th>
                      <td>{z.pauza}</td>
                      <td className="text-right">{z.zile}</td>
                    </tr>
                  ))}
                </tbody>
              </TabelArticol>
              <p className="mt-5 max-w-prose text-base leading-normal tracking-[-0.01em] text-stone-600">
                Orele se recuperează: fiecare instituție prelungește programul în alte zile, după propria planificare.
                Rămân la lucru cei din locurile unde activitatea nu se poate opri, judecătorii și personalul
                instanțelor cu procese în acele zile și o parte din angajații Ministerului Finanțelor.
              </p>
              <p className={`mt-3 max-w-prose text-base leading-normal tracking-[-0.01em] text-stone-600 ${links}`}>
                La privat, o singură zi de concediu pe 8 ianuarie îți dă aceeași pauză de cinci zile. Pentru ea ai aici un{" "}
                <Link href="/model-cerere-concediu">model de cerere de concediu</Link>.
              </p>
              <p className={`mt-3 text-sm text-stone-600 ${links}`}>
                Sursa:{" "}
                <a href="https://legislatie.just.ro/Public/DetaliiDocument/317368" target="_blank" rel="noopener">HG nr. 1.060/2026</a>,
                publicată în Monitorul Oficial nr. 1043 din 21 decembrie 2026.
              </p>
              </div>
              <div className="mt-8 md:col-span-2 md:mt-0">
                <h2 className={TITLU_CARD}>E zi liberă sau nu?</h2>
                <TabelArticol tableClassName="[&_td]:whitespace-nowrap [&_th]:whitespace-nowrap md:max-lg:[&_td]:px-2! md:max-lg:[&_th]:px-2!">
                  <thead>
                    <tr>
                      <th scope="col">Data</th>
                      <th scope="col">Ziua</th>
                      <th scope="col">Stat</th>
                      <th scope="col">Privat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ZILE_INTREBATE_2027.map((cheie) => {
                      const [m, d] = cheie.split("-").map(Number);
                      const legala = lista.some((h) => h.m === m && h.d === d);
                      const stat = legala || LIBERE_LA_STAT_2027.has(cheie);
                      return (
                        <tr key={cheie}>
                          <th scope="row">{d} {LUNI_SCURT[m - 1]}</th>
                          <td>{ZILE_LUNG[dowMonday(an, m - 1, d)]}</td>
                          <td className={stat ? "font-semibold text-stone-900" : ""}>{stat ? "da" : "nu"}</td>
                          <td className={legala ? "font-semibold text-stone-900" : ""}>{legala ? "da" : "nu"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </TabelArticol>
              </div>
            </div>
          ) : null}

          {/* ZILE LUCRĂTOARE — trimitere spre pagina dedicată, unde există */}
          {ZILE_LUCRATOARE.has(an) ? (
            <div className={`${SEPARATOR_SECTIUNE}`}>
              <div className={`${card} max-w-3xl`}>
                <h2 className={TITLU_CARD}>Zilele lucrătoare din {an}, pe luni</h2>
                <p className="mt-2 max-w-prose text-base leading-normal tracking-[-0.01em] text-stone-600">
                  Câte zile și câte ore se lucrează în fiecare lună, plus totalul anului.
                </p>
                <Link
                  href={`/zile-lucratoare-${an}`}
                  className="mt-4 inline-flex min-h-11 items-center rounded border border-stone-900 bg-stone-900 px-5 text-sm font-medium text-white transition-colors hover:bg-stone-700"
                >
                  Vezi tabelul zilelor lucrătoare {an}
                </Link>
              </div>
            </div>
          ) : null}

          {/* MINIVACANȚE — calculate din calendarul legal (src/lib/punti.ts) */}
          <div className={`${SEPARATOR_SECTIUNE}`}>
            <h2 className={TITLU_SECTIUNE}>Minivacanțe {an}</h2>
            <p className="mt-3 max-w-prose text-base leading-normal tracking-[-0.01em] text-stone-600">
              Când se leagă sărbătorile de weekend și ce zile de concediu îți propunem ca să prelungești pauza.
              Zilele libere de la rând includ weekendurile.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {minivacante.map((c) => (
                <div key={c.s} className={card}>
                  <h3 className={CARD_TITLU}>{c.titlu}</h3>
                  <dl className={LISTA_CARD}>
                    {c.fara ? (
                      <div>
                        <dt className="text-stone-600">Fără concediu</dt>
                        <dd className="text-stone-900">{interval(c.fara.s, c.fara.e, an)} · {zile(c.fara.total)} libere</dd>
                      </div>
                    ) : null}
                    {c.cu ? (
                      <div>
                        <dt className="text-stone-600">
                          Concediu propus: {interval(c.cu.concediu[0], c.cu.concediu[c.cu.concediu.length - 1], an)}
                          {` (${zile(c.cu.concediu.length)})`}
                        </dt>
                        <dd className="font-semibold text-stone-900">{interval(c.cu.s, c.cu.e, an)} · {zile(c.cu.total)} libere</dd>
                      </div>
                    ) : null}
                  </dl>
                </div>
              ))}
            </div>
          </div>

          {/* VACANȚE ȘCOLARE — din ordinul publicat în Monitorul Oficial (src/lib/vacante-scolare.ts) */}
          {aniScolariPentru(an).map((s) => (
            <div key={s.eticheta} className={`${SEPARATOR_SECTIUNE} max-w-3xl`}>
              <h2 className={TITLU_SECTIUNE}>Vacanțele școlare {s.eticheta}</h2>
              <p className="mt-3 max-w-prose text-base leading-normal tracking-[-0.01em] text-stone-600">
                Dacă ai copii la școală, minivacanțele se leagă cel mai ușor de vacanțele lor. Paștele, de exemplu, cade
                în vacanța de primăvară, iar zilele dintre Crăciun și Bobotează sunt toate în vacanța de iarnă.
              </p>
              <ul className="mt-5 divide-y divide-stone-200 rounded-md border border-stone-200 bg-surface">
                {s.vacante.map((v) => (
                  <li key={v.nume} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between sm:gap-6">
                    <span className="font-semibold text-stone-900">{v.nume}</span>
                    <span className="text-stone-700 sm:text-right">{v.perioada}</span>
                  </li>
                ))}
              </ul>
              <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-stone-600">
                {s.exceptii.map((e) => <li key={e}>{e}</li>)}
              </ul>
              <p className="mt-3 text-sm text-stone-600 [&_a]:font-medium [&_a]:text-stone-900 [&_a]:underline [&_a]:underline-offset-2">
                {s.eticheta === "2026–2027" ? (
                  <>
                    <Link href="/vacante-scolare-2026-2027">Vezi structura completă pe 5 module și vacanța de schi 2027 pe județe</Link>.{" "}
                  </>
                ) : null}
                Sursa: <a href={s.sursa.url} target="_blank" rel="noopener">{s.sursa.text}</a>.
              </p>
            </div>
          ))}

          <Reclama plasare="continut_jos" format="lat" className={INAINTE_DE_SECTIUNE} />

          {/* FAQ + SURSE */}
          <div className={`${SEPARATOR_SECTIUNE} md:grid md:grid-cols-5 md:gap-8 lg:gap-10`}>
            <div className="md:col-span-3">
              <h2 className={TITLU_SECTIUNE}>Întrebări frecvente</h2>
              <div className={LISTA_FAQ}>
                {faq.map((item, i) => (
                  <details key={i} name="faq-zile" className="group border-b border-stone-200">
                    <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-4 py-4 text-base font-medium tracking-[-0.01em] text-stone-900 [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <span className="flex-shrink-0 text-xl text-stone-900 group-open:hidden">+</span>
                      <span className="hidden flex-shrink-0 text-xl text-stone-900 group-open:inline">−</span>
                    </summary>
                    <p className="mb-4 text-base leading-normal tracking-[-0.01em] text-stone-600">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
            <aside className="mt-8 md:col-span-2 md:mt-0 md:self-start">
              <div className={`flex h-full flex-col ${card}`}>
                <h3 className="mb-2 text-base font-bold tracking-[-0.01em] text-stone-900">Surse oficiale</h3>
                <ul className={`flex flex-col gap-2 text-sm text-stone-600 ${links}`}>
                  <li><a href="https://legislatie.just.ro/Public/DetaliiDocumentAfis/128646" target="_blank" rel="noopener">Codul Muncii (Legea 53/2003)</a>: art. 139 (sărbători) și 142 (compensare)</li>
                  <li>Paștele și Rusaliile: <a href="https://roea.org/resources-category/calendar-tipic-paschalia/" target="_blank" rel="noopener">pascalia ortodoxă</a></li>
                </ul>
                <h3 className="mt-6 mb-2 text-base font-bold tracking-[-0.01em] text-stone-900">Pagini conexe</h3>
                <ul className={`flex flex-col gap-2 text-sm ${links}`}>
                  {ZILE_LUCRATOARE.has(an) ? <li><Link href={`/zile-lucratoare-${an}`}>Zile și ore lucrătoare {an}</Link></li> : null}
                  {an === 2026 || an === 2027 ? <li><Link href="/vacante-scolare-2026-2027">Vacanțe școlare 2026–2027</Link></li> : null}
                  <li><Link href="/calculator-concediu-odihna">Calculator concediu de odihnă</Link></li>
                  <li><Link href="/model-cerere-concediu">Model cerere concediu (Word/PDF)</Link></li>
                  <li><Link href="/">Calculator salariu net</Link></li>
                </ul>
              </div>
            </aside>
          </div>

          {/* CTA */}
          <div className={`${SEPARATOR_SECTIUNE}`}>
            <div className={`max-w-prose ${card}`}>
              <h2 className={TITLU_CARD}>Calculează-ți salariul net</h2>
              <p className="mt-2 text-base leading-normal tracking-[-0.01em] text-stone-600">
                Scrie brutul și vezi cât primești în mână.
              </p>
              <Link
                href="/"
                className="mt-4 inline-flex min-h-11 items-center self-start rounded border border-stone-900 bg-stone-900 px-5 text-sm font-medium text-white transition-colors hover:bg-stone-700"
              >
                Mergi la calculator →
              </Link>
            </div>
          </div>

          <Reclama plasare="multiplex" format="multiplex" className={INAINTE_DE_SECTIUNE} />

        </div>
      </div>
    </>
  );
}
