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

  return (
    <div className="my-5 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-5">
      <label htmlFor="cauta-judet-schi" className="mb-2 block text-xs font-medium text-stone-600">
        Verifică rapid județul tău pentru vacanța de schi 2027
      </label>
      <input
        id="cauta-judet-schi"
        type="search"
        autoComplete="off"
        placeholder="Scrie județul (ex. București, Cluj, Timiș, Iași)…"
        value={cautare}
        onChange={(e) => setCautare(e.target.value)}
        className="min-h-11 w-full rounded border border-stone-300 bg-canvas px-3 py-2 text-base text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-stone-400 sm:text-sm"
      />
      {q && (
        <div className="mt-3" aria-live="polite">
          {potrivite.length > 0 ? (
            <ul className="divide-y divide-stone-200 rounded border border-stone-200 bg-canvas">
              {potrivite.map((item) => (
                <li key={item.judet} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm">
                  <strong className="font-semibold text-stone-900">{item.judet}</strong>
                  <span className="font-medium text-stone-800">{item.perioada}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-stone-600">Nu am găsit acest județ. Verifică lista completă de mai jos.</p>
          )}
        </div>
      )}
    </div>
  );
}
