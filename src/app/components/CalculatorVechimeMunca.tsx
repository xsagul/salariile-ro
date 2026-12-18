"use client";

import { useState } from "react";
import FeedbackContextual from "@/app/components/FeedbackContextual";
import IconCalculeaza from "@/app/components/IconCalculeaza";
import { SPATIU_JOS } from "@/app/components/ui";
import {
  STAGIU_COMPLET_PENSIE_ANI,
  STAGIU_MINIM_PENSIE_ANI,
  calculeazaVechime,
  formateazaDataRo,
  isoLaDataRo,
  parseazaDataRoLaIso,
  type PerioadaMunca,
  type RezultatVechime,
} from "@/lib/vechime-munca";
import { deruleazaLaRezultat } from "@/lib/deruleaza-la-rezultat";
import { masoaraCalcul } from "@/lib/analytics";

const fmt = (n: number) => new Intl.NumberFormat("ro-RO").format(n);

const colHeader = "mb-4 border-b border-stone-200 pb-2 text-lg font-medium text-stone-900";
const tabelRezultat = "w-full table-fixed border-collapse text-sm tabular-nums text-stone-700";
const celulaIndicator = "border-b border-r border-stone-300 px-3 py-3 text-left";
const celulaSuma = "border-b border-stone-300 px-3 py-3 text-right whitespace-nowrap";

type RezultatAfisat = {
  rezultat: RezultatVechime;
  key: string;
};

function formatLuniInAni(luniTotale: number): string {
  if (luniTotale <= 0) return "Îndeplinit";
  const ani = Math.floor(luniTotale / 12);
  const luni = luniTotale % 12;
  if (ani === 0) return `− ${luni} ${luni === 1 ? "lună" : "luni"}`;
  if (luni === 0) return `− ${ani} ${ani === 1 ? "an" : "ani"}`;
  return `− ${ani}a ${luni}l`;
}

function astaziRo(): string {
  const d = new Date();
  const zi = String(d.getDate()).padStart(2, "0");
  const luna = String(d.getMonth() + 1).padStart(2, "0");
  return `${zi}.${luna}.${d.getFullYear()}`;
}

function IconCalendar() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

/**
 * Câmp hibrid de dată (Varianta 3): tastare rapidă numerică auto-formatată ZZ.LL.AAAA
 * + iconiță discretă de calendar (44×44 px) care deschide selectorul nativ pe mobil și PC
 * fără bug-ul de overflow al lui <input type="date"> pe iOS.
 */
function CampData({
  id,
  eticheta,
  valoare,
  invalid,
  onChange,
  actiuneDreapta,
}: {
  id: string;
  eticheta: string;
  valoare: string;
  invalid: boolean;
  onChange: (valoareNoua: string) => void;
  actiuneDreapta?: React.ReactNode;
}) {
  const isoValid = parseazaDataRoLaIso(valoare) ?? "";

  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-stone-600">
          {eticheta}
        </label>
        {actiuneDreapta}
      </div>
      <div
        className={`flex min-h-11 min-w-0 overflow-hidden rounded border bg-surface transition focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)] ${
          invalid ? "border-stone-500" : "border-stone-300 focus-within:border-stone-400"
        }`}
      >
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="next"
          maxLength={10}
          placeholder="ZZ.LL.AAAA"
          aria-invalid={invalid}
          value={valoare}
          onChange={(e) => onChange(formateazaDataRo(e.target.value))}
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 placeholder:text-stone-400 outline-none sm:text-sm"
        />
        <div
          className="relative flex w-11 shrink-0 items-center justify-center overflow-hidden border-l border-stone-200 text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
          title="Alege din calendar"
        >
          <IconCalendar />
          <input
            type="date"
            tabIndex={-1}
            value={isoValid}
            aria-label={`Alege data „${eticheta}” din calendar`}
            onClick={(e) => {
              try {
                (e.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.();
              } catch {
                // Unele browsere mobile deschid selectorul nativ automat fără showPicker().
              }
            }}
            onChange={(e) => {
              const ro = isoLaDataRo(e.target.value);
              if (ro) onChange(ro);
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}

export default function CalculatorVechimeMunca() {
  const [perioade, setPerioade] = useState<PerioadaMunca[]>([{ deLa: "", panaLa: "" }]);
  const [eroare, setEroare] = useState(false);
  const [rezAfisat, setRezAfisat] = useState<RezultatAfisat | null>(null);

  const cheieCurenta = JSON.stringify(perioade);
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
    const rez = calculeazaVechime(perioadeIso);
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
              Completează cel puțin o perioadă validă în format ZZ.LL.AAAA (data de început înainte de data de sfârșit).
            </p>
          )}

          <button
            type="button"
            onClick={adaugaPerioada}
            className="mb-5 flex min-h-11 w-full items-center justify-center rounded border border-dashed border-stone-300 px-4 text-xs font-medium text-stone-600 transition-colors hover:border-stone-400 hover:text-stone-700"
          >
            + Adaugă încă o perioadă
          </button>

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
                <colgroup><col /><col className="w-36 sm:w-44" /></colgroup>
                <thead>
                  <tr className="bg-canvas">
                    <th scope="col" className={`${celulaIndicator} font-medium`}>Indicator</th>
                    <th scope="col" className={`${celulaSuma} font-medium`}>Valoare</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-stone-900 font-bold text-white">
                    <th scope="row" className="border-r border-stone-600 px-3 py-3 text-left">Vechime totală</th>
                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      {r ? <span className="marcaj">{r.ani}a {r.luni}l {r.zile}z</span> : "—"}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className={`${celulaIndicator} font-normal`}>Gradație la stat</th>
                    <td className={celulaSuma}>{r ? `Gr. ${r.gradatie.gradatie} (${r.gradatie.sporCumulat})` : "—"}</td>
                  </tr>
                  <tr>
                    <th scope="row" className={`${celulaIndicator} font-normal`}>Stagiu minim pensie ({STAGIU_MINIM_PENSIE_ANI} ani)</th>
                    <td className={celulaSuma}>{r ? formatLuniInAni(r.luniRamaseStagiuMinimPensie) : "—"}</td>
                  </tr>
                  <tr>
                    <th scope="row" className={`${celulaIndicator} font-normal`}>Stagiu complet pensie ({STAGIU_COMPLET_PENSIE_ANI} ani)</th>
                    <td className={celulaSuma}>{r ? formatLuniInAni(r.luniRamaseStagiuCompletPensie) : "—"}</td>
                  </tr>
                  <tr>
                    <th scope="row" className={`${celulaIndicator} border-b-0 font-normal`}>Cotă ajutor de șomaj</th>
                    <td className={`${celulaSuma} border-b-0`}>{r ? `${r.cotaSomajProcent}%` : "—"}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {r && (
              <details className="mt-3 text-sm text-stone-600">
                <summary className="min-h-11 cursor-pointer py-3 font-medium text-stone-900">Detalii de calcul</summary>
                <p className="mb-2">
                  Total exact: <strong className="font-medium text-stone-900">{r.ani} ani, {r.luni} luni și {r.zile} zile</strong> ({fmt(r.zileTotale)} zile calendaristice din {r.perioadeValide} {r.perioadeValide === 1 ? "perioadă" : "perioade"}).
                </p>
                {r.zileSuprapuseEliminate > 0 && (
                  <p className="mb-2">
                    Au fost eliminate {fmt(r.zileSuprapuseEliminate)} zile suprapuse între contracte simultane.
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
