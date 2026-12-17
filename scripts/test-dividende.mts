import assert from "node:assert/strict";
import {
  CASS_TRAPA_6,
  CASS_TRAPA_12,
  CASS_TRAPA_24,
  PLAFON_CASS_6,
  PLAFON_CASS_12,
  PLAFON_CASS_24,
  calculeazaDividende,
  calculeazaSrlDividende,
} from "../src/lib/dividende";

// 1. Verifică plafoanele 2026 (baza = 4.050 lei)
assert.equal(PLAFON_CASS_6, 24_300);
assert.equal(PLAFON_CASS_12, 48_600);
assert.equal(PLAFON_CASS_24, 97_200);
assert.equal(CASS_TRAPA_6, 2_430);
assert.equal(CASS_TRAPA_12, 4_860);
assert.equal(CASS_TRAPA_24, 9_720);

// 2. Sub plafon 6 salarii: 25.000 brut → impozit 4.000 (16%), net 21.000 (< 24.300) → CASS 0
const sub6 = calculeazaDividende(25_000);
assert.ok(sub6);
assert.equal(sub6.impozitDividende, 4_000);
assert.equal(sub6.dividendDupaImpozit, 21_000);
assert.equal(sub6.pragCass, 0);
assert.equal(sub6.cassSuplimentar, 0);
assert.equal(sub6.ramasInMana, 21_000);
assert.equal(sub6.marjaPanaLaUrmatorulPrag, 3_300);
assert.equal(sub6.urmatorulPrag, 6);

// 3. Între 6 și 12 salarii: 50.000 brut → impozit 8.000, net 42.000 → CASS 2.430, rămas 39.570
const p6 = calculeazaDividende(50_000);
assert.ok(p6);
assert.equal(p6.impozitDividende, 8_000);
assert.equal(p6.pragCass, 6);
assert.equal(p6.cassSuplimentar, 2_430);
assert.equal(p6.ramasInMana, 39_570);

// 4. Între 12 și 24 salarii: 100.000 brut → impozit 16.000, net 84.000 → CASS 4.860, rămas 79.140
const p12 = calculeazaDividende(100_000);
assert.ok(p12);
assert.equal(p12.pragCass, 12);
assert.equal(p12.cassSuplimentar, 4_860);
assert.equal(p12.ramasInMana, 79_140);

// 5. Peste 24 salarii: 200.000 brut → impozit 32.000, net 168.000 → CASS 9.720, marjă null
const p24 = calculeazaDividende(200_000);
assert.ok(p24);
assert.equal(p24.pragCass, 24);
assert.equal(p24.cassSuplimentar, 9_720);
assert.equal(p24.ramasInMana, 158_280);
assert.equal(p24.marjaPanaLaUrmatorulPrag, null);

// 6. Cumulare cu alte venituri extrasalariale: 30.000 alte venituri (deja în prag 6, CASS 2.430)
// + 30.000 dividende brute (25.200 net) → cumul 55.200 (prag 12, CASS 4.860) → diferență CASS 2.430
const cumul = calculeazaDividende(30_000, { alteVenituriNeteExtrasalariale: 30_000 });
assert.ok(cumul);
assert.equal(cumul.pragCass, 12);
assert.equal(cumul.cassTotal, 4_860);
assert.equal(cumul.cassSuplimentar, 2_430);
assert.equal(cumul.ramasInMana, 25_200 - 2_430);

// 7. SRL micro 1% și SRL profit 16%
const srlMicro = calculeazaSrlDividende({ venituri: 200_000, cheltuieli: 50_000, regim: "micro" });
assert.ok(srlMicro);
assert.equal(srlMicro.impozitFirma, 2_000);
assert.equal(srlMicro.profitDistribuibil, 148_000);

const srlProfit = calculeazaSrlDividende({ venituri: 200_000, cheltuieli: 50_000, regim: "profit" });
assert.ok(srlProfit);
assert.equal(srlProfit.impozitFirma, 24_000);
assert.equal(srlProfit.profitDistribuibil, 126_000);

// 8. Cazuri invalide
assert.equal(calculeazaDividende(0), null);
assert.equal(calculeazaSrlDividende({ venituri: 50_000, cheltuieli: 60_000, regim: "micro" }), null);

console.log("✓ Calculator dividende și SRL: toate testele au trecut");
