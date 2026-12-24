// src/lib/redirecturi.ts
//
// Redirecturile permanente ale site-ului — proprietar unic.
//
// Pe Vercel stăteau în `redirects()` din next.config.ts. Exportul static le
// ignoră, așa că scripts/genereaza-cloudflare.mts le scrie în out/_redirects,
// iar Cloudflare le aplică la edge cu 301. Verificat cu `wrangler dev` pe 11
// septembrie 2026: /calculator-salariu → 301 → /.

// Paginile cu suma gata calculată (/calculator/calcul-salariu-net-<N>-brut și
// inversul) au fost șterse pe 24 decembrie 2026: 253 de clicuri din 109.902
// afișări în 90 de zile, pentru un calcul pe care îl face deja prima pagină.
// Adresa veche duce la calculator cu suma completată; canonicalul rămâne „/”.
// Minimele au pagina lor, iar sumele din prima jumătate a lui 2026 păstrează luna,
// altfel s-ar calcula cu regulile de azi.
const SUME_BRUT = [
  4400, 4500, 4600, 4700, 4800, 4900, 5000, 5200, 5500, 5800, 6000, 6200, 6500,
  6800, 7000, 7200, 7350, 7500, 8000, 8500, 9000, 9500, 10000, 12000, 20000,
];
const SUME_NET = [2500, 2700, 3000, 3200, 3500, 4000, 4500, 5000, 5500, 6000, 7000];

const PAGINI_SUME = [
  { de: "/calculator/calcul-salariu-net-4325-brut", la: "/salariu-minim" },
  { de: "/calculator/calcul-salariu-net-4582-brut", la: "/salariu-minim-constructii-2026" },
  { de: "/calculator/calcul-salariu-net-4050-brut", la: "/?brut=4050&luna=2026-06" },
  { de: "/calculator/calcul-salariu-brut-2574-net", la: "/?net=2574&luna=2026-06" },
  ...SUME_BRUT.map((v) => ({ de: `/calculator/calcul-salariu-net-${v}-brut`, la: `/?brut=${v}` })),
  ...SUME_NET.map((v) => ({ de: `/calculator/calcul-salariu-brut-${v}-net`, la: `/?net=${v}` })),
];

export const REDIRECTURI: ReadonlyArray<{ de: string; la: string }> = [
  // URL-uri vechi cu intenție clară de calculator (păstrează autoritatea).
  { de: "/calculator-salariu", la: "/" },
  { de: "/calcul-salariu-net", la: "/" },
  { de: "/calculator", la: "/" },

  // Pagina „net" a fost absorbită în pilonul /salariu-minim (secțiunea #net).
  { de: "/salariu-minim/net", la: "/salariu-minim" },

  // API-urile de descărcare au devenit fișiere statice la mutarea pe Cloudflare.
  // `_redirects` nu vede query string-ul, deci formatul implicit e cel folosit
  // cel mai des: ICS pentru calendar, JSON pentru seria INS.
  { de: "/api/calendar/2026", la: "/date/calendar/2026.ics" },
  { de: "/api/calendar/2027", la: "/date/calendar/2027.ics" },
  { de: "/api/date-salarii/serie", la: "/date/salarii-serie-ins.json" },

  ...PAGINI_SUME,
];
