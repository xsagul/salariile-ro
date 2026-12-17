import assert from "node:assert/strict";
import { calculeazaCredit, calculeazaEligibilitateCredit, rataAnuitate } from "../src/lib/credit";

// 1. Dobândă 0%: 120.000 lei pe 120 luni = 1.000 lei/lună exact
assert.equal(rataAnuitate(120_000, 0, 120), 1_000);
const zero = calculeazaCredit({ suma: 120_000, dobandaAnuala: 0, luni: 120, tipRambursare: "egale" });
assert.ok(zero);
assert.equal(zero.primaRata, 1_000);
assert.equal(zero.dobandaTotala, 0);
assert.equal(zero.totalDePlata, 120_000);
assert.equal(zero.scadentarAnual.length, 10);

// 2. Credit ipotecar clasic: 350.000 lei, 25 ani (300 luni), 6.5% dobândă
const egale = calculeazaCredit({ suma: 350_000, dobandaAnuala: 6.5, luni: 300, tipRambursare: "egale" });
const descr = calculeazaCredit({ suma: 350_000, dobandaAnuala: 6.5, luni: 300, tipRambursare: "descrescatoare" });
assert.ok(egale && descr);
// Anuitate teoretică: ~2.363 lei/lună
assert.ok(egale.primaRata >= 2360 && egale.primaRata <= 2366, `Rata neașteptată: ${egale.primaRata}`);
assert.ok(descr.primaRata > egale.primaRata, "La descrescătoare prima rată e mai mare decât la egale");
assert.ok(descr.ultimaRata < egale.primaRata, "La descrescătoare ultima rată e mai mică");
assert.ok(descr.dobandaTotala < egale.dobandaTotala, "La descrescătoare dobânda totală e mai mică");
assert.equal(egale.scadentarAnual.at(-1)?.soldFinal, 0);
assert.equal(descr.scadentarAnual.at(-1)?.soldFinal, 0);

// 3. Rambursarea anticipată lunară reduce perioada și economisește dobândă
const ant = calculeazaCredit({
  suma: 350_000,
  dobandaAnuala: 6.5,
  luni: 300,
  tipRambursare: "egale",
  rambursareAnticipataLunara: 500,
});
assert.ok(ant);
assert.ok(ant.luniEconomisite > 70, `Ar trebui economisite >70 luni, obținut ${ant.luniEconomisite}`);
assert.ok(ant.dobandaEconomisita > 90_000, `Ar trebui economisită dobândă semnificativă, obținut ${ant.dobandaEconomisita}`);
assert.equal(ant.luniEfective + ant.luniEconomisite, 300);

// 4. Eligibilitate BNR: 40% standard vs 45% prima locuință + 3% card credit
const eligStd = calculeazaEligibilitateCredit({
  venitNetLunar: 10_000,
  rateExistente: 500,
  limitaCarduriCredit: 10_000, // 3% = 300 lei
  primaLocuinta: false,
  dobandaAnuala: 6.5,
  luni: 300,
});
assert.ok(eligStd);
assert.equal(eligStd.gradMaximProcent, 40);
assert.equal(eligStd.plafonTotalRate, 4_000);
assert.equal(eligStd.obligatiiExistente, 800);
assert.equal(eligStd.rataMaximaNoua, 3_200);
assert.ok(eligStd.sumaMaximaCredit > 470_000 && eligStd.sumaMaximaCredit < 476_000);

const eligPrima = calculeazaEligibilitateCredit({
  venitNetLunar: 10_000,
  primaLocuinta: true,
  dobandaAnuala: 6.5,
  luni: 300,
});
assert.ok(eligPrima);
assert.equal(eligPrima.gradMaximProcent, 45);
assert.equal(eligPrima.rataMaximaNoua, 4_500);
assert.ok(eligPrima.sumaMaximaCredit > eligStd.sumaMaximaCredit);

// 5. Cazuri invalide
assert.equal(calculeazaCredit({ suma: 0, dobandaAnuala: 7, luni: 60, tipRambursare: "egale" }), null);
assert.equal(calculeazaCredit({ suma: 100_000, dobandaAnuala: 7, luni: 0, tipRambursare: "egale" }), null);

console.log("✓ Calculator credit și eligibilitate BNR: toate testele au trecut");
