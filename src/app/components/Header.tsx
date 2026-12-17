"use client";

// src/app/components/Header.tsx
import Link from "@/app/components/Link";
import Logo from "@/app/components/Logo";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";

type Leaf = { href: string; label: string };
type Group = { label: string; children: Leaf[] };
type Item = Leaf | Group;

// Structură extensibilă: linkuri simple + grupuri (dropdown). Starea meniurilor
// e ținută PE GRUP, nu global, ca să poată exista oricâte dropdownuri.
//
// Meniul apare pe fiecare pagină, deci fiecare intrare primește o parte din
// autoritatea TUTUROR paginilor. Pe 15 septembrie 2026 au rămas doar paginile cu
// cerere măsurată în Search Console. Au ieșit /compara (6 clicuri în 28 de zile),
// /widget (1) și /calculator-ore-suplimentare (6); ambele rămân legate din textul
// paginilor înrudite. /zile-libere-2026 a ieșit atunci (5, sezon trecut) și a
// revenit pe 26 septembrie 2026, la cererea proprietarului, după refacerea
// calendarului. Nu adăuga o pagină aici fără cerere: fiecare intrare nouă scade
// partea tuturor celorlalte.
//
// 8 noiembrie 2026, proprietarul: bara revine exact la forma din 26 septembrie, dinaintea
// hubului de anunțuri, ca să ne luăm înapoi locul 2 pe „calculator salariu net” (de pe 17
// octombrie stăm pe 4). Fără „Locuri de muncă” și fără butonul „Adaugă anunț”; „Meserii” și
// „Noutăți” înapoi în bară. Hubul rămâne legat din subsol și din paginile lui. Cifrele: PROGRES.md.
const NAV: Item[] = [
  { href: "/", label: "Calculator salariu" },
  { href: "/salarii", label: "Meserii" },
  {
    label: "Instrumente",
    children: [
      { href: "/calculator-pfa", label: "Calculator PFA" },
      { href: "/calculator-salariu-part-time", label: "Salariu part-time" },
      { href: "/calculator-salariu-constructii", label: "Salariu construcții" },
      { href: "/calculator-salariu-invatamant", label: "Salariu învățământ" },
      { href: "/calculator-salariu-sanatate", label: "Salariu sănătate" },
      { href: "/calculator-indemnizatie-somaj", label: "Indemnizație șomaj" },
      { href: "/calculator-concediu-medical", label: "Concediu medical" },
      { href: "/calculator-indemnizatie-crestere-copil", label: "Creștere copil" },
      { href: "/calculator-concediu-odihna", label: "Concediu de odihnă" },
      { href: "/calculator-vechime-munca", label: "Vechime în muncă" },
      { href: "/calculator-tva", label: "Calculator TVA" },
      { href: "/fluturas-salariu", label: "Generator fluturaș" },
      // 17 noiembrie 2026, proprietarul: calculatorul mutat de pe calculatorulinflatiei.ro (~22 de
      // clicuri pe zi din Google acolo) intră în „Instrumente”, iar rata inflației în „Ghiduri”.
      { href: "/calculator-inflatie", label: "Calculator inflație" },
      { href: "/calculator-impozit-auto", label: "Impozit auto" },
      { href: "/calculator-dividende", label: "Dividende și SRL" },
      { href: "/calculator-credit", label: "Calculator credit" },
      { href: "/calculator-pensie", label: "Calculator pensie" },
    ],
  },
  {
    label: "Ghiduri",
    children: [
      { href: "/salariu-minim", label: "Salariu minim" },
      { href: "/salariu-minim-constructii-2026", label: "Minim construcții" },
      { href: "/salariu-mediu", label: "Salariu mediu" },
      { href: "/deducere-personala-2026", label: "Deducere personală" },
      { href: "/rata-inflatiei", label: "Rata inflației" },
      // 12 noiembrie 2026: anul următor intră în meniu înainte de vârful din decembrie–ianuarie.
      // „zile libere 2027” are deja 700–900 de căutări pe zi și stăm la marginea primei pagini
      // (poziția 8–12, 0–3 clicuri pe zi); „zile lucrătoare 2027”, pe locul 3, ia 9% din căutări.
      // /zile-libere-2026 (poziția 22, sezon încheiat) iese din meniu și rămâne în subsol și în
      // selectorul de ani. La începutul lui 2027 iese și „Zile lucrătoare 2026”.
      { href: "/zile-libere-2027", label: "Zile libere 2027" },
      { href: "/zile-lucratoare-2027", label: "Zile lucrătoare 2027" },
      { href: "/zile-lucratoare-2026", label: "Zile lucrătoare 2026" },
    ],
  },
  { href: "/noutati", label: "Noutăți" },
];

const isGroup = (i: Item): i is Group => "children" in i;

/** „/” e numai homepage-ul; celelalte adrese cuprind și subpaginile lor. */
const peRuta = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

/** Identificator stabil pentru `id`/`aria-controls`, derivat din etichetă.
 *  Diacriticele devin cratime — nu contează cum arată, contează să fie unic și
 *  să nu se schimbe între server și client. */
const idGrup = (label: string) =>
  `desktop-menu-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Eticheta grupului deschis pe desktop, sau null. Un singur meniu deschis
  // odată, dar oricare dintre ele.
  const [desktopOpen, setDesktopOpen] = useState<string | null>(null);
  const desktopMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const desktopTriggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hamburgerRef = useRef<HTMLButtonElement | null>(null);
  const sertarRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  // Sertarul și fundalul pornesc de sub bara de sus, care rămâne neumbrită, cu
  // logoul și cu X-ul în locul butonului de meniu. Bara nu e fixă, așa că
  // marginea se măsoară la deschidere.
  const [susSertar, setSusSertar] = useState(64);
  // Sertarul mobil: un singur grup deschis odată (cerut de proprietar pe 24
  // septembrie 2026). La deschidere e deschis grupul paginii curente.
  const [grupDeschis, setGrupDeschis] = useState<string | null>(
    () => NAV.filter(isGroup).find((g) => g.children.some((c) => peRuta(pathname, c.href)))?.label ?? null,
  );

  const isActive = (href: string) => peRuta(pathname, href);
  const groupActive = (g: Group) => g.children.some((c) => isActive(c.href));


  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setOpen(false);
      setDesktopOpen(null);
      // După navigare, la redeschidere e deschis grupul noii pagini.
      setGrupDeschis(NAV.filter(isGroup).find((g) => g.children.some((c) => peRuta(pathname, c.href)))?.label ?? null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const inauntru = Object.values(desktopMenuRefs.current).some((node) =>
        node?.contains(event.target as Node),
      );
      if (!inauntru) setDesktopOpen(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const closeDesktopMenu = (label?: string) => {
    setDesktopOpen(null);
    if (label) desktopTriggerRefs.current[label]?.focus();
  };

  const inchideSertarul = () => {
    setOpen(false);
    hamburgerRef.current?.focus();
  };

  const deschideSertarul = () => {
    setSusSertar(Math.max(0, Math.round(headerRef.current?.getBoundingClientRect().bottom ?? 64)));
    setOpen(true);
  };

  useEffect(() => {
    // Fără bara de derulare, pagina se lățește și tot ce e în bara de sus sare spre dreapta
    // (butonul „Adaugă anunț”, raportat de proprietar pe 29 septembrie 2026). Locul ei se
    // păstrează cu padding; pe telefoanele cu bară suprapusă lățimea e 0 și nu se schimbă nimic.
    const bara = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = open ? "hidden" : "";
    document.body.style.paddingRight = open && bara > 0 ? `${bara}px` : "";
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      // Escape închide sertarul și duce focusul înapoi pe butonul de meniu.
      if (event.key === "Escape") {
        setOpen(false);
        hamburgerRef.current?.focus();
        return;
      }
      // Cât e deschis, focusul circulă între butonul X și sertar.
      if (event.key === "Tab" && sertarRef.current) {
        const focusabile = [
          hamburgerRef.current,
          ...sertarRef.current.querySelectorAll<HTMLElement>("a[href], button"),
        ].filter((el): el is HTMLElement => Boolean(el));
        const primul = focusabile[0];
        const ultimul = focusabile[focusabile.length - 1];
        if (event.shiftKey && document.activeElement === primul) {
          event.preventDefault();
          ultimul?.focus();
        } else if (!event.shiftKey && document.activeElement === ultimul) {
          event.preventDefault();
          primul?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Plasă de siguranță pentru vinieta Google AdSense (#google_vignette) pe mobil:
  // dacă un script terț a memorat `overflow: hidden` cât sertarul era deschis și îl
  // restaurează la închiderea vinietei, deblocăm imediat scroll-ul paginii pe iOS/Android.
  useEffect(() => {
    if (open) return;
    const deblocheazaScroll = () => {
      if (window.location.hash.includes("google_vignette")) return;
      if (document.body.style.overflow === "hidden") document.body.style.overflow = "";
      if (document.documentElement.style.overflow === "hidden") document.documentElement.style.overflow = "";
    };
    deblocheazaScroll();
    window.addEventListener("hashchange", deblocheazaScroll);
    window.addEventListener("popstate", deblocheazaScroll);
    window.addEventListener("pageshow", deblocheazaScroll);
    const observator = new MutationObserver(deblocheazaScroll);
    observator.observe(document.body, { attributes: true, attributeFilter: ["style"] });
    return () => {
      window.removeEventListener("hashchange", deblocheazaScroll);
      window.removeEventListener("popstate", deblocheazaScroll);
      window.removeEventListener("pageshow", deblocheazaScroll);
      observator.disconnect();
    };
  }, [open, pathname]);

  const desktopLink = (active: boolean) =>
    `flex items-center text-sm font-medium transition-colors duration-100 ${
      active ? "text-stone-900" : "text-stone-600 hover:text-stone-900"
    }`;

  const mobileLink = (active: boolean) =>
    `flex min-h-12 items-center px-5 text-base ${active ? "bg-stone-100 font-semibold text-stone-900" : "text-stone-800"}`;

  const bar = "block h-0.5 w-5 bg-stone-900 transition duration-[250ms]";

  const chevron = (
    <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
    </svg>
  );

  return (
    <>
      {/* Fundalul întunecat din spatele sertarului; o atingere pe el închide meniul. */}
      <div
        style={{ top: susSertar }}
        className={`fixed inset-x-0 bottom-0 z-40 bg-stone-900/40 transition-opacity duration-300 motion-reduce:transition-none md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden="true"
        onClick={inchideSertarul}
      />

    {/* Bara stă sus în pagină, nu lipită: testul A/B/C (24 septembrie – 1 octombrie 2026) n-a
        arătat niciun câștig pentru bara lipită sau ascunsă la derulare. Cifrele: PROGRES.md. */}
    <header ref={headerRef} className="hairline-b relative w-full bg-canvas">
      <div className="flex h-16 items-center gap-2 px-4 sm:px-6">
        <Link href="/" aria-label="Salariile, pagina principală" className="mr-auto inline-flex min-h-11 items-center">
          <Logo className="h-7 w-auto sm:h-8" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden h-full items-center gap-6 md:flex">
          {NAV.map((item) =>
            isGroup(item) ? (
              <div
                key={item.label}
                ref={(node) => {
                  desktopMenuRefs.current[item.label] = node;
                }}
                className="relative flex h-full items-center"
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.preventDefault();
                    closeDesktopMenu(item.label);
                  }
                }}
              >
                <button
                  ref={(node) => {
                    desktopTriggerRefs.current[item.label] = node;
                  }}
                  className={`${desktopLink(groupActive(item))} gap-1 outline-none`}
                  aria-haspopup="menu"
                  aria-expanded={desktopOpen === item.label}
                  aria-controls={idGrup(item.label)}
                  onClick={() => setDesktopOpen((value) => (value === item.label ? null : item.label))}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      setDesktopOpen(item.label);
                      requestAnimationFrame(() =>
                        desktopMenuRefs.current[item.label]
                          ?.querySelector<HTMLAnchorElement>("[role=menuitem]")
                          ?.focus(),
                      );
                    }
                  }}
                >
                  {item.label}
                  {chevron}
                </button>
                <div
                  id={idGrup(item.label)}
                  role="menu"
                  className={`${desktopOpen === item.label ? "visible opacity-100" : "invisible opacity-0"} absolute left-1/2 top-full z-50 min-w-48 -translate-x-1/2 rounded-md border border-stone-200 bg-canvas py-1 shadow-soft transition-opacity duration-100`}
                >
                  {item.children.map((c) => (
                    <Link
                      key={c.href}
                      href={c.href}
                      role="menuitem"
                      tabIndex={desktopOpen === item.label ? 0 : -1}
                      onClick={() => closeDesktopMenu()}
                      className={`block whitespace-nowrap px-4 py-2 text-sm ${
                        isActive(c.href) ? "bg-stone-100 font-medium text-stone-900" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                      }`}
                    >
                      {c.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link key={item.href} href={item.href} className={desktopLink(isActive(item.href))}>
                {item.label}
              </Link>
            )
          )}
        </nav>

        {/* Mobile hamburger */}
        <button
          ref={hamburgerRef}
          className="ml-auto flex h-11 w-11 cursor-pointer flex-col items-center justify-center gap-[5px] rounded p-0 hover:bg-stone-200/60 md:hidden"
          aria-label={open ? "Închide meniul" : "Deschide meniul"}
          aria-expanded={open}
          aria-controls="meniu-mobil"
          onClick={() => (open ? inchideSertarul() : deschideSertarul())}
        >
          <span className={`${bar} ${open ? "translate-y-[7px] rotate-45" : ""}`} />
          <span className={`${bar} ${open ? "opacity-0" : ""}`} />
          <span className={`${bar} ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
        </button>
      </div>

    </header>

      {/* Sertarul mobil, refăcut pe 24 septembrie 2026 după modelul cerut de
          proprietar: vine din dreapta, ocupă 85% din lățime, iar pagina rămâne
          vizibilă și întunecată în stânga. Lista are scroll propriu, cât
          ecranul (înainte, două grupuri deschise treceau de margine fără scroll),
          iar grupurile sunt acordeoane cu un singur grup deschis odată. Bara de
          sus rămâne deasupra, neumbrită: logoul se vede, iar butonul de meniu
          devine X exact unde a fost apăsat. */}
      <div
        id="meniu-mobil"
        ref={sertarRef}
        inert={!open}
        style={{ top: susSertar }}
        className={`fixed bottom-0 right-0 z-50 flex w-[85%] max-w-sm flex-col bg-canvas shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none md:hidden ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <nav
          aria-label="Meniu principal"
          className="flex-1 overflow-y-auto overscroll-contain pb-6"
          onClickCapture={(event) => {
            // Eliberăm scroll-ul SINCRON în faza de capture, înainte ca un listener de pe
            // document/window (ex. Google AdSense Vignette) să captureze `body.style.overflow`.
            if ((event.target as Element | null)?.closest("a[href]")) {
              document.body.style.overflow = "";
              document.body.style.paddingRight = "";
              setOpen(false);
            }
          }}
        >
          {NAV.map((item) =>
            isGroup(item) ? (
              <div key={item.label} className="border-b border-stone-200">
                <button
                  type="button"
                  className={`flex min-h-12 w-full items-center justify-between px-5 text-base ${
                    groupActive(item) ? "font-semibold text-stone-900" : "text-stone-800"
                  }`}
                  aria-expanded={grupDeschis === item.label}
                  aria-controls={`sertar-${idGrup(item.label)}`}
                  onClick={() => setGrupDeschis((g) => (g === item.label ? null : item.label))}
                >
                  {item.label}
                  <span className={`transition-transform duration-200 ${grupDeschis === item.label ? "rotate-180" : ""}`}>
                    {chevron}
                  </span>
                </button>
                <div id={`sertar-${idGrup(item.label)}`} hidden={grupDeschis !== item.label} className="pb-2">
                  {item.children.map((c) => (
                    <Link
                      key={c.href}
                      href={c.href}
                      aria-current={isActive(c.href) ? "page" : undefined}
                      className={`flex min-h-11 items-center py-2 pl-9 pr-5 text-sm ${
                        isActive(c.href) ? "bg-stone-100 font-semibold text-stone-900" : "text-stone-600"
                      }`}
                    >
                      {c.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`${mobileLink(isActive(item.href))} border-b border-stone-200`}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>
      </div>
    </>
  );
}
