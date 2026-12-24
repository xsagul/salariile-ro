import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:net";
import path from "node:path";
import { spawn } from "node:child_process";

async function portDisponibil(portCerut?: number) {
  return new Promise<number>((resolve, reject) => {
    const proba = createServer();
    proba.unref();
    proba.once("error", reject);
    proba.listen({ host: "127.0.0.1", port: portCerut ?? 0, exclusive: true }, () => {
      const adresa = proba.address();
      const port = typeof adresa === "object" && adresa ? adresa.port : null;
      proba.close((error) => {
        if (error) reject(error);
        else if (!port) reject(new Error("Sistemul nu a returnat portul alocat pentru testul randat."));
        else resolve(port);
      });
    });
  });
}

const PORT_CERUT = process.env.TEST_RENDERED_PORT?.trim();
const PORT_NUMERIC = PORT_CERUT ? Number(PORT_CERUT) : undefined;
if (PORT_NUMERIC !== undefined && (!Number.isInteger(PORT_NUMERIC) || PORT_NUMERIC < 1 || PORT_NUMERIC > 65_535)) {
  throw new Error(`TEST_RENDERED_PORT trebuie sa fie un numar intre 1 si 65535, primit: "${PORT_CERUT}".`);
}

let PORT: number;
try {
  PORT = await portDisponibil(PORT_NUMERIC);
} catch (error) {
  const detaliu = error instanceof Error ? error.message : String(error);
  throw new Error(
    PORT_NUMERIC
      ? `TEST_RENDERED_PORT=${PORT_NUMERIC} nu este disponibil: ${detaliu}`
      : `Nu am putut aloca dinamic un port liber pentru testul randat: ${detaliu}`,
  );
}
const BASE_URL = `http://127.0.0.1:${PORT}`;
const PROJECT_ROOT = process.cwd();
// Site static pe Cloudflare: testul servește out/ cu runtime-ul local Cloudflare
// (wrangler dev), care aplică exact html_handling, _headers și _redirects.
const WRANGLER_BIN = path.join(PROJECT_ROOT, "node_modules", "wrangler", "bin", "wrangler.js");
const DATE_INS = JSON.parse(await readFile(path.join(PROJECT_ROOT, "src/data/ins-caen.json"), "utf8"));
const AN_JUDETE = String(DATE_INS.judete.an).replace(/^Anul\s+/, "");

const server = spawn(process.execPath, [WRANGLER_BIN, "dev", "--port", String(PORT), "--ip", "127.0.0.1"], {
  cwd: PROJECT_ROOT,
  env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" },
  stdio: ["ignore", "pipe", "pipe"],
  windowsHide: true,
  // Pe POSIX, grup propriu de procese: wrangler pornește un workerd copil.
  detached: process.platform !== "win32",
});

let serverOutput = "";
server.stdout.on("data", (chunk) => {
  serverOutput += chunk.toString();
});
server.stderr.on("data", (chunk) => {
  serverOutput += chunk.toString();
});

const delay = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

async function waitForServer() {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    if (server.exitCode !== null) {
      throw new Error(`Serverul local Cloudflare (wrangler dev) s-a oprit prematur.\n${serverOutput}`);
    }

    try {
      const response = await fetch(`${BASE_URL}/`);
      if (response.ok) return;
    } catch {
      // Serverul inca porneste.
    }

    await delay(250);
  }

  throw new Error(`Serverul Next.js nu a pornit la ${BASE_URL}.\n${serverOutput}`);
}

function decodeXml(value: string) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function canonicalFrom(html: string) {
  const tag = html.match(/<link\b(?=[^>]*\brel="canonical")[^>]*>/i)?.[0];
  return tag?.match(/\bhref="([^"]+)"/i)?.[1] ?? "";
}

function decodeHtml(value: string) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&#x2F;", "/");
}

function titleFrom(html: string) {
  return decodeHtml(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim();
}

function metaDescriptionFrom(html: string) {
  const tag = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .map(([match]) => match)
    .find((match) => /\bname=["']description["']/i.test(match));
  return decodeHtml(tag?.match(/\bcontent="([^"]*)"/i)?.[1] ?? "").trim();
}

function visibleTextFrom(html: string) {
  return decodeHtml(
    html
      .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function hasNoindex(html: string) {
  return [...html.matchAll(/<meta\b[^>]*>/gi)].some(([tag]) => {
    const name = tag.match(/\bname=["']([^"']+)["']/i)?.[1]?.toLowerCase();
    const content = tag.match(/\bcontent=["']([^"']+)["']/i)?.[1]?.toLowerCase() ?? "";
    return name === "robots" && content.split(/[\s,]+/).includes("noindex");
  });
}

function hasIndexDirective(html: string) {
  return [...html.matchAll(/<meta\b[^>]*>/gi)].some(([tag]) => {
    const name = tag.match(/\bname=["']([^"']+)["']/i)?.[1]?.toLowerCase();
    const content = tag.match(/\bcontent=["']([^"']+)["']/i)?.[1]?.toLowerCase() ?? "";
    const directives = content.split(/[\s,]+/).filter(Boolean);
    return (name === "robots" || name === "googlebot") && directives.includes("index");
  });
}

function jsonLdBlocks(html: string) {
  return [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => JSON.parse(match[1]));
}

async function auditRenderedSite() {
  await waitForServer();

  const sitemapResponse = await fetch(`${BASE_URL}/sitemap.xml`);
  if (!sitemapResponse.ok) {
    throw new Error(`sitemap.xml a raspuns cu HTTP ${sitemapResponse.status}.`);
  }

  const sitemap = await sitemapResponse.text();
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
    decodeXml(match[1]),
  );
  if (locations.length === 0) throw new Error("Sitemapul nu contine URL-uri.");

  const failures: string[] = [];
  const rendered = new Map<string, string>();
  let jsonLdBlockCount = 0;

  await Promise.all(
    locations.map(async (location) => {
      const localUrl = location.replace("https://salariile.ro", BASE_URL);
      try {
        const response = await fetch(localUrl);
        const html = await response.text();
        const pathname = new URL(location).pathname;
        rendered.set(pathname, html);

        const h1Count = html.match(/<h1(?:\s[^>]*)?>/gi)?.length ?? 0;
        const mainCount = html.match(/<main(?:\s[^>]*)?>/gi)?.length ?? 0;
        const canonical = canonicalFrom(html);
        if (response.status !== 200) failures.push(`${location}: HTTP ${response.status}`);
        if (h1Count !== 1) failures.push(`${location}: ${h1Count} elemente H1`);
        if (mainCount !== 1) failures.push(`${location}: ${mainCount} elemente main`);
        if (canonical !== location) failures.push(`${location}: canonical ${canonical || "lipsa"}`);

        try {
          jsonLdBlockCount += jsonLdBlocks(html).length;
        } catch (error) {
          failures.push(
            `${location}: JSON-LD invalid (${error instanceof Error ? error.message : String(error)})`,
          );
        }

        if (pathname.startsWith("/calculator/")) {
          const internalLinks = [
            ...html.matchAll(/<a\b[^>]*href="(\/calculator\/[^"]+)"[^>]*>/gi),
          ].map((match) => match[1]);
          if (internalLinks.length < 2) {
            failures.push(`${location}: link graph insuficient (${internalLinks.length} linkuri)`);
          }
        }

        // Clusterul de meserii: fiecare pagina de meserie trebuie sa citeze
        // sursa INS si sa trimita inapoi in cluster, altfel devine o frunza
        // izolata cu o cifra fara provenienta.
        if (pathname.startsWith("/salarii/")) {
          const linkuriCluster = [
            ...html.matchAll(/<a\b[^>]*href="(\/(?:salarii|compara)(?:\/[^"]*)?)"[^>]*>/gi),
          ].map((match) => match[1]);
          if (linkuriCluster.length < 3) {
            failures.push(`${location}: link graph insuficient (${linkuriCluster.length} linkuri in cluster)`);
          }
          // Din 27 sept. 2026 pagina unei meserii nu mai poartă contextul INS pe sector și grupă
          // (cerut de proprietar): acolo cifra e a meseriei, cu proveniența ei, nu TEMPO/CAEN.
          const eMeserie = /^\/salarii\/[^/]+$/.test(pathname) && !["/salarii/acoperire", "/salarii/clasament", "/salarii/judete", "/salarii/femei-barbati", "/salarii/locuri-vacante"].includes(pathname);
          const sursaCeruta = pathname === '/salarii/acoperire' ? 'registrul observațiilor' : pathname === '/salarii/clasament' ? 'Metodologia Salariile.ro' : 'TEMPO-Online';
          if (!eMeserie && !html.includes(sursaCeruta)) {
            failures.push(`${location}: nu citeaza sursa ${sursaCeruta}`);
          }
          // Regula cere ca o cifra sa aiba clasificarea declarata. Majoritatea
          // paginilor se sprijina pe CAEN, dar cele construite dinspre OCUPATIE
          // — diferenta pe sexe si locurile vacante — se sprijina pe grupele
          // majore ISCO-08. Le cerem ISCO, nu le exceptam de la regula.
          const PAGINI_ISCO = ["/salarii/femei-barbati", "/salarii/locuri-vacante"];
          const clasificareCeruta = pathname === '/salarii/acoperire' ? /ocupație identificabilă/ : pathname === '/salarii/clasament' ? /Sursa reperului/ : PAGINI_ISCO.includes(pathname) ? /ISCO/ : /CAEN\s/;
          if (!eMeserie && !clasificareCeruta.test(html)) {
            failures.push(`${location}: nu declara clasificarea din spatele cifrei`);
          }
        }
      } catch (error) {
        failures.push(`${location}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }),
  );

  const expectedGscCalculatorPaths = [
    "/calculator/calcul-salariu-net-4582-brut",
    "/calculator/calcul-salariu-net-20000-brut",
    "/calculator/calcul-salariu-brut-2574-net",
    "/calculator/calcul-salariu-brut-2700-net",
    "/calculator/calcul-salariu-brut-3200-net",
    "/calculator/calcul-salariu-brut-7000-net",
  ] as const;

  for (const pathname of expectedGscCalculatorPaths) {
    if (!rendered.has(pathname)) failures.push(`${pathname}: valoarea GSC lipseste din sitemap`);
  }

  // Exportul și grila consultabilă trebuie să acopere aceeași sursă integrală.
  const grilaInvatamant = JSON.parse(await readFile(new URL("../src/data/grila-invatamant-153-2017.json", import.meta.url), "utf8"));
  const invatamantHtml = rendered.get("/calculator-salariu-invatamant") ?? "";
  if ((invatamantHtml.match(/data-grila-rand=/g) ?? []).length !== grilaInvatamant.randuri.length) {
    failures.push("/calculator-salariu-invatamant: grila completă nu este prezentă în HTML");
  }
  const grilaCsv = await fetch(`${BASE_URL}/date/grila-invatamant.csv`);
  const csvText = await grilaCsv.text();
  if (!grilaCsv.ok || !grilaCsv.headers.get("content-type")?.includes("text/csv") || grilaCsv.headers.get("x-robots-tag") !== "noindex") {
    failures.push("Exportul grilei: status, tip de fișier sau indexare incorectă");
  }
  if (csvText.trim().split(/\r?\n/).length !== grilaInvatamant.randuri.length + 1) {
    failures.push("Exportul grilei: nu conține toate rândurile sursei");
  }
  for (const r of grilaInvatamant.randuri) {
    const escaped = (s: string) => s.replaceAll('"', '""');
    if (!csvText.includes(`"${escaped(r.functie)}";"${r.studii}";"${r.vechime}";"${r.iun2024}";"0"`)) {
      failures.push(`Exportul grilei: rând lipsă sau valoare diferită pentru ${r.nr}/${r.vechime}`);
    }
  }

  const contentChecks = [
    ["/calculator/calcul-salariu-net-4050-brut", "2.574", "netul S1 pentru 4.050 brut"],
    ["/calculator/calcul-salariu-brut-2574-net", "4.050", "brutul S1 pentru 2.574 net"],
    ["/calculator/calcul-salariu-brut-2574-net", "facilitate de 300 lei", "regimul istoric S1 pentru 2.574 net"],
    ["/calculator/calcul-salariu-net-4582-brut", "2.754", "netul curent pentru 4.582 brut"],
    ["/calculator-pfa", "25.950", "pragul salarial PFA"],
    ["/", "7.692", "brutul pentru 4.500 lei net din tabelul net → brut"],
    ["/zile-libere-2027", "1.060/2026", "hotărârea pentru zilele libere ale bugetarilor"],
    ["/calculator-salariu-part-time", "Diferența o pune firma", "explicația contribuțiilor suportate de firmă"],
    ["/calculator-salariu-part-time", "Minimul proporțional pentru 4 ore/zi", "indicația de sub câmpul de salariu brut"],
    ["/calculator-salariu-part-time", "Calculează", "butonul explicit de calcul part-time"],
    ["/calculator-salariu-part-time", "Calculator avansat", "opțiunile avansate part-time"],
    ["/calculator-salariu-part-time", "1.352 lei net", "exemplul pentru minimul la 4 ore"],
    ["/calculator-salariu-part-time", "Instrucțiunile D112", "sursa D112 pentru part-time"],
    ["/calculator-salariu-constructii", "2.754", "netul la minimul din construcții, randat pentru indexare"],
    ["/calculator-salariu-constructii", "OUG 156/2024", "temeiul eliminării facilităților din construcții"],
    ["/salariu-mediu", "9.532", "brutul INS din septembrie"],
    ["/salariu-mediu", "5.717", "netul INS din septembrie"],
    ["/metodologie", "D112", "validarea D112"],
    ["/noutati/cosul-minim-de-consum", "11.370", "cosul pentru doi adulti si doi copii"],
    // Clusterul de meserii. Verificam eticheta, nu cifra: cifrele se schimba la
    // fiecare rulare `npm run ins:tempo`, dar promisiunea paginii — sa spuna ce
    // masoara si de unde vine — nu are voie sa dispara.
    // Contextul INS pe sector și grupă a ieșit de pe paginile de meserie pe 27 sept. 2026.
    // Hubul refăcut pe 27 sept. 2026: sursele reale ale cifrelor, nu contextul INS.
    ["/salarii", "salariile plătite pe fiecare post", "sursele cifrelor, în întrebările hubului"],
    ["/salarii", "Sursele, pe fiecare meserie", "legătura spre acoperire"],
    // Netul trebuie sa raspunda primul cautarii, iar cele doua populatii CAEN
    // si ISCO raman separate, fara revenirea la intervalul derivat.
    // Rescrise pe 31 august 2026, odata cu trecerea la o singura cifra in
    // prim-plan. Vechile verificari cereau cardul „Net orientativ · grupa ISCO"
    // si paragraful „Cum citesti sumele" — amandoua scoase deliberat, fiindca
    // patru repere cu greutate egala nu raspundeau la intrebarea cititorului.
    // Din 27 septembrie 2026, fără o cifră verificată, primul ecran arată ce cer angajatorii
    // (din anunțurile citite), nu media Salario sau pe cea INS a sectorului.
    ["/salarii/programator", "Ce cer angajatorii unui programator", "cardul cerințelor, fără sumă străină"],
    ["/salarii/programator", "anunțuri de angajare citite", "sursa cerințelor, declarată"],
    ["/salarii/judete", `media întregului an ${AN_JUDETE}`, "perioada explicita a hubului judetean"],
    ["/salarii/judet/giurgiu", `media întregului an ${AN_JUDETE}`, "perioada explicita a paginii Giurgiu"],
    ["/salarii/judet/giurgiu", "CAEN P · Învățământ", "eticheta CAEN Rev.2 P"],
    ["/salarii/judet/giurgiu", "CAEN Q · Sănătate și asistență socială", "eticheta CAEN Rev.2 Q"],
    ["/salarii/judet/giurgiu", "CAEN M · Activități profesionale", "eticheta CAEN Rev.2 M"],
    // Diferenta pe sexe: date care existau in matricea INS de la inceput, dar
    // pe care importul le arunca. Verificam eticheta si avertismentul de
    // interpretare, nu cifra — cifra se schimba la fiecare `npm run ins:tempo`,
    // dar pagina nu are voie sa ramana fara precizarea ca NU masoara
    // discriminarea la post egal.
    ["/salarii/femei-barbati", "Ce NU spune cifra", "avertismentul de interpretare"],
    ["/salarii/femei-barbati", "post egal", "precizarea ca nu se masoara diferenta la post egal"],
    ["/salarii/femei-barbati", "FOM121B", "citarea matricei INS"],
    // Locuri de munca vacante: singura serie TRIMESTRIALA din set. Pagina
    // raspundea doar la „cat se castiga"; asta raspunde la „cat se cauta".
    ["/salarii/locuri-vacante", "Nu sunt anunțuri de angajare", "precizarea ca vacantele INS nu sunt anunturi"],
    ["/salarii/locuri-vacante", "LMV101D", "citarea matricei de rate"],
    ["/compara", "nu declarăm un câștigător", "limita metodologica a hubului de comparatii"],
    ["/compara/programator-vs-medic", "Net, brut și context statistic", "tabelul cu netul inaintea brutului"],
    ["/compara/programator-vs-medic", "nu sunt un minim și un maxim", "avertismentul impotriva intervalului"],
  ] as const;

  for (const [pathname, expected, label] of contentChecks) {
    const html = rendered.get(pathname) ?? "";
    if (!html.includes(expected) && !visibleTextFrom(html).includes(expected)) {
      failures.push(`${pathname}: lipseste ${label}`);
    }
  }

  const partTime = rendered.get("/calculator-salariu-part-time") ?? "";
  const brutPartTime = partTime.match(/<input\b(?=[^>]*\bid="part-time-brut")[^>]*>/)?.[0] ?? "";
  if (!/\bvalue=""/.test(brutPartTime) || !/\bplaceholder="ex: /.test(brutPartTime)) {
    failures.push("/calculator-salariu-part-time: brutul trebuie să pornească gol, cu exemplu în placeholder");
  }
  const rezultatPartTime = partTime.split('id="rezultat-part-time"')[1]?.split("</section>")[0] ?? "";
  if (!rezultatPartTime || /\d[\d.,]*\s+lei\b/.test(visibleTextFrom(rezultatPartTime))) {
    failures.push("/calculator-salariu-part-time: formularul afișează o sumă înainte de calcul sau panoul lipsește");
  }

  // Indicatorul BASS nu e câștigul salarial mediu INS. Homepage-ul nu îl mai
  // afișează din 24 septembrie 2026 (nu ajută la calculul netului), dar dacă
  // cifra revine pe vreo pagină, trebuie să poarte eticheta corectă.
  for (const [pathname, html] of rendered) {
    if (visibleTextFrom(html).includes("9.192") && !/BASS|bugetul asigurărilor sociale/.test(visibleTextFrom(html))) {
      failures.push(`${pathname}: 9.192 lei apare fără eticheta de indicator BASS`);
    }
  }

  // ── Recast metodologic CAEN + ISCO ─────────────────────────────────────────
  const paginiTematiceSalarii = new Set([
    "/salarii/acoperire",
    "/salarii/clasament",
    "/salarii/judete",
    "/salarii/femei-barbati",
    "/salarii/locuri-vacante",
  ]);
  const paginiMeserii = [...rendered.keys()].filter(
    (pathname) => /^\/salarii\/[^/]+$/.test(pathname) && !paginiTematiceSalarii.has(pathname),
  );
  const copyIntervalVechi = /Estimare net, pe lună|Cum citești intervalul|câștigă, estimativ, între|capetele sunt cele două/i;
  for (const pathname of paginiMeserii) {
    const html = rendered.get(pathname) ?? "";
    const title = titleFrom(html);
    const descriere = metaDescriptionFrom(html);
    const textVizibil = visibleTextFrom(html);
    // Din 31 august 2026 pagina duce O singura cifra in prim-plan — netul din
    // intersectia activitate x ocupatie — plus brutul ei. Reperele ISCO si cel
    // de inceput de cariera au coborat in FAQ, ca sa nu concureze raspunsul.
    // Garantia ramane aceeasi: limita cifrei trebuie DECLARATA in pagina.
    if (!html.includes("data-salary-kind=")) failures.push(`${pathname}: lipsește tipul sursei salariale`);
    // Blocul „Sursa si detaliile cifrei" a fost scos deliberat pe 8 septembrie, in
    // `b8c9107`: detaliile de acoperire au trecut pe /salarii/acoperire, cu ancora pe
    // randul meseriei. Garantia ramane aceeasi si se verifica pe ce a inlocuit-o —
    // din pagina meseriei trebuie sa ajungi la randul ei de acoperire dintr-un click.
    const slugMeserie = pathname.split("/").pop();
    if (!html.includes(`/salarii/acoperire#${slugMeserie}`)) failures.push(`${pathname}: lipsește legătura către rândul de acoperire`);
    if (html.includes("Interval pe județe")) failures.push(`${pathname}: tabelul judetean foloseste eticheta ambigua de interval`);
    // Contextul INS pe sector (media județeană CAEN, CAEN/ISCO) a ieșit pe 27 sept. 2026. Dacă
    // revine, trebuie să poarte din nou eticheta că nu e salariu net.
    if (textVizibil.includes(`Brut lunar · media ${AN_JUDETE}`) && !textVizibil.includes("Nu este salariu net")) {
      failures.push(`${pathname}: media județeană a sectorului a revenit fără eticheta că nu e salariu net`);
    }
    if (copyIntervalVechi.test(html)) failures.push(`${pathname}: a reaparut copy-ul vechi despre interval`);
    if (/[\d.]+ lei (net|brut)/i.test(title)) failures.push(`${pathname}: titlul atribuie o cifră nesusținută meseriei`);
    if (/^[\d.]+ lei (net|brut)/i.test(descriere)) failures.push(`${pathname}: descrierea atribuie o cifră nesusținută meseriei`);

  }

  const paginiComparatii = [...rendered.keys()].filter((pathname) => /^\/compara\/[^/]+$/.test(pathname));
  const concluzieComparatieVeche = /Măsurat la mijlocul|mijlocul interval|diferența este de aproximativ|lei pe an|Cele două intervale|Estimare (?:net|brut), pe lună/i;
  for (const pathname of paginiComparatii) {
    const html = rendered.get(pathname) ?? "";
    const descriere = metaDescriptionFrom(html);
    if ((html.match(/data-salary-kind=/g) ?? []).length !== 2) failures.push(`${pathname}: comparația trebuie să aibă două repere cu tip declarat`);
    if (!html.includes("Perioada reperului")) failures.push(`${pathname}: lipsește perioada fiecărui reper`);
    if (!html.includes("nu sunt un minim și un maxim")) failures.push(`${pathname}: lipseste avertismentul anti-interval`);
    if (concluzieComparatieVeche.test(html)) failures.push(`${pathname}: a reaparut o concluzie derivata nepermisa`);

    if (/[\d.]+\s*[–-]\s*[\d.]+\s*lei/.test(descriere)) {
      failures.push(`${pathname}: metadata prezinta din nou un interval numeric`);
    }
  }

  // ── SERP: titlul si descrierea trebuie sa contina RASPUNSUL, nu intrebarea ──
  // Titlu peste 60 de caractere se trunchiaza; descrierea care incepe cu un verb
  // la imperativ (call-to-action) este ignorata de Google, care alege alt text
  // din pagina — in trecut, meniul de navigatie.
  const TITLE_MAX_LENGTH = 60;
  const DESCRIPTION_MIN_LENGTH = 110;
  const DESCRIPTION_MAX_LENGTH = 165;
  const SITE_DESCRIPTION_MAX_LENGTH = 158;

  // ── Niciun an vechi în zona de sus a instrumentelor ──
  // Regulă a proprietarului, 15 septembrie 2026: un vizitator grăbit care vede
  // „2017" sau „2025" lângă titlu crede că pagina e învechită și pleacă, chiar
  // dacă legea e în vigoare. Anul actului normativ stă mai jos, lângă surse.
  // Zona verificată: de la <main> până la primul control al formularului.
  const AN_CURENT = 2026;
  const PAGINI_INSTRUMENT = [
    "/", "/calculator-pfa", "/calculator-salariu-part-time", "/calculator-salariu-constructii",
    "/calculator-salariu-invatamant", "/calculator-salariu-sanatate", "/calculator-ore-suplimentare",
    "/calculator-indemnizatie-somaj", "/calculator-concediu-medical", "/calculator-indemnizatie-crestere-copil",
    "/calculator-concediu-odihna", "/calculator-vechime-munca",
    "/calculator-tva", "/calculator-inflatie", "/calculator-impozit-auto", "/calculator-dividende",
    "/calculator-pensie", "/fluturas-salariu", "/en/salary-calculator",
  ];
  for (const pathname of PAGINI_INSTRUMENT) {
    const html = rendered.get(pathname) ?? "";
    const main = html.slice(Math.max(0, html.indexOf("<main")));
    const primulControl = main.search(/<form|<input|<select|<button/);
    // Doar textul vizibil: JSON-LD-ul și datele React din <script> conțin
    // legitim anii actelor normative.
    const zonaSus = (primulControl > 0 ? main.slice(0, primulControl) : main.slice(0, 4000))
      .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/g, " ")
      .replace(/<nav[\s\S]*?<\/nav>/g, " ")
      .replace(/<[^>]+>/g, " ");
    const aniVechi = [...zonaSus.matchAll(/\b(19\d\d|20\d\d)\b/g)].map((m) => Number(m[1])).filter((an) => an < AN_CURENT);
    if (aniVechi.length) {
      failures.push(`${pathname}: an vechi în zona de sus a instrumentului (${[...new Set(aniVechi)].join(", ")})`);
    }
  }

  const strictTitlePaths = new Set([
    "/salariu-minim-constructii-2026",
    "/deducere-personala-2026",
  ]);
  const titluriLungi: string[] = [];

  for (const [pathname, html] of rendered) {
    const title = titleFrom(html);
    const description = metaDescriptionFrom(html);

    if (title.length > TITLE_MAX_LENGTH) {
      const raport = `${pathname} (${title.length}): ${title}`;
      const clusterStrict =
        pathname.startsWith("/calculator/") ||
        pathname.startsWith("/salarii") ||
        pathname.startsWith("/compara");
      if (clusterStrict || strictTitlePaths.has(pathname)) {
        failures.push(`${raport} — title peste ${TITLE_MAX_LENGTH} caractere`);
      } else {
        titluriLungi.push(raport);
      }
    }
    if (!description) {
      failures.push(`${pathname}: meta description lipseste`);
    }
    // Pe tot site-ul, nu doar pe /calculator/: auditul SE Ranking din 11
    // septembrie 2026 a semnalat descrierile de 159–168 de caractere, iar
    // Google le taie cam de la aceeași lungime. Șabloanele de meserii generează
    // lungimi diferite la fiecare reîmprospătare a datelor, deci limita se
    // verifică pe HTML-ul randat, nu în sursă.
    if (description.length > SITE_DESCRIPTION_MAX_LENGTH) {
      failures.push(`${pathname}: descriere de ${description.length} caractere, peste ${SITE_DESCRIPTION_MAX_LENGTH} ("${description}")`);
    }

    if (!pathname.startsWith("/calculator/")) continue;

    // Formatul de titlu orientat spre CTR (fără zero-click în SERP):
    // "5.000 lei brut în net 2027: taxe și cost firmă" sau "(ian.–iun. 2026): taxe".
    const titleMatch = title.match(
      /^([\d.]+) lei (brut în net|net în brut) (?:\(ian\.–iun\. 2026\)|2027): taxe/,
    );
    if (!titleMatch) {
      failures.push(`${pathname}: titlul nu respecta formatul asteptat ("${title}")`);
      continue;
    }

    const [, intrare] = titleMatch;
    const slugValue = pathname.match(/-(\d+)-(?:brut|net)$/)?.[1] ?? "";
    if (intrare.replaceAll(".", "") !== slugValue) {
      failures.push(`${pathname}: titlul foloseste alta valoare de intrare (${intrare})`);
    }
    if (!/CAS.*CASS.*impozit/.test(description)) {
      failures.push(`${pathname}: descrierea nu contine defalcarea CAS/CASS/impozit`);
    }
    if (/^(Calculează|Află|Vezi|Descoperă)/i.test(description)) {
      failures.push(`${pathname}: descrierea incepe cu un call-to-action`);
    }
    if (
      description.length < DESCRIPTION_MIN_LENGTH ||
      description.length > DESCRIPTION_MAX_LENGTH
    ) {
      failures.push(`${pathname}: descriere de ${description.length} caractere`);
    }

    // Paragraful-raspuns dinaintea calculatorului trebuie sa contina cifra si
    // defalcarea, ca sa fie extractabil de LLM-uri si de featured snippets.
    const leadStart = html.indexOf("</h1>");
    const lead = leadStart >= 0 ? html.slice(leadStart, leadStart + 2500) : "";
    for (const necesar of ["CAS", "CASS", "impozit", "costul total al angajatorului"]) {
      if (!lead.includes(necesar)) {
        failures.push(`${pathname}: paragraful-raspuns nu contine "${necesar}"`);
      }
    }
  }

  // Descrierile rescrise dupa ce Google le-a inlocuit cu meniul de navigatie.
  const descriptionAnswers = [
    ["/salariu-minim-constructii-2026", "4.582 lei brut", "net"],
    ["/deducere-personala-2026", "865 lei", "1.946 lei"],
  ] as const;
  for (const [pathname, ...asteptate] of descriptionAnswers) {
    const description = metaDescriptionFrom(rendered.get(pathname) ?? "");
    for (const asteptat of asteptate) {
      if (!description.includes(asteptat)) {
        failures.push(`${pathname}: descrierea nu contine "${asteptat}" ("${description}")`);
      }
    }
  }

  const editorialTable = rendered.get("/noutati/salariul-minim-1-iulie-2026") ?? "";
  if (!/<th\b[^>]*scope="col"[^>]*>\s*Indicator\s*<\/th>/i.test(editorialTable)) {
    failures.push("/noutati/salariul-minim-1-iulie-2026: antetul de coloană al tabelului nu are scope");
  }
  if (!/<th\b[^>]*scope="row"[^>]*>\s*Salariul minim brut\s*<\/th>/i.test(editorialTable)) {
    failures.push("/noutati/salariul-minim-1-iulie-2026: primul câmp al rândului nu este antet semantic");
  }

  const widgetPage = rendered.get("/widget") ?? "";
  if (!widgetPage.includes("/widget/frame?variant=complet")) {
    failures.push("/widget: lipseste codul de integrare pentru widgetul complet");
  }
  if (!widgetPage.includes("/widget/frame/fluturas")) {
    failures.push("/widget: lipseste codul de integrare pentru widgetul fluturas");
  }
  if (/widget\.js/i.test(widgetPage)) {
    failures.push("/widget: varianta widget.js nu trebuia sa mai fie publicata");
  }

  const minimalSnippetStart = widgetPage.indexOf("https://salariile.ro/widget/frame&quot;");
  const completeSnippetStart = widgetPage.indexOf(
    "https://salariile.ro/widget/frame?variant=complet&quot;",
  );
  const payslipSnippetStart = widgetPage.indexOf(
    "https://salariile.ro/widget/frame/fluturas&quot;",
  );
  const minimalSnippet = minimalSnippetStart >= 0
    ? widgetPage.slice(minimalSnippetStart, minimalSnippetStart + 500)
    : "";
  const completeSnippet = completeSnippetStart >= 0
    ? widgetPage.slice(completeSnippetStart, completeSnippetStart + 500)
    : "";
  const payslipSnippet = payslipSnippetStart >= 0
    ? widgetPage.slice(payslipSnippetStart, payslipSnippetStart + 500)
    : "";
  if (!minimalSnippet.includes("scrolling=&quot;no&quot;")) {
    failures.push('/widget: snippetul minimalist trebuie sa pastreze scrolling="no"');
  }
  // Din septembrie 2026 toate cele trei variante isi urmeaza inaltimea continutului
  // prin `postMessage`, deci niciuna nu are nevoie de scroll intern. Regula veche —
  // scroll permis pe variantele inalte — descria widgetul cu inaltime fixa.
  // Ce trebuie garantat acum: fara scroll intern, dar NICIODATA fara scriptul de
  // redimensionare, altfel continutul mai inalt decat fallback-ul ar fi taiat.
  for (const [nume, snippet] of [["complet", completeSnippet], ["fluturas", payslipSnippet]] as const) {
    if (!snippet.includes("scrolling=&quot;no&quot;")) {
      failures.push(`/widget: snippetul ${nume} trebuie sa pastreze scrolling="no"`);
    }
  }
  for (const [nume, start] of [["minimalist", minimalSnippetStart], ["complet", completeSnippetStart], ["fluturas", payslipSnippetStart]] as const) {
    const bloc = start >= 0 ? widgetPage.slice(start, start + 2000) : "";
    if (!bloc.includes("salariile:height")) {
      failures.push(`/widget: snippetul ${nume} nu contine scriptul de redimensionare`);
    }
  }

  const frameSitemapEntries = locations.filter(
    (location) => new URL(location).pathname.startsWith("/widget/frame"),
  );
  if (frameSitemapEntries.length > 0) {
    failures.push(`/widget/frame: iframe-ul nu trebuie sa apara in sitemap (${frameSitemapEntries.join(", ")})`);
  }

  // /salarii/acoperire este un registru intern de transparență (noindex, exclus din sitemap).
  if (rendered.has("/salarii/acoperire")) {
    failures.push("/salarii/acoperire: pagina noindex nu trebuie sa apara in sitemap");
  }
  const acoperireResp = await fetch(`${BASE_URL}/salarii/acoperire`);
  const acoperireHtml = await acoperireResp.text();
  if (acoperireResp.status !== 200 || !hasNoindex(acoperireHtml)) {
    failures.push("/salarii/acoperire: trebuie sa raspunda 200 cu meta robots noindex");
  }

  // hreflang reciproc și atributul <html lang> între / și /en/salary-calculator
  for (const ruta of ["/", "/en/salary-calculator"]) {
    const html = rendered.get(ruta) ?? "";
    if (!html.includes('hrefLang="ro"') && !html.includes('hreflang="ro"')) {
      failures.push(`${ruta}: lipseste hreflang ro`);
    }
    if (!html.includes('hrefLang="en"') && !html.includes('hreflang="en"')) {
      failures.push(`${ruta}: lipseste hreflang en`);
    }
    const expectedLang = ruta === "/en/salary-calculator" ? "en" : "ro";
    if (!new RegExp(`<html\\b[^>]*\\blang="${expectedLang}"`, "i").test(html)) {
      failures.push(`${ruta}: <html lang> nu este "${expectedLang}"`);
    }
  }

  const widgetFrames = [
    {
      pathname: "/widget/frame",
      label: "minimal",
      kind: "minimal",
      canonical: "https://salariile.ro/widget",
    },
    {
      pathname: "/widget/frame?variant=complet",
      label: "complet",
      kind: "complete",
      canonical: "https://salariile.ro/widget",
    },
    {
      pathname: "/widget/frame/fluturas",
      label: "fluturas",
      kind: "payslip",
      canonical: "https://salariile.ro/fluturas-salariu",
    },
  ] as const;

  for (const { pathname, label, kind, canonical: expectedCanonical } of widgetFrames) {
    try {
      const response = await fetch(`${BASE_URL}${pathname}`);
      const html = await response.text();
      const mainCount = html.match(/<main(?:\s[^>]*)?>/gi)?.length ?? 0;
      const headerCount = html.match(/<header(?:\s[^>]*)?>/gi)?.length ?? 0;
      const footerCount = html.match(/<footer(?:\s[^>]*)?>/gi)?.length ?? 0;
      const canonical = canonicalFrom(html);
      const csp = response.headers.get("content-security-policy") ?? "";

      if (response.status !== 200) failures.push(`${pathname}: HTTP ${response.status}`);
      if (!hasNoindex(html)) failures.push(`${pathname}: meta robots noindex lipseste`);
      if (canonical !== expectedCanonical) {
        failures.push(`${pathname}: canonical ${canonical || "lipsa"}`);
      }
      if (mainCount !== 1) failures.push(`${pathname}: ${mainCount} elemente main`);
      if (headerCount !== 0) failures.push(`${pathname}: ${headerCount} elemente header`);
      if (footerCount !== 0) failures.push(`${pathname}: ${footerCount} elemente footer`);
      if (!/(?:^|;)\s*frame-ancestors\s+\*(?:\s*;|$)/i.test(csp)) {
        failures.push(`${pathname}: CSP fara frame-ancestors *`);
      }
      if (response.headers.has("x-frame-options")) {
        failures.push(`${pathname}: X-Frame-Options blocheaza integrarea externa`);
      }
      // Pe găzduirea statică HTML-ul iframe-ului e unul singur pentru orice query:
      // ?variant=complet și ?brut= se aplică în browser (WidgetFrameDinUrl), deci
      // conținutul variantei complete nu se poate verifica din HTML, ci în browser.
      if (kind === "payslip" && !html.includes("Date salariale")) {
        failures.push(`${pathname}: lipseste sectiunea Date salariale`);
      }
      if (kind === "payslip" && !html.includes("Fluturaș de salariu")) {
        failures.push(`${pathname}: lipseste rezultatul pentru fluturas`);
      }
      if (kind === "payslip" && !html.includes("Salariu de bază (brut)")) {
        failures.push(`${pathname}: lipseste formularul generatorului de fluturas`);
      }

      console.log(`Widget ${label} verificat: ${pathname}`);
    } catch (error) {
      failures.push(`${pathname}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  const rejectedCalculatorPaths = [
    "/calculator/calcul-salariu-net-5551-brut",
    "/calculator/calcul-salariu-net-00004325-brut",
  ] as const;

  for (const pathname of rejectedCalculatorPaths) {
    const response = await fetch(`${BASE_URL}${pathname}`);
    if (response.status !== 404) {
      failures.push(`${pathname}: trebuia HTTP 404, a raspuns ${response.status}`);
    }
  }

  // /info dădea 410 pe Vercel. Găzduirea statică nu poate întoarce 410, deci e
  // 404 real, cu pagina 404 marcată noindex. Contează să nu devină 200 (soft-404).
  const retiredInfoResponse = await fetch(`${BASE_URL}/info`);
  if (retiredInfoResponse.status !== 404) {
    failures.push(`/info: trebuia HTTP 404, a răspuns ${retiredInfoResponse.status}`);
  }
  if (!hasNoindex(await retiredInfoResponse.text())) {
    failures.push("/info: pagina 404 nu e noindex");
  }

  const missingResponse = await fetch(`${BASE_URL}/pagina-inexistenta-audit-404`);
  const missingHtml = await missingResponse.text();
  if (missingResponse.status !== 404) {
    failures.push(`/pagina-inexistenta-audit-404: trebuia HTTP 404, a răspuns ${missingResponse.status}`);
  }
  if (!hasNoindex(missingHtml)) {
    failures.push("/pagina-inexistenta-audit-404: meta robots noindex lipsește");
  }
  if (hasIndexDirective(missingHtml)) {
    failures.push("/pagina-inexistenta-audit-404: moștenește o directivă robots index");
  }
  if (canonicalFrom(missingHtml)) {
    failures.push(`/pagina-inexistenta-audit-404: canonical nedorit ${canonicalFrom(missingHtml)}`);
  }

  const calculatorPaths = [...rendered.keys()].filter((pathname) =>
    pathname.startsWith("/calculator/"),
  );
  for (const targetPath of calculatorPaths) {
    const hasInboundLink = [...rendered.entries()].some(
      ([sourcePath, html]) =>
        sourcePath !== targetPath &&
        new RegExp(`<a\\b[^>]*href="${targetPath.replaceAll("/", "\\/")}"`, "i").test(html),
    );
    if (!hasInboundLink) failures.push(`${targetPath}: fara link intern de intrare`);
  }

  const depths = new Map<string, number>([["/", 0]]);
  const queue = ["/"];
  while (queue.length > 0) {
    const sourcePath = queue.shift()!;
    const sourceDepth = depths.get(sourcePath)!;
    const sourceHtml = rendered.get(sourcePath) ?? "";
    const hrefs = [...sourceHtml.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/gi)]
      .map((match) => {
        try {
          const url = new URL(match[1], "https://salariile.ro");
          return url.origin === "https://salariile.ro" ? url.pathname : "";
        } catch {
          return "";
        }
      })
      .filter((pathname) => rendered.has(pathname));

    for (const targetPath of hrefs) {
      if (depths.has(targetPath)) continue;
      depths.set(targetPath, sourceDepth + 1);
      queue.push(targetPath);
    }
  }

  const deepCalculatorPaths = calculatorPaths
    .map((pathname) => ({ pathname, depth: depths.get(pathname) ?? Number.POSITIVE_INFINITY }))
    .filter(({ depth }) => depth > 3);
  if (deepCalculatorPaths.length > 0) {
    failures.push(
      `calculator: adâncime peste 3 clickuri (${deepCalculatorPaths
        .map(({ pathname, depth }) => `${pathname}=${depth}`)
        .join(", ")})`,
    );
  }

  // Copiile Markdown ale paginilor au fost scoase pe 15 septembrie 2026: Googlebot
  // le descărca fără noindex și fără canonical, adică duplicate ale paginilor.
  // Agenții AI citesc HTML-ul. Testul cade dacă reapare vreo copie `.md`.
  const rejectedMarkdownPaths = [
    "/salariu-minim.md",
    "/index.md",
    "/api/markdown/salariu-minim",
  ] as const;
  for (const pathname of rejectedMarkdownPaths) {
    const response = await fetch(`${BASE_URL}${pathname}`);
    if (response.status !== 404) {
      failures.push(`${pathname}: trebuia HTTP 404, a raspuns ${response.status}`);
    }
  }

  // security.txt (RFC 9116) are câmp obligatoriu `Expires`: expirat, fișierul
  // devine invalid în tăcere. Testul cade cu 30 de zile înainte, ca să fie reînnoit.
  const securityTxtResponse = await fetch(`${BASE_URL}/.well-known/security.txt`);
  const securityTxt = await securityTxtResponse.text();
  const expira = Date.parse(securityTxt.match(/^Expires:\s*(\S+)/m)?.[1] ?? "");
  if (securityTxtResponse.status !== 200 || !/^Contact:\s*mailto:/m.test(securityTxt)) {
    failures.push(`/.well-known/security.txt: HTTP ${securityTxtResponse.status} sau fără Contact`);
  } else if (!Number.isFinite(expira) || expira - Date.now() < 30 * 86_400_000) {
    failures.push("/.well-known/security.txt: Expires lipsește sau expiră în mai puțin de 30 de zile — actualizează data");
  }

  const publicAssetResponse = await fetch(`${BASE_URL}/og-image.png`);
  const assetCacheControl = publicAssetResponse.headers.get("cache-control") || "";
  if (assetCacheControl.includes("immutable")) {
    failures.push("/og-image.png: fisier public nehashuit servit immutable");
  }
  if (publicAssetResponse.headers.has("content-security-policy")) {
    failures.push("/og-image.png: asset static primeste CSP de document");
  }

  const publicDatasets = [
    ["/salarii/locuri-vacante", "/date-locuri-vacante-romania.csv"],
    ["/salarii/femei-barbati", "/date-diferente-salariale-femei-barbati-romania.csv"],
  ] as const;
  for (const [pagePath, assetPath] of publicDatasets) {
    const pageHtml = rendered.get(pagePath) ?? "";
    if (!pageHtml.includes(`href="${assetPath}"`)) {
      failures.push(`${pagePath}: linkul public spre ${assetPath} lipsește`);
    }
    const datasetNode = jsonLdBlocks(pageHtml)
      .flatMap((block) => (Array.isArray(block["@graph"]) ? block["@graph"] : [block]))
      .find((node) => node["@type"] === "Dataset");
    const contentUrl = datasetNode?.distribution?.contentUrl ?? "";
    if (contentUrl !== `https://salariile.ro${assetPath}`) {
      failures.push(`${pagePath}: Dataset/DataDownload nu indică activul CSV public`);
    }

    const assetResponse = await fetch(`${BASE_URL}${assetPath}`);
    const assetBody = await assetResponse.text();
    if (!assetResponse.ok || !assetResponse.headers.get("content-type")?.includes("text/csv")) {
      failures.push(`${assetPath}: activul CSV nu este servit corect`);
    }
    if (assetBody.split(/\r?\n/).filter(Boolean).length < 2) {
      failures.push(`${assetPath}: activul CSV nu conține rânduri de date`);
    }
  }

  if (jsonLdBlockCount === 0) failures.push("Nu a fost gasit niciun bloc JSON-LD.");

  const salary4050 = rendered.get("/calculator/calcul-salariu-net-4050-brut") ?? "";
  const schemaNodes = jsonLdBlocks(salary4050).flatMap((block) =>
    Array.isArray(block["@graph"]) ? block["@graph"] : [block],
  );
  const webPage = schemaNodes.find((block) => block["@type"] === "WebPage");
  if (!webPage || typeof webPage.name !== "string") {
    failures.push("/calculator/calcul-salariu-net-4050-brut: WebPage.name nu este string");
  }

  if (titluriLungi.length > 0) {
    console.log(`AVERTISMENT: ${titluriLungi.length} titluri peste ${TITLE_MAX_LENGTH} caractere in afara clusterelor verificate strict:`);
    for (const raport of titluriLungi) console.log(`  - ${raport}`);
  }

  console.log(`Rute din sitemap verificate: ${locations.length}`);
  console.log(`Blocuri JSON-LD parsate: ${jsonLdBlockCount}`);
  console.log(`Verificari P0/P1 de continut: ${contentChecks.length + 1}`);

  if (failures.length > 0) {
    throw new Error(`Auditul randat a esuat:\n- ${failures.join("\n- ")}`);
  }

  console.log("OK: HTTP 200, un singur H1/main si canonical corect pe toate rutele.");
  console.log("OK: JSON-LD valid, allowlist inchis, link graph si valorile GSC au trecut.");
  console.log("OK: fara copii Markdown ale paginilor; headerele asseturilor au trecut.");
  console.log("OK: toate cele trei iframe-uri sunt integrabile, noindex si absente din sitemap.");
}

try {
  await auditRenderedSite();
} finally {
  if (server.exitCode === null && server.pid) {
    // wrangler pornește un proces workerd copil: se oprește tot arborele,
    // altfel fișierele din out/ rămân blocate pe Windows.
    if (process.platform === "win32") {
      spawn("taskkill", ["/pid", String(server.pid), "/T", "/F"], { windowsHide: true });
    } else {
      process.kill(-server.pid, "SIGTERM");
    }
    await Promise.race([once(server, "exit"), delay(5_000)]);
  }
}
