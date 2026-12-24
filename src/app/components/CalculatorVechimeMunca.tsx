"use client";

import { useState } from "react";
import CampData from "@/app/components/CampData";
import FeedbackContextual from "@/app/components/FeedbackContextual";
import IconCalculeaza from "@/app/components/IconCalculeaza";
import { SPATIU_JOS } from "@/app/components/ui";
import { celulaIndicator, celulaSuma, tabelRezultat } from "@/app/components/tabel-rezultat";
import {
  STAGIU_COMPLET_PENSIE_ANI,
  STAGIU_MINIM_PENSIE_ANI,
  calculeazaVechime,
  parseazaDataRoLaIso,
  type PerioadaMunca,
  type RezultatVechime,
} from "@/lib/vechime-munca";
import { deruleazaLaRezultat } from "@/lib/deruleaza-la-rezultat";
import { masoaraCalcul } from "@/lib/analytics";

const fmt = (n: number) => new Intl.NumberFormat("ro-RO").format(n);

const colHeader = "mb-4 border-b border-stone-200 pb-2 text-lg font-medium text-stone-900";

type RezultatAfisat = {
  rezultat: RezultatVechime;
  key: string;
};

/** „12 ani”, „1 lună”, „20 de zile”; gol la zero. */
function numar(n: number, unu: string, multe: string): string {
  if (n === 0) return "";
  if (n === 1) return `1 ${unu}`;
  const rest = n % 100;
  return `${fmt(n)}${n >= 20 && (rest === 0 || rest >= 20) ? " de" : ""} ${multe}`;
}

/** Anii și lunile; zilele au rândul lor, ca suma să încapă pe o linie și la 320 px. */
function vechimeScurta(r: RezultatVechime): string {
  return [numar(r.ani, "an", "ani"), numar(r.luni, "lună", "luni")].filter(Boolean).join(" ") || numar(r.zile, "zi", "zile") || "0 zile";
}

function formatLuniInAni(luniTotale: number): string {
  if (luniTotale <= 0) return "îndeplinit";
  const ani = Math.floor(luniTotale / 12);
  const luni = luniTotale % 12;
  return [numar(ani, "an", "ani"), numar(luni, "lună", "luni")].filter(Boolean).join(" și ");
}

function astaziRo(): string {
  const d = new Date();
  const zi = String(d.getDate()).padStart(2, "0");
  const luna = String(d.getMonth() + 1).padStart(2, "0");
  return `${zi}.${luna}.${d.getFullYear()}`;
}

export default function CalculatorVechimeMunca() {
  const [perioade, setPerioade] = useState<PerioadaMunca[]>([{ deLa: "", panaLa: "" }]);
  const [eroare, setEroare] = useState(false);
  const [deScazut, setDeScazut] = useState("");
  const [avansat, setAvansat] = useState(false);
  const [rezAfisat, setRezAfisat] = useState<RezultatAfisat | null>(null);

  const cheieCurenta = JSON.stringify([perioade, deScazut]);
  const stale = rezAfisat !== null && rezAfisat.key !== cheieCurenta;
  const r = rezAfisat?.rezultat;

  const actualizeaza = (index: number, camp: keyof PerioadaMunca, valoare: string) => {
    setPerioade((vechi) => vechi.map((p, i) => (i === index ? { ...p, [camp]: valoare } : p)));
    if (eroare) setEroare(false);
  };

  const adaugaPerioada = () => {
    setPerioade((vechi) => [...vechi, { deLa: "", panaLa: "" }]);
  };

  const stergePerioada = (index: number) => {
    setPerioade((vechi) => (vechi.length <= 1 ? vechi : vechi.filter((_, i) => i !== index)));
  };

  const calculeaza = () => {
    const perioadeIso: PerioadaMunca[] = perioade.map((p) => ({
      deLa: parseazaDataRoLaIso(p.deLa) ?? "",
      panaLa: parseazaDataRoLaIso(p.panaLa) ?? "",
    }));
    const rez = calculeazaVechime(perioadeIso, Number(deScazut) || 0);
    if (!rez || rez.perioadeValide === 0) {
      setEroare(true);
      return;
    }
    setEroare(false);
    setRezAfisat({ rezultat: rez, key: cheieCurenta });
    masoaraCalcul("vechime_munca", {
      varianta: perioade.length > 1 ? "multiplu" : "o_perioada",
    });
    deruleazaLaRezultat("rezultat-vechime", "calc-vechime");
  };

  return (
    <section className="border-b border-stone-200 bg-canvas" aria-labelledby="calculator-vechime-titlu">
      <div id="calc-vechime" className={`mx-auto grid max-w-6xl items-start gap-6 px-4 pt-5 sm:px-6 sm:pt-6 ${SPATIU_JOS} md:grid-cols-5`}>
        <form
          className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            calculeaza();
          }}
        >
          <h2 id="calculator-vechime-titlu" className={colHeader}>Perioade lucrate</h2>

          <div className="mb-5 flex flex-col gap-4">
            {perioade.map((p, i) => {
              const deLaInvalid = eroare && !parseazaDataRoLaIso(p.deLa);
              const panaLaInvalid = eroare && !parseazaDataRoLaIso(p.panaLa);
              return (
                <div key={i} className={perioade.length > 1 ? "border-b border-stone-200 pb-4 last:border-b-0 last:pb-0" : ""}>
                  {perioade.length > 1 && (
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium text-stone-600">Perioada {i + 1}</span>
                      <button
                        type="button"
                        onClick={() => stergePerioada(i)}
                        className="text-xs text-stone-600 underline underline-offset-2 hover:text-stone-900"
                      >
                        Șterge
                      </button>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
                    <CampData
                      id={`vech-de-${i}`}
                      eticheta="De la"
                      valoare={p.deLa}
                      invalid={deLaInvalid}
                      onChange={(val) => actualizeaza(i, "deLa", val)}
                    />
                    <CampData
                      id={`vech-pana-${i}`}
                      eticheta="Până la"
                      valoare={p.panaLa}
                      invalid={panaLaInvalid}
                      onChange={(val) => actualizeaza(i, "panaLa", val)}
                      actiuneDreapta={
                        <button
                          type="button"
                          onClick={() => actualizeaza(i, "panaLa", astaziRo())}
                          className="-my-3.5 inline-flex min-h-11 items-center px-1.5 text-xs text-stone-600 underline underline-offset-2 hover:text-stone-900"
                        >
                          azi
                        </button>
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {eroare && (
            <p role="alert" className="mb-4 text-xs font-medium text-stone-900">
              Scrie cel puțin o perioadă întreagă, ca 01.09.2015 – 31.12.2026.
            </p>
          )}

          <button
            type="button"
            onClick={adaugaPerioada}
            className="mb-5 flex min-h-11 w-full items-center justify-center rounded border border-dashed border-stone-300 px-4 text-xs font-medium text-stone-600 transition-colors hover:border-stone-400 hover:text-stone-700"
          >
            + Adaugă încă un loc de muncă
          </button>

          <button
            type="button"
            aria-expanded={avansat}
            aria-controls="vech-scazut"
            onClick={() => {
              if (avansat) setDeScazut("");
              setAvansat(!avansat);
            }}
            className="mb-5 flex min-h-11 w-full items-center justify-center rounded border border-dashed border-stone-300 px-4 text-xs font-medium text-stone-600 transition-colors hover:border-stone-400 hover:text-stone-700"
          >
            {avansat ? "▲ Ascunde" : "▼ Ai avut concediu fără plată sau absențe?"}
          </button>
          {avansat && (
            <div id="vech-scazut" className="mb-5 min-w-0">
              <label htmlFor="vech-zile-scazut" className="mb-2 block text-xs font-medium text-stone-600">Zile de scăzut, în calendar</label>
              <div className="flex min-w-0 overflow-hidden rounded border border-stone-300 bg-surface transition focus-within:border-stone-400 focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)]">
                <input
                  id="vech-zile-scazut"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={deScazut}
                  placeholder="ex: 30"
                  onChange={(e) => setDeScazut(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                />
                <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">zile</span>
              </div>
              <p className="mt-1.5 text-xs text-stone-600">Zilele fără plată nu intră la vechime, cu excepția celor pentru formare profesională.</p>
            </div>
          )}

          <button
            type="submit"
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded bg-stone-900 px-4 py-3 text-sm font-medium text-white shadow-soft transition-colors hover:bg-stone-800 active:translate-y-px"
          >
            <IconCalculeaza />
            Calculează
          </button>
        </form>

        <div
          id="rezultat-vechime"
          className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-3"
          aria-live="polite"
        >
          <h2 className={colHeader}>Rezultat calcul</h2>

          {stale && (
            <p className="mb-4 rounded border border-stone-300 bg-canvas px-3 py-2 text-xs text-stone-600" role="status">
              Ai modificat datele – apasă <strong className="font-medium text-stone-900">Calculează</strong> pentru actualizare.
            </p>
          )}

          <div aria-hidden={!r} className={stale ? "opacity-50 transition-opacity" : "transition-opacity"}>
            <div className="overflow-hidden rounded border border-stone-300">
              <table aria-label="Rezultat calcul vechime în muncă" className={tabelRezultat}>
                <colgroup><col /><col className="w-1/2" /></colgroup>
                <thead>
                  <tr className="bg-canvas">
                    <th scope="col" className={`${celulaIndicator} font-medium`}>Indicator</th>
                    <th scope="col" className={`${celulaSuma} font-medium`}>Valoare</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-stone-900 font-bold text-white">
                    <th scope="row" className="border-r border-stone-600 px-3 py-3 text-left">Vechime</th>
                    <td className="px-3 py-3 text-right">
                      {r ? <span className="marcaj">{vechimeScurta(r)}</span> : "—"}
                    </td>
                  </tr>
                  {r && r.zile > 0 && r.ani + r.luni > 0 && (
                    <tr>
                      <th scope="row" className={`${celulaIndicator} font-normal`}>Zile în plus</th>
                      <td className={celulaSuma}>{numar(r.zile, "zi", "zile")}</td>
                    </tr>
                  )}
                  <tr>
                    <th scope="row" className={`${celulaIndicator} font-normal`}>Gradația la stat</th>
                    <td className={celulaSuma}>{r ? (r.gradatie.gradatie === 0 ? "încă niciuna" : r.gradatie.gradatie) : "—"}</td>
                  </tr>
                  <tr>
                    <th scope="row" className={`${celulaIndicator} font-normal`}>Spor la stat</th>
                    <td className={celulaSuma}>{r ? r.gradatie.sporCumulat : "—"}</td>
                  </tr>
                  <tr>
                    <th scope="row" className={`${celulaIndicator} font-normal`}>Până la {STAGIU_MINIM_PENSIE_ANI} ani</th>
                    <td className={celulaSuma}>{r ? formatLuniInAni(r.luniRamaseStagiuMinimPensie) : "—"}</td>
                  </tr>
                  <tr>
                    <th scope="row" className={`${celulaIndicator} font-normal`}>Până la {STAGIU_COMPLET_PENSIE_ANI} de ani</th>
                    <td className={celulaSuma}>{r ? formatLuniInAni(r.luniRamaseStagiuCompletPensie) : "—"}</td>
                  </tr>
                  <tr>
                    <th scope="row" className={`${celulaIndicator} border-b-0 font-normal`}>Adaos la șomaj</th>
                    <td className={`${celulaSuma} border-b-0`}>{r ? `${r.cotaSomajProcent}%` : "—"}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {r && (
              <p className="mt-3 text-sm text-stone-600">
                Pentru pensie ai nevoie de cel puțin {STAGIU_MINIM_PENSIE_ANI} ani. Pensia întreagă cere {STAGIU_COMPLET_PENSIE_ANI} de ani.
              </p>
            )}

            {r && (
              <details className="mt-3 text-sm text-stone-600">
                <summary className="min-h-11 cursor-pointer py-3 font-medium text-stone-900">Detalii de calcul</summary>
                <p className="mb-2">
                  Am adunat {numar(r.zileTotale, "zi", "zile")} din {numar(r.perioadeValide, "perioadă", "perioade")}.
                  {r.zileScazute > 0 && ` Am scăzut ${numar(r.zileScazute, "zi", "zile")} fără plată.`}
                </p>
                {r.zileSuprapuseEliminate > 0 && (
                  <p className="mb-2">
                    {numar(r.zileSuprapuseEliminate, "zi suprapusă", "zile suprapuse")} între contracte s-au numărat o singură dată.
                  </p>
                )}
                <p>
                  {r.gradatie.aniUrmator
                    ? `Următoarea gradație de vechime la stat este la ${r.gradatie.aniUrmator} ani. `
                    : "Ești la gradația maximă de vechime la stat. "}
                  Extrasele oficiale se descarcă din REGES-ONLINE și cnpp.ro.
                </p>
              </details>
            )}
          </div>

          {r && (
            <div className="mt-4">
              <FeedbackContextual context="calcul" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
