import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

const read = (path: string) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const [salary, pfa, header, embedLayout, siteLayout, rootLayout, googlePreferences, csp, home, widgetPage, widgetDemo, widgetCalculator] = await Promise.all([
  read("src/app/components/CalculatorSalariu.tsx"),
  read("src/app/components/CalculatorPFA.tsx"),
  read("src/app/components/Header.tsx"),
  read("src/app/(embed)/layout.tsx"),
  read("src/app/(site)/layout.tsx"),
  read("src/app/layout.tsx"),
  read("src/app/components/ButonPreferinteGoogle.tsx"),
  read("src/lib/csp.ts"),
  read("src/app/(site)/page.tsx"),
  read("src/app/(site)/widget/page.tsx"),
  read("src/app/components/WidgetDemo.tsx"),
  read("src/app/components/WidgetCalculator.tsx"),
]);

// Contractul de evenimente Umami a dispărut odată cu instanța, dezafectată pe
// 28 august 2026. Verificarea care conta rămâne, mutată de pe forma
// payload-ului pe codul de client: dacă nu se emite nimic către exterior, nu se
// poate scurge nicio sumă. Testul cade dacă reapare un apel de tracking.
for (const sursa of [salary, pfa, home, widgetCalculator]) {
  assert.doesNotMatch(sursa, /trackUmami|umami\?\.track|"\/api\/send"/, "A reapărut un apel de tracking");
}
assert.match(salary, /if \(rezTemp\) set\("brut", String\(rezTemp\.netBani\)\)/, "Comutarea brut→net trebuie să folosească netul cash, fără tichetele de pe card");
assert.match(salary, /normaContract[\s\S]*fractieLuna/, "Generatorul trebuie să transmită explicit norma contractuală și fracția de lună");
assert.ok(
  !(await read("src/app/(site)/calculator-pfa/page.tsx")).includes('"Calculator taxe PFA 2026 - Compară PFA, SRL și Micro"'),
  "Titlul paginii PFA nu poate fi titlul solo.ro (locul 1 pe „calculator pfa”), cuvânt cu cuvânt",
);
assert.match(pfa, /<button[\s\S]*role="switch"[\s\S]*aria-checked=/, "Switch-ul PFA trebuie să fie un singur buton semantic");
assert.doesNotMatch(pfa, /<label[^>]*>[\s\S]{0,500}<button[^>]*role="switch"/, "Switch-ul nu poate fi imbricat într-un label");
// Bara de sus are mai multe dropdownuri („Instrumente", „Ghiduri"). Starea trebuie
// tinuta PE GRUP: cu un singur boolean partajat se deschideau toate odata, iar
// un `id` hardcodat ar fi duplicat `aria-controls` intre meniuri.
assert.match(header, /aria-expanded=\{desktopOpen === item\.label\}/, "Starea dropdownului trebuie sa fie per grup");
assert.match(header, /aria-controls=\{idGrup\(item\.label\)\}/, "aria-controls trebuie derivat din eticheta grupului");
assert.doesNotMatch(header, /id="desktop-[a-z-]+-menu"/, "Meniurile nu pot avea id hardcodat");
// Meniul mobil (24 septembrie 2026): sertar din dreapta, cu fundal întunecat.
// Două grupuri deschise depășeau cândva ecranul fără scroll, cu pagina din spate
// blocată. Acum lista are scroll propriu, iar acordeonul ține un singur grup
// deschis odată (o singură stare, nu una pe grup).
assert.match(header, /id="meniu-mobil"[\s\S]*inert=\{!open\}[\s\S]*style=\{\{ top: susSertar \}\}/, "Sertarul mobil e inert când e închis și pornește de sub bara de sus");
assert.match(header, /aria-label=\{open \? "Închide meniul" : "Deschide meniul"\}/, "Butonul de meniu devine X pe loc");
assert.match(header, /<nav[\s\S]*?aria-label="Meniu principal"[\s\S]*?className="[^"]*overflow-y-auto[^"]*overscroll-contain/, "Lista din sertar trebuie să aibă scroll propriu");
assert.match(header, /onClickCapture=[\s\S]*?document\.body\.style\.overflow = ""/, "Link-urile din sertarul mobil trebuie să elibereze sincron scroll-ul înainte ca vinieta AdSense să îl captureze");
assert.match(header, /google_vignette[\s\S]*?MutationObserver/, "Header trebuie să elibereze scroll-ul dacă un overlay terț îl lasă blocat după închidere");
assert.match(header, /useState<string \| null>\(\s*\(\) => NAV\.filter\(isGroup\)/, "Acordeonul mobil ține un singur grup deschis");
assert.doesNotMatch(header, /groupsOpen/, "Nu reveni la o stare pe grup: se deschideau mai multe odată");
assert.match(header, /aria-controls="meniu-mobil"/, "Butonul de meniu trebuie legat de sertar");
assert.match(header, /event\.key === "Escape"/);
// Testul A/B/C al barei de sus s-a încheiat pe 2 octombrie 2026 cu varianta a: bara stă sus
// în pagină, nu lipită și nu ascunsă la derulare. Nu reintroduce variantele fără un test nou.
assert.match(header, /<header ref=\{headerRef\} className="hairline-b relative w-full bg-canvas">/, "Bara de sus rămâne în pagină (varianta a)");
assert.doesNotMatch(header, /data-navbar|VariantaNavbar|sticky/, "Codul testului A/B/C nu mai are ce căuta în bară");
assert.doesNotMatch(header, /localStorage|sessionStorage|document\.cookie/, "Bara nu citește și nu scrie nimic pe dispozitiv");
assert.doesNotMatch(embedLayout, /stats\.js|umami/i, "Layout-ul embed nu trebuie să activeze analytics");
assert.doesNotMatch(embedLayout, /adsbygoogle|googlesyndication|googletagmanager|google-analytics|fundingchoices/i, "Layout-ul embed nu trebuie să activeze AdSense, Ad Blocking Recovery sau GA4");
assert.match(siteLayout, /import \{ ADSENSE_CLIENT, ADSENSE_PUBLISHER \} from "@\/lib\/reclame"[\s\S]*"google-adsense-account": ADSENSE_CLIENT/, "Verificarea AdSense trebuie să rămână în meta tag, cu contul din src/lib/reclame.ts");
assert.match(siteLayout, /pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/, "Scriptul AdSense trebuie să publice CMP-ul Google");
assert.match(siteLayout, /fundingchoicesmessages\.google\.com\/i\/\$\{ADSENSE_PUBLISHER\}\?ers=1/, "Tagul Google Ad Blocking Recovery trebuie încărcat pe layout-ul public");
assert.doesNotMatch(siteLayout + rootLayout, /<ins[^>]+adsbygoogle|adsbygoogle\.push/, "Layout-urile nu conțin unități de reclamă: sloturile stau în pagini, prin componenta Reclama");
assert.match(rootLayout, /google-consent-default[\s\S]*strategy="beforeInteractive"[\s\S]*analytics_storage':'denied'/, "Consent Mode trebuie inițializat pe denied înaintea tagurilor");
assert.match(rootLayout, /googlefc\.callbackQueue=window\.googlefc\.callbackQueue\|\|\[\]/, "Coada API a CMP-ului trebuie inițializată înaintea scriptului AdSense");
assert.match(siteLayout, /googletagmanager\.com\/gtag\/js/, "Layout-ul public trebuie să încarce Google tag");
assert.match(siteLayout, /<Masurare \/>/, "Layout-ul public trebuie să monteze măsurarea GA4");
assert.doesNotMatch(embedLayout, /Masurare|@\/lib\/analytics/, "Widgeturile nu trebuie măsurate");

// GA4, 18 septembrie 2026: calculatorul scrie `?brut=6000` în bară, iar GA4
// trimitea adresa la fiecare schimbare — suma pleca la Google și fiecare calcul
// devenea o afișare falsă. Afișările se trimit acum din cod, cu adresa curățată,
// iar în GA4 Admin afișările pe istoricul browserului sunt oprite.
const analyticsPath = "../src/lib/analytics.ts";
const { adresaFaraSume, clasaViewport, GA_MEASUREMENT_ID } = (await import(analyticsPath)) as typeof import("../src/lib/analytics");
assert.equal(GA_MEASUREMENT_ID, "G-2L1J64H5H9", "Fluxul GA4 trebuie să rămână cel al site-ului");
assert.equal(adresaFaraSume("https://salariile.ro/?brut=6000"), "https://salariile.ro/");
assert.equal(adresaFaraSume("https://salariile.ro/?net=3500#rezultat"), "https://salariile.ro/");
assert.equal(adresaFaraSume("https://salariile.ro/?salariu-input=7.823"), "https://salariile.ro/");
assert.equal(
  adresaFaraSume("https://salariile.ro/?brut=6000&utm_source=reddit&utm_medium=social"),
  "https://salariile.ro/?utm_source=reddit&utm_medium=social",
  "Parametrii de campanie trebuie să rămână",
);
// Linkul complet al unui calcul poartă și opțiunile; cele fără sumă pot ajunge la
// GA4, valoarea tichetului nu.
assert.equal(
  adresaFaraSume("https://salariile.ro/?brut=6000&copii=2&tichete=20&valoare-tichet=40&luna=2026-10"),
  "https://salariile.ro/?copii=2&tichete=20&luna=2026-10",
);
assert.equal(adresaFaraSume(""), "");
assert.equal(clasaViewport(393), "360-399");
assert.equal(clasaViewport(768), "768-1023");
assert.equal(clasaViewport(1920), ">=1536");

const [masurare, analytics] = await Promise.all([read("src/app/components/Masurare.tsx"), read("src/lib/analytics.ts")]);
assert.match(masurare, /const adresa = adresaFaraSume\(window\.location\.href\)/, "Adresa trimisă la GA4 trebuie curățată de sume");
assert.match(masurare, /page_location: adresa/, "page_location trebuie să fie adresa curățată");
assert.match(masurare, /send_page_view: false[\s\S]*allow_google_signals: false[\s\S]*allow_ad_personalization_signals: false/, "GA4 fără afișare automată, fără Signals și fără personalizare publicitară");
// `gtag("set", {viewport})` nu ajunge în GA4 (verificat în producție): parametrii
// comuni trebuie lipiți pe fiecare eveniment, iar clasa ferestrei e proprietate de utilizator.
assert.match(masurare, /seteazaParametriComuni\(\{ viewport:/, "Viewportul trebuie trimis pe fiecare eveniment, nu prin gtag set");
assert.match(masurare, /gtag\("set", "user_properties", \{ viewport_clasa \}\)/, "Clasa ferestrei trebuie să fie proprietate de utilizator");
assert.match(masurare, /DOMENII_MASURATE\.has\(window\.location\.hostname\)/, "GA4 se configurează doar pe domeniul de producție");
assert.doesNotMatch(siteLayout + masurare + analytics, /anonymize_ip/, "anonymize_ip nu există în GA4 și ar pleca drept parametru inutil");
assert.match(salary, /action=\{embedded \? undefined : pathname\}/, "Formularul nu trebuie să aibă `?brut=` ca destinație (form_destination în GA4)");

// Fiecare calculator raportează calculul, iar niciun eveniment nu poartă suma.
const calculatoare = [
  "CalculatorSalariu", "CalculatorPFA", "CalculatorInvatamant", "CalculatorSanatate", "CalculatorSomaj",
  "CalculatorOreSuplimentare", "CalculatorPartTime", "CalculatorTva", "CalculatorInflatie",
  "CalculatorConcediuMedical", "CalculatorCrestereCopil", "CalculatorConcediuOdihna", "CalculatorVechimeMunca",
  "CalculatorImpozitAuto", "CalculatorDividende", "CalculatorPensie",
];
for (const nume of calculatoare) {
  const sursa = await read(`src/app/components/${nume}.tsx`);
  assert.match(sursa, /masoaraCalcul\(/, `${nume} trebuie să trimită evenimentul calcul`);
}
// Formularul de anunț măsoară pașii (postare_anunt) numai cu numele câmpurilor, fără ce a scris omul.
const formularAnunt = await read("src/app/components/anunturi/FormularAnunt.tsx");
for (const etapa of ["inceput", "oprit_reguli", "trimis", "respins_server", "eroare_retea", "acceptat"])
  assert.match(formularAnunt, new RegExp(`masoaraPostare\\("${etapa}"`), `Formularul de anunț trebuie să măsoare etapa ${etapa}`);
assert.match(await read("src/app/components/anunturi/GestioneazaAnunt.tsx"), /masoaraPostare\("confirmat"/, "Confirmarea din email trebuie măsurată");
for (const apel of formularAnunt.matchAll(/masoaraPostare\(([\s\S]*?)\);/g))
  assert.doesNotMatch(apel[1], /\bv\b|\bv\.|mesaj|email|telefon/, `FormularAnunt: postare_anunt pare să poarte ce a scris omul: ${apel[0]}`);
for (const nume of [...calculatoare, "FiltruMeserii", "EmbedCode", "GeneratorCerere", "Masurare", "anunturi/FormularAnunt", "anunturi/GestioneazaAnunt"]) {
  const sursa = await read(`src/app/components/${nume}.tsx`);
  for (const apel of sursa.matchAll(/(?:masoaraCalcul|trimiteEveniment)\(([\s\S]*?)\);/g)) {
    assert.doesNotMatch(
      apel[1],
      /\binput\b|parseFloat|parseInt|Number\(|rezAfisat|brutEfectiv|firma|incasari|\bmedia\b|\bbaza\b|location\.href/,
      `${nume}: un eveniment GA4 pare să poarte o sumă sau adresa brută: ${apel[0].slice(0, 120)}`,
    );
  }
}

assert.match(googlePreferences, /CONSENT_API_READY[\s\S]*showRevocationMessage/, "Setările cookies trebuie să redeschidă mesajul Google");
assert.match(csp, /ADSENSE_SCRIPT[\s\S]*ADSENSE_FRAME[\s\S]*ADSENSE_CONNECT/, "CSP-ul public trebuie să permită CMP-ul AdSense");
assert.match(csp, /mediaSrc:\s*`'self' blob: data: https:`/, "CSP-ul public trebuie să permită media-src pentru viniete și reclame video");
assert.equal((await read("public/ads.txt")).trim(), "google.com, pub-5894290637571256, DIRECT, f08c47fec0942fa0", "ads.txt trebuie să autorizeze numai contul AdSense al site-ului");

// Reclamele (mandatul de venituri, 15 octombrie 2026; arhitectură optimizată pe termen lung 17 decembrie 2026).
// Regulile de plasare din src/lib/reclame.ts, verificate aici ca să nu se piardă la următoarea pagină nouă.
const reclame = await read("src/lib/reclame.ts");
assert.match(reclame, /export const ADSENSE_PUBLISHER = "pub-5894290637571256";/, "Publisher ID are un singur proprietar: src/lib/reclame.ts");
assert.match(reclame, /export const ADSENSE_CLIENT = `ca-\$\{ADSENSE_PUBLISHER\}`;/, "Contul AdSense derivă din ADSENSE_PUBLISHER");
const unitati = reclame.match(/export const UNITATI = \{([\s\S]*?)\} as const;/);
assert.ok(unitati, "UNITATI trebuie să rămână un obiect literal în src/lib/reclame.ts");
const slotIds = new Map<string, string>();
for (const [, plasare, id] of unitati[1].matchAll(/^\s*(\w+): "([^"]*)",/gm)) {
  assert.match(id, /^(\d{6,})?$/, `Unitatea „${plasare}” trebuie să fie data-ad-slot din AdSense (numai cifre) sau goală`);
  if (id) {
    assert.ok(!slotIds.has(id), `Unitatea „${plasare}” reutilizează slotul ${id} al lui „${slotIds.get(id)}”; fiecare plasare are propria unitate pentru Active View și raportare`);
    slotIds.set(id, plasare);
  }
}
assert.ok(slotIds.size >= 7, "Toate cele 7 plasări trebuie să aibă unități dedicate distincte");
// Pagina nu sare când vine reclama: dimensiuni fixe pe praguri de lățime, rezervate din HTML.
assert.match(reclame, /dreptunghi:\s*"adsbygoogle inline-block h-\[250px\] w-\[300px\] min-\[368px\]:h-\[280px\] min-\[368px\]:w-\[336px\]"/, "Formatul dreptunghi trebuie să rezerve dimensiunile fixe");
assert.match(reclame, /min-\[784px\]:h-\[90px\] min-\[784px\]:w-\[728px\] min-\[1040px\]:h-\[90px\] min-\[1040px\]:w-\[970px\]/, "Formatul orizontal trebuie să rezerve 728×90 și 970×90 fără overflow");
assert.match(reclame, /min-\[784px\]:h-\[90px\] min-\[784px\]:w-\[728px\] min-\[1040px\]:h-\[250px\] min-\[1040px\]:w-\[970px\]/, "Formatul lat trebuie să rezerve 728×90 și 970×250 fără overflow");
assert.match(reclame, /MARJA_INCARCARE_RECLAMA = "150px 0px"/, "Lazy-loading-ul rămâne la 150 px pentru a proteja Active View Viewability");
// Niciun slot în calculatoare, formulare, widgeturi sau pe paginile legale și de contact.
const faraReclame = [
  "src/app/(embed)/layout.tsx",
  ...(await readdir(new URL("../src/app/components/", import.meta.url))).filter((f) => /^(Calculator|Widget|Embed)\w*\.tsx$/.test(f)).map((f) => `src/app/components/${f}`),
  ...(await readdir(new URL("../src/app/components/anunturi/", import.meta.url))).filter((f) => f.endsWith(".tsx")).map((f) => `src/app/components/anunturi/${f}`),
  ...["adauga-anunt-angajare", "locuri-de-munca/raporteaza", "termeni", "politica-confidentialitate", "cookies", "contact", "despre", "metodologie", "widget"].map((r) => `src/app/(site)/${r}/page.tsx`),
];
for (const f of faraReclame) {
  assert.doesNotMatch(await read(f), /components\/Reclama"|htmlReclama|adsbygoogle/, `${f}: aici nu intră reclame (src/lib/reclame.ts)`);
}
const componentaReclama = await read("src/app/components/Reclama.tsx");
assert.doesNotMatch(componentaReclama, /data-ad-format="auto"/, "Unitățile Display folosesc dimensiuni fixe, nu data-ad-format=\"auto\" care schimbă înălțimea");
assert.doesNotMatch(componentaReclama, /<ins[^>]*hidden/, "Nicio casetă de reclamă ascunsă în HTML");
// Headerele Cloudflare și Worker trebuie să permită popup-urile din clicurile pe reclame și Topics API.
const cfHeaders = await read("scripts/genereaza-cloudflare.mts");
const workerIndex = await read("worker/index.ts");
assert.match(cfHeaders, /Cross-Origin-Opener-Policy: same-origin-allow-popups/, "COOP trebuie să permită popup-urile pentru clicurile pe reclame AdSense");
assert.doesNotMatch(cfHeaders + workerIndex, /browsing-topics=\(\)/, "Permissions-Policy nu trebuie să blocheze Topics API");
// Paginile legale descriu reclamele care rulează, nu starea dinainte de 15 octombrie 2026.
assert.match(await read("src/app/(site)/politica-confidentialitate/page.tsx"), /id="reclame"[\s\S]*reclame limitate/, "Politica de confidențialitate trebuie să descrie reclamele și alegerea din CMP");
assert.doesNotMatch(await read("src/app/(site)/cookies/page.tsx"), /nu afișează reclame|reclamele sunt oprite/, "Pagina de cookies nu mai poate spune că reclamele sunt oprite");
assert.match(home, /Calculator salariu net 2027 - Brut în net și invers/);

// Widgeturile sunt acum cod HTML copiat explicit de publisher, fără vechiul
// public/widget.js. Creditul extern rămâne vizibil și la alegerea publisherului.
assert.doesNotMatch(widgetPage, /widget\.js/, "Pagina /widget nu trebuie să mai depindă de vechiul public/widget.js");
assert.doesNotMatch(widgetPage, /rel="nofollow noopener"/, "Codurile de embed nu trebuie să forțeze nofollow pe creditul extern");
assert.doesNotMatch(widgetDemo, /rel="nofollow noopener"/, "Demo-ul trebuie să reproducă creditul extern fără nofollow forțat");
assert.match(widgetCalculator, /rel="nofollow noopener"/, "Creditul informativ din iframe-ul minimalist rămâne calificat separat");
assert.doesNotMatch(widgetPage, /stableResizeCode/, "Widgeturile nu trebuie să rezerve înălțimi mobile uriașe");
assert.match(widgetPage, /const AUTO_RESIZE_CODE = `<script>/, "Codurile de embed trebuie să includă auto-resize după conținut");
assert.match(widgetPage, /frame\.style\.height = nextHeight \+ "px"/, "Iframe-ul trebuie să urmeze înălțimea reală raportată de conținut");
assert.match(widgetDemo, /setHeight\(\(current\) => Math\.abs\(nextHeight - current\) >= 8 \? nextHeight : current\)/, "Demo-ul trebuie să urmeze aceeași regulă de auto-height");
for (const source of [widgetPage, widgetDemo, widgetCalculator, salary, home]) {
  assert.doesNotMatch(source, /contează pentru SEO|motorul de backlink|produce backlink|dofollow|crawlable|crawlabil/i, "Copy-ul widgetului nu trebuie să promită valoare SEO");
}

// public/llms.txt este fisier static, deci poate ramane in urma continutului
// editorial fara ca nimic sa semnaleze. Pe 21 august 2026 listase 1 articol
// din 10 publicate, adica motoarele generative vedeau o zecime din sectiunea
// de noutati. Verificarea de mai jos prinde derivarea la urmatorul `npm test`.
const llms = await read("public/llms.txt");
const slugs = (await readdir(new URL("../content/noutati", import.meta.url)))
  .filter((name) => name.endsWith(".md"))
  .map((name) => name.slice(0, -3));
assert.ok(slugs.length > 0, "Nu am gasit niciun articol in content/noutati");
const azi = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(new Date());
for (const slug of slugs) {
  // Articolele programate intră în llms.txt în ziua lor (scripts/publicare-programata.mjs).
  const data = (await read(`content/noutati/${slug}.md`)).match(/^date: "(\d{4}-\d{2}-\d{2})"/m)?.[1];
  assert.ok(data, `Articolul ${slug} nu are date: "AAAA-LL-ZZ"`);
  if (data > azi) continue;
  assert.ok(llms.includes(`/noutati/${slug}`), `llms.txt nu listeaza articolul ${slug}`);
}

// Pre-încărcarea automată a link-urilor consuma Edge Requests pe planul Hobby:
// măsurat pe 11 septembrie 2026, 113 din 143 de cereri ale unei vizite pe
// homepage erau pre-încărcări. Toate link-urile trec prin wrapperul fără prefetch.
const { sep } = await import("node:path");
const extensiiSursa = [".ts", ".tsx", ".js", ".jsx"];
const fisiereSrc = (await readdir(new URL("../src", import.meta.url), { recursive: true }))
  .map((f) => String(f).split(sep).join("/"))
  .filter((f) => extensiiSursa.some((ext) => f.endsWith(ext)) && f !== "app/components/Link.tsx");
for (const f of fisiereSrc) {
  const sursa = await read(`src/${f}`);
  assert.ok(
    !sursa.includes('from "next/link"') && !sursa.includes("from 'next/link'"),
    `${f} importă next/link direct; folosește @/app/components/Link`,
  );
}
// Scara titlurilor are un singur proprietar: TITLU_PAGINA și TITLU_SECTIUNE din
// ui.tsx (26/28/30/36 și 22/24 px). Un h1 sau h2 cu mărime scrisă de mână
// reintroduce amestecul măsurat pe 25 septembrie 2026.
const marimiVechi = /<h[12]\b[^>]*className="[^"]*\b(?:sm:)?text-(?:3xl|4xl|\[1\.625rem\])/;
for (const f of fisiereSrc) {
  const sursa = await read(`src/${f}`);
  assert.ok(!marimiVechi.test(sursa), `${f} are un titlu cu mărime proprie; folosește TITLU_PAGINA / TITLU_SECTIUNE din ui.tsx`);
}
// Spațierea pe verticală are și ea un singur proprietar: SPATIU_SUS, SPATIU_JOS,
// SPATIU_SECTIUNE, SEPARATOR_SECTIUNE și rudele lor din ui.tsx, calculate din
// distanțele percepute decise pe 25 septembrie 2026. Paddingurile vechi de
// secțiune și de început de pagină nu se mai scriu de mână.
// Excepție: calculatorul integrat pe site-uri terțe (`embedded`) își păstrează
// spațierea proprie, pentru că stă în pagina altcuiva.
const spatiiVechi = /(?<!embedded \? ")\b(?:py-10 sm:py-12|py-8 sm:py-12|sm:py-14|pt-6 sm:pt-10|sm:pt-14|sm:mt-16)\b/;
for (const f of fisiereSrc) {
  const sursa = await read(`src/${f}`);
  assert.ok(!spatiiVechi.test(sursa), `${f} are o spațiere de secțiune scrisă de mână; folosește constantele de spațiere din ui.tsx`);
}
// Înălțimea rândului: 16/24, 14/20, 12/16 (Material, Carbon, Tailwind), decisă pe
// 25 septembrie 2026. Textul mic cu `leading-normal`/`leading-relaxed` dădea 21 și
// 22,8 px la 14 px și 18–19,5 px la 12 px.
const leadingMic = /["`][^"`]*(?:(?:^|\s|["`])text-(?:sm|xs)\s[^"`]*leading-(?:normal|relaxed)|leading-(?:normal|relaxed)\s[^"`]*(?:^|\s)text-(?:sm|xs)(?=[\s"`]))[^"`]*["`]/;
for (const f of fisiereSrc) {
  const sursa = await read(`src/${f}`);
  const gasit = sursa.match(leadingMic);
  assert.ok(!gasit || /(?:^|\s)(?:sm:|md:|lg:)?text-(?:base|lg|xl)/.test(gasit[0]), `${f}: text mic cu leading-normal/relaxed; lasă înălțimea implicită a mărimii`);
}
const ui = await read("src/app/components/ui.tsx");
assert.ok(
  ui.includes('"text-[22px] font-bold leading-tight tracking-[-0.02em] text-stone-900 lg:text-2xl"'),
  "TITLU_SECTIUNE trebuie să rămână 22 px pe telefon și tabletă, 24 de la laptopul mic",
);
assert.ok(
  ui.includes('"text-[26px] font-bold leading-tight tracking-[-0.02em] text-stone-900 md:text-[28px] lg:text-[30px] 2xl:text-4xl"'),
  "TITLU_PAGINA trebuie să rămână 26 · 28 · 30 · 36 px (telefon, tabletă, laptop mic, laptop)",
);
assert.ok(
  (await read("src/app/components/Link.tsx")).includes("prefetch = false"),
  "Wrapperul Link trebuie să oprească pre-încărcarea implicit",
);

console.log("✓ Contractele UI, analytics cu consimțământ și CTR sunt valide");
