"use client";

import { useState } from "react";
import { VACANTA_SCHI_2027 } from "@/lib/vacante-scolare";

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[șş]/g, "s")
    .replace(/[țţ]/g, "t");

const TOATE_JUDETELE = VACANTA_SCHI_2027.flatMap((g) =>
  g.judete.map((judet) => ({ judet, perioada: g.perioada, grupa: g.id })),
).sort((a, b) => a.judet.localeCompare(b.judet, "ro"));

export default function FiltruVacantaSchi() {
  const [cautare, setCautare] = useState("");
  const q = norm(cautare.trim());
  const potrivite = q ? TOATE_JUDETELE.filter((x) => norm(x.judet).includes(q)) : [];
  const grupaA = VACANTA_SCHI_2027[0];
  const grupaB = VACANTA_SCHI_2027[1];
  const grupaC = VACANTA_SCHI_2027[2];

  const renderLista = (judete: readonly string[]) =>
    judete.map((j, idx) => {
      const match = q.length > 0 && norm(j).includes(q);
      return (
        <span key={j}>
          {match ? <mark className="marcaj font-semibold">{j}</mark> : j}
          {idx < judete.length - 1 ? ", " : "."}
        </span>
      );
    });

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-prose text-base leading-normal tracking-[-0.01em] text-stone-600">
          Fiecare inspectorat școlar județean (și ISMB pentru București) a ales una dintre cele trei săptămâni
          disponibile. Caută județul sau consultă cele trei grupe complete de mai jos:
        </p>
        <div className="w-full shrink-0 sm:w-72">
          <label htmlFor="cauta-judet-schi" className="sr-only">
            Caută județul pentru vacanța de schi 2027
          </label>
          <input
            id="cauta-judet-schi"
            type="search"
            autoComplete="off"
            placeholder="Caută județul (ex. București, Cluj)…"
            value={cautare}
            onChange={(e) => setCautare(e.target.value)}
            className="min-h-11 w-full rounded border border-stone-300 bg-surface px-3 py-2 text-base text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-stone-400 sm:text-sm"
          />
        </div>
      </div>

      {q && (
        <div className="mb-5" aria-live="polite">
          {potrivite.length > 0 ? (
            <ul className="divide-y divide-stone-200 rounded-md border border-stone-300 bg-surface shadow-soft">
              {potrivite.map((item) => (
                <li key={item.judet} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm">
                  <strong className="font-semibold text-stone-900">{item.judet}</strong>
                  <span className="font-medium text-stone-900">
                    {item.perioada} <span className="font-normal text-stone-600">(Grupa {item.grupa})</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-md border border-stone-200 bg-surface px-4 py-3 text-sm text-stone-600">
              Nu am găsit județul „{cautare.trim()}”. Verifică lista completă de mai jos.
            </p>
          )}
        </div>
      )}

      {/* Grilă echilibrată pe toată lățimea paginii: Grupa B (34 județe) ocupă 2 coloane,
          Grupa A și Grupa C (câte 4 județe) stau suprapuse în coloana a 3-a, la aceeași înălțime. */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col rounded-md border border-stone-200 bg-surface p-5 shadow-soft lg:col-span-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200 pb-2.5">
            <h3 className="text-base font-bold text-stone-900">{grupaB.perioada}</h3>
            <span className="text-xs font-medium text-stone-600">
              Grupa {grupaB.id} · {grupaB.judete.length} județe / municipii
            </span>
          </div>
          <p className="mt-3 text-sm text-stone-700">{renderLista(grupaB.judete)}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {[grupaA, grupaC].map((g) => (
            <div key={g.id} className="flex flex-col rounded-md border border-stone-200 bg-surface p-5 shadow-soft">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200 pb-2.5">
                <h3 className="text-base font-bold text-stone-900">{g.perioada}</h3>
                <span className="text-xs font-medium text-stone-600">
                  Grupa {g.id} · {g.judete.length} județe
                </span>
              </div>
              <p className="mt-3 text-sm text-stone-700">{renderLista(g.judete)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
