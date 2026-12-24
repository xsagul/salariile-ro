// scripts/publicare-programata.mjs
//
// Spune dacă azi trebuie publicat ceva și notează asta în src/data/publicare.json.
// Fișierul schimbat e commitul care pornește build-ul Cloudflare. Rulează zilnic din
// .github/workflows/publicare-programata.yml. Două motive de publicare:
//   1. un articol din content/noutati/ a ajuns la data lui;
//   2. s-a schimbat luna: calendarele și calculatoarele marchează luna curentă la build.
//
// Recuperează și zilele sărite: compară cu ultima publicare, nu doar cu azi.

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const STARE = path.join("src", "data", "publicare.json");
const DIR = path.join("content", "noutati");
const LLMS = path.join("public", "llms.txt");
const PRIMUL_ARTICOL = /^- \[[^\n]*\]\(https:\/\/salariile\.ro\/noutati\//m;

const iso = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d ?? ""));

/** Slugurile cu data în intervalul (ultima, azi]. */
export function articoleScadente(articole, ultima, azi) {
  return articole.filter((a) => a.date > ultima && a.date <= azi).map((a) => a.slug).sort();
}

export function trebuiePublicat(scadente, ultima, azi) {
  return scadente.length > 0 || ultima.slice(0, 7) !== azi.slice(0, 7);
}

/** llms.txt cu articolele noi în capul listei; cele deja listate rămân neatinse. */
export function adaugaInLlms(llms, articole) {
  const linii = articole
    .filter((a) => !llms.includes(`/noutati/${a.slug})`))
    .map((a) => `- [${a.title}](https://salariile.ro/noutati/${a.slug}): ${a.description}\n`)
    .join("");
  const loc = llms.search(PRIMUL_ARTICOL);
  if (!linii || loc < 0) return llms;
  return llms.slice(0, loc) + linii + llms.slice(loc);
}

if (process.argv[1] && path.basename(process.argv[1]) === "publicare-programata.mjs") {
  const azi = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(new Date());
  const { ultima } = JSON.parse(fs.readFileSync(STARE, "utf8"));
  const articole = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data } = matter(fs.readFileSync(path.join(DIR, f), "utf8"));
      return { slug: f.replace(/\.md$/, ""), date: iso(data.date), title: data.title, description: data.description };
    });
  const scadente = articoleScadente(articole, ultima, azi);
  if (!trebuiePublicat(scadente, ultima, azi)) {
    console.log(`Nimic de publicat azi (${azi}).`);
  } else {
    fs.writeFileSync(STARE, `${JSON.stringify({ ultima: azi, articole: scadente }, null, 2)}\n`);
    fs.writeFileSync(LLMS, adaugaInLlms(fs.readFileSync(LLMS, "utf8"), articole.filter((a) => scadente.includes(a.slug))));
    console.log(scadente.length ? `De publicat: ${scadente.join(", ")}` : `Lună nouă: ${azi.slice(0, 7)}`);
  }
}
