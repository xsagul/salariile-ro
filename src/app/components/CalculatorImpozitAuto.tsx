"use client";

import { useState } from "react";
import FeedbackContextual from "@/app/components/FeedbackContextual";
import IconCalculeaza from "@/app/components/IconCalculeaza";
import { SPATIU_JOS } from "@/app/components/ui";
import {
  NORME_POLUARE,
  PRAG_PLATA_INTEGRALA_LEI,
  PRAG_TAXA_LUX_AUTO,
  TIPURI_VEHICUL,
  calculeazaImpozitAuto,
  type NormaPoluare,
  type RezultatImpozitAuto,
  type TipVehicul,
} from "@/lib/impozit-auto";
import { deruleazaLaRezultat } from "@/lib/deruleaza-la-rezultat";
import { masoaraCalcul } from "@/lib/analytics";

const fmt = (n: number) => new Intl.NumberFormat("ro-RO").format(Math.round(n));
const suma = (n: number | undefined, semn = "") => (n === undefined ? "—" : `${semn}${fmt(n)} lei`);

const fieldLabel = "mb-2 block text-xs font-medium text-stone-600";
const colHeader = "mb-4 border-b border-stone-200 pb-2 text-lg font-medium text-stone-900";
const controlBox =
  "w-full min-w-0 rounded border border-stone-300 bg-surface px-3 py-2 text-base text-stone-900 outline-none transition focus:border-stone-400 focus:shadow-[0_0_6px_rgba(28,25,23,0.12)] sm:text-sm";
const tabelRezultat = "w-full table-fixed border-collapse text-sm tabular-nums text-stone-700";
const celulaIndicator = "border-b border-r border-stone-300 px-3 py-3 text-left";
const celulaSuma = "border-b border-stone-300 px-3 py-3 text-right whitespace-nowrap";

const CILINDREE_RAPIDA = [1199, 1461, 1598, 1968, 2497, 2993] as const;

function Chevron() {
  return (
    <svg
      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-600"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path d="M5 7.5l5 5 5-5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RandRezultat({
  eticheta,
  valoare,
  semn = "",
  ultim = false,
}: {
  eticheta: string;
  valoare: number | undefined;
  semn?: string;
  ultim?: boolean;
}) {
  const b = ultim ? "border-b-0 " : "";
  return (
    <tr>
      <th scope="row" className={`${b}${celulaIndicator} font-normal`}>{eticheta}</th>
      <td className={`${b}${celulaSuma}`}>
        {valoare === undefined ? "—" : valoare === 0 && semn ? "0 lei" : suma(valoare, semn)}
      </td>
    </tr>
  );
}

export default function CalculatorImpozitAuto() {
  const [tipVehicul, setTipVehicul] = useState<TipVehicul>("autoturism");
  const [cilindree, setCilindree] = useState("");
  const [norma, setNorma] = useState<NormaPoluare>("euro6");
  const [cotaLocala, setCotaLocala] = useState("0");
  const [bonificatie, setBonificatie] = useState("10");
  const [reducereHibrid, setReducereHibrid] = useState("30");
  const [valoareAchizitie, setValoareAchizitie] = useState("");
  const [avansat, setAvansat] = useState(false);
  const [eroareCmc, setEroareCmc] = useState(false);
  const [rezAfisat, setRezAfisat] = useState<{ date: RezultatImpozitAuto; key: string } | null>(null);

  const suportaNormaEuro = tipVehicul !== "tractor";
  const esteElectric = suportaNormaEuro && norma === "electric";
  const cheieCurenta = JSON.stringify({
    tipVehicul, cilindree, norma, cotaLocala, bonificatie, reducereHibrid, valoareAchizitie,
  });
  const stale = rezAfisat !== null && rezAfisat.key !== cheieCurenta;
  const r = rezAfisat?.date;

  const calculeaza = () => {
    const cmc = esteElectric ? 0 : Number(cilindree);
    if (!esteElectric && (!cmc || cmc < 50 || cmc > 15000)) {
      setEroareCmc(true);
      return;
    }
    setEroareCmc(false);
    const rez = calculeazaImpozitAuto({
      tipVehicul,
      cilindreeCmc: cmc,
      norma,
      cotaAditionalaProcent: Number(cotaLocala) || 0,
      bonificatieProcent: Number(bonificatie) || 0,
      reducereHibridProcent: Number(reducereHibrid) || 0,
      valoareAchizitieLei: Number(valoareAchizitie) || 0,
    });
    if (!rez) return;
    setRezAfisat({ date: rez, key: cheieCurenta });
    masoaraCalcul("impozit_auto", { varianta: `${tipVehicul}_${norma}`, avansat });
    deruleazaLaRezultat("rezultat-auto", "calc-auto");
  };

  return (
    <section className="border-b border-stone-200 bg-canvas" aria-labelledby="calculator-auto-titlu">
      <div id="calc-auto" className={`mx-auto grid max-w-6xl items-start gap-6 px-4 pt-5 sm:px-6 sm:pt-6 ${SPATIU_JOS} md:grid-cols-5`}>
        <form
          className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            calculeaza();
          }}
        >
          <h2 id="calculator-auto-titlu" className={colHeader}>Datele vehiculului</h2>

          <div className="mb-5 min-w-0">
            <label htmlFor="auto-tip" className={fieldLabel}>Tip vehicul</label>
            <div className="relative min-w-0">
              <select
                id="auto-tip"
                value={tipVehicul}
                onChange={(e) => {
                  setTipVehicul(e.target.value as TipVehicul);
                  if (eroareCmc) setEroareCmc(false);
                }}
                className={`${controlBox} min-h-11 cursor-pointer appearance-none bg-none pr-9`}
              >
                {TIPURI_VEHICUL.map((item) => (
                  <option key={item.id} value={item.id}>{item.label}</option>
                ))}
              </select>
              <Chevron />
            </div>
          </div>

          {suportaNormaEuro && (
            <div className="mb-5 min-w-0">
              <label htmlFor="auto-norma" className={fieldLabel}>Norma de poluare / tip motor</label>
              <div className="relative min-w-0">
                <select
                  id="auto-norma"
                  value={norma}
                  onChange={(e) => {
                    setNorma(e.target.value as NormaPoluare);
                    if (eroareCmc) setEroareCmc(false);
                  }}
                  className={`${controlBox} min-h-11 cursor-pointer appearance-none bg-none pr-9`}
                >
                  {NORME_POLUARE.map((item) => (
                    <option key={item.id} value={item.id}>{item.label}</option>
                  ))}
                </select>
                <Chevron />
              </div>
            </div>
          )}

          {!esteElectric && (
            <div className="mb-5 min-w-0">
              <label htmlFor="auto-cmc" className={fieldLabel}>Capacitate cilindrică (din talon, rubrica P.1)</label>
              <div
                className={`flex min-w-0 overflow-hidden rounded border bg-surface transition focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)] ${
                  eroareCmc ? "border-stone-500" : "border-stone-300 focus-within:border-stone-400"
                }`}
              >
                <input
                  id="auto-cmc"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  enterKeyHint="done"
                  value={cilindree ? fmt(Number(cilindree)) : ""}
                  placeholder="ex: 1.598"
                  aria-invalid={eroareCmc}
                  onChange={(e) => {
                    setCilindree(e.target.value.replace(/\D/g, "").slice(0, 5));
                    if (eroareCmc) setEroareCmc(false);
                  }}
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                />
                <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                  cm³
                </span>
              </div>
              {eroareCmc && (
                <p role="alert" className="mt-2 text-xs font-medium text-stone-900">
                  Introdu capacitatea cilindrică (între 50 și 15.000 cm³).
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {CILINDREE_RAPIDA.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      setCilindree(String(v));
                      setEroareCmc(false);
                    }}
                    className="inline-flex min-h-10 items-center rounded border border-stone-200 bg-canvas px-2.5 text-xs tabular-nums text-stone-700 hover:border-stone-400 hover:text-stone-900"
                  >
                    {fmt(v)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            aria-expanded={avansat}
            aria-controls="optiuni-avansate-auto"
            onClick={() => {
              if (avansat) {
                setCotaLocala("0");
                setBonificatie("10");
                setReducereHibrid("30");
                setValoareAchizitie("");
              }
              setAvansat(!avansat);
            }}
            className="mb-5 flex min-h-11 w-full items-center justify-center rounded border border-dashed border-stone-300 px-4 text-xs font-medium text-stone-600 transition-colors hover:border-stone-400 hover:text-stone-700"
          >
            {avansat ? "▲ Ascunde opțiuni avansate" : "▼ Opțiuni avansate (primărie & bonificație)"}
          </button>

          {avansat && (
            <div id="optiuni-avansate-auto" className="mb-5 space-y-4">
              <div className="grid grid-cols-2 items-end gap-3">
                <div>
                  <label htmlFor="auto-cota" className={fieldLabel}>Cotă adițională primărie (%)</label>
                  <input
                    id="auto-cota"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={cotaLocala}
                    placeholder="0"
                    onChange={(e) => setCotaLocala(e.target.value.replace(/\D/g, "").slice(0, 3))}
                    className={`${controlBox} min-h-11 tabular-nums`}
                  />
                </div>
                <div>
                  <label htmlFor="auto-bonif" className={fieldLabel}>Bonificație 31 martie (%)</label>
                  <input
                    id="auto-bonif"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={bonificatie}
                    placeholder="10"
                    onChange={(e) => setBonificatie(e.target.value.replace(/\D/g, "").slice(0, 2))}
                    className={`${controlBox} min-h-11 tabular-nums`}
                  />
                </div>
              </div>

              {suportaNormaEuro && norma === "hibrid_sub50" && (
                <div>
                  <label htmlFor="auto-hibrid" className={fieldLabel}>Reducere locală hibrid ≤50 g CO₂/km (0–30%)</label>
                  <div className="flex min-w-0 overflow-hidden rounded border border-stone-300 bg-surface transition focus-within:border-stone-400 focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)]">
                    <input
                      id="auto-hibrid"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={reducereHibrid}
                      placeholder="30"
                      onChange={(e) => setReducereHibrid(e.target.value.replace(/\D/g, "").slice(0, 2))}
                      className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                    />
                    <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                      %
                    </span>
                  </div>
                </div>
              )}

              {tipVehicul === "autoturism" && (
                <div>
                  <label htmlFor="auto-valoare" className={fieldLabel}>
                    Valoare de achiziție (opțional, pentru taxa lux &gt; {fmt(PRAG_TAXA_LUX_AUTO)} lei)
                  </label>
                  <div className="flex min-w-0 overflow-hidden rounded border border-stone-300 bg-surface transition focus-within:border-stone-400 focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)]">
                    <input
                      id="auto-valoare"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={valoareAchizitie ? fmt(Number(valoareAchizitie)) : ""}
                      placeholder="ex: 450.000"
                      onChange={(e) => setValoareAchizitie(e.target.value.replace(/\D/g, "").slice(0, 7))}
                      className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                    />
                    <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                      lei
                    </span>
                  </div>
                </div>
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
          id="rezultat-auto"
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
              <table aria-label="Calcul impozit auto anual" className={tabelRezultat}>
                <colgroup><col /><col className="w-32 sm:w-40" /></colgroup>
                <thead>
                  <tr className="bg-canvas">
                    <th scope="col" className={`${celulaIndicator} font-medium`}>Indicator</th>
                    <th scope="col" className={`${celulaSuma} font-medium`}>Sumă</th>
                  </tr>
                </thead>
                <tbody>
                  <RandRezultat
                    eticheta={
                      r
                        ? r.norma === "electric"
                          ? "Impozit fix (100% electric)"
                          : `Impozit de bază (${r.grupe200} grupe × ${r.tarifPerGrupa.toLocaleString("ro-RO")} lei)`
                        : "Impozit minim legal"
                    }
                    valoare={r?.impozitBaza}
                  />
                  {r && r.reducereHibridLei > 0 && (
                    <RandRezultat eticheta="Reducere locală hibrid (≤50 g CO₂/km)" valoare={r.reducereHibridLei} semn="− " />
                  )}
                  {r && r.majorareLocalaLei > 0 && (
                    <RandRezultat eticheta="Cotă adițională consiliu local" valoare={r.majorareLocalaLei} semn="+ " />
                  )}
                  <RandRezultat
                    eticheta={
                      r?.plataIntegralaObligatorie
                        ? `Plată integrală obligatorie până la 31 mar. (≤ ${PRAG_PLATA_INTEGRALA_LEI} lei)`
                        : "Impozit plătit în 2 rate (31 mar. + 30 sept.)"
                    }
                    valoare={r?.rataSemestriala}
                  />
                  <RandRezultat eticheta="Plată integrală până la 31 martie (cu bonificație)" valoare={r?.impozitCuBonificatie} />
                  {r && r.taxaLuxLei > 0 && (
                    <RandRezultat
                      eticheta="Impozit special ANAF (0,9% peste 375.000 lei, Formular 216)"
                      valoare={r.taxaLuxLei}
                    />
                  )}
                  <tr className="bg-stone-900 font-bold text-white">
                    <th scope="row" className="border-r border-stone-600 px-3 py-3 text-left">Impozit auto anual (primărie)</th>
                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      {r ? <span className="marcaj">{suma(r.impozitAnual)}</span> : "—"}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {r && (
              <details className="mt-3 text-sm text-stone-600">
                <summary className="min-h-11 cursor-pointer py-3 font-medium text-stone-900">Detalii de calcul</summary>
                {r.norma === "electric" ? (
                  <p className="mb-2">
                    Autovehiculele 100% electrice au un impozit anual fix stabilit prin Codul fiscal (40 lei/an de bază).
                  </p>
                ) : (
                  <p className="mb-2">
                    Categorie: <strong>{r.transaLabel}</strong>. {fmt(r.cilindreeCmc)} cm³ ÷ 200 ={" "}
                    {(r.cilindreeCmc / 200).toLocaleString("ro-RO", { maximumFractionDigits: 2 })}, rotunjit în sus la{" "}
                    <strong>{r.grupe200} grupe</strong> × {r.tarifPerGrupa.toLocaleString("ro-RO")} lei/grupă.
                  </p>
                )}
                {r.taxaLuxLei > 0 && (
                  <p className="mb-2">
                    Separat de impozitul local, pentru autoturismele cu valoare de achiziție peste {fmt(PRAG_TAXA_LUX_AUTO)} lei
                    se datorează la ANAF (Formular 216, termen 31 decembrie) impozitul special de 0,9% aplicat exclusiv
                    asupra diferenței peste plafon, timp de 5 ani de la achiziție.
                  </p>
                )}
                <p>
                  Sumele de bază sunt pragurile minime din Codul fiscal; fiecare consiliu local stabilește indexarea
                  anuală cu rata inflației, eventuala cotă adițională și bonificația de până la 10% pentru plata până pe 31 martie.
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
