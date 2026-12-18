import assert from "node:assert/strict";
import { CONCEDIU_VARIANTE, DEMISIE_VARIANTE } from "../src/lib/modele-cereri";
import { MODULE_2026_2027, VACANTA_SCHI_2027 } from "../src/lib/vacante-scolare";

// 1. Modele demisie — 3 variante, completare și formă goală PDF
assert.equal(DEMISIE_VARIANTE.length, 3);
for (const v of DEMISIE_VARIANTE) {
  const golText = v.genereaza({}, false);
  const golPdf = v.genereaza({}, true);
  assert.ok(golText.includes("[Nume și Prenume]"), `Lipsesc placeholder-urile în text pentru ${v.id}`);
  assert.ok(golPdf.includes("____"), `Lipsesc liniile de completat în PDF pentru ${v.id}`);
  const completat = v.genereaza(
    { nume: "Popescu Ion", firma: "Exemplu SRL", functie: "Inginer", dataStart: "31.01.2027", dataDepunere: "04.01.2027", zile: "20" },
    true,
  );
  assert.ok(completat.includes("Popescu Ion") && completat.includes("Exemplu SRL") && completat.includes("31.01.2027"));
}

// 2. Modele concediu — 3 variante, inclusiv înlocuitor opțional
assert.equal(CONCEDIU_VARIANTE.length, 3);
const co = CONCEDIU_VARIANTE[0].genereaza(
  { nume: "Ionescu Maria", firma: "Test SA", functie: "Contabil", zile: "5", dataStart: "10.02.2027", dataSfarsit: "14.02.2027", detaliu: "Radu Elena" },
  false,
);
assert.ok(co.includes("Ionescu Maria") && co.includes("5 zile lucrătoare") && co.includes("Radu Elena"));

// 3. Structura anului școlar 2026–2027 & exact 42 județe unice (41 + București) la vacanța de schi 2027
assert.equal(MODULE_2026_2027.length, 5);
const judete = VACANTA_SCHI_2027.flatMap((g) => g.judete);
assert.equal(judete.length, 42, `Trebuie exact 42 județe/municipii, găsite ${judete.length}`);
assert.equal(new Set(judete).size, 42, "Nu au voie să existe județe duplicate în VACANTA_SCHI_2027");
assert.ok(VACANTA_SCHI_2027.find((g) => g.id === "B")?.judete.includes("București"));
assert.ok(VACANTA_SCHI_2027.find((g) => g.id === "A")?.judete.includes("Cluj"));
assert.ok(VACANTA_SCHI_2027.find((g) => g.id === "C")?.judete.includes("Alba"));

console.log("✓ Modele cereri HR (demisie/concediu) și vacanțe școlare 2026–2027 (42 județe): toate testele au trecut");
