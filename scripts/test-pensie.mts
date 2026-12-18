import assert from "node:assert/strict";
import {
  CASTIG_MEDIU_BASS_2026,
  PENSIE_MINIMA_2026,
  VPR_2026,
  calculeazaPensieDinPuncte,
  calculeazaPensieDinSalariu,
  calculeazaPensieNeta,
  calculeazaVarstaPensionare,
  puncteStabilitate,
} from "../src/lib/pensie";

// 1. Pensie netă sub sau egală cu 3.000 lei: 0 rețineri
const p3000 = calculeazaPensieNeta(3_000);
assert.ok(p3000);
assert.equal(p3000.cass, 0);
assert.equal(p3000.impozit, 0);
assert.equal(p3000.pensieNeta, 3_000);

// 2. Pensie brută 5.000 lei: baza CASS = 2.000 → CASS 200; baza impozit = 1.800 → impozit 180; net = 4.620
const p5000 = calculeazaPensieNeta(5_000);
assert.ok(p5000);
assert.equal(p5000.cass, 200);
assert.equal(p5000.impozit, 180);
assert.equal(p5000.pensieNeta, 4_620);

// 3. Puncte de stabilitate (Legea 360/2023 art. 85)
assert.equal(puncteStabilitate(25), 0);
assert.equal(puncteStabilitate(30), 2.5); // 5 × 0.50
assert.equal(puncteStabilitate(35), 6.25); // 2.5 + 5 × 0.75
assert.equal(puncteStabilitate(40), 11.25); // 6.25 + 5 × 1.00

// 4. Pensie din puncte: 50 puncte contributive + 35 ani (6.25 stabilitate) = 56.25 × 81 = 4.556 lei brut
const dinPuncte = calculeazaPensieDinPuncte({ puncteContributive: 50, aniContributivi: 35 });
assert.ok(dinPuncte);
assert.equal(dinPuncte.vpr, VPR_2026);
assert.equal(dinPuncte.totalPuncte, 56.25);
assert.equal(dinPuncte.net.pensieBruta, Math.round(56.25 * 81));

// 5. Vârstă pensionare — Bărbat (65 ani, stagiu 35 ani)
const barbat = calculeazaVarstaPensionare({ sex: "M", anNastere: 1965, lunaNastere: 5 });
assert.ok(barbat);
assert.equal(barbat.varstaStandardAni, 65);
assert.equal(barbat.varstaStandardLuni, 0);
assert.equal(barbat.stagiuCompletAni, 35);
assert.equal(barbat.anPensionare, 2030);
assert.equal(barbat.lunaPensionare, 5);

// 6. Vârstă pensionare — Femei Anexa nr. 5 exactă
// Femeie născută ianuarie 1970+: 65 ani, 35 ani stagiu complet (ianuarie 2035)
const f1970 = calculeazaVarstaPensionare({ sex: "F", anNastere: 1970, lunaNastere: 1 });
assert.ok(f1970);
assert.equal(f1970.varstaStandardAni, 65);
assert.equal(f1970.varstaStandardLuni, 0);
assert.equal(f1970.stagiuCompletAni, 35);
assert.equal(f1970.anPensionare, 2035);
assert.equal(f1970.lunaPensionare, 1);

// Femeie născută iulie 1966: 62 ani și 11 luni, stagiu complet 34 ani și 9 luni (Anexa 5) → iunie 2029;
// cu 2 copii (−12 luni) → iunie 2028
const f1966 = calculeazaVarstaPensionare({ sex: "F", anNastere: 1966, lunaNastere: 7 });
const f1966Copii = calculeazaVarstaPensionare({ sex: "F", anNastere: 1966, lunaNastere: 7, numarCopii: 2 });
assert.ok(f1966 && f1966Copii);
assert.equal(f1966.varstaStandardAni, 62);
assert.equal(f1966.varstaStandardLuni, 11);
assert.equal(f1966.stagiuCompletAni, 34);
assert.equal(f1966.stagiuCompletLuni, 9);
assert.equal(f1966.anPensionare, 2029);
assert.equal(f1966.lunaPensionare, 6);
assert.equal(f1966Copii.reducereCopiiLuni, 12);
assert.equal(f1966Copii.anPensionare, 2028);
assert.equal(f1966Copii.lunaPensionare, 6);

// Femeie născută ianuarie 1968: 63 ani și 6 luni, stagiu 35 ani → iulie 2031
const f1968 = calculeazaVarstaPensionare({ sex: "F", anNastere: 1968, lunaNastere: 1 });
assert.ok(f1968);
assert.equal(f1968.varstaStandardAni, 63);
assert.equal(f1968.varstaStandardLuni, 6);
assert.equal(f1968.anPensionare, 2031);
assert.equal(f1968.lunaPensionare, 7);

// Reducere plafonată la 42 luni (7+ copii)
const f8Copii = calculeazaVarstaPensionare({ sex: "F", anNastere: 1975, lunaNastere: 6, numarCopii: 9 });
assert.ok(f8Copii);
assert.equal(f8Copii.reducereCopiiLuni, 42);
assert.equal(f8Copii.varstaEfectivaAni, 61);
assert.equal(f8Copii.varstaEfectivaLuni, 6);

// 7. Estimare pensie din salariu (fără Pilon II: 35 ani la salariul mediu 9.192 → 35 + 6.25 = 41.25 pt × 81 = 3.342 lei)
const salMediu35 = calculeazaPensieDinSalariu({
  salariuBrut: CASTIG_MEDIU_BASS_2026,
  aniContributivi: 35,
  participaPilon2: false,
});
assert.ok(salMediu35);
assert.equal(salMediu35.totalPuncte, 41.25);
assert.equal(salMediu35.net.pensieBruta, 3_342);
assert.equal(salMediu35.aplicaPensieMinima, false);

// Cu Pilon II (factor 0.81): punctaj contributiv = 35 × 0.81 = 28.35 + 6.25 = 34.60 pt × 81 = 2.803 lei
const salMediu35P2 = calculeazaPensieDinSalariu({
  salariuBrut: CASTIG_MEDIU_BASS_2026,
  aniContributivi: 35,
  participaPilon2: true,
});
assert.ok(salMediu35P2);
assert.equal(salMediu35P2.totalPuncte, 34.6);
assert.equal(salMediu35P2.net.pensieBruta, 2_803);

// Pensie minimă garantată (1.281 lei): salariu minim 4.325 lei × 15 ani → sub 1.281, completată la 1.281
const salMin15 = calculeazaPensieDinSalariu({ salariuBrut: 4_325, aniContributivi: 15, participaPilon2: false });
assert.ok(salMin15);
assert.equal(salMin15.aplicaPensieMinima, true);
assert.equal(salMin15.net.pensieBruta, PENSIE_MINIMA_2026);

// 8. Cazuri invalide
assert.equal(calculeazaPensieNeta(0), null);
assert.equal(calculeazaPensieDinSalariu({ salariuBrut: 100, aniContributivi: 35 }), null);
assert.equal(calculeazaVarstaPensionare({ sex: "F", anNastere: 1900, lunaNastere: 1 }), null);

console.log("✓ Calculator pensie (salariu, net, puncte și Anexa 5): toate testele au trecut");
