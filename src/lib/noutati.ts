// src/lib/noutati.ts
// Motorul „Noutăți": citește fișierele Markdown din content/noutati/,
// le parsează frontmatter-ul (titlu, dată, poză) și transformă textul în HTML.
// Rulează DOAR la build / pe server — nu ajunge nimic din astea în browser.
//
// Ca să adaugi un articol nou: pui un fișier nou content/noutati/<slug>.md.
// Atât. Lista și pagina se generează singure.
//
// Articole programate: un fișier cu `date` în viitor există în repo, dar nu apare
// nicăieri pe site până în ziua aceea. Site-ul e static, deci ziua se compară la
// build; .github/workflows/publicare-programata.yml pornește build-ul la dată.
// Pentru previzualizare locală: ARTICOLE_PANA_LA=2099-12-31 npm run build.

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";
import { ziRo } from "@/lib/azi-ro";

const DIR = path.join(process.cwd(), "content", "noutati");

export type ArticleMeta = {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO „yyyy-mm-dd"
  updated?: string; // ISO — doar dacă articolul a primit o actualizare reală de conținut
  hero?: string; // cale în /public, ex: /noutati/cos-minim.webp
  heroAlt?: string;
  readingMin: number;
  /**
   * „opinie" marchează textele în care autorul susține o poziție, nu doar
   * descrie o regulă. Restul site-ului sunt referințe pe baza cărora oamenii
   * iau decizii cu bani, deci cititorul trebuie să știe din prima în ce
   * registru a intrat. Absent = articol de referință.
   */
  tip?: "opinie";
};

export type Article = ArticleMeta & { html: string };

function toISO(d: unknown): string {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return typeof d === "string" ? d : "";
}

function readRaw(slug: string): string {
  return fs.readFileSync(path.join(DIR, `${slug}.md`), "utf8");
}

const PANA_LA = process.env.ARTICOLE_PANA_LA || new Date(ziRo(new Date())).toISOString().slice(0, 10);

function ePublicat(slug: string): boolean {
  return toISO(matter(readRaw(slug)).data.date) <= PANA_LA;
}

export function getAllSlugs(): string[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""))
    .filter(ePublicat);
}

function metaFrom(slug: string, data: Record<string, unknown>, content: string): ArticleMeta {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: (data.title as string) ?? slug,
    description: (data.description as string) ?? "",
    date: toISO(data.date),
    updated: toISO(data.updated) || undefined,
    hero: (data.hero as string) || undefined,
    heroAlt: (data.heroAlt as string) || undefined,
    readingMin: Math.max(1, Math.round(words / 200)),
    tip: data.tip === "opinie" ? "opinie" : undefined,
  };
}

export function getAllArticles(): ArticleMeta[] {
  return getAllSlugs()
    .map((slug) => {
      const { data, content } = matter(readRaw(slug));
      return metaFrom(slug, data, content);
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getArticle(slug: string): Article | null {
  if (!getAllSlugs().includes(slug)) return null;
  const { data, content } = matter(readRaw(slug));
  // marked emite align="..." (atribut legacy) pe th/td. Îl convertim în stil
  // inline ca să bată CSS-ul din <Prose> (altfel header-ul aliniat e suprascris).
  // Tabelele primesc un wrapper cu scroll orizontal propriu: un tabel mai lat
  // decât ecranul (mobil) nu mai lărgește pagina, ci derulează în interior.
  const html = (marked.parse(content, { async: false }) as string)
    .replace(/ align="(left|center|right)"/g, ' style="text-align:$1"')
    // Asociază semantic antetele cu celulele pentru cititoare de ecran.
    // Marked emite <th> în thead, iar prima coloană din tabelele editoriale
    // descrie rândul, deci devine antet de rând.
    .replace(/<th(?=[ >])/g, '<th scope="col"')
    .replace(/(<tr>\s*)<td([^>]*)>([\s\S]*?)<\/td>/g, '$1<th scope="row"$2>$3</th>')
    .replace(/<table>/g, '<div class="table-wrap @container/tabel"><table>')
    .replace(/<\/table>/g, "</table></div>");
  return { ...metaFrom(slug, data, content), html };
}

const MONTHS = [
  "ianuarie", "februarie", "martie", "aprilie", "mai", "iunie",
  "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie",
];

export function formatDateRo(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
