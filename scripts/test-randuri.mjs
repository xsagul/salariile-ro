// scripts/test-randuri.mjs — npm run test:randuri
//
// Regula proprietarului, 24 decembrie 2026: rândurile din tabelul de rezultat al
// calculatoarelor nu stau pe două linii pe niciun ecran, iar niciun tabel din
// site nu cere scroll stânga-dreapta pe telefon.
//
// Deschide paginile din out/ într-un Edge sau Chrome fără fereastră, completează
// calculatoarele, apasă „Calculează”, trece prin fiecare filă și măsoară. Se
// rulează local, după `npm run build`, la orice schimbare de tabel. Nu e în
// test:ci: durează câteva minute și are nevoie de un browser instalat.
//
//   npm run test:randuri                      toate paginile
//   npm run test:randuri -- /calculator-pfa   doar paginile date

import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const OUT = path.resolve("out");
const LATIMI = [320, 360, 375, 768, 1280];
const doar = process.argv.slice(2).filter((a) => a.startsWith("/"));
const BROWSERE = [
  process.env.BROWSER_TEST,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const browser = BROWSERE.find((b) => fs.existsSync(b));
if (!browser) throw new Error("Nu am găsit Edge sau Chrome. Dă calea prin BROWSER_TEST.");
if (!fs.existsSync(path.join(OUT, "sitemap.xml"))) throw new Error("Lipsește out/. Rulează întâi npm run build.");

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png", ".txt": "text/plain" };
const server = http.createServer((cerere, raspuns) => {
  let ruta = decodeURIComponent(new URL(cerere.url, "http://x").pathname);
  if (ruta === "/") ruta = "/index";
  let fisier = path.join(OUT, ruta);
  if (!fs.existsSync(fisier) || fs.statSync(fisier).isDirectory()) fisier = path.join(OUT, `${ruta}.html`);
  if (!fisier.startsWith(OUT) || !fs.existsSync(fisier)) { raspuns.writeHead(404); return raspuns.end(); }
  raspuns.writeHead(200, { "content-type": MIME[path.extname(fisier)] ?? "application/octet-stream" });
  fs.createReadStream(fisier).pipe(raspuns);
});
await new Promise((r) => server.listen(8799, "127.0.0.1", r));

const profil = fs.mkdtempSync(path.join(os.tmpdir(), "randuri-"));
const proces = spawn(browser, ["--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=9333", `--user-data-dir=${profil}`, "about:blank"], { stdio: "ignore" });
const pauza = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 40; i++) {
  try { await fetch("http://127.0.0.1:9333/json/version"); break; } catch { await pauza(300); }
}
const fila = await (await fetch("http://127.0.0.1:9333/json/new?about:blank", { method: "PUT" })).json();
const ws = new WebSocket(fila.webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
let numar = 0;
const asteapta = new Map();
let incarcata = null;
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id) { asteapta.get(d.id)?.(d); asteapta.delete(d.id); } else if (d.method === "Page.loadEventFired") incarcata?.();
};
const comanda = (method, params = {}) => new Promise((r) => { const id = ++numar; asteapta.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
await comanda("Page.enable");
await comanda("Network.enable");
// Doar pagina noastră: fără reclame și statistici pornite de test.
await comanda("Network.setBlockedURLs", { urls: ["*googlesyndication*", "*googletagmanager*", "*cloudflareinsights*", "*doubleclick*"] });
const ruleaza = async (expresie) => {
  const r = await comanda("Runtime.evaluate", { expression: expresie, awaitPromise: true, returnByValue: true });
  if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? "eroare în pagină");
  return r.result.result.value;
};
const deschide = async (ruta) => {
  const gata = new Promise((r) => { incarcata = r; setTimeout(r, 9000); });
  await comanda("Page.navigate", { url: `http://127.0.0.1:8799${ruta}` });
  await gata;
  await pauza(150);
};

// Completează câmpurile goale după eticheta lor, cu sume mari (cazul cel mai lat).
const CALCULEAZA = `(async () => {
  const pauza = (ms) => new Promise((r) => setTimeout(r, ms));
  const main = document.querySelector("main") ?? document.body;
  const buton = () => [...main.querySelectorAll("button")].find((b) => /^(Calculeaz|Calculate|Compar)/i.test(b.innerText.trim()));
  if (!buton()) return false;
  for (const b of main.querySelectorAll("button")) if (/^▼/.test(b.innerText.trim())) b.click();
  await pauza(80);
  const scrie = (e, v) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(e, v);
    for (const ev of ["input", "change", "blur"]) e.dispatchEvent(new Event(ev, { bubbles: true }));
  };
  const zona = buton().closest("form") ?? buton().closest("section") ?? main;
  const date = ["01.03.2010", "20.12.2026", "01.02.2010", "18.12.2026"];
  let k = 0;
  for (const e of zona.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=hidden])")) {
    if (e.value || e.disabled) continue;
    const l = (e.labels?.[0]?.innerText || e.getAttribute("aria-label") || e.id) + " " + e.placeholder;
    let v = "4";
    if (/zz|aaaa|\\d\\d\\.\\d\\d\\.\\d{4}/i.test(l)) v = date[k++ % 4];
    else if (/cilindr|cm/i.test(l)) v = "1998";
    else if (/tichet/i.test(l)) v = "30";
    else if (/brut|salari|venit|net|lei|profit|valoare|sum|pre[tț]|dividend|pensi|\\d\\.\\d{3}/i.test(l)) v = "12345";
    else if (/an(i|ul)|v[aâ]rst/i.test(l)) v = "30";
    else if (/zile/i.test(l)) v = "10";
    scrie(e, v);
  }
  await pauza(120);
  buton().click();
  await pauza(350);
  return true;
})()`;

const MASOARA = `(() => {
  for (const d of document.querySelectorAll("main details")) { d.removeAttribute("name"); d.open = true; }
  const linii = (celula) => {
    const y = [];
    const w = document.createTreeWalker(celula, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode()); ) {
      if (!n.data.trim() || n.parentElement.closest(".sr-only")) continue;
      const g = document.createRange();
      g.selectNodeContents(n);
      for (const r of g.getClientRects()) {
        const mijloc = (r.top + r.bottom) / 2;
        if (r.width >= 1 && !y.some((v) => Math.abs(v - mijloc) < 7)) y.push(mijloc);
      }
    }
    return y.length;
  };
  return [...(document.querySelector("main") ?? document.body).querySelectorAll("table")].flatMap((t) => {
    if (!t.getBoundingClientRect().width) return [];
    const titlu = [...document.querySelectorAll("h1,h2,h3")].filter((x) => x.compareDocumentPosition(t) & 4).pop()?.innerText ?? "";
    let taiat = 0;
    for (let p = t.parentElement; p && p.tagName !== "BODY"; p = p.parentElement) {
      if (getComputedStyle(p).overflowX !== "visible" && p.scrollWidth > p.clientWidth + 1) { taiat = p.scrollWidth - p.clientWidth; break; }
    }
    taiat = Math.max(taiat, Math.round(t.getBoundingClientRect().right - innerWidth));
    const rezultat = /^(Rezultat|Result|Fluturaș|Payslip)/i.test(titlu.trim());
    const rupte = [...t.querySelectorAll("th,td")].filter((c) => c.getBoundingClientRect().height && linii(c) > 1).map((c) => c.innerText.replace(/\\s+/g, " ").trim().slice(0, 60));
    return [{ titlu: titlu.trim().slice(0, 60), rezultat, taiat: Math.max(0, taiat), rupte }];
  });
})()`;

const FILE = `[...document.querySelectorAll("main [role=tab], main [role=radio], main button[aria-pressed]")].filter((b) => b.offsetParent)`;
const areCalculator = (u) => u === "/" || /calculator|fluturas|salary/.test(u);

let rute = doar;
if (!rute.length) {
  // Din șabloanele cu zeci de pagini la fel iau primele câteva.
  const vazute = {};
  rute = [...fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8").matchAll(/<loc>https:\/\/salariile\.ro([^<]*)/g)]
    .map((m) => m[1] || "/")
    .filter((u) => {
      const sablon = u.match(/^\/(salarii\/judet|salarii\/domeniu|compara|salarii)\/[^/]+$/)?.[1];
      if (!sablon || /\/(clasament|judete|femei-barbati|acoperire|locuri-vacante)$/.test(u)) return true;
      vazute[sablon] = (vazute[sablon] ?? 0) + 1;
      return vazute[sablon] <= 6;
    });
}

const greseli = new Map();
const alte = new Map();
const noteaza = (harta, cheie, lat) => harta.set(cheie, [...new Set([...(harta.get(cheie) ?? []), lat])]);
let tabele = 0;
let rezultate = 0;
for (const lat of LATIMI) {
  await comanda("Emulation.setDeviceMetricsOverride", { width: lat, height: 900, deviceScaleFactor: 1, mobile: lat < 700 });
  for (const ruta of rute) {
    await deschide(ruta);
    const variante = areCalculator(ruta) ? Math.max(1, Math.min(10, await ruleaza(`${FILE}.length`))) : 1;
    for (let i = 0; i < variante; i++) {
      if (i) {
        await deschide(ruta);
        await ruleaza(`(async () => { ${FILE}[${i}]?.click(); await new Promise((r) => setTimeout(r, 120)); })()`);
      }
      if (areCalculator(ruta) && !(await ruleaza(CALCULEAZA)) && !i) noteaza(alte, `${ruta}: fără buton de calcul`, lat);
      for (const t of await ruleaza(MASOARA)) {
        tabele++;
        if (t.rezultat) rezultate++;
        if (t.taiat) noteaza(greseli, `${ruta} · „${t.titlu}”: tabel mai lat decât locul lui`, `${lat} (+${t.taiat})`);
        for (const r of t.rupte) noteaza(t.rezultat ? greseli : alte, `${ruta} · „${t.titlu}”: ${t.rezultat ? "rând rupt" : "pe mai multe linii"}: ${r}`, lat);
      }
    }
  }
}
ws.close();
proces.kill();
server.close();
if (process.env.TOT) for (const [k, l] of alte) console.log("  ", k, `[${l.join(", ")}]`);
for (const [k, l] of greseli) console.log("✗", k, `[${l.join(", ")}]`);
console.log(`\n${rute.length} pagini, ${LATIMI.join("/")} px, ${tabele} măsurări de tabel, din care ${rezultate} de rezultat: ${greseli.size ? `${greseli.size} greșeli` : "niciun rând de rezultat rupt, niciun tabel cu scroll"}.`);
process.exit(greseli.size ? 1 : 0);
