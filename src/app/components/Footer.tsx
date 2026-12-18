// src/app/components/Footer.tsx
// Footer global. Rămâne Server Component; doar butonul de preferințe Google
// este o insulă client minimală.
// Afișează doar linkuri către pagini IMPLEMENTATE.
// Adaugă o pagină în IMPLEMENTED_PAGES când e gata și apare automat.

import Link from "@/app/components/Link";
import ButonPreferinteGoogle from "@/app/components/ButonPreferinteGoogle";
import Logo from "@/app/components/Logo";

// Set centralizat: aici adăugăm rutele pe măsură ce le construim
const IMPLEMENTED_PAGES = new Set<string>([
  "/locuri-de-munca",
  "/adauga-anunt-angajare",
  "/",
  "/calculator-pfa",
  "/calculator-salariu-part-time",
  "/calculator-salariu-constructii",
  "/calculator-salariu-invatamant",
  "/calculator-salariu-sanatate",
  "/calculator-ore-suplimentare",
  "/calculator-indemnizatie-somaj",
  "/calculator-concediu-medical",
  "/calculator-indemnizatie-crestere-copil",
  "/calculator-concediu-odihna",
  "/calculator-vechime-munca",
  "/calculator-tva",
  "/calculator-inflatie",
  "/calculator-impozit-auto",
  "/calculator-pensie",
  "/rata-inflatiei",
  "/en/salary-calculator",
  "/fluturas-salariu",
  "/widget",
  "/salariu-minim",
  "/salariu-minim-constructii-2026",
  "/salariu-mediu",
  "/salarii",
  "/compara",
  "/deducere-personala-2026",
  "/zile-libere-2026",
  "/zile-libere-2027",
  "/zile-lucratoare-2026",
  "/zile-lucratoare-2027",
  "/vacante-scolare-2026-2027",
  "/model-cerere-demisie",
  "/model-cerere-concediu",
  "/date-salarii",
  "/noutati",
  "/despre",
  "/metodologie",
  "/contact",
  "/politica-confidentialitate",
  "/cookies",
  "/termeni",
  // Adaugă pe măsură ce construiești:
  // "/calculator-concediu",
]);

type FooterLink = { href: string; label: string; external?: boolean };

// Subsolul apare pe fiecare pagină: fiecare link de aici primește o parte din
// autoritatea întregului site. Pe 15 septembrie 2026 au rămas doar paginile cu
// cerere măsurată și cele trei pagini de încredere (despre, contact,
// confidențialitate). Scoase, dar legate din textul paginilor înrudite: /widget,
// /compara, /date-salarii, /metodologie, /cookies, /termeni,
// /calculator-ore-suplimentare și /en/salary-calculator (legată de pe homepage).
// /zile-libere-2026 a revenit pe 26 septembrie 2026, la cererea proprietarului.
const FOOTER_GROUPS: Array<{ title: string; links: FooterLink[] }> = [
  {
    title: "Instrumente",
    links: [
      { href: "/", label: "Calculator salariu net" },
      { href: "/calculator-salariu-part-time", label: "Calculator salariu part-time" },
      { href: "/calculator-pfa", label: "Calculator PFA" },
      { href: "/fluturas-salariu", label: "Generator fluturaș salariu" },
      { href: "/calculator-salariu-constructii", label: "Calculator salariu construcții" },
      { href: "/calculator-salariu-invatamant", label: "Calculator salariu învățământ" },
      { href: "/calculator-salariu-sanatate", label: "Calculator salariu sănătate" },
      { href: "/calculator-indemnizatie-somaj", label: "Calculator indemnizație șomaj" },
      { href: "/calculator-concediu-medical", label: "Calculator concediu medical" },
      { href: "/calculator-indemnizatie-crestere-copil", label: "Calculator creștere copil" },
      { href: "/calculator-concediu-odihna", label: "Calculator concediu de odihnă" },
      { href: "/calculator-vechime-munca", label: "Calculator vechime în muncă" },
      // 15 noiembrie 2026: pagină nouă. „calculator tva” are 18.100 de căutări pe lună (SE Ranking), mai
      // mult decât orice alt instrument de aici în afara calculatorului de salariu. În bara de sus intră
      // abia când are afișări în Search Console.
      { href: "/calculator-tva", label: "Calculator TVA" },
      // 17 noiembrie 2026: mutat de pe calculatorulinflatiei.ro (~22 de clicuri pe zi din Google acolo).
      // Linkul din subsol duce autoritatea întregului site spre pagina care preia adresele vechi.
      { href: "/calculator-inflatie", label: "Calculator inflație" },
      { href: "/calculator-impozit-auto", label: "Calculator impozit auto" },
      { href: "/calculator-pensie", label: "Calculator pensie" },
    ],
  },
  {
    title: "Informații",
    links: [
      { href: "/salariu-minim", label: "Salariu minim 2026" },
      { href: "/salariu-minim-constructii-2026", label: "Salariu minim construcții" },
      { href: "/salariu-mediu", label: "Salariu mediu 2026" },
      { href: "/rata-inflatiei", label: "Rata inflației" },
      { href: "/deducere-personala-2026", label: "Deducere personală 2026" },
      { href: "/zile-libere-2026", label: "Zile libere 2026" },
      // 22 octombrie 2026: „zile libere 2027” avea 12.900 de afișări în 28 de zile, pe locul 8,1, cu
      // doar 7 linkuri interne; valul de căutări pentru anul următor vine în noiembrie–ianuarie.
      { href: "/zile-libere-2027", label: "Zile libere 2027" },
      { href: "/zile-lucratoare-2027", label: "Zile lucrătoare 2027" },
      { href: "/zile-lucratoare-2026", label: "Zile lucrătoare 2026" },
      { href: "/vacante-scolare-2026-2027", label: "Vacanțe școlare 2026–2027" },
      { href: "/model-cerere-demisie", label: "Model cerere demisie" },
      { href: "/model-cerere-concediu", label: "Model cerere concediu" },
      { href: "/salarii", label: "Salarii pe meserii" },
      { href: "/locuri-de-munca", label: "Locuri de muncă" },
      { href: "/adauga-anunt-angajare", label: "Adaugă anunț de angajare" },
      { href: "/noutati", label: "Noutăți legislative" },
    ],
  },
  {
    title: "Despre",
    links: [
      { href: "/despre", label: "Despre proiect" },
      { href: "/contact", label: "Contact" },
      { href: "/politica-confidentialitate", label: "Politica de confidențialitate" },
    ],
  },
];

export default function Footer() {
  // Filtrăm doar grupurile care au cel puțin un link implementat
  const visibleGroups = FOOTER_GROUPS.map((group) => ({
    ...group,
    links: group.links.filter((l) => l.external || IMPLEMENTED_PAGES.has(l.href)),
  })).filter((group) => group.links.length > 0);

  return (
    <footer className="hairline-t bg-canvas pt-8 pb-6 text-stone-600 sm:pt-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col items-start gap-8 border-b border-stone-200 pb-8 sm:flex-row">
          <Link href="/" aria-label="Salariile, pagina principală" className="mr-auto inline-flex min-h-11 items-center">
            <Logo className="h-7 w-auto" />
          </Link>
          <p className="max-w-[400px] text-sm tracking-[-0.01em] text-stone-600">
            Informații și instrumente despre salariile din România.
            <br />
            Calculele au caracter orientativ. Consultați un specialist contabil
            pentru situații complexe.
          </p>
        </div>

        {visibleGroups.length > 0 && (
          <div className="mb-8 grid grid-cols-2 gap-8 border-b border-stone-200 pb-8 sm:grid-cols-3">
            {visibleGroups.map((group) => (
              <div key={group.title}>
                <div className="mb-3 text-xs font-medium text-stone-600">
                  {group.title}
                </div>
                {group.links.map((link) =>
                  link.external ? (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener"
                      className="-mx-2 flex min-h-11 items-center rounded px-2 text-sm text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="-mx-2 flex min-h-11 items-center rounded px-2 text-sm text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                    >
                      {link.label}
                    </Link>
                  )
                )}
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col flex-wrap items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <p className="m-0 text-xs text-stone-600">
            © {new Date().getFullYear()} Salariile – Actualizat conform
            legislației fiscale în vigoare · Site realizat de{" "}
            {/* Ca în subsolul site-urilor făcute de agenții („Realizat de …”): numele firmei ca text al
                linkului, nu un cuvânt-cheie. Mutat aici de pe /despre la cererea proprietarului, 1 noiembrie 2026. */}
            <a href="https://site-uri.ro" className="underline underline-offset-2 hover:text-stone-900">
              site-uri.ro
            </a>
          </p>
          <ButonPreferinteGoogle />
          {/* Profiluri publice ale autorului – semnal E-E-A-T vizibil pentru
              Quality Raters. rel="me" = atribut microformat oficial pentru
              identitatea autorului. URL-urile nu sunt afișate niciodată
              utilizatorului – doar iconițele minimale. */}
          <div className="inline-flex items-center gap-2" role="group" aria-label="Profiluri publice autor">
            <a
              href="https://www.linkedin.com/in/sorin-stiuriuc/"
              target="_blank"
              rel="noopener noreferrer me"
              aria-label="Profil LinkedIn Știuriuc Sorin-Marian"
              title="LinkedIn"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-stone-600 transition-colors hover:bg-stone-200 hover:text-stone-900 focus-visible:bg-stone-200 focus-visible:text-stone-900"
            >
              <svg className="block" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
              </svg>
              <span className="sr-only">Profilul LinkedIn al autorului</span>
            </a>
            <a
              href="https://github.com/xsagul"
              target="_blank"
              rel="noopener noreferrer me"
              aria-label="Profil GitHub Știuriuc Sorin-Marian"
              title="GitHub"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-stone-600 transition-colors hover:bg-stone-200 hover:text-stone-900 focus-visible:bg-stone-200 focus-visible:text-stone-900"
            >
              <svg className="block" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              <span className="sr-only">Profilul GitHub al autorului</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
