import assert from "node:assert/strict";
import { genereazaDocxCerere } from "../src/lib/docx";
import { ADEVERINTA_VARIANTE, CONCEDIU_VARIANTE, DEMISIE_VARIANTE, ultimaZiPreaviz } from "../src/lib/modele-cereri";
import { MODULE_2026_2027, VACANTA_SCHI_2027 } from "../src/lib/vacante-scolare";

// 1. Modele demisie — 4 variante (inclusiv perioada de probă), completare și formă goală PDF/Word
assert.equal(DEMISIE_VARIANTE.length, 4);
for (const v of DEMISIE_VARIANTE) {
  const golText = v.genereaza({}, false);
  const golDoc = v.genereaza({}, true);
  assert.ok(golText.includes("[Nume și Prenume]"), `Lipsesc placeholder-urile în text pentru ${v.id}`);
  assert.ok(golDoc.includes("____"), `Lipsesc liniile de completat în document pentru ${v.id}`);
  assert.ok(v.fisierDocx.endsWith(".docx"), `Lipsește numele fișierului .docx pentru ${v.id}`);
  const completat = v.genereaza(
    { nume: "Popescu Ion", firma: "Exemplu SRL", functie: "Inginer", dataStart: "31.01.2027", dataDepunere: "04.01.2027", zile: "20" },
    true,
  );
  assert.ok(completat.includes("Popescu Ion") && completat.includes("Exemplu SRL") && completat.includes("31.01.2027"));
}

// 2. Modele concediu — 3 variante, inclusiv an aferent și înlocuitor opțional
assert.equal(CONCEDIU_VARIANTE.length, 3);
const co = CONCEDIU_VARIANTE[0].genereaza(
  {
    nume: "Ionescu Maria",
    firma: "Test SA",
    functie: "Contabil",
    zile: "5",
    anConcediu: "2027",
    dataStart: "10.02.2027",
    dataSfarsit: "14.02.2027",
    detaliu: "Radu Elena",
  },
  false,
);
assert.ok(co.includes("Ionescu Maria") && co.includes("5 zile lucrătoare") && co.includes("2027") && co.includes("Radu Elena"));

// 2b. Adeverința de salariat: 3 variante; CNP-ul rămâne linie de completat de mână
assert.equal(ADEVERINTA_VARIANTE.length, 3);
for (const v of ADEVERINTA_VARIANTE) {
  const text = v.genereaza({ nume: "Popescu Ion", firma: "Exemplu SRL", functie: "Inginer", dataStart: "01.03.2024", salariu: "6.000", detaliu: "creșă" }, true);
  assert.ok(text.includes("Popescu Ion") && text.includes("01.03.2024") && text.includes("creșă"), v.id);
  if (v.id !== "cerere") assert.ok(text.includes("6.000 lei") && text.includes("CNP ____"), v.id);
}

// 2c. Preavizul: începe din ziua lucrătoare următoare și sare peste weekend și sărbători.
assert.equal(ultimaZiPreaviz("11.01.2027", "20"), "08.02.2027"); // luni; 24 ianuarie e duminică
assert.equal(ultimaZiPreaviz("24.12.2026", "20"), "27.01.2027"); // sare 25, 26 decembrie, 1, 2, 6 și 7 ianuarie
assert.equal(ultimaZiPreaviz("11.01.2027", "45"), "15.03.2027");
assert.equal(ultimaZiPreaviz("31.02.2027", "20"), null);
assert.equal(ultimaZiPreaviz("", "20"), null);
assert.ok(DEMISIE_VARIANTE[0].genereaza({ dataDepunere: "11.01.2027", zile: "20" }, true).includes("08.02.2027"));

// 3. Generator OOXML Word (.docx): arhivă ZIP validă cu XML UTF-8 și diacritice românești
const docxBytes = genereazaDocxCerere({
  titluDocument: DEMISIE_VARIANTE[0].titluDocument,
  text: DEMISIE_VARIANTE[0].genereaza({ nume: "Ștefănescu Țîrlea" }, true),
  confirmarePrimire: true,
});
assert.equal(docxBytes[0], 0x50); // 'P'
assert.equal(docxBytes[1], 0x4b); // 'K'
assert.equal(docxBytes[2], 0x03);
assert.equal(docxBytes[3], 0x04);
const docxText = new TextDecoder("utf-8").decode(docxBytes);
assert.ok(docxText.includes("word/document.xml") && docxText.includes("Ștefănescu Țîrlea"));

// 4. Structura anului școlar 2026–2027 & exact 42 județe unice (41 + București) la vacanța de schi 2027
assert.equal(MODULE_2026_2027.length, 5);
const judete = VACANTA_SCHI_2027.flatMap((g) => g.judete);
assert.equal(judete.length, 42, `Trebuie exact 42 județe/municipii, găsite ${judete.length}`);
assert.equal(new Set(judete).size, 42, "Nu au voie să existe județe duplicate în VACANTA_SCHI_2027");
assert.ok(VACANTA_SCHI_2027.find((g) => g.id === "B")?.judete.includes("București"));
assert.ok(VACANTA_SCHI_2027.find((g) => g.id === "A")?.judete.includes("Cluj"));
assert.ok(VACANTA_SCHI_2027.find((g) => g.id === "C")?.judete.includes("Alba"));

console.log("✓ Modele cereri HR (demisie/concediu PDF+DOCX) și vacanțe școlare 2026–2027 (42 județe): toate testele au trecut");
