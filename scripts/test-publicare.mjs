import assert from "node:assert/strict";
import { adaugaInLlms, articoleScadente, trebuiePublicat } from "./publicare-programata.mjs";

const articole = [
  { slug: "vechi", date: "2026-12-24" },
  { slug: "b", date: "2027-01-05" },
  { slug: "a", date: "2027-01-05" },
  { slug: "viitor", date: "2027-01-12" },
];
// În ziua lui, articolul e scadent; ziua dinainte nu.
assert.deepEqual(articoleScadente(articole, "2027-01-04", "2027-01-05"), ["a", "b"]);
assert.deepEqual(articoleScadente(articole, "2026-12-24", "2027-01-04"), []);
// O rulare sărită se recuperează a doua zi, iar ce s-a publicat nu se repetă.
assert.deepEqual(articoleScadente(articole, "2027-01-03", "2027-01-06"), ["a", "b"]);
assert.deepEqual(articoleScadente(articole, "2027-01-05", "2027-01-06"), []);
// Luna nouă publică și fără articole, ca marcajul lunii curente să fie corect.
assert.equal(trebuiePublicat([], "2026-12-24", "2026-12-31"), false);
assert.equal(trebuiePublicat([], "2026-12-24", "2027-01-01"), true);

// llms.txt: articolul nou intră în capul listei, o singură dată.
const lista = "# Articole\n- [Vechi](https://salariile.ro/noutati/vechi): text\n";
const nou = [{ slug: "a", title: "A", description: "Despre A." }];
const cuA = adaugaInLlms(lista, nou);
assert.equal(cuA, "# Articole\n- [A](https://salariile.ro/noutati/a): Despre A.\n- [Vechi](https://salariile.ro/noutati/vechi): text\n");
assert.equal(adaugaInLlms(cuA, nou), cuA);

console.log("OK: publicarea programată (articole scadente, zile sărite, lună nouă).");
