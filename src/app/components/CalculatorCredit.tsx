"use client";

import { useState } from "react";
import FeedbackContextual from "@/app/components/FeedbackContextual";
import IconCalculeaza from "@/app/components/IconCalculeaza";
import { SPATIU_JOS } from "@/app/components/ui";
import {
  calculeazaCredit,
  calculeazaEligibilitateCredit,
  type RezultatCredit,
  type RezultatEligibilitate,
  type TipRambursare,
} from "@/lib/credit";
import { deruleazaLaRezultat } from "@/lib/deruleaza-la-rezultat";
import { masoaraCalcul } from "@/lib/analytics";

const fmt = (n: number) => new Intl.NumberFormat("ro-RO").format(Math.round(n));
const suma = (n: number | undefined) => (n === undefined ? "—" : `${fmt(n)} lei`);

const fieldLabel = "mb-2 block text-xs font-medium text-stone-600";
const colHeader = "mb-4 border-b border-stone-200 pb-2 text-lg font-medium text-stone-900";
const tabelRezultat = "w-full table-fixed border-collapse text-sm tabular-nums text-stone-700";
const celulaIndicator = "border-b border-r border-stone-300 px-3 py-3 text-left";
const celulaSuma = "border-b border-stone-300 px-3 py-3 text-right whitespace-nowrap";

type ModCredit = "rata" | "eligibilitate";

type RezultatAfisat =
  | { mod: "rata"; date: RezultatCredit; key: string }
  | { mod: "eligibilitate"; date: RezultatEligibilitate; key: string };

function parseDecimal(raw: string): number {
  const norm = raw.replace(",", ".").replace(/[^0-9.]/g, "");
  const val = Number(norm);
  return Number.isFinite(val) ? val : NaN;
}

function RandRezultat({
  eticheta,
  valoare,
  ultim = false,
}: {
  eticheta: string;
  valoare: number | undefined;
  ultim?: boolean;
}) {
  const b = ultim ? "border-b-0 " : "";
  return (
    <tr>
      <th scope="row" className={`${b}${celulaIndicator} font-normal`}>{eticheta}</th>
      <td className={`${b}${celulaSuma}`}>{suma(valoare)}</td>
    </tr>
  );
}

export default function CalculatorCredit() {
  const [mod, setMod] = useState<ModCredit>("rata");
  const [sumaCredit, setSumaCredit] = useState("");
  const [venitNet, setVenitNet] = useState("");
  const [dobanda, setDobanda] = useState("6,5");
  const [ani, setAni] = useState("25");
  const [tipRambursare, setTipRambursare] = useState<TipRambursare>("egale");
  const [primaLocuinta, setPrimaLocuinta] = useState(false);
  const [comisionLunar, setComisionLunar] = useState("");
  const [anticipataLunara, setAnticipataLunara] = useState("");
  const [rateExistente, setRateExistente] = useState("");
  const [limitaCarduri, setLimitaCarduri] = useState("");
  const [avansat, setAvansat] = useState(false);
  const [eroarePrincipal, setEroarePrincipal] = useState(false);
  const [eroareDobanda, setEroareDobanda] = useState(false);
  const [eroareAni, setEroareAni] = useState(false);
  const [rezAfisat, setRezAfisat] = useState<RezultatAfisat | null>(null);

  const cheieCurenta = JSON.stringify({
    mod,
    sumaCredit,
    venitNet,
    dobanda,
    ani,
    tipRambursare,
    primaLocuinta,
    comisionLunar,
    anticipataLunara,
    rateExistente,
    limitaCarduri,
  });
  const stale = rezAfisat !== null && rezAfisat.key !== cheieCurenta;

  const calculeaza = () => {
    const d = parseDecimal(dobanda);
    const nrAni = Number(ani);
    const badDobanda = !Number.isFinite(d) || d < 0 || d > 50;
    const badAni = !Number.isFinite(nrAni) || nrAni < 1 || nrAni > 35;

    setEroareDobanda(badDobanda);
    setEroareAni(badAni);

    if (mod === "rata") {
      const s = Number(sumaCredit);
      const badSuma = !s || s <= 0;
      setEroarePrincipal(badSuma);
      if (badSuma || badDobanda || badAni) return;

      const rez = calculeazaCredit({
        suma: s,
        dobandaAnuala: d,
        luni: Math.round(nrAni * 12),
        tipRambursare,
        comisionLunar: Number(comisionLunar) || 0,
        rambursareAnticipataLunara: Number(anticipataLunara) || 0,
      });
      if (!rez) return;
      setRezAfisat({ mod: "rata", date: rez, key: cheieCurenta });
      masoaraCalcul("credit", { varianta: `rata_${tipRambursare}`, avansat });
    } else {
      const v = Number(venitNet);
      const badVenit = !v || v <= 0;
      setEroarePrincipal(badVenit);
      if (badVenit || badDobanda || badAni) return;

      const rez = calculeazaEligibilitateCredit({
        venitNetLunar: v,
        rateExistente: Number(rateExistente) || 0,
        limitaCarduriCredit: Number(limitaCarduri) || 0,
        primaLocuinta,
        dobandaAnuala: d,
        luni: Math.round(nrAni * 12),
      });
      if (!rez) return;
      setRezAfisat({ mod: "eligibilitate", date: rez, key: cheieCurenta });
      masoaraCalcul("credit", { varianta: primaLocuinta ? "eligibilitate_45" : "eligibilitate_40", avansat });
    }

    deruleazaLaRezultat("rezultat-credit", "calc-credit");
  };

  const rRata = rezAfisat?.mod === "rata" ? rezAfisat.date : undefined;
  const rElig = rezAfisat?.mod === "eligibilitate" ? rezAfisat.date : undefined;

  return (
    <section className="border-b border-stone-200 bg-canvas" aria-labelledby="calculator-credit-titlu">
      <div id="calc-credit" className={`mx-auto grid max-w-6xl items-start gap-6 px-4 pt-5 sm:px-6 sm:pt-6 ${SPATIU_JOS} md:grid-cols-5`}>
        <form
          className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            calculeaza();
          }}
        >
          <h2 id="calculator-credit-titlu" className={colHeader}>Datele creditului</h2>

          <div className="mb-5 grid grid-cols-2 gap-1.5 rounded border border-stone-200 bg-canvas p-1">
            {(
              [
                { id: "rata", label: "Calculează rata" },
                { id: "eligibilitate", label: "Cât credit poți lua" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={mod === tab.id}
                onClick={() => {
                  setMod(tab.id);
                  setEroarePrincipal(false);
                }}
                className={`min-h-11 rounded px-2 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  mod === tab.id ? "bg-stone-900 text-white" : "text-stone-700 hover:bg-surface"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mb-5 min-w-0">
            <label htmlFor="cr-principal" className={fieldLabel}>
              {mod === "rata" ? "Suma împrumutată" : "Venit net lunar (salariu în mână)"}
            </label>
            <div
              className={`flex min-w-0 overflow-hidden rounded border bg-surface transition focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)] ${
                eroarePrincipal ? "border-stone-500" : "border-stone-300 focus-within:border-stone-400"
              }`}
            >
              <input
                id="cr-principal"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                enterKeyHint="next"
                value={mod === "rata" ? (sumaCredit ? fmt(Number(sumaCredit)) : "") : (venitNet ? fmt(Number(venitNet)) : "")}
                placeholder={mod === "rata" ? "ex: 350.000" : "ex: 7.000"}
                aria-invalid={eroarePrincipal}
                onChange={(e) => {
                  const clean = e.target.value.replace(/\D/g, "").slice(0, 9);
                  if (mod === "rata") setSumaCredit(clean);
                  else setVenitNet(clean);
                  if (eroarePrincipal) setEroarePrincipal(false);
                }}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
              />
              <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                {mod === "rata" ? "lei" : "lei / lună"}
              </span>
            </div>
            {eroarePrincipal && (
              <p role="alert" className="mt-2 text-xs font-medium text-stone-900">
                {mod === "rata" ? "Introdu suma creditului." : "Introdu venitul net lunar."}
              </p>
            )}
          </div>

          <div className="mb-5 grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <label htmlFor="cr-dobanda" className={fieldLabel}>Dobândă anuală</label>
              <div
                className={`flex min-w-0 overflow-hidden rounded border bg-surface transition focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)] ${
                  eroareDobanda ? "border-stone-500" : "border-stone-300 focus-within:border-stone-400"
                }`}
              >
                <input
                  id="cr-dobanda"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={dobanda}
                  placeholder="ex: 6,5"
                  aria-invalid={eroareDobanda}
                  onChange={(e) => {
                    setDobanda(e.target.value.replace(/[^0-9.,]/g, "").slice(0, 6));
                    if (eroareDobanda) setEroareDobanda(false);
                  }}
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                />
                <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-2.5 text-xs font-medium text-stone-600">
                  % / an
                </span>
              </div>
            </div>

            <div className="min-w-0">
              <label htmlFor="cr-ani" className={fieldLabel}>Durată (1–35 ani)</label>
              <div
                className={`flex min-w-0 overflow-hidden rounded border bg-surface transition focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)] ${
                  eroareAni ? "border-stone-500" : "border-stone-300 focus-within:border-stone-400"
                }`}
              >
                <input
                  id="cr-ani"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={ani}
                  placeholder="ex: 25"
                  aria-invalid={eroareAni}
                  onChange={(e) => {
                    setAni(e.target.value.replace(/\D/g, "").slice(0, 2));
                    if (eroareAni) setEroareAni(false);
                  }}
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                />
                <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-2.5 text-xs font-medium text-stone-600">
                  ani
                </span>
              </div>
            </div>
          </div>

          {mod === "rata" ? (
            <fieldset className="mb-5 min-w-0">
              <legend className={fieldLabel}>Tip de rate</legend>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "egale", label: "Rate egale", sub: "anuități fixe" },
                    { id: "descrescatoare", label: "Rate descrescătoare", sub: "dobândă mai mică" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={tipRambursare === opt.id}
                    onClick={() => setTipRambursare(opt.id)}
                    className={`min-h-11 min-w-0 rounded border px-2 py-1.5 text-center text-xs font-medium transition-colors sm:text-sm ${
                      tipRambursare === opt.id
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-300 bg-surface text-stone-700 hover:bg-canvas"
                    }`}
                  >
                    <span className="block">{opt.label}</span>
                    <span className={`block text-[11px] font-normal ${tipRambursare === opt.id ? "text-stone-300" : "text-stone-600"}`}>
                      {opt.sub}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
          ) : (
            <label className="mb-5 flex min-h-11 cursor-pointer items-center gap-3 py-1 text-sm text-stone-700">
              <input
                type="checkbox"
                checked={primaLocuinta}
                onChange={(e) => setPrimaLocuinta(e.target.checked)}
                className="h-5 w-5 shrink-0 accent-stone-900"
              />
              Prima locuință (grad de îndatorare BNR 45% în loc de 40%)
            </label>
          )}

          <button
            type="button"
            aria-expanded={avansat}
            aria-controls="optiuni-avansate-credit"
            onClick={() => {
              if (avansat) {
                setComisionLunar("");
                setAnticipataLunara("");
                setRateExistente("");
                setLimitaCarduri("");
              }
              setAvansat(!avansat);
            }}
            className="mb-5 flex min-h-11 w-full items-center justify-center rounded border border-dashed border-stone-300 px-4 text-xs font-medium text-stone-600 transition-colors hover:border-stone-400 hover:text-stone-700"
          >
            {avansat ? "▲ Ascunde opțiuni avansate" : "▼ Opțiuni avansate"}
          </button>

          {avansat && (
            <div id="optiuni-avansate-credit" className="mb-5 space-y-4">
              {mod === "rata" ? (
                <>
                  <div>
                    <label htmlFor="cr-extra" className={fieldLabel}>Rambursare anticipată lunară (cu scăderea perioadei)</label>
                    <div className="flex min-w-0 overflow-hidden rounded border border-stone-300 bg-surface transition focus-within:border-stone-400 focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)]">
                      <input
                        id="cr-extra"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={anticipataLunara ? fmt(Number(anticipataLunara)) : ""}
                        placeholder="ex: 500"
                        onChange={(e) => setAnticipataLunara(e.target.value.replace(/\D/g, "").slice(0, 7))}
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                      />
                      <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                        lei / lună
                      </span>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="cr-comision" className={fieldLabel}>Comision lunar de administrare / asigurare</label>
                    <div className="flex min-w-0 overflow-hidden rounded border border-stone-300 bg-surface transition focus-within:border-stone-400 focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)]">
                      <input
                        id="cr-comision"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={comisionLunar ? fmt(Number(comisionLunar)) : ""}
                        placeholder="ex: 50"
                        onChange={(e) => setComisionLunar(e.target.value.replace(/\D/g, "").slice(0, 5))}
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                      />
                      <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                        lei / lună
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label htmlFor="cr-rate-vechi" className={fieldLabel}>Rate lunare la alte credite active</label>
                    <div className="flex min-w-0 overflow-hidden rounded border border-stone-300 bg-surface transition focus-within:border-stone-400 focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)]">
                      <input
                        id="cr-rate-vechi"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={rateExistente ? fmt(Number(rateExistente)) : ""}
                        placeholder="ex: 600"
                        onChange={(e) => setRateExistente(e.target.value.replace(/\D/g, "").slice(0, 7))}
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                      />
                      <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                        lei / lună
                      </span>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="cr-carduri" className={fieldLabel}>Limita totală a cardurilor de credit / overdraft</label>
                    <div className="flex min-w-0 overflow-hidden rounded border border-stone-300 bg-surface transition focus-within:border-stone-400 focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)]">
                      <input
                        id="cr-carduri"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={limitaCarduri ? fmt(Number(limitaCarduri)) : ""}
                        placeholder="ex: 10.000"
                        onChange={(e) => setLimitaCarduri(e.target.value.replace(/\D/g, "").slice(0, 7))}
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                      />
                      <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                        lei (3% / lună)
                      </span>
                    </div>
                  </div>
                </>
              )}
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
          id="rezultat-credit"
          className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-3"
          aria-live="polite"
        >
          <h2 className={colHeader}>Rezultat calcul</h2>

          {stale && (
            <p className="mb-4 rounded border border-stone-300 bg-canvas px-3 py-2 text-xs text-stone-600" role="status">
              Ai modificat datele – apasă <strong className="font-medium text-stone-900">Calculează</strong> pentru actualizare.
            </p>
          )}

          <div aria-hidden={!rezAfisat} className={stale ? "opacity-50 transition-opacity" : "transition-opacity"}>
            {mod === "rata" ? (
              <>
                <div className="overflow-hidden rounded border border-stone-300">
                  <table aria-label="Rezultat simulare rată credit" className={tabelRezultat}>
                    <colgroup><col /><col className="w-32 sm:w-40" /></colgroup>
                    <thead>
                      <tr className="bg-canvas">
                        <th scope="col" className={`${celulaIndicator} font-medium`}>Indicator</th>
                        <th scope="col" className={`${celulaSuma} font-medium`}>Sumă</th>
                      </tr>
                    </thead>
                    <tbody>
                      <RandRezultat eticheta="Suma împrumutată" valoare={rRata?.suma} />
                      <RandRezultat eticheta="Dobândă totală" valoare={rRata?.dobandaTotala} />
                      {rRata && rRata.comisioaneTotale > 0 && (
                        <RandRezultat eticheta="Comisioane totale" valoare={rRata.comisioaneTotale} />
                      )}
                      <RandRezultat eticheta="Total de rambursat" valoare={rRata?.totalDePlata} />
                      {rRata && rRata.tipRambursare === "descrescatoare" && (
                        <RandRezultat eticheta="Ultima rată lunară" valoare={rRata.ultimaRata} />
                      )}
                      <tr className="bg-stone-900 font-bold text-white">
                        <th scope="row" className="border-r border-stone-600 px-3 py-3 text-left">
                          {rRata?.tipRambursare === "descrescatoare" ? "Prima rată lunară" : "Rată lunară"}
                        </th>
                        <td className="px-3 py-3 text-right whitespace-nowrap">
                          {rRata ? <span className="marcaj">{suma(rRata.primaRata)}</span> : "—"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {rRata && rRata.luniEconomisite > 0 && (
                  <div className="mt-3 rounded border border-stone-300 bg-canvas p-3 text-sm text-stone-700">
                    Cu rambursarea anticipată, termini creditul cu{" "}
                    <strong className="font-semibold text-stone-900">{rRata.luniEconomisite} luni mai devreme</strong> și
                    economisești <strong className="font-semibold text-stone-900">{fmt(rRata.dobandaEconomisita)} lei</strong>{" "}
                    la dobândă.
                  </div>
                )}

                {rRata && (
                  <details className="mt-3 text-sm text-stone-600">
                    <summary className="min-h-11 cursor-pointer py-3 font-medium text-stone-900">
                      Scadențar orientativ pe ani ({rRata.scadentarAnual.length} ani)
                    </summary>
                    <p className="mb-3">
                      Cost total față de suma împrumutată: <strong>{rRata.costProcentDinSuma.toLocaleString("ro-RO")}%</strong>{" "}
                      ({rRata.luniEfective} luni efective).
                    </p>
                    <div className="max-h-72 overflow-auto rounded border border-stone-200">
                      <table className="w-full border-collapse text-xs tabular-nums">
                        <thead>
                          <tr className="bg-antet text-stone-700">
                            <th scope="col" className="border-b border-stone-200 px-2 py-2 text-left">An</th>
                            <th scope="col" className="border-b border-stone-200 px-2 py-2 text-right">Principal</th>
                            <th scope="col" className="border-b border-stone-200 px-2 py-2 text-right">Dobândă</th>
                            <th scope="col" className="border-b border-stone-200 px-2 py-2 text-right">Sold final</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rRata.scadentarAnual.map((row) => (
                            <tr key={row.an} className="border-b border-stone-100 last:border-b-0">
                              <th scope="row" className="px-2 py-1.5 text-left font-medium text-stone-900">Anul {row.an}</th>
                              <td className="px-2 py-1.5 text-right">{fmt(row.principalAn)}</td>
                              <td className="px-2 py-1.5 text-right">{fmt(row.dobandaAn)}</td>
                              <td className="px-2 py-1.5 text-right font-medium text-stone-900">{fmt(row.soldFinal)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                )}
              </>
            ) : (
              <>
                <div className="overflow-hidden rounded border border-stone-300">
                  <table aria-label="Capacitate maximă de creditare BNR" className={tabelRezultat}>
                    <colgroup><col /><col className="w-32 sm:w-40" /></colgroup>
                    <thead>
                      <tr className="bg-canvas">
                        <th scope="col" className={`${celulaIndicator} font-medium`}>Indicator</th>
                        <th scope="col" className={`${celulaSuma} font-medium`}>Sumă</th>
                      </tr>
                    </thead>
                    <tbody>
                      <RandRezultat
                        eticheta={rElig ? `Plafon total rate (${rElig.gradMaximProcent}% BNR)` : "Plafon total rate (BNR)"}
                        valoare={rElig?.plafonTotalRate}
                      />
                      <RandRezultat eticheta="Rate și carduri existente" valoare={rElig?.obligatiiExistente} />
                      <RandRezultat eticheta="Rată maximă pentru credit nou" valoare={rElig?.rataMaximaNoua} />
                      <RandRezultat eticheta="Dobândă estimată pe toată perioada" valoare={rElig?.dobandaEstimata} />
                      <tr className="bg-stone-900 font-bold text-white">
                        <th scope="row" className="border-r border-stone-600 px-3 py-3 text-left">Credit maxim estimat</th>
                        <td className="px-3 py-3 text-right whitespace-nowrap">
                          {rElig ? <span className="marcaj">{suma(rElig.sumaMaximaCredit)}</span> : "—"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {rElig && (
                  <details className="mt-3 text-sm text-stone-600">
                    <summary className="min-h-11 cursor-pointer py-3 font-medium text-stone-900">Detalii de calcul BNR</summary>
                    <p>
                      Limita BNR pentru creditele în lei este de 40% din venitul net lunar (45% pentru prima locuință). Băncile pot aplica condiții suplimentare privind vechimea la angajator, avansul minim (15%–25%) și scorul de credit.
                    </p>
                  </details>
                )}
              </>
            )}
          </div>

          {rezAfisat && (
            <div className="mt-4">
              <FeedbackContextual context="calcul" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
