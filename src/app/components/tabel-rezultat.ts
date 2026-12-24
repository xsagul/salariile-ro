// src/app/components/tabel-rezultat.ts
// Tabelul de rezultat al tuturor calculatoarelor.
//
// Regula proprietarului, 24 decembrie 2026: niciun rând de rezultat nu stă pe
// două linii, pe niciun ecran. De aici vine `whitespace-nowrap` pe toate
// celulele. Cine scrie o etichetă o ține scurtă (până la 20–22 de caractere) și
// fără paranteze explicative; formula, pragul și temeiul legal merg sub tabel,
// în „Detalii de calcul”. `npm run test:randuri` măsoară rândurile la 320, 360,
// 375, 768 și 1280 px, cu rezultatul calculat.
//
// Tabelul e `table-auto`, nu `table-fixed`: coloana sumei cedează loc etichetei
// când e nevoie, iar lățimea din <col> rămâne doar cea preferată.

export const tabelRezultat = [
  "w-full table-auto border-collapse text-sm tabular-nums text-stone-700",
  "[&_td]:align-middle [&_td]:whitespace-nowrap [&_th]:align-middle [&_th]:whitespace-nowrap",
  // Telefoanele de 320 px: litere și margini mai mici, nu rând rupt.
  "max-[350px]:[&_td]:px-2 max-[350px]:[&_td]:text-xs max-[350px]:[&_th]:px-2 max-[350px]:[&_th]:text-xs",
].join(" ");

export const celulaIndicator = "border-b border-r border-stone-300 px-3 py-3 text-left";
export const celulaSuma = "border-b border-stone-300 px-3 py-3 text-right";
