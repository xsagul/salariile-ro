import assert from "node:assert/strict";
import { IMPOZIT_ELECTRIC_AN, TRANSE_IMPOZIT_AUTO, calculeazaImpozitAuto } from "../src/lib/impozit-auto";

// 1. Electric: 40 lei/an fix, cu 10% bonificație = 36 lei
const el = calculeazaImpozitAuto({ cilindreeCmc: 0, norma: "electric" });
assert.ok(el);
assert.equal(el.impozitBaza, IMPOZIT_ELECTRIC_AN);
assert.equal(el.impozitAnual, 40);
assert.equal(el.bonificatieLei, 4);
assert.equal(el.impozitCuBonificatie, 36);

// 2. 1.598 cmc = ceil(1598/200) = 8 grupe × 16.5 (Euro 6) = 132 lei
const e6_1600 = calculeazaImpozitAuto({ cilindreeCmc: 1598, norma: "euro6" });
assert.ok(e6_1600);
assert.equal(e6_1600.grupe200, 8);
assert.equal(e6_1600.tarifPerGrupa, 16.5);
assert.equal(e6_1600.impozitAnual, 132);
assert.equal(e6_1600.bonificatieLei, 13);
assert.equal(e6_1600.impozitCuBonificatie, 119);

// 3. 1.968 cmc = 10 grupe × 25.1 (Euro 6) = 251 lei vs Euro 0-3 (10 × 29.7 = 297 lei)
const e6_2000 = calculeazaImpozitAuto({ cilindreeCmc: 1968, norma: "euro6" });
const e3_2000 = calculeazaImpozitAuto({ cilindreeCmc: 1968, norma: "euro0_3" });
assert.ok(e6_2000 && e3_2000);
assert.equal(e6_2000.grupe200, 10);
assert.equal(e6_2000.impozitAnual, 251);
assert.equal(e3_2000.impozitAnual, 297);

// 4. 2.993 cmc = 15 grupe × 151.2 (Euro 6) = 2.268 lei
const e6_3000 = calculeazaImpozitAuto({ cilindreeCmc: 2993, norma: "euro6" });
assert.ok(e6_3000);
assert.equal(e6_3000.grupe200, 15);
assert.equal(e6_3000.impozitAnual, 2268);

// 5. Peste 3.000 cmc: 3.200 cmc = 16 grupe × 319 (Euro 0-3) = 5.104 lei
const e3_3200 = calculeazaImpozitAuto({ cilindreeCmc: 3200, norma: "euro0_3" });
assert.ok(e3_3200);
assert.equal(e3_3200.grupe200, 16);
assert.equal(e3_3200.impozitAnual, 5104);

// 6. Hibrid plug-in (<=50g) cu reducere locală 30% și majorare locală 20%
const phev = calculeazaImpozitAuto({
  cilindreeCmc: 2000,
  norma: "hibrid_sub50",
  reducereHibridProcent: 30,
  cotaAditionalaProcent: 20,
  bonificatieProcent: 10,
});
assert.ok(phev);
// 10 × 24.6 = 246; -30% (74) = 172; +20% (34) = 206
assert.equal(phev.impozitBaza, 246);
assert.equal(phev.reducereHibridLei, 74);
assert.equal(phev.majorareLocalaLei, 34);
assert.equal(phev.impozitAnual, 206);

// 7. Valori invalide
assert.equal(calculeazaImpozitAuto({ cilindreeCmc: 0, norma: "euro6" }), null);
assert.equal(calculeazaImpozitAuto({ cilindreeCmc: -500, norma: "euro5" }), null);
assert.equal(TRANSE_IMPOZIT_AUTO.length, 5);

console.log("✓ Calculator impozit auto: toate testele au trecut");
