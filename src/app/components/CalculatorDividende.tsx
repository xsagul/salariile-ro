"use client";

import { useState } from "react";
import FeedbackContextual from "@/app/components/FeedbackContextual";
import IconCalculeaza from "@/app/components/IconCalculeaza";
import { SPATIU_JOS } from "@/app/components/ui";
import {
  PLAFON_CASS_6,
  PLAFON_CASS_12,
  PLAFON_CASS_24,
  calculeazaDividende,
  calculeazaSrlDividende,
  type RegimSrlDividende,
  type RezultatDividende,
  type RezultatSrlLaMana,
} from "@/lib/dividende";
import { deruleazaLaRezultat } from "@/lib/deruleaza-la-rezultat";
import { masoaraCalcul } from "@/lib/analytics";

const fmt = (n: number) => new Intl.NumberFormat("ro-RO").format(Math.round(n));
const suma = (n: number | undefined, semn = "") => (n === undefined ? "—" : `${semn}${fmt(n)} lei`);

const fieldLabel = "mb-2 block text-xs font-medium text-stone-600";
const colHeader = "mb-4 border-b border-stone-200 pb-2 text-lg font-medium text-stone-900";
const tabelRezultat = "w-full table-fixed border-collapse text-sm tabular-nums text-stone-700";
const celulaIndicator = "border-b border-r border-stone-300 px-3 py-3 text-left";
const celulaSuma = "border-b border-stone-300 px-3 py-3 text-right whitespace-nowrap";

type ModCalcul = "dividend" | "srl";

type RezultatAfisat =
  | { mod: "dividend"; date: RezultatDividende; key: string }
  | { mod: "srl"; date: RezultatSrlLaMana; key: string };

function RandRezultat({
  eticheta,
  valoare,
  retinere = false,
  ultim = false,
}: {
  eticheta: string;
  valoare: number | undefined;
  retinere?: boolean;
  ultim?: boolean;
}) {
  const b = ultim ? "border-b-0 " : "";
  return (
    <tr>
      <th scope="row" className={`${b}${celulaIndicator} font-normal`}>{eticheta}</th>
      <td className={`${b}${celulaSuma}`}>
        {valoare === undefined ? "—" : valoare === 0 && retinere ? "0 lei" : suma(valoare, retinere ? "− " : "")}
      </td>
    </tr>
  );
}

export default function CalculatorDividende() {
  const [mod, setMod] = useState<ModCalcul>("dividend");
  const [sumaBruta, setSumaBruta] = useState("");
  const [cheltuieliSrl, setCheltuieliSrl] = useState("");
  const [regimSrl, setRegimSrl] = useState<RegimSrlDividende>("micro");
  const [alteVenituri, setAlteVenituri] = useState("");
  const [avansat, setAvansat] = useState(false);
  const [eroareSuma, setEroareSuma] = useState(false);
  const [rezAfisat, setRezAfisat] = useState<RezultatAfisat | null>(null);

  const cheieCurenta = JSON.stringify({ mod, sumaBruta, cheltuieliSrl, regimSrl, alteVenituri });
  const stale = rezAfisat !== null && rezAfisat.key !== cheieCurenta;

  const calculeaza = () => {
    const val = Number(sumaBruta);
    if (!val || val <= 0) {
      setEroareSuma(true);
      return;
    }
    setEroareSuma(false);
    const extra = Number(alteVenituri) || 0;

    if (mod === "dividend") {
      const rez = calculeazaDividende(val, { alteVenituriNeteExtrasalariale: extra });
      if (!rez) return;
      setRezAfisat({ mod: "dividend", date: rez, key: cheieCurenta });
      masoaraCalcul("dividende", { varianta: "dividend_brut" });
    } else {
      const ch = Number(cheltuieliSrl) || 0;
      const rez = calculeazaSrlDividende({
        venituri: val,
        cheltuieli: ch,
        regim: regimSrl,
        alteVenituriNeteExtrasalariale: extra,
      });
      if (!rez) {
        setEroareSuma(true);
        return;
      }
      setRezAfisat({ mod: "srl", date: rez, key: cheieCurenta });
      masoaraCalcul("dividende", { varianta: `srl_${regimSrl}` });
    }
    deruleazaLaRezultat("rezultat-dividende", "calc-dividende");
  };

  const rDiv = rezAfisat?.mod === "dividend" ? rezAfisat.date : rezAfisat?.mod === "srl" ? rezAfisat.date.dividende : undefined;
  const rSrl = rezAfisat?.mod === "srl" ? rezAfisat.date : undefined;

  return (
    <section className="border-b border-stone-200 bg-canvas" aria-labelledby="calculator-dividende-titlu">
      <div id="calc-dividende" className={`mx-auto grid max-w-6xl items-start gap-6 px-4 pt-5 sm:px-6 sm:pt-6 ${SPATIU_JOS} md:grid-cols-5`}>
        <form
          className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            calculeaza();
          }}
        >
          <h2 id="calculator-dividende-titlu" className={colHeader}>Date de calcul</h2>

          <div className="mb-5 grid grid-cols-2 gap-1.5 rounded border border-stone-200 bg-canvas p-1">
            {(
              [
                { id: "dividend", label: "Dividend brut" },
                { id: "srl", label: "Încasări SRL" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={mod === tab.id}
                onClick={() => {
                  setMod(tab.id);
                  setEroareSuma(false);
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
            <label htmlFor="div-suma" className={fieldLabel}>
              {mod === "dividend" ? "Dividende brute distribuite (pe an)" : "Încasări anuale SRL"}
            </label>
            <div
              className={`flex min-w-0 overflow-hidden rounded border bg-surface transition focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)] ${
                eroareSuma ? "border-stone-500" : "border-stone-300 focus-within:border-stone-400"
              }`}
            >
              <input
                id="div-suma"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                enterKeyHint="done"
                value={sumaBruta ? fmt(Number(sumaBruta)) : ""}
                placeholder={mod === "dividend" ? "ex: 100.000" : "ex: 200.000"}
                aria-invalid={eroareSuma}
                onChange={(e) => {
                  setSumaBruta(e.target.value.replace(/\D/g, "").slice(0, 9));
                  if (eroareSuma) setEroareSuma(false);
                }}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
              />
              <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                lei / an
              </span>
            </div>
            {eroareSuma && (
              <p role="alert" className="mt-2 text-xs font-medium text-stone-900">
                {mod === "dividend"
                  ? "Introdu suma dividendelor brute."
                  : "Introdu încasările anuale (mai mari decât cheltuielile)."}
              </p>
            )}
          </div>

          {mod === "srl" && (
            <>
              <fieldset className="mb-5 min-w-0">
                <legend className={fieldLabel}>Regim fiscal SRL</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "micro", label: "Microîntreprindere", sub: "1% pe venituri" },
                      { id: "profit", label: "Impozit pe profit", sub: "16% pe profit" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={regimSrl === opt.id}
                      onClick={() => setRegimSrl(opt.id)}
                      className={`min-h-11 min-w-0 rounded border px-2 py-1.5 text-center text-xs font-medium transition-colors sm:text-sm ${
                        regimSrl === opt.id
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-300 bg-surface text-stone-700 hover:bg-canvas"
                      }`}
                    >
                      <span className="block">{opt.label}</span>
                      <span className={`block text-[11px] font-normal ${regimSrl === opt.id ? "text-stone-300" : "text-stone-600"}`}>
                        {opt.sub}
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="mb-5 min-w-0">
                <label htmlFor="div-cheltuieli" className={fieldLabel}>Cheltuieli anuale deductibile (inclusiv salarii)</label>
                <div className="flex min-w-0 overflow-hidden rounded border border-stone-300 bg-surface transition focus-within:border-stone-400 focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)]">
                  <input
                    id="div-cheltuieli"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={cheltuieliSrl ? fmt(Number(cheltuieliSrl)) : ""}
                    placeholder="ex: 60.000"
                    onChange={(e) => setCheltuieliSrl(e.target.value.replace(/\D/g, "").slice(0, 9))}
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                  />
                  <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                    lei / an
                  </span>
                </div>
              </div>
            </>
          )}

          <button
            type="button"
            aria-expanded={avansat}
            aria-controls="optiuni-avansate-div"
            onClick={() => {
              if (avansat) setAlteVenituri("");
              setAvansat(!avansat);
            }}
            className="mb-5 flex min-h-11 w-full items-center justify-center rounded border border-dashed border-stone-300 px-4 text-xs font-medium text-stone-600 transition-colors hover:border-stone-400 hover:text-stone-700"
          >
            {avansat ? "▲ Ascunde opțiuni avansate" : "▼ Opțiuni avansate"}
          </button>

          {avansat && (
            <div id="optiuni-avansate-div" className="mb-5 min-w-0">
              <label htmlFor="div-extra" className={fieldLabel}>Alte venituri nete extrasalariale (chirii, dobânzi, bursă)</label>
              <div className="flex min-w-0 overflow-hidden rounded border border-stone-300 bg-surface transition focus-within:border-stone-400 focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)]">
                <input
                  id="div-extra"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={alteVenituri ? fmt(Number(alteVenituri)) : ""}
                  placeholder="ex: 10.000"
                  onChange={(e) => setAlteVenituri(e.target.value.replace(/\D/g, "").slice(0, 9))}
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                />
                <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                  lei / an
                </span>
              </div>
              <p className="mt-1.5 text-xs text-stone-600">
                Se cumulează cu dividendele nete la verificarea pragurilor CASS (6, 12, 24 salarii minime).
              </p>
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
          id="rezultat-dividende"
          className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-3"
          aria-live="polite"
        >
          <h2 className={colHeader}>Rezultat calcul</h2>

          {stale && (
            <p className="mb-4 rounded border border-stone-300 bg-canvas px-3 py-2 text-xs text-stone-600" role="status">
              Ai modificat datele – apasă <strong className="font-medium text-stone-900">Calculează</strong> pentru actualizare.
            </p>
          )}

          <div aria-hidden={!rDiv} className={stale ? "opacity-50 transition-opacity" : "transition-opacity"}>
            <div className="overflow-hidden rounded border border-stone-300">
              <table aria-label="Calcul taxe dividende și sumă netă" className={tabelRezultat}>
                <colgroup><col /><col className="w-32 sm:w-40" /></colgroup>
                <thead>
                  <tr className="bg-canvas">
                    <th scope="col" className={`${celulaIndicator} font-medium`}>Indicator</th>
                    <th scope="col" className={`${celulaSuma} font-medium`}>Sumă</th>
                  </tr>
                </thead>
                <tbody>
                  {rSrl && (
                    <>
                      <RandRezultat eticheta="Încasări SRL" valoare={rSrl.venituri} />
                      <RandRezultat
                        eticheta={rSrl.regim === "micro" ? "Impozit micro (1%)" : "Impozit pe profit (16%)"}
                        valoare={rSrl.impozitFirma}
                        retinere
                      />
                    </>
                  )}
                  <RandRezultat eticheta="Dividende brute distribuite" valoare={rDiv?.dividendBrut} />
                  <RandRezultat eticheta="Impozit pe dividende (16%, reținut de firmă)" valoare={rDiv?.impozitDividende} retinere />
                  <RandRezultat eticheta="Dividende nete intrate în cont" valoare={rDiv?.dividendDupaImpozit} />
                  <RandRezultat
                    eticheta={
                      rDiv
                        ? rDiv.pragCass === 0
                          ? "CASS 10% (sub plafonul de 6 salarii)"
                          : `CASS 10% (plafon ${rDiv.pragCass} salarii · Declarația Unică)`
                        : "CASS 10% (Declarația Unică)"
                    }
                    valoare={rDiv?.cassSuplimentar}
                    retinere
                  />
                  <tr className="bg-stone-900 font-bold text-white">
                    <th scope="row" className="border-r border-stone-600 px-3 py-3 text-left">Îți rămân net în mână</th>
                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      {rDiv ? <span className="marcaj">{suma(rDiv.ramasInMana)}</span> : "—"}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {rDiv && (
              <div className="mt-3 overflow-hidden rounded border border-stone-300">
                <table aria-label="Rezumat taxe și prag CASS" className={tabelRezultat}>
                  <colgroup><col /><col className="w-32 sm:w-40" /></colgroup>
                  <tbody>
                    <RandRezultat
                      eticheta={rSrl ? "Total taxe (firmă + dividende + CASS)" : "Total taxe (impozit + CASS)"}
                      valoare={rSrl ? rSrl.totalTaxeFirmaSiAsociat : rDiv.totalTaxe}
                    />
                    <tr>
                      <th scope="row" className={`${celulaIndicator} border-b-0 font-normal`}>
                        Rată efectivă de taxare
                      </th>
                      <td className={`${celulaSuma} border-b-0 font-medium text-stone-900`}>
                        {(rSrl ? rSrl.rataTotalaProcent : rDiv.rataEfectivaProcent).toLocaleString("ro-RO", { maximumFractionDigits: 1 })}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {rDiv && (
              <details className="mt-3 text-sm text-stone-600">
                <summary className="min-h-11 cursor-pointer py-3 font-medium text-stone-900">Detalii de calcul și praguri CASS</summary>
                <p className="mb-2">
                  Plafoanele CASS pentru dividendele încasate în 2026 sunt calculate la salariul minim de la 1 ianuarie (4.050 lei):{" "}
                  <strong>{fmt(PLAFON_CASS_6)} lei</strong> (6 salarii), <strong>{fmt(PLAFON_CASS_12)} lei</strong> (12 salarii) și{" "}
                  <strong>{fmt(PLAFON_CASS_24)} lei</strong> (24 salarii).
                </p>
                {rDiv.marjaPanaLaUrmatorulPrag !== null && rDiv.urmatorulPrag !== null ? (
                  <p className="mb-2">
                    Mai ai o marjă de <strong>{fmt(rDiv.marjaPanaLaUrmatorulPrag)} lei</strong> (venit net extrasalarial) până la pragul de{" "}
                    {rDiv.urmatorulPrag} salarii minime.
                  </p>
                ) : (
                  <p className="mb-2">
                    Ești pe plafonul maxim de 24 de salarii minime (CASS plafonat la 9.720 lei/an, indiferent cât încasezi peste acest prag).
                  </p>
                )}
                <p>
                  Impozitul de 16% se reține și se plătește de către firmă până pe 25 ale lunii următoare plății; CASS se declară și se plătește de asociat prin Declarația Unică până pe 25 mai a anului următor.
                </p>
              </details>
            )}
          </div>

          {rDiv && (
            <div className="mt-4">
              <FeedbackContextual context="calcul" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
