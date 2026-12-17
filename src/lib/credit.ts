// src/lib/credit.ts
// Motor de calcul pentru credite bancare în România (ipotecar / nevoi personale):
//   - rate egale (anuități constante) și rate descrescătoare (principal egal);
//   - comision lunar opțional de administrare;
//   - simulare rambursare anticipată cu reducerea perioadei;
//   - capacitate maximă de împrumut conform gradului maxim de îndatorare BNR
//     (Regulamentul BNR nr. 17/2012: 40% standard, 45% prima locuință).

export const GRAD_INDATORARE_STANDARD = 0.4;
export const GRAD_INDATORARE_PRIMA_LOCUINTA = 0.45;
/** Cota uzuală aplicată de bănci din limita aprobată a cardurilor de credit / overdraft. */
export const COTA_CARD_CREDIT_LUNAR = 0.03;

export type TipRambursare = "egale" | "descrescatoare";

export type IntrareCredit = {
  /** Suma împrumutată (lei sau EUR). */
  suma: number;
  /** Dobândă anuală nominală în procente (ex: 7.5 pentru 7,5%). */
  dobandaAnuala: number;
  /** Durata creditului în luni (1..420). */
  luni: number;
  tipRambursare: TipRambursare;
  /** Comision lunar fix de administrare (opțional). */
  comisionLunar?: number;
  /** Sumă suplimentară achitată lunar (rambursare anticipată recurentă, opțional). */
  rambursareAnticipataLunara?: number;
};

export type RandScadentarAnual = {
  an: number;
  principalAn: number;
  dobandaAn: number;
  comisioaneAn: number;
  rataMedieLunara: number;
  soldFinal: number;
};

export type RezultatCredit = {
  suma: number;
  luniInitiale: number;
  luniEfective: number;
  luniEconomisite: number;
  tipRambursare: TipRambursare;
  /** Pentru rate egale: rata lunară; pentru descrescătoare: prima rată (cea mai mare). */
  primaRata: number;
  /** Ultima rată (fără eventuala trunchiere a ultimei plăți anticipate). */
  ultimaRata: number;
  dobandaTotala: number;
  comisioaneTotale: number;
  totalDePlata: number;
  /** Dobândă economisită prin rambursarea anticipată lunară (0 fără anticipată). */
  dobandaEconomisita: number;
  /** Raportul cost total (dobândă + comisioane) / sumă împrumutată (%). */
  costProcentDinSuma: number;
  scadentarAnual: RandScadentarAnual[];
};

/** Calculează anuitatea lunară pură (fără comisioane). */
export function rataAnuitate(suma: number, dobandaAnuala: number, luni: number): number {
  if (luni <= 0 || suma <= 0) return 0;
  const r = dobandaAnuala / 100 / 12;
  if (r === 0) return suma / luni;
  const factor = Math.pow(1 + r, luni);
  return (suma * r * factor) / (factor - 1);
}

function simuleazaCredit(
  suma: number,
  dobandaAnuala: number,
  luni: number,
  tip: TipRambursare,
  comisionLunar: number,
  extraLunar: number,
) {
  const r = dobandaAnuala / 100 / 12;
  const anuitate = rataAnuitate(suma, dobandaAnuala, luni);
  const principalFix = suma / luni;

  let sold = suma;
  let dobandaTotala = 0;
  let comisioaneTotale = 0;
  let primaRata = 0;
  let ultimaRata = 0;
  let luniEfective = 0;

  const scadentarAnual: RandScadentarAnual[] = [];
  let anPrincipal = 0;
  let anDobanda = 0;
  let anComision = 0;
  let anLuni = 0;

  for (let m = 1; m <= luni && sold > 0.01; m++) {
    const dobandaLuna = sold * r;
    let principalDeBaza = tip === "egale" ? anuitate - dobandaLuna : principalFix;
    if (principalDeBaza > sold) principalDeBaza = sold;

    const rataDeBaza = principalDeBaza + dobandaLuna + comisionLunar;
    if (m === 1) primaRata = rataDeBaza;

    const ramasDupaBaza = sold - principalDeBaza;
    const extraEfectiv = extraLunar > 0 ? Math.min(ramasDupaBaza, extraLunar) : 0;
    const principalTotal = principalDeBaza + extraEfectiv;

    sold = Math.max(0, sold - principalTotal);
    dobandaTotala += dobandaLuna;
    comisioaneTotale += comisionLunar;
    ultimaRata = rataDeBaza;
    luniEfective = m;

    anPrincipal += principalTotal;
    anDobanda += dobandaLuna;
    anComision += comisionLunar;
    anLuni += 1;

    if (m % 12 === 0 || sold <= 0.01 || m === luni) {
      scadentarAnual.push({
        an: Math.ceil(m / 12),
        principalAn: Math.round(anPrincipal),
        dobandaAn: Math.round(anDobanda),
        comisioaneAn: Math.round(anComision),
        rataMedieLunara: Math.round((anPrincipal + anDobanda + anComision) / Math.max(1, anLuni)),
        soldFinal: Math.round(sold),
      });
      anPrincipal = 0;
      anDobanda = 0;
      anComision = 0;
      anLuni = 0;
    }
  }

  return {
    luniEfective,
    primaRata,
    ultimaRata,
    dobandaTotala,
    comisioaneTotale,
    totalDePlata: suma + dobandaTotala + comisioaneTotale,
    scadentarAnual,
  };
}

export function calculeazaCredit(input: IntrareCredit): RezultatCredit | null {
  const suma = Number(input.suma);
  const dobanda = Number(input.dobandaAnuala);
  const luni = Math.round(Number(input.luni));
  const comision = Math.max(0, Number(input.comisionLunar ?? 0));
  const extra = Math.max(0, Number(input.rambursareAnticipataLunara ?? 0));

  if (!Number.isFinite(suma) || suma <= 0) return null;
  if (!Number.isFinite(dobanda) || dobanda < 0 || dobanda > 50) return null;
  if (!Number.isFinite(luni) || luni < 1 || luni > 420) return null;

  const faraExtra = simuleazaCredit(suma, dobanda, luni, input.tipRambursare, comision, 0);
  const final = extra > 0 ? simuleazaCredit(suma, dobanda, luni, input.tipRambursare, comision, extra) : faraExtra;

  const dobandaEconomisita = Math.max(0, Math.round(faraExtra.dobandaTotala - final.dobandaTotala));
  const costTotal = final.dobandaTotala + final.comisioaneTotale;

  return {
    suma: Math.round(suma),
    luniInitiale: luni,
    luniEfective: final.luniEfective,
    luniEconomisite: Math.max(0, luni - final.luniEfective),
    tipRambursare: input.tipRambursare,
    primaRata: Math.round(final.primaRata),
    ultimaRata: Math.round(final.ultimaRata),
    dobandaTotala: Math.round(final.dobandaTotala),
    comisioaneTotale: Math.round(final.comisioaneTotale),
    totalDePlata: Math.round(final.totalDePlata),
    dobandaEconomisita,
    costProcentDinSuma: Number(((costTotal / suma) * 100).toFixed(1)),
    scadentarAnual: final.scadentarAnual,
  };
}

export type IntrareEligibilitate = {
  venitNetLunar: number;
  rateExistente?: number;
  limitaCarduriCredit?: number;
  primaLocuinta: boolean;
  dobandaAnuala: number;
  luni: number;
};

export type RezultatEligibilitate = {
  gradMaximProcent: number;
  plafonTotalRate: number;
  obligatiiExistente: number;
  rataMaximaNoua: number;
  sumaMaximaCredit: number;
  dobandaEstimata: number;
};

/**
 * Calculează suma maximă orientativă de credit în funcție de salariul net și gradul de
 * îndatorare BNR (40% standard, 45% prima locuință).
 */
export function calculeazaEligibilitateCredit(input: IntrareEligibilitate): RezultatEligibilitate | null {
  const venit = Number(input.venitNetLunar);
  const rateExistente = Math.max(0, Number(input.rateExistente ?? 0));
  const limitaCarduri = Math.max(0, Number(input.limitaCarduriCredit ?? 0));
  const dobanda = Number(input.dobandaAnuala);
  const luni = Math.round(Number(input.luni));

  if (!Number.isFinite(venit) || venit <= 0) return null;
  if (!Number.isFinite(dobanda) || dobanda < 0 || dobanda > 50) return null;
  if (!Number.isFinite(luni) || luni < 1 || luni > 420) return null;

  const grad = input.primaLocuinta ? GRAD_INDATORARE_PRIMA_LOCUINTA : GRAD_INDATORARE_STANDARD;
  const plafonTotalRate = Math.floor(venit * grad);
  const obligatiiExistente = Math.round(rateExistente + limitaCarduri * COTA_CARD_CREDIT_LUNAR);
  const rataMaximaNoua = Math.max(0, plafonTotalRate - obligatiiExistente);

  const r = dobanda / 100 / 12;
  let sumaMaximaCredit = 0;
  if (rataMaximaNoua > 0) {
    if (r === 0) {
      sumaMaximaCredit = Math.floor(rataMaximaNoua * luni);
    } else {
      const factor = Math.pow(1 + r, luni);
      sumaMaximaCredit = Math.floor((rataMaximaNoua * (factor - 1)) / (r * factor));
    }
  }

  const dobandaEstimata = Math.max(0, Math.round(rataMaximaNoua * luni - sumaMaximaCredit));

  return {
    gradMaximProcent: Math.round(grad * 100),
    plafonTotalRate,
    obligatiiExistente,
    rataMaximaNoua,
    sumaMaximaCredit,
    dobandaEstimata,
  };
}
