// src/lib/impozit-auto.ts
// Calculator impozit auto 2026–2027 (Codul fiscal, art. 470, cu modificările aduse prin
// Legea nr. 239/2025 și OUG nr. 78/2025): calcul pe grupe de 200 cmc (rotunjite în sus)
// în funcție de categoria vehiculului, capacitatea cilindrică și norma de poluare Euro,
// plus electric (40 lei/an), hibrid ≤ 50 g CO2/km (reducere locală până la 30%),
// regula ≤ 50 lei (plată integrală la 31 martie) și impozitul special ANAF de 0,9%
// pentru autoturisme peste 375.000 lei (Formular 216, art. 500¹ Cod fiscal).

export type TipVehicul = "autoturism" | "motocicleta" | "autobuz" | "autoutilitara" | "tractor";

export const TIPURI_VEHICUL: readonly { id: TipVehicul; label: string; suportaNormaEuro: boolean }[] = [
  { id: "autoturism", label: "Autoturism", suportaNormaEuro: true },
  { id: "motocicleta", label: "Motocicletă, triciclu, cvadriciclu", suportaNormaEuro: true },
  { id: "autobuz", label: "Autobuz, autocar, microbuz", suportaNormaEuro: true },
  { id: "autoutilitara", label: "Autoutilitară / marfă (≤ 12 tone)", suportaNormaEuro: true },
  { id: "tractor", label: "Tractor înmatriculat", suportaNormaEuro: false },
] as const;

export type NormaPoluare = "euro0_3" | "euro4" | "euro5" | "euro6" | "hibrid_peste50" | "hibrid_sub50" | "electric";

export const NORME_POLUARE: readonly { id: NormaPoluare; label: string; scurt: string }[] = [
  { id: "euro6", label: "Euro 6", scurt: "Euro 6" },
  { id: "euro5", label: "Euro 5", scurt: "Euro 5" },
  { id: "euro4", label: "Euro 4", scurt: "Euro 4" },
  { id: "euro0_3", label: "Non-Euro / Euro 0–3", scurt: "Euro 0–3" },
  { id: "hibrid_peste50", label: "Hibrid (CO₂ > 50 g/km)", scurt: "Hibrid >50g" },
  { id: "hibrid_sub50", label: "Hibrid plug-in (CO₂ ≤ 50 g/km)", scurt: "Hibrid ≤50g" },
  { id: "electric", label: "100% Electric", scurt: "Electric" },
] as const;

export const IMPOZIT_ELECTRIC_AN = 40;
export const TARIF_TRACTOR_200_CMC = 18;
export const PRAG_PLATA_INTEGRALA_LEI = 50;

/** Impozit special ANAF pentru autoturisme cu valoare de achiziție > 375.000 lei (Legea 239/2025, din 2026). */
export const PRAG_TAXA_LUX_AUTO = 375_000;
export const COTA_TAXA_LUX_AUTO = 0.009; // 0,9% din 1 ianuarie 2026 (majorată de la 0,3%)

type ColoanaTarif = "euro0_3" | "euro4" | "euro5" | "euro6" | "hibrid";

export type TransaCilindree = {
  id: string;
  label: string;
  maxCmc: number;
  tarife: Record<ColoanaTarif, number>;
};

/**
 * Tabelul oficial cu tarifele minime pentru autoturisme (lei / 200 cmc sau fracțiune),
 * Codul fiscal art. 470 alin. (2), modificat prin Legea nr. 239/2025.
 */
export const TRANSE_IMPOZIT_AUTO: readonly TransaCilindree[] = [
  {
    id: "pana_1600",
    label: "Până la 1.600 cmc",
    maxCmc: 1600,
    tarife: { euro0_3: 19.5, euro4: 18.8, euro5: 17.6, euro6: 16.5, hibrid: 16.2 },
  },
  {
    id: "1601_2000",
    label: "1.601 – 2.000 cmc",
    maxCmc: 2000,
    tarife: { euro0_3: 29.7, euro4: 28.5, euro5: 26.7, euro6: 25.1, hibrid: 24.6 },
  },
  {
    id: "2001_2600",
    label: "2.001 – 2.600 cmc",
    maxCmc: 2600,
    tarife: { euro0_3: 92.2, euro4: 88.6, euro5: 82.8, euro6: 77.8, hibrid: 76.3 },
  },
  {
    id: "2601_3000",
    label: "2.601 – 3.000 cmc",
    maxCmc: 3000,
    tarife: { euro0_3: 182.9, euro4: 172.8, euro5: 154.1, euro6: 151.2, hibrid: 149.8 },
  },
  {
    id: "peste_3000",
    label: "Peste 3.000 cmc",
    maxCmc: Infinity,
    tarife: { euro0_3: 319.0, euro4: 297.3, euro5: 294.4, euro6: 290.0, hibrid: 275.5 },
  },
] as const;

/** Celelalte categorii de vehicule din art. 470 alin. (2) — lei / 200 cmc. */
export const TARIFE_ALTE_VEHICULE: Record<"moto_peste_1600" | "autobuz" | "autoutilitara", TransaCilindree> = {
  moto_peste_1600: {
    id: "moto_peste_1600",
    label: "Motociclete / tricicluri peste 1.600 cmc",
    maxCmc: Infinity,
    tarife: { euro0_3: 22.1, euro4: 21.3, euro5: 19.9, euro6: 18.7, hibrid: 18.4 },
  },
  autobuz: {
    id: "autobuz",
    label: "Autobuze, autocare, microbuze",
    maxCmc: Infinity,
    tarife: { euro0_3: 31.2, euro4: 30.0, euro5: 28.1, euro6: 26.4, hibrid: 25.9 },
  },
  autoutilitara: {
    id: "autoutilitara",
    label: "Autoutilitare / alte vehicule ≤ 12 tone",
    maxCmc: Infinity,
    tarife: { euro0_3: 39.0, euro4: 37.5, euro5: 35.1, euro6: 33.0, hibrid: 32.4 },
  },
};

export type IntrareImpozitAuto = {
  /** Tipul mijlocului de transport (implicit autoturism). */
  tipVehicul?: TipVehicul;
  /** Capacitate cilindrică în cmc (ignorată pentru 100% electric). */
  cilindreeCmc: number;
  norma: NormaPoluare;
  /** Cotă adițională stabilită de consiliul local (0..100%). */
  cotaAditionalaProcent?: number;
  /** Reducere aprobată de consiliul local pentru hibride cu emisii <= 50 g CO2/km (0..30%, implicit 30%). */
  reducereHibridProcent?: number;
  /** Bonificație pentru plata integrală până la 31 martie (0..10%, implicit 10%). */
  bonificatieProcent?: number;
  /** Valoare de achiziție opțională (lei) pentru calculul impozitului special ANAF (> 375.000 lei). */
  valoareAchizitieLei?: number;
};

export type RezultatImpozitAuto = {
  tipVehicul: TipVehicul;
  norma: NormaPoluare;
  cilindreeCmc: number;
  grupe200: number;
  tarifPerGrupa: number;
  transaLabel: string;
  impozitBaza: number;
  reducereHibridLei: number;
  majorareLocalaLei: number;
  impozitAnual: number;
  bonificatieLei: number;
  impozitCuBonificatie: number;
  rataSemestriala: number;
  /** Sub 50 lei inclusiv, impozitul se plătește integral până la 31 martie (art. 472 alin. 2). */
  plataIntegralaObligatorie: boolean;
  /** Impozit special ANAF (0,9% pe diferența peste 375.000 lei, Formular 216, doar autoturisme). */
  taxaLuxLei: number;
};

export function calculeazaImpozitAuto(input: IntrareImpozitAuto): RezultatImpozitAuto | null {
  const tipVehicul: TipVehicul = input.tipVehicul ?? "autoturism";
  const cotaAditionala = Math.min(100, Math.max(0, Number(input.cotaAditionalaProcent ?? 0)));
  const bonificatieProcent = Math.min(10, Math.max(0, Number(input.bonificatieProcent ?? 10)));
  const reducereHibridProcent = Math.min(30, Math.max(0, Number(input.reducereHibridProcent ?? 30)));
  const valoareAchizitie = Math.max(0, Number(input.valoareAchizitieLei ?? 0));
  const taxaLuxLei =
    tipVehicul === "autoturism" && valoareAchizitie > PRAG_TAXA_LUX_AUTO
      ? Math.round((valoareAchizitie - PRAG_TAXA_LUX_AUTO) * COTA_TAXA_LUX_AUTO)
      : 0;

  if (tipVehicul !== "tractor" && input.norma === "electric") {
    const impozitBaza = IMPOZIT_ELECTRIC_AN;
    const majorareLocalaLei = Math.round(impozitBaza * (cotaAditionala / 100));
    const impozitAnual = impozitBaza + majorareLocalaLei;
    const bonificatieLei = Math.round(impozitAnual * (bonificatieProcent / 100));
    const impozitCuBonificatie = impozitAnual - bonificatieLei;
    const plataIntegralaObligatorie = impozitAnual <= PRAG_PLATA_INTEGRALA_LEI;
    return {
      tipVehicul,
      norma: "electric",
      cilindreeCmc: 0,
      grupe200: 0,
      tarifPerGrupa: 0,
      transaLabel: "Autovehicul 100% electric",
      impozitBaza,
      reducereHibridLei: 0,
      majorareLocalaLei,
      impozitAnual,
      bonificatieLei,
      impozitCuBonificatie,
      rataSemestriala: plataIntegralaObligatorie ? impozitAnual : Math.round(impozitAnual / 2),
      plataIntegralaObligatorie,
      taxaLuxLei,
    };
  }

  const cmc = Math.round(Number(input.cilindreeCmc));
  if (!Number.isFinite(cmc) || cmc < 50 || cmc > 15000) return null;

  const grupe200 = Math.ceil(cmc / 200);
  const coloana: ColoanaTarif =
    input.norma === "hibrid_peste50" || input.norma === "hibrid_sub50" ? "hibrid" : input.norma === "electric" ? "euro6" : input.norma;

  let tarifPerGrupa: number;
  let transaLabel: string;

  if (tipVehicul === "tractor") {
    tarifPerGrupa = TARIF_TRACTOR_200_CMC;
    transaLabel = "Tractor înmatriculat (art. 470 alin. 2²)";
  } else if (tipVehicul === "motocicleta") {
    const transa = cmc <= 1600 ? TRANSE_IMPOZIT_AUTO[0] : TARIFE_ALTE_VEHICULE.moto_peste_1600;
    tarifPerGrupa = transa.tarife[coloana];
    transaLabel = cmc <= 1600 ? "Motociclete / tricicluri până la 1.600 cmc" : transa.label;
  } else if (tipVehicul === "autobuz") {
    tarifPerGrupa = TARIFE_ALTE_VEHICULE.autobuz.tarife[coloana];
    transaLabel = TARIFE_ALTE_VEHICULE.autobuz.label;
  } else if (tipVehicul === "autoutilitara") {
    tarifPerGrupa = TARIFE_ALTE_VEHICULE.autoutilitara.tarife[coloana];
    transaLabel = TARIFE_ALTE_VEHICULE.autoutilitara.label;
  } else {
    const transa =
      TRANSE_IMPOZIT_AUTO.find((t) => cmc <= t.maxCmc) ?? TRANSE_IMPOZIT_AUTO[TRANSE_IMPOZIT_AUTO.length - 1];
    tarifPerGrupa = transa.tarife[coloana];
    transaLabel = transa.label;
  }

  const impozitBaza = Math.round(grupe200 * tarifPerGrupa);
  const reducereHibridLei =
    tipVehicul !== "tractor" && input.norma === "hibrid_sub50"
      ? Math.round(impozitBaza * (reducereHibridProcent / 100))
      : 0;
  const dupaHibrid = impozitBaza - reducereHibridLei;
  const majorareLocalaLei = Math.round(dupaHibrid * (cotaAditionala / 100));
  const impozitAnual = dupaHibrid + majorareLocalaLei;
  const bonificatieLei = Math.round(impozitAnual * (bonificatieProcent / 100));
  const impozitCuBonificatie = impozitAnual - bonificatieLei;
  const plataIntegralaObligatorie = impozitAnual <= PRAG_PLATA_INTEGRALA_LEI;

  return {
    tipVehicul,
    norma: tipVehicul === "tractor" ? "euro0_3" : input.norma,
    cilindreeCmc: cmc,
    grupe200,
    tarifPerGrupa,
    transaLabel,
    impozitBaza,
    reducereHibridLei,
    majorareLocalaLei,
    impozitAnual,
    bonificatieLei,
    impozitCuBonificatie,
    rataSemestriala: plataIntegralaObligatorie ? impozitAnual : Math.round(impozitAnual / 2),
    plataIntegralaObligatorie,
    taxaLuxLei,
  };
}
