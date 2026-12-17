// src/lib/dividende.ts
// Calcul impozit pe dividende și CASS (Codul fiscal, art. 97 alin. (7), art. 155, art. 170,
// cu modificările aduse prin Legea nr. 141/2025 și OUG nr. 89/2025).
//
// Reguli 2026:
//   - Impozit dividende: 16% (pentru dividende distribuite din 1 ianuarie 2026);
//   - CASS dividende: 10% aplicat la plafonul de 6, 12 sau 24 salarii minime brute
//     de la 1 ianuarie al anului de venit (4.050 lei în 2026), raportat la dividendele
//     NETE încasate cumulate cu alte venituri extrasalariale (art. 170 alin. (4) lit. d));
//   - SRL micro: 1% pe venituri (plafon 100.000 EUR, cu salariat obligatoriu);
//   - SRL profit: 16% pe profitul impozabil.

export const COTA_IMPOZIT_DIVIDENDE = 0.16;
export const COTA_CASS_DIVIDENDE = 0.1;
export const COTA_SRL_MICRO = 0.01;
export const COTA_SRL_PROFIT = 0.16;

/** Salariul minim de la 1 ianuarie 2026 (art. 135^1 alin. (3) Cod fiscal). */
export const SALARIU_MINIM_PLAFOANE_2026 = 4_050;

export const PLAFON_CASS_6 = 6 * SALARIU_MINIM_PLAFOANE_2026;   // 24.300 lei
export const PLAFON_CASS_12 = 12 * SALARIU_MINIM_PLAFOANE_2026; // 48.600 lei
export const PLAFON_CASS_24 = 24 * SALARIU_MINIM_PLAFOANE_2026; // 97.200 lei

export const CASS_TRAPA_6 = Math.round(PLAFON_CASS_6 * COTA_CASS_DIVIDENDE);   // 2.430 lei
export const CASS_TRAPA_12 = Math.round(PLAFON_CASS_12 * COTA_CASS_DIVIDENDE); // 4.860 lei
export const CASS_TRAPA_24 = Math.round(PLAFON_CASS_24 * COTA_CASS_DIVIDENDE); // 9.720 lei

export type PragCass = 0 | 6 | 12 | 24;

export type RezultatDividende = {
  dividendBrut: number;
  impozitDividende: number;
  dividendDupaImpozit: number;
  alteVenituriCumulate: number;
  bazaVerificareCass: number;
  pragCass: PragCass;
  cassTotal: number;
  /** Diferența de CASS declanșată de aceste dividende față de ce s-ar datora doar pe alte venituri. */
  cassSuplimentar: number;
  ramasInMana: number;
  totalTaxe: number;
  rataEfectivaProcent: number;
  /** Câți lei net mai poți încasa fără să treci la pragul următor de CASS (null dacă ești deja la 24). */
  marjaPanaLaUrmatorulPrag: number | null;
  urmatorulPrag: PragCass | null;
};

export function determinaPragCass(venitNetCumulat: number): { prag: PragCass; cass: number } {
  if (venitNetCumulat < PLAFON_CASS_6) return { prag: 0, cass: 0 };
  if (venitNetCumulat < PLAFON_CASS_12) return { prag: 6, cass: CASS_TRAPA_6 };
  if (venitNetCumulat < PLAFON_CASS_24) return { prag: 12, cass: CASS_TRAPA_12 };
  return { prag: 24, cass: CASS_TRAPA_24 };
}

/**
 * Calculează impozitul de 16%, CASS pe praguri și suma rămasă în mână pentru un dividend brut.
 */
export function calculeazaDividende(
  dividendBrutInitial: number,
  optiuni: { alteVenituriNeteExtrasalariale?: number } = {},
): RezultatDividende | null {
  const dividendBrut = Math.round(Number(dividendBrutInitial));
  if (!Number.isFinite(dividendBrut) || dividendBrut <= 0) return null;

  const alteVenituri = Math.max(0, Math.round(Number(optiuni.alteVenituriNeteExtrasalariale ?? 0)));
  const impozitDividende = Math.round(dividendBrut * COTA_IMPOZIT_DIVIDENDE);
  const dividendDupaImpozit = dividendBrut - impozitDividende;
  const bazaVerificareCass = dividendDupaImpozit + alteVenituri;

  const { prag: pragCass, cass: cassTotal } = determinaPragCass(bazaVerificareCass);
  const { cass: cassFaraDividende } = determinaPragCass(alteVenituri);
  const cassSuplimentar = Math.max(0, cassTotal - cassFaraDividende);

  const ramasInMana = dividendDupaImpozit - cassSuplimentar;
  const totalTaxe = impozitDividende + cassSuplimentar;
  const rataEfectivaProcent = Number(((totalTaxe / dividendBrut) * 100).toFixed(2));

  let marjaPanaLaUrmatorulPrag: number | null = null;
  let urmatorulPrag: PragCass | null = null;
  if (pragCass === 0) {
    marjaPanaLaUrmatorulPrag = PLAFON_CASS_6 - bazaVerificareCass;
    urmatorulPrag = 6;
  } else if (pragCass === 6) {
    marjaPanaLaUrmatorulPrag = PLAFON_CASS_12 - bazaVerificareCass;
    urmatorulPrag = 12;
  } else if (pragCass === 12) {
    marjaPanaLaUrmatorulPrag = PLAFON_CASS_24 - bazaVerificareCass;
    urmatorulPrag = 24;
  }

  return {
    dividendBrut,
    impozitDividende,
    dividendDupaImpozit,
    alteVenituriCumulate: alteVenituri,
    bazaVerificareCass,
    pragCass,
    cassTotal,
    cassSuplimentar,
    ramasInMana,
    totalTaxe,
    rataEfectivaProcent,
    marjaPanaLaUrmatorulPrag,
    urmatorulPrag,
  };
}

export type RegimSrlDividende = "micro" | "profit";

export type RezultatSrlLaMana = {
  regim: RegimSrlDividende;
  venituri: number;
  cheltuieli: number;
  impozitFirma: number;
  profitDistribuibil: number;
  dividende: RezultatDividende;
  totalTaxeFirmaSiAsociat: number;
  ramasInMana: number;
  rataTotalaProcent: number;
};

/**
 * Calculează lanțul complet SRL -> impozit firmă (micro 1% sau profit 16%) -> dividend brut ->
 * impozit dividende 16% -> CASS asociat -> bani rămași în mână.
 */
export function calculeazaSrlDividende(input: {
  venituri: number;
  cheltuieli: number;
  regim: RegimSrlDividende;
  alteVenituriNeteExtrasalariale?: number;
}): RezultatSrlLaMana | null {
  const venituri = Math.round(Number(input.venituri));
  const cheltuieli = Math.max(0, Math.round(Number(input.cheltuieli)));
  if (!Number.isFinite(venituri) || venituri <= 0) return null;

  const profitInainteDeImpozit = Math.max(0, venituri - cheltuieli);
  const impozitFirma =
    input.regim === "micro"
      ? Math.round(venituri * COTA_SRL_MICRO)
      : Math.round(profitInainteDeImpozit * COTA_SRL_PROFIT);

  const profitDistribuibil = Math.max(0, venituri - cheltuieli - impozitFirma);
  if (profitDistribuibil <= 0) return null;

  const dividende = calculeazaDividende(profitDistribuibil, {
    alteVenituriNeteExtrasalariale: input.alteVenituriNeteExtrasalariale,
  });
  if (!dividende) return null;

  const totalTaxeFirmaSiAsociat = impozitFirma + dividende.totalTaxe;
  const ramasInMana = dividende.ramasInMana;
  const rataTotalaProcent = Number(((totalTaxeFirmaSiAsociat / Math.max(1, profitInainteDeImpozit)) * 100).toFixed(2));

  return {
    regim: input.regim,
    venituri,
    cheltuieli,
    impozitFirma,
    profitDistribuibil,
    dividende,
    totalTaxeFirmaSiAsociat,
    ramasInMana,
    rataTotalaProcent,
  };
}
