// src/lib/pensie.ts
// Calculul pensiei nete, al punctelor de stabilitate și al vârstei standard de pensionare:
//   - Legea nr. 360/2023 privind sistemul public de pensii (art. 47, art. 51, art. 83–85 și Anexa nr. 5);
//   - Legea nr. 141/2025 (CASS 10% pe suma care depășește 3.000 lei și impozit 10% pe diferența rămasă).

/** Valoarea Punctului de Referință (VPR) în vigoare în 2026 (Legea 360/2023). */
export const VPR_2026 = 81;

/** Câștigul salarial mediu brut folosit la fundamentarea BASS 2026 (Legea nr. 44/2026). */
export const CASTIG_MEDIU_BASS_2026 = 9_192;

/** Indemnizația socială pentru pensionari („pensia minimă garantată”) în 2026. */
export const PENSIE_MINIMA_2026 = 1_281;

/** Cota totală CAS (25%) și cota direcționată spre Pilonul II în 2026 (4,75%). */
export const COTA_CAS_TOTALA = 25;
export const COTA_PILON_2_2026 = 4.75;

/** Punctaj acordat pentru perioade asimilate (facultate la zi, armată, creștere copil — art. 85 alin. 4). */
export const PUNCT_AN_ASIMILAT = 0.25;

/** Plafonul neimpozabil și scutit de CASS pentru pensii (Legea 141/2025). */
export const PLAFON_TAXARE_PENSIE = 3_000;
export const COTA_CASS_PENSIE = 0.1;
export const COTA_IMPOZIT_PENSIE = 0.1;

/** Tabelul nr. 4 din Legea nr. 360/2023 (art. 58 alin. 3) — diminuarea lunară a pensiei anticipate. */
export const REDUCERI_PENSIE_ANTICIPATA: readonly { stagiuPesteComplet: string; procentPeLuna: number }[] = [
  { stagiuPesteComplet: "Până la 1 an", procentPeLuna: 0.4 },
  { stagiuPesteComplet: "Între 1 și 2 ani", procentPeLuna: 0.35 },
  { stagiuPesteComplet: "Între 2 și 3 ani", procentPeLuna: 0.3 },
  { stagiuPesteComplet: "Între 3 și 4 ani", procentPeLuna: 0.25 },
  { stagiuPesteComplet: "Între 4 și 5 ani", procentPeLuna: 0.2 },
] as const;

/** Stagii legale de cotizare (Legea 360/2023, art. 47). */
export const STAGIU_MINIM_PENSIE = 15;
export const STAGIU_COMPLET_BARBATI = 35;
export const VARSTA_STANDARD_BARBATI_ANI = 65;

/** Reducerea maximă pentru mamele care au născut și crescut copii până la 16 ani (art. 51). */
export const REDUCERE_LUNI_PER_COPIL = 6;
export const REDUCERE_MAXIMA_COPII_LUNI = 42; // 3 ani și 6 luni (7+ copii)

export type RezultatPensieNeta = {
  pensieBruta: number;
  bazaCass: number;
  cass: number;
  bazaImpozit: number;
  impozit: number;
  pensieNeta: number;
  totalRetineri: number;
};

/**
 * Transformă pensia brută în pensie netă conform Legii 141/2025:
 *   - până la 3.000 lei: 0 CASS, 0 impozit;
 *   - peste 3.000 lei: CASS = 10% × (brut − 3.000), apoi impozit = 10% × (brut − 3.000 − CASS).
 */
export function calculeazaPensieNeta(pensieBrutaInitiala: number): RezultatPensieNeta | null {
  const pensieBruta = Math.round(Number(pensieBrutaInitiala));
  if (!Number.isFinite(pensieBruta) || pensieBruta <= 0) return null;

  const bazaCass = Math.max(0, pensieBruta - PLAFON_TAXARE_PENSIE);
  const cass = Math.round(bazaCass * COTA_CASS_PENSIE);
  const bazaImpozit = Math.max(0, pensieBruta - PLAFON_TAXARE_PENSIE - cass);
  const impozit = Math.round(bazaImpozit * COTA_IMPOZIT_PENSIE);
  const totalRetineri = cass + impozit;
  const pensieNeta = pensieBruta - totalRetineri;

  return {
    pensieBruta,
    bazaCass,
    cass,
    bazaImpozit,
    impozit,
    pensieNeta,
    totalRetineri,
  };
}

/**
 * Puncte de stabilitate pentru stagiul contributiv realizat peste 25 de ani
 * (Legea nr. 360/2023, art. 85 alin. (3)):
 *   - 0,50 puncte / an pentru anii din intervalul 25–30 ani;
 *   - 0,75 puncte / an pentru anii din intervalul 30–35 ani;
 *   - 1,00 punct / an pentru fiecare an peste 35 de ani.
 */
export function puncteStabilitate(aniContributivi: number): number {
  const ani = Math.max(0, Number(aniContributivi));
  if (!Number.isFinite(ani) || ani <= 25) return 0;

  const transa1 = Math.min(5, Math.max(0, ani - 25));
  const transa2 = Math.min(5, Math.max(0, ani - 30));
  const transa3 = Math.max(0, ani - 35);

  return Number((transa1 * 0.5 + transa2 * 0.75 + transa3 * 1.0).toFixed(5));
}

export type RezultatPensieDinPuncte = {
  puncteContributive: number;
  puncteStabilitate: number;
  totalPuncte: number;
  vpr: number;
  net: RezultatPensieNeta;
};

/**
 * Calculează pensia brută și netă din totalul punctelor contributive + stagiul contributiv (ani).
 */
export function calculeazaPensieDinPuncte(input: {
  puncteContributive: number;
  aniContributivi: number;
  vpr?: number;
  includeStabilitate?: boolean;
}): RezultatPensieDinPuncte | null {
  const puncteContributive = Number(input.puncteContributive);
  const aniContributivi = Math.max(0, Number(input.aniContributivi));
  const vpr = Number(input.vpr ?? VPR_2026);

  if (!Number.isFinite(puncteContributive) || puncteContributive <= 0) return null;
  if (!Number.isFinite(vpr) || vpr <= 0) return null;

  const stabilitate = input.includeStabilitate === false ? 0 : puncteStabilitate(aniContributivi);
  const totalPuncte = Number((puncteContributive + stabilitate).toFixed(5));
  const pensieBruta = Math.round(totalPuncte * vpr);
  const net = calculeazaPensieNeta(pensieBruta);
  if (!net) return null;

  return {
    puncteContributive,
    puncteStabilitate: stabilitate,
    totalPuncte,
    vpr,
    net,
  };
}

export type RezultatPensieDinSalariu = {
  salariuBrut: number;
  aniContributivi: number;
  aniAsimilati: number;
  participaPilon2: boolean;
  castigMediuBrut: number;
  vpr: number;
  punctAnual: number;
  puncteContributive: number;
  puncteAsimilate: number;
  puncteStabilitate: number;
  totalPuncte: number;
  pensieBrutaCalculata: number;
  aplicaPensieMinima: boolean;
  subStagiuMinim: boolean;
  net: RezultatPensieNeta;
};

/**
 * Estimează pensia publică (brută și netă) din salariul brut lunar și anii de stagiu contributiv,
 * raportând salariul la câștigul salarial mediu brut (BASS 2026 = 9.192 lei) și aplicând
 * reducerea proporțională pentru Pilonul II (4,75% din 25% CAS = factor 0,81) plus punctele
 * de stabilitate peste 25 de ani și pragul pensiei minime garantate (1.281 lei la >= 15 ani).
 */
export function calculeazaPensieDinSalariu(input: {
  salariuBrut: number;
  aniContributivi: number;
  participaPilon2?: boolean;
  aniAsimilati?: number;
  castigMediuBrut?: number;
  vpr?: number;
}): RezultatPensieDinSalariu | null {
  const salariuBrut = Number(input.salariuBrut);
  const aniContributivi = Number(input.aniContributivi);
  const aniAsimilati = Math.max(0, Math.min(10, Number(input.aniAsimilati ?? 0)));
  const castigMediuBrut = Number(input.castigMediuBrut ?? CASTIG_MEDIU_BASS_2026);
  const vpr = Number(input.vpr ?? VPR_2026);
  const participaPilon2 = input.participaPilon2 ?? true;

  if (!Number.isFinite(salariuBrut) || salariuBrut < 500 || salariuBrut > 500_000) return null;
  if (!Number.isFinite(aniContributivi) || aniContributivi <= 0 || aniContributivi > 55) return null;
  if (!Number.isFinite(castigMediuBrut) || castigMediuBrut <= 0) return null;
  if (!Number.isFinite(vpr) || vpr <= 0) return null;

  const factorPilon1 = participaPilon2 ? (COTA_CAS_TOTALA - COTA_PILON_2_2026) / COTA_CAS_TOTALA : 1;
  const punctAnual = Number(((salariuBrut / castigMediuBrut) * factorPilon1).toFixed(5));
  const puncteContributive = Number((punctAnual * aniContributivi).toFixed(5));
  const puncteAsimilate = Number((aniAsimilati * PUNCT_AN_ASIMILAT).toFixed(5));
  const stabilitate = puncteStabilitate(aniContributivi);
  const totalPuncte = Number((puncteContributive + puncteAsimilate + stabilitate).toFixed(5));

  // Legea 360/2023 art. 83 alin. (2): fracțiunile de leu se întregesc la leu în favoarea pensionarului.
  const pensieBrutaCalculata = Math.max(1, Math.ceil(totalPuncte * vpr));
  const subStagiuMinim = aniContributivi < STAGIU_MINIM_PENSIE;
  const aplicaPensieMinima = !subStagiuMinim && pensieBrutaCalculata < PENSIE_MINIMA_2026;
  const pensieBrutaEfectiva = aplicaPensieMinima ? PENSIE_MINIMA_2026 : pensieBrutaCalculata;
  const net = calculeazaPensieNeta(pensieBrutaEfectiva);
  if (!net) return null;

  return {
    salariuBrut,
    aniContributivi,
    aniAsimilati,
    participaPilon2,
    castigMediuBrut,
    vpr,
    punctAnual,
    puncteContributive,
    puncteAsimilate,
    puncteStabilitate: stabilitate,
    totalPuncte,
    pensieBrutaCalculata,
    aplicaPensieMinima,
    subStagiuMinim,
    net,
  };
}

// ─── Anexa nr. 5 la Legea nr. 360/2023 (eșalonarea oficială pentru femei) ────
// Fiecare intrare descrie un interval de luni de naștere [deLa, panaLa] (inclusiv, format YYYYMM),
// cu vârsta standard (ani, luni) și formula stagiului complet. Extras direct din Monitorul Oficial
// nr. 1089 din 4 decembrie 2023 (legislatie.just.ro/Public/DetaliiDocument/276927).

type PragAnexa5 = readonly [deLaYm: number, varstaAni: number, varstaLuni: number, stagiuAni: number, stagiuLuni: number];

/** Tabel oficial condensat al pragurilor exacte din Anexa nr. 5 (femei născute din ian. 1960). */
const ANEXA_5_FEMEI: readonly PragAnexa5[] = [
  [196001, 61, 8, 31, 8],
  [196004, 61, 9, 31, 9],
  [196007, 61, 10, 31, 10],
  [196010, 61, 11, 31, 11],
  [196101, 62, 0, 32, 0],
  [196103, 62, 0, 32, 1],
  [196105, 62, 0, 32, 2],
  [196106, 62, 1, 32, 2],
  [196107, 62, 1, 32, 3],
  [196109, 62, 1, 32, 4],
  [196111, 62, 2, 32, 5],
  [196201, 62, 2, 32, 6],
  [196203, 62, 2, 32, 7],
  [196204, 62, 3, 32, 7],
  [196205, 62, 3, 32, 8],
  [196207, 62, 3, 32, 9],
  [196209, 62, 4, 32, 10],
  [196211, 62, 4, 32, 11],
  [196301, 62, 4, 33, 0],
  [196302, 62, 5, 33, 0],
  [196303, 62, 5, 33, 1],
  [196305, 62, 5, 33, 2],
  [196307, 62, 6, 33, 3],
  [196309, 62, 6, 33, 4],
  [196311, 62, 6, 33, 5],
  [196312, 62, 7, 33, 5],
  [196401, 62, 7, 33, 6],
  [196403, 62, 7, 33, 7],
  [196405, 62, 8, 33, 8],
  [196407, 62, 8, 33, 9],
  [196409, 62, 8, 33, 10],
  [196410, 62, 9, 33, 10],
  [196411, 62, 9, 33, 11],
  [196501, 62, 9, 34, 0],
  [196503, 62, 10, 34, 1],
  [196505, 62, 10, 34, 2],
  [196507, 62, 10, 34, 3],
  [196509, 62, 10, 34, 4],
  [196511, 62, 10, 34, 5],
  [196601, 62, 10, 34, 6],
  [196602, 62, 11, 34, 6],
  [196603, 62, 11, 34, 7],
  [196605, 62, 11, 34, 8],
  [196607, 62, 11, 34, 9],
  [196609, 62, 11, 34, 10],
  [196611, 62, 11, 34, 11],
  [196701, 63, 0, 35, 0],
  [196703, 63, 1, 35, 0],
  [196705, 63, 2, 35, 0],
  [196707, 63, 3, 35, 0],
  [196709, 63, 4, 35, 0],
  [196711, 63, 5, 35, 0],
  [196801, 63, 6, 35, 0],
  [196803, 63, 7, 35, 0],
  [196805, 63, 8, 35, 0],
  [196807, 63, 9, 35, 0],
  [196809, 63, 10, 35, 0],
  [196811, 63, 11, 35, 0],
  [196901, 64, 0, 35, 0],
  [196902, 64, 1, 35, 0],
  [196903, 64, 2, 35, 0],
  [196904, 64, 3, 35, 0],
  [196905, 64, 4, 35, 0],
  [196906, 64, 5, 35, 0],
  [196907, 64, 6, 35, 0],
  [196908, 64, 7, 35, 0],
  [196909, 64, 8, 35, 0],
  [196910, 64, 9, 35, 0],
  [196911, 64, 10, 35, 0],
  [196912, 64, 11, 35, 0],
  [197001, 65, 0, 35, 0],
];

export type SexPensie = "F" | "M";

export type RezultatVarstaPensionare = {
  sex: SexPensie;
  anNastere: number;
  lunaNastere: number;
  varstaStandardAni: number;
  varstaStandardLuni: number;
  reducereCopiiLuni: number;
  varstaEfectivaAni: number;
  varstaEfectivaLuni: number;
  anPensionare: number;
  lunaPensionare: number;
  stagiuCompletAni: number;
  stagiuCompletLuni: number;
  stagiuMinimAni: number;
};

/**
 * Calculează vârsta standard de pensionare și luna/anul pensionării conform Anexei nr. 5
 * la Legea nr. 360/2023 (cu opțiune de reducere pentru mame, art. 51).
 */
export function calculeazaVarstaPensionare(input: {
  sex: SexPensie;
  anNastere: number;
  lunaNastere: number;
  numarCopii?: number;
}): RezultatVarstaPensionare | null {
  const an = Math.round(Number(input.anNastere));
  const luna = Math.round(Number(input.lunaNastere));
  const copii = Math.max(0, Math.min(12, Math.round(Number(input.numarCopii ?? 0))));

  if (!Number.isFinite(an) || an < 1945 || an > 2010) return null;
  if (!Number.isFinite(luna) || luna < 1 || luna > 12) return null;

  let varstaAni = VARSTA_STANDARD_BARBATI_ANI;
  let varstaLuni = 0;
  let stagiuAni = STAGIU_COMPLET_BARBATI;
  let stagiuLuni = 0;

  if (input.sex === "F") {
    const ym = an * 100 + luna;
    if (ym < 196001) {
      varstaAni = 61;
      varstaLuni = 8;
      stagiuAni = 31;
      stagiuLuni = 8;
    } else {
      let gasit = ANEXA_5_FEMEI[0];
      for (const prag of ANEXA_5_FEMEI) {
        if (ym >= prag[0]) gasit = prag;
        else break;
      }
      [, varstaAni, varstaLuni, stagiuAni, stagiuLuni] = gasit;
    }
  }

  const reducereCopiiLuni =
    input.sex === "F" && copii > 0 ? Math.min(REDUCERE_MAXIMA_COPII_LUNI, copii * REDUCERE_LUNI_PER_COPIL) : 0;

  const totalLuniStandard = varstaAni * 12 + varstaLuni;
  const totalLuniEfective = totalLuniStandard - reducereCopiiLuni;
  const varstaEfectivaAni = Math.floor(totalLuniEfective / 12);
  const varstaEfectivaLuni = totalLuniEfective % 12;

  const totalLuniNastere = an * 12 + (luna - 1);
  const totalLuniPensionare = totalLuniNastere + totalLuniEfective;
  const anPensionare = Math.floor(totalLuniPensionare / 12);
  const lunaPensionare = (totalLuniPensionare % 12) + 1;

  return {
    sex: input.sex,
    anNastere: an,
    lunaNastere: luna,
    varstaStandardAni: varstaAni,
    varstaStandardLuni: varstaLuni,
    reducereCopiiLuni,
    varstaEfectivaAni,
    varstaEfectivaLuni,
    anPensionare,
    lunaPensionare,
    stagiuCompletAni: stagiuAni,
    stagiuCompletLuni: stagiuLuni,
    stagiuMinimAni: STAGIU_MINIM_PENSIE,
  };
}
