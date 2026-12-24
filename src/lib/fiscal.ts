// src/lib/fiscal.ts
// Logică fiscală 2026 — sursă UNICĂ de adevăr pentru calculul salarial.
// Folosită de: calculatorul client (CalculatorSalariu.tsx) ȘI paginile server (/calculator/[valoare]).
// Orice modificare a formulelor se face DOAR aici.

// ─── CORESPONDENȚĂ cu softurile oficiale ANAF (D112 / Soft J / Soft A) ────────
// Punte de întreținere: când ANAF publică un fișier nou, mapează valorile de aici
// la codurile lor folosind tabelul. (Generatorul XML + validarea sunt în _d112-local/, unealtă locală.)
//
//   Concept (fiscal.ts)      D112 asigurat      Creanță (angajatorA)    Baza de calcul
//   ──────────────────────   ───────────────    ─────────────────────   ─────────────────────────
//   cas                      A_14               412 (CAS asigurat)      A_13 = brut − facilitate
//   cass                     A_12               432 (CASS asigurat)     A_11 = brut + tichete − facilit.
//   impozit                  E3_15 / E1_7       602 (impozit salarii)   E3_14 (bazaCalculImpozit)
//   cam                      C4_ct              480 (CAM angajator)     A_5/C4_baza = brut − facilitate
//   deducerePersonala        E1_4 (=E1_41+E1_42)
//     ├ bază (%×minim)       E1_41 / E3_121     din E1_3 = nr. TOTAL persoane în întreținere
//     ├ sub-26 (15%×minim)   E1_421 / E3_1221
//     └ copii (100 lei buc.) E1_422 / E3_1222   subset al persoanelor în întreținere (≤ E1_3)
//   bazaCalculImpozit        E3_14 / E1_6
//   facilitate (200 lei S2; 300 lei S1) reduce A_13/A_11/A_5 (OUG 89/2025; derogare art.220⁴ ⇒ reduce ȘI CAM)
//   tichete                  excluse din baza CAS/CAM, INCLUSE în baza CASS și în venitul
//                            brut după care se stabilește deducerea personală (art. 77)
//
//   Rotunjiri (identice cu Soft A): CAS=round(bază×25%); CASS=round(bază×10%) O SINGURĂ dată;
//   CAM=round(bază×2,25%); deducere de bază=round(procent×minim) LA LEU (nu la 10).
//   Verificat separat prin formularul D112 și validatorul ANAF: DUKIntegrator J26.0.3,
//   schema 2026 (instrumentele locale de validare sunt păstrate în _d112-local/).
// ──────────────────────────────────────────────────────────────────────────────

// Actualizat la 1 iulie 2026 (trecere S1 → S2, conform HG 146/2026 + OUG 89/2025):
//   SALARIU_MINIM:   4325 (era 4050 în S1)
//   DEDUCERE_MINIM:   200 (era 300 în S1)
//   Plafonul deducerii personale (SALARIU_MINIM + 2000): 6325 (era 6050).
export const SALARIU_MINIM = 4325;
export const CAS_PROCENT = 0.25;
export const CASS_PROCENT = 0.10;
export const IMPOZIT_PROCENT = 0.10;
export const CAM_PROCENT = 0.0225;
export const DEDUCERE_MINIM = 200;
// Salariul de bază minim brut în construcții (OUG 156/2024, art. LXIX): prag
// sectorial cu temei separat, deci NU urmează minimul general din HG 146/2026.
// Calculul brut-net rămâne cel standard — facilitățile sectoriale nu mai există
// din ianuarie 2025.
export const SALARIU_MINIM_CONSTRUCTII = 4582;
// Tariful orar mediu din același articol, pentru 165,334 ore pe lună.
export const TARIF_ORAR_MINIM_CONSTRUCTII = 27.714;
// Plafonul facilității (OUG 89/2025, S2 2026): facilitatea se acordă când salariul
// DE BAZĂ este exact minimul, iar venitul brut lunar din salarii (FĂRĂ tichete)
// nu depășește acest plafon. În S1 era 4.300; din 1 iulie, 4.600.
export const PLAFON_FACILITATE = 4600;

/** Regimurile salariale aplicabile din 2024 încoace, câte unul pentru fiecare
 * interval în care s-a schimbat ceva în calculul brut → net.
 *
 * API-ul public existent (`calculeaza`, `calculStandard`) rămâne pe regimul
 * curent. Identificatorul explicit este folosit acolo unde perioada trebuie
 * păstrată: pagina istorică pentru 4.050 lei brut și alegerea lunii din calculator.
 *
 * Între 2024 și 2026 cotele (CAS 25%, CASS 10%, impozit 10%, CAM 2,25%) și formula
 * deducerii personale (art. 77) nu s-au schimbat. S-au schimbat salariul minim și
 * suma netaxabilă de la minim, cu plafonul ei. Verificat pe legislatie.just.ro, pe
 * forma consolidată, la 25 septembrie 2026. Suma netaxabilă e o derogare și de la
 * art. 220^4, deci reduce și baza CAM, în toate perioadele de mai jos.
 * `plafonCuTichete`: până în iunie 2024, tichetele de masă intrau în venitul brut
 * comparat cu plafonul; OUG 87/2024 art. V le-a scos din iulie 2024.
 */
export const REGIMURI_FISCALE_SALARIU = {
  "2024-S1": {
    validFrom: "2024-01-01",
    validTo: "2024-06-30",
    // HG 900/2023; OUG 115/2023 art. LXXIII.
    salariuMinim: 3300,
    facilitate: 200,
    plafonFacilitate: 4000,
    plafonCuTichete: true,
    reducereBazaMinimaContributii: 200,
  },
  "2024-S2": {
    validFrom: "2024-07-01",
    validTo: "2024-12-31",
    // HG 598/2024; OUG 59/2024 art. II ridică suma la 300 lei, plafonul rămâne
    // 4.000 lei, fără tichete (OUG 87/2024 art. V).
    salariuMinim: 3700,
    facilitate: 300,
    plafonFacilitate: 4000,
    plafonCuTichete: false,
    reducereBazaMinimaContributii: 300,
  },
  "2025": {
    validFrom: "2025-01-01",
    validTo: "2025-12-31",
    // HG 1506/2024; OUG 156/2024 art. LXVI, nemodificat în cursul anului.
    salariuMinim: 4050,
    facilitate: 300,
    plafonFacilitate: 4300,
    plafonCuTichete: false,
    reducereBazaMinimaContributii: 300,
  },
  "2026-S1": {
    validFrom: "2026-01-01",
    validTo: "2026-06-30",
    salariuMinim: 4050,
    facilitate: 300,
    plafonFacilitate: 4300,
    plafonCuTichete: false,
    // OUG 89/2025 art. III alin. (5): pentru pragul minim CAS/CASS al
    // contractelor sub minim, reperul de 4.050 lei se reduce cu 300 lei.
    reducereBazaMinimaContributii: 300,
  },
  "2026-S2": {
    validFrom: "2026-07-01",
    validTo: "2026-12-31",
    salariuMinim: SALARIU_MINIM,
    facilitate: DEDUCERE_MINIM,
    plafonFacilitate: PLAFON_FACILITATE,
    plafonCuTichete: false,
    // Aceeași derogare, cu reducerea de 200 lei pentru iulie–decembrie.
    // Este o regulă distinctă de facilitatea acordată contractului full-time,
    // chiar dacă în 2026 cele două reduceri au aceeași valoare.
    reducereBazaMinimaContributii: DEDUCERE_MINIM,
  },
  "2027-S1": {
    validFrom: "2027-01-01",
    validTo: "2027-06-30",
    // HG 146/2026 rămâne în vigoare. OUG 54/2026 art. 60 (MO 1038 din 19 decembrie 2026,
    // citit integral): 200 lei netaxați, plafon 4.600 lei fără tichete; alin. (5) scade cu
    // aceeași sumă reperul minim CAS/CASS. Iulie–decembrie 2027 are deja 100 lei și plafon
    // 4.800 lei, dar perioada se adaugă abia după hotărârea despre salariul minim din iulie:
    // până atunci cei 4.600 lei brut sunt doar proiect.
    salariuMinim: 4325,
    facilitate: 200,
    plafonFacilitate: 4600,
    plafonCuTichete: false,
    reducereBazaMinimaContributii: 200,
  },
} as const;

export type RegimFiscalSalariu = keyof typeof REGIMURI_FISCALE_SALARIU;
export const REGIM_FISCAL_CURENT: RegimFiscalSalariu = "2026-S2";

/** Două perioade cu exact aceleași reguli de calcul, chiar dacă au temeiuri diferite:
 * iulie–decembrie 2026 și ianuarie–iunie 2027. Pentru ele calculul e același, deci
 * calculatorul nu tratează una drept „istorică” față de cealaltă. */
export function aceleasiReguliFiscale(a: RegimFiscalSalariu, b: RegimFiscalSalariu): boolean {
  const x = REGIMURI_FISCALE_SALARIU[a];
  const y = REGIMURI_FISCALE_SALARIU[b];
  return x.salariuMinim === y.salariuMinim
    && x.facilitate === y.facilitate
    && x.plafonFacilitate === y.plafonFacilitate
    && x.plafonCuTichete === y.plafonCuTichete
    && x.reducereBazaMinimaContributii === y.reducereBazaMinimaContributii;
}

/** Regimul aplicabil veniturilor unei luni (luna 1–12), sau null în afara perioadelor cunoscute. */
export function regimPentruLuna(an: number, luna: number): RegimFiscalSalariu | null {
  const zi = `${an}-${String(luna).padStart(2, "0")}-01`;
  for (const [cheie, r] of Object.entries(REGIMURI_FISCALE_SALARIU)) {
    if (r.validFrom <= zi && zi <= r.validTo) return cheie as RegimFiscalSalariu;
  }
  return null;
}

// ─── Tipuri ──────────────────────────────────────────────────────────────────

export interface InputState {
  brut: string;
  tichete: string;
  functieDeBAza: boolean;
  persoanePretretinere: number;
  varstaSub26: boolean;
  copiiScolarizati: number;
  scutitImpozit: boolean;
  /** Salariul de bază (încadrare), când brutul e compus din bază + ore suplimentare
   *  + sporuri (generatorul de fluturaș). Facilitatea OUG 89/2025 se decide pe bază
   *  minimă + plafonul de venit brut, nu pe brutul compus. Absent → bază = brut. */
  salariuDeBaza?: string;
  /** Tipul normei din contract. Facilitatea OUG 89/2025 este rezervată contractelor
   *  cu normă întreagă. Absent păstrează comportamentul istoric al calculatorului
   *  simplu; generatorul de fluturaș transmite întotdeauna valoarea explicită. */
  normaContract?: "intreaga" | "partiala";
  /** Fracția de lună pentru care se determină venitul (0–1). Pentru un contract
   *  cu normă întreagă început/încetat în cursul lunii ori cu perioadă nelucrată,
   *  OUG 89/2025 art. III alin. (4) cere diminuarea facilității. */
  fractieLuna?: number;
}

export interface Rezultat {
  net: number; //               total încasat (bani în cont + tichete pe card)
  netBani: number; //           banii care intră în cont, după TOATE reținerile (inclusiv taxele pe tichete)
  tichete: number; //           valoarea nominală a tichetelor — intră integral pe card
  cas: number; //               D112: A_14 · creanța 412 (CAS asigurat 25%)
  cass: number; //              D112: A_12 · creanța 432 (CASS asigurat 10%)
  impozit: number; //           D112: E3_15 / E1_7 · creanța 602 (impozit pe venit 10%)
  deducerePersonala: number; // D112: E1_4 (= E1_41 bază + E1_421 sub-26 + E1_422 copii)
  bazaCalculImpozit: number; // D112: E3_14 / E1_6 (baza de calcul a impozitului)
  cam: number; //               D112: C4_ct · creanța 480 (CAM angajator 2,25%)
  costTotal: number; //         brut + CAM + tichete (cost total angajator)
  brutNet: number; //           % din brut care ajunge net (afișaj)
  facilitate: number; //        suma netaxabilă de la salariul minim efectiv aplicată (0–regim.facilitate)
}

export interface RezultatPartTime extends Rezultat {
  orePeZi: number;
  oreLunareEstimate: number;
  brutMinimProportional: number;
  bazaMinimaContributii: number;
  diferentaCasAngajator: number;
  diferentaCassAngajator: number;
  costTotalCuDiferente: number;
}

// ─── Calcul deducere personală (Codul Fiscal art. 77) ────────────────────────

export function calculeazaDeducerePersonalaCuRegim(
  brut: number,
  persoane: number,
  regimFiscal: RegimFiscalSalariu,
): number {
  const salariuMinim = REGIMURI_FISCALE_SALARIU[regimFiscal].salariuMinim;
  if (brut > salariuMinim + 2000) return 0;

  // Procentul de bază după numărul TOTAL de persoane în întreținere (D112: câmpul E1_3).
  // Copiii minori sunt și ei persoane în întreținere (art. 77 alin. 7), deci se numără AICI;
  // suplimentul de 100 lei/copil (E1_422) se adaugă SEPARAT în calculeaza().
  // Procentele în zecimi de procent (200 = 20%), ca produsul cu minimul să fie exact: în
  // virgulă mobilă, 0,35 − 0,02 dădea 0,32999…, iar 33% × 4.050 = 1.336,5 ieșea 1.336 în loc
  // de 1.337 (găsit la verificarea contra tabelului din lege, 26 septembrie 2026).
  const procenteBaza = [200, 250, 300, 350, 450];
  const procentBaza = persoane >= 4 ? 450 : (procenteBaza[persoane] ?? 200);

  // Procentul scade cu 0,5 puncte (5 zecimi) la fiecare tranșă de 50 lei peste salariul minim:
  // „salariul minim + 1 leu … + 50 lei” e prima tranșă.
  const transe = brut <= salariuMinim ? 0 : Math.ceil((brut - salariuMinim) / 50);
  const procent = Math.max(0, procentBaza - 5 * transe);

  // Rotunjire la leu. Art. 77 NU prevede rotunjirea la 10 (aceea era regula veche, pre-2023);
  // textul actual spune „se aplică suma rezultată din calcul" (ex. oficial ANAF: 0,195×4325=843,375).
  return Math.round((procent * salariuMinim) / 1000);
}

export function calculeazaDeducerePersonala(brut: number, persoane: number): number {
  return calculeazaDeducerePersonalaCuRegim(brut, persoane, REGIM_FISCAL_CURENT);
}

// ─── Calcul net din brut ─────────────────────────────────────────────────────

export function calculeazaCuRegim(
  input: InputState,
  regimFiscal: RegimFiscalSalariu,
): Rezultat | null {
  const brut = parseFloat(input.brut);
  if (!brut || brut <= 0) return null;

  const tichete = parseFloat(input.tichete) || 0;
  const { functieDeBAza, persoanePretretinere, varstaSub26, copiiScolarizati, scutitImpozit } = input;
  const regim = REGIMURI_FISCALE_SALARIU[regimFiscal];

  // Facilitatea OUG 89/2025: contract cu normă întreagă, salariul DE BAZĂ = minimul,
  // iar venitul brut din salarii (fără tichete) ≤ plafon. Când brutul e compus
  // (bază + suplimentare + sporuri), eligibilitatea se decide pe bază; fără
  // salariuDeBaza, bază = brut, deci comportamentul istoric rămâne identic.
  // Art. III alin. (4) cere diminuarea sumei pentru fracția de lună; D112 păstrează
  // suma diminuată într-un câmp distinct. Rotunjim la leu, ca restul bazelor D112.
  const salariuDeBaza = input.salariuDeBaza ? parseFloat(input.salariuDeBaza) : brut;
  const normaIntreaga = input.normaContract !== "partiala";
  const fractieLunaRaw = input.fractieLuna ?? 1;
  const fractieLuna = Number.isFinite(fractieLunaRaw)
    ? Math.min(1, Math.max(0, fractieLunaRaw))
    : 1;
  // Până în iunie 2024, tichetele intrau în venitul comparat cu plafonul.
  const venitPentruPlafon = regim.plafonCuTichete ? brut + tichete : brut;
  const facilitate =
    (functieDeBAza && normaIntreaga && salariuDeBaza === regim.salariuMinim && venitPentruPlafon <= regim.plafonFacilitate)
      ? Math.round(regim.facilitate * fractieLuna)
      : 0;
  const bazaCasCassSalariu = Math.max(0, brut - facilitate);

  const cas = Math.round(bazaCasCassSalariu * CAS_PROCENT);

  const cassSalariu = Math.round(bazaCasCassSalariu * CASS_PROCENT);
  // CASS se calculează pe baza COMBINATĂ (salariu + tichete) și se rotunjește o SINGURĂ dată,
  // exact ca în Declarația 112 (A_12 = round(A_11 × 10%), unde A_11 = bază salariu + tichete).
  // cassTichete = porțiunea aferentă tichetelor (rest), folosită doar la defalcarea netului.
  const cassTotal = Math.round((bazaCasCassSalariu + tichete) * CASS_PROCENT);
  const cassTichete = cassTotal - cassSalariu;

  // Venitul lunar brut din salarii pentru deducere (art. 77 alin. 3-4 și 10) cuprinde și
  // valoarea nominală a tichetelor de masă: sunt venituri din salarii (art. 76, Norme pct. 68),
  // iar art. 77 nu le exclude. Legea le exclude explicit doar din plafonul sumei netaxabile
  // (OUG 87/2024 art. V, OUG 156/2024 art. LXVI), deci fără excludere ele intră. Ex. publicat
  // (infotva.manager.ro, feb. 2025): 4.050 lei + 500 lei tichete → deducere 608 lei, nu 810.
  // Până pe 26 septembrie 2026 deducerea se calcula aici doar pe brut.
  const venitBrutDeducere = brut + tichete;

  let deducere = 0;
  if (functieDeBAza) {
    // Deducerea de bază (E1_41) — pe numărul TOTAL de persoane în întreținere (copiii incluși).
    deducere = calculeazaDeducerePersonalaCuRegim(venitBrutDeducere, persoanePretretinere, regimFiscal);
    // Sub-26: 15% din minim, DOAR pentru venit brut ≤ salariul minim + 2000 (Cod Fiscal art. 77 alin. 10).
    if (varstaSub26 && venitBrutDeducere <= regim.salariuMinim + 2000) deducere += Math.round((15 * regim.salariuMinim) / 100);
    // Supliment copii (E1_422): 100 lei/copil școlar, INDIFERENT de venit. Copiii sunt un
    // SUBSET al persoanelor în întreținere (copiiScolarizati ≤ persoanePretretinere).
    deducere += copiiScolarizati * 100;
  }

  // Deducerea se acordă ÎN LIMITA venitului impozabil lunar realizat (art. 77 alin. 2) — nu
  // poate depăși baza. Venitul impozabil cuprinde și tichetele, după CASS-ul lor.
  // Ex: la 100 lei brut fără tichete, deducerea efectiv aplicată e ~65, nu 865.
  const venitImpozabilSalariu = Math.max(0, brut - cas - cassSalariu - facilitate);
  const bazaImpozitTichete = Math.max(0, tichete - cassTichete);
  const deducereAplicata = Math.min(deducere, venitImpozabilSalariu + bazaImpozitTichete);
  const bazaImpozitTotala = venitImpozabilSalariu + bazaImpozitTichete - deducereAplicata;
  const impozit = scutitImpozit ? 0 : Math.round(bazaImpozitTotala * IMPOZIT_PROCENT);

  // Pe fluturașul real, taxele aferente tichetelor (CASS + impozit) se rețin din
  // SALARIUL ÎN BANI — cardul de tichete primește valoarea nominală integral.
  const netBaniCont = brut - cas - cassTotal - impozit;
  const netCumulat = netBaniCont + tichete;

  const bazaCAM = brut - facilitate;
  const cam = Math.round(bazaCAM * CAM_PROCENT);

  return {
    net: Math.round(netCumulat),
    netBani: Math.round(netBaniCont),
    tichete: Math.round(tichete),
    cas,
    cass: cassTotal,
    impozit,
    deducerePersonala: Math.round(deducereAplicata),
    bazaCalculImpozit: bazaImpozitTotala,
    cam,
    costTotal: brut + cam + tichete,
    brutNet: brut > 0 ? Math.round((netBaniCont / brut) * 100) : 0,
    facilitate,
  };
}

/** Calcul în regimul fiscal curent (S2 2026). Păstrează API-ul folosit de site. */
export function calculeaza(input: InputState): Rezultat | null {
  return calculeazaCuRegim(input, REGIM_FISCAL_CURENT);
}

// ─── Contract cu timp parțial ───────────────────────────────────────────────

/** Media lunară din HG 146/2026 pentru norma completă de 8 ore/zi. */
export const ORE_LUNARE_NORMA_INTREAGA = 166.667;

/** Salariul minim proporțional cu numărul de ore zilnice din contract. */
export function salariuMinimPartTime(
  orePeZi: number,
  regimFiscal: RegimFiscalSalariu = REGIM_FISCAL_CURENT,
): number {
  if (!Number.isFinite(orePeZi) || orePeZi <= 0 || orePeZi > 8) return 0;
  return Math.round(REGIMURI_FISCALE_SALARIU[regimFiscal].salariuMinim * (orePeZi / 8));
}

/**
 * Calcul pentru un contract activ toată luna, cu timp parțial.
 *
 * Angajatului i se rețin CAS/CASS la venitul realizat. Dacă venitul este sub
 * pragul minim și nu există o excepție de la art. 146 alin. (5^7), diferența
 * până la contribuțiile aferente pragului este suportată de angajator — nu se
 * scade încă o dată din net. Pentru iulie–decembrie 2026, OUG 89/2025 art. III
 * alin. (5) reduce pragul de la salariul minim cu 200 lei.
 */
export function calculeazaPartTimeCuRegim(
  input: InputState,
  opts: {
    orePeZi: number;
    exceptatBazaMinima: boolean;
    regimFiscal?: RegimFiscalSalariu;
  },
): RezultatPartTime | null {
  const regimFiscal = opts.regimFiscal ?? REGIM_FISCAL_CURENT;
  const orePeZi = opts.orePeZi;
  if (!Number.isFinite(orePeZi) || orePeZi <= 0 || orePeZi > 8) return null;

  const rezultat = calculeazaCuRegim(
    { ...input, normaContract: "partiala" },
    regimFiscal,
  );
  if (!rezultat) return null;

  const regim = REGIMURI_FISCALE_SALARIU[regimFiscal];
  const bazaMinimaContributii = Math.max(
    0,
    regim.salariuMinim - regim.reducereBazaMinimaContributii,
  );
  const brut = Number(input.brut);
  const subBazaMinima = brut < bazaMinimaContributii;
  const diferentaCasAngajator = !opts.exceptatBazaMinima && subBazaMinima
    ? Math.max(0, Math.round(bazaMinimaContributii * CAS_PROCENT) - rezultat.cas)
    : 0;
  const diferentaCassAngajator = !opts.exceptatBazaMinima && subBazaMinima
    ? Math.max(0, Math.round(bazaMinimaContributii * CASS_PROCENT) - rezultat.cass)
    : 0;

  return {
    ...rezultat,
    orePeZi,
    oreLunareEstimate: ORE_LUNARE_NORMA_INTREAGA * (orePeZi / 8),
    brutMinimProportional: salariuMinimPartTime(orePeZi, regimFiscal),
    bazaMinimaContributii,
    diferentaCasAngajator,
    diferentaCassAngajator,
    costTotalCuDiferente:
      rezultat.costTotal + diferentaCasAngajator + diferentaCassAngajator,
  };
}

export function calculeazaPartTime(
  input: InputState,
  opts: { orePeZi: number; exceptatBazaMinima: boolean },
): RezultatPartTime | null {
  return calculeazaPartTimeCuRegim(input, { ...opts, regimFiscal: REGIM_FISCAL_CURENT });
}

// ─── Calcul invers: brut din net ─────────────────────────────────────────────

// Ținta este netul ÎN BANI (ce intră în cont) — „Salariu net" în UI. Tichetele se
// adaugă separat peste; fără tichete, netBani === net, deci comportament identic.
export function calculeazaBrutDinNetCuRegim(
  net: number,
  input: Omit<InputState, "brut">,
  regimFiscal: RegimFiscalSalariu,
): number {
  if (!Number.isFinite(net) || net <= 0) return 0;

  const valoriSpeciale = [REGIMURI_FISCALE_SALARIU[regimFiscal].salariuMinim];
  for (const v of valoriSpeciale) {
    const rez = calculeazaCuRegim({ ...input, brut: String(v) }, regimFiscal);
    if (rez && rez.netBani === net) return v;
  }

  let lo = net;
  let hi = Math.max(1, net * 3);

  // Cu tichete, taxele aferente lor se rețin din salariul în bani. Pentru un net
  // cash mic, brutul necesar poate depăși mult vechiul plafon fix `net × 3`.
  // Extindem intervalul până când capătul superior atinge ținta, apoi aplicăm
  // aceeași căutare binară. Limita de 60 dublări evită orice buclă necontrolată.
  let rezHi = calculeazaCuRegim({ ...input, brut: String(hi) }, regimFiscal);
  for (let i = 0; i < 60 && (!rezHi || rezHi.netBani < net); i++) {
    lo = hi;
    hi *= 2;
    rezHi = calculeazaCuRegim({ ...input, brut: String(hi) }, regimFiscal);
  }

  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const rez = calculeazaCuRegim({ ...input, brut: String(mid) }, regimFiscal);
    if (!rez) { lo = mid; continue; }
    if (rez.netBani < net) lo = mid;
    else hi = mid;
  }
  // Rotunjirea la leu a mijlocului poate cădea sub țintă: netul 2.500 dădea brutul 4.125, cu
  // netul 2.499 (găsit pe 26 septembrie 2026). Se urcă leu cu leu până la netul cerut;
  // un brut care îl atingea deja rămâne neschimbat.
  let brut = Math.round((lo + hi) / 2);
  for (let i = 0; i < 10; i++) {
    const rez = calculeazaCuRegim({ ...input, brut: String(brut) }, regimFiscal);
    if (rez && rez.netBani >= net) break;
    brut++;
  }
  return brut;
}

export function calculeazaBrutDinNet(net: number, input: Omit<InputState, "brut">): number {
  return calculeazaBrutDinNetCuRegim(net, input, REGIM_FISCAL_CURENT);
}

// ─── Helpers pentru calcul standard (funcție de bază, fără tichete/persoane) ──
// Folosite de paginile server pentru a injecta cifre reale în conținutul editorial.

const INPUT_STANDARD: Omit<InputState, "brut"> = {
  tichete: "",
  functieDeBAza: true,
  persoanePretretinere: 0,
  varstaSub26: false,
  copiiScolarizati: 0,
  scutitImpozit: false,
};

/** Calculul net + defalcare pentru un brut standard (funcție de bază, fără extra). */
export function calculStandard(brut: number): Rezultat | null {
  return calculeaza({ ...INPUT_STANDARD, brut: String(brut) });
}

/** Calcul standard pentru o perioadă fiscală explicită. */
export function calculStandardCuRegim(
  brut: number,
  regimFiscal: RegimFiscalSalariu,
): Rezultat | null {
  return calculeazaCuRegim({ ...INPUT_STANDARD, brut: String(brut) }, regimFiscal);
}

/** Brutul standard corespunzător unui net dorit. */
export function brutDinNetStandard(net: number): number {
  return calculeazaBrutDinNet(net, INPUT_STANDARD);
}

export function brutDinNetStandardCuRegim(net: number, regimFiscal: RegimFiscalSalariu): number {
  return calculeazaBrutDinNetCuRegim(net, INPUT_STANDARD, regimFiscal);
}
