// scripts/test-context-drift.mts
//
// Împiedică cifrele fiscale scrise în documente să rămână în urma codului.
//
// Un document poate declara un bloc verificat, între marcajele `fiscal:start` și
// `fiscal:end`. Orice sumă în lei sau cotă procentuală din bloc trebuie să existe în
// cod (fiscal.ts, date-salarii.ts). Acum are unul numai README.md.

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const fiscalPath = "../src/lib/fiscal.ts";
const dateSalariiPath = "../src/lib/date-salarii.ts";

const {
  SALARIU_MINIM,
  CAS_PROCENT,
  CASS_PROCENT,
  IMPOZIT_PROCENT,
  CAM_PROCENT,
  DEDUCERE_MINIM,
  PLAFON_FACILITATE,
  REGIMURI_FISCALE_SALARIU,
} = (await import(fiscalPath)) as typeof import("../src/lib/fiscal");

const { LATEST_INS_EARNINGS, SALARY_DATA_2026 } =
  (await import(dateSalariiPath)) as typeof import("../src/lib/date-salarii");

const esec: string[] = [];
const raporteaza = (mesaj: string) => esec.push(mesaj);

// ─── Valorile pe care codul le deține ────────────────────────────────────────

function dinDataset(id: string) {
  const record = SALARY_DATA_2026.find((x) => x.id === id);
  assert.ok(record, `Înregistrarea "${id}" lipsește din SALARY_DATA_2026`);
  return record;
}

const minimS1 = REGIMURI_FISCALE_SALARIU["2026-S1"];
const minimS2 = dinDataset("minimum_wage_h2_2026");
const bass = dinDataset("bass_average_indicator_2026");

// lei → sursa care deține valoarea. Orice „N lei" din blocul marcat trebuie
// să fie una dintre astea.
const LEI_DETINUTI = new Map<number, string>([
  [SALARIU_MINIM, "fiscal.ts → SALARIU_MINIM"],
  [minimS1.salariuMinim, "fiscal.ts → REGIMURI_FISCALE_SALARIU[2026-S1].salariuMinim"],
  [minimS2.net_lei!, "date-salarii.ts → minimum_wage_h2_2026.net_lei"],
  [DEDUCERE_MINIM, "fiscal.ts → DEDUCERE_MINIM"],
  [PLAFON_FACILITATE, "fiscal.ts → PLAFON_FACILITATE"],
  [minimS1.plafonFacilitate, "fiscal.ts → REGIMURI_FISCALE_SALARIU[2026-S1].plafonFacilitate"],
  [bass.gross_lei, "date-salarii.ts → bass_average_indicator_2026.gross_lei"],
  [bass.net_lei!, "date-salarii.ts → bass_average_indicator_2026.net_lei"],
  [LATEST_INS_EARNINGS.grossLei, "date-salarii.ts → LATEST_INS_EARNINGS.grossLei"],
  [LATEST_INS_EARNINGS.netLei, "date-salarii.ts → LATEST_INS_EARNINGS.netLei"],
  [SALARIU_MINIM + 2000, "fiscal.ts → SALARIU_MINIM + 2000 (plafon deducere personală)"],
]);

// procente deținute, exprimate ca număr de procent (25, 10, 2,25)
const PROCENTE_DETINUTE = new Map<number, string>([
  [CAS_PROCENT * 100, "fiscal.ts → CAS_PROCENT"],
  [CASS_PROCENT * 100, "fiscal.ts → CASS_PROCENT"],
  [IMPOZIT_PROCENT * 100, "fiscal.ts → IMPOZIT_PROCENT"],
  [CAM_PROCENT * 100, "fiscal.ts → CAM_PROCENT"],
]);

// ─── Ajutoare ────────────────────────────────────────────────────────────────

// „4.325" → 4325 ; „2,25" → 2.25 (format ro-RO)
const numarRo = (s: string) => Number(s.replace(/\./g, "").replace(",", "."));

const MARCAJ_START = "<!-- fiscal:start";
const MARCAJ_END = "<!-- fiscal:end";

function extrageBloc(text: string, fisier: string): string | null {
  const start = text.indexOf(MARCAJ_START);
  const end = text.indexOf(MARCAJ_END);
  if (start === -1 || end === -1) {
    raporteaza(
      `${fisier}: lipsește blocul marcat "${MARCAJ_START} ... ${MARCAJ_END}". ` +
        "Fără el, constantele fiscale din document nu sunt verificate contra codului.",
    );
    return null;
  }
  if (end < start) {
    raporteaza(`${fisier}: marcajele fiscale sunt inversate.`);
    return null;
  }
  return text.slice(start, end);
}

// ─── Blocurile fiscale marcate ───────────────────────────────────────────────

for (const fisier of ["README.md"]) {
  const text = await readFile(fisier, "utf8");
  if (!text.includes(MARCAJ_START)) continue;

  const bloc = extrageBloc(text, fisier);
  if (bloc) verificaBloc(bloc, fisier);
}

function verificaBloc(bloc: string, fisier: string) {
  for (const gasit of bloc.matchAll(/(\d[\d.,]*)\s*lei/gi)) {
    const valoare = numarRo(gasit[1]);
    if (!LEI_DETINUTI.has(valoare)) {
      const cunoscute = [...LEI_DETINUTI.keys()].sort((a, b) => a - b).join(", ");
      raporteaza(
        `${fisier}, bloc fiscal: „${gasit[0]}" nu corespunde niciunei valori din cod.\n` +
          `    Valori deținute: ${cunoscute}.\n` +
          "    Ori codul s-a schimbat și documentul a rămas în urmă, ori cifra n-are proprietar.",
      );
    }
  }

  for (const gasit of bloc.matchAll(/(\d+(?:,\d+)?)\s*%/g)) {
    const valoare = numarRo(gasit[1]);
    if (!PROCENTE_DETINUTE.has(valoare)) {
      const cunoscute = [...PROCENTE_DETINUTE.keys()]
        .sort((a, b) => a - b)
        .map((p) => `${p}%`)
        .join(", ");
      raporteaza(
        `${fisier}, bloc fiscal: procentul „${gasit[0]}" nu corespunde niciunei cote din fiscal.ts.\n` +
          `    Cote deținute: ${cunoscute}.`,
      );
    }
  }
}

// ─── Rezultat ────────────────────────────────────────────────────────────────

if (esec.length > 0) {
  console.error(`\nDRIFT DE CONTEXT — ${esec.length} problemă/probleme:\n`);
  for (const problema of esec) console.error("  ✗ " + problema + "\n");
  console.error("Sursa de adevăr e codul. Adu documentul la zi, nu invers.\n");
  process.exit(1);
}

console.log(
  `OK: cifrele fiscale din documente corespund codului — ${LEI_DETINUTI.size} valori și ` +
    `${PROCENTE_DETINUTE.size} cote verificate.`,
);
