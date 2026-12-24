"use client";

import { useState } from "react";
import CampData from "@/app/components/CampData";
import FeedbackContextual from "@/app/components/FeedbackContextual";
import IconCalculeaza from "@/app/components/IconCalculeaza";
import { SPATIU_JOS } from "@/app/components/ui";
import {
  CASTIG_MEDIU_BASS,
  CODURI_CONCEDIU_MEDICAL,
  ZILE_MAXIME_CERTIFICAT,
  calculeazaDinCertificat,
  infoCodMedical,
  procentBoalaObisnuita,
  type CodConcediuMedical,
  type RezultatCertificat,
} from "@/lib/concediu-medical";
import { zileLucratoareInterval } from "@/lib/sarbatori";
import { parseazaDataRoLaIso } from "@/lib/vechime-munca";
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

type DateMedical = {
  venit: string;
  cod: CodConcediuMedical;
  deLa: string;
  panaLa: string;
  zileAnterioare: string;
  scutitPrimaZi: boolean;
};

type RezultatAfisat = {
  rezultat: RezultatCertificat;
  key: string;
};

const zile = (n: number) => (n === 1 ? "1 zi" : `${n}${n >= 20 ? " de" : ""} zile`);

/** Ce înseamnă datele de pe certificat, spus imediat ce sunt complete. */
function citesteCertificat(deLa: string, panaLa: string) {
  const start = parseazaDataRoLaIso(deLa);
  const final = parseazaDataRoLaIso(panaLa);
  if (!start || !final) return null;
  if (start < "2026-02-01" || final > "2027-12-31") {
    return { eroare: "Calculatorul acoperă concediile dintre 1 februarie 2026 și 31 decembrie 2027." } as const;
  }
  if (final < start) return { eroare: "Data de sfârșit e înaintea celei de început." } as const;
  try {
    const { lucratoare, calendaristice } = zileLucratoareInterval(start, final);
    if (calendaristice > ZILE_MAXIME_CERTIFICAT) {
      return { eroare: "Alege cel mult 31 de zile. La un concediu mai lung, calculează fiecare certificat separat." } as const;
    }
    if (lucratoare === 0) return { eroare: "În perioada asta nu e nicio zi lucrătoare, deci nu se plătește nimic." } as const;
    return { start, final, lucratoare, calendaristice } as const;
  } catch (e) {
    return { eroare: e instanceof Error ? e.message : "Verifică datele." } as const;
  }
}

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

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 py-2 text-sm text-stone-700">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 shrink-0 accent-stone-900"
      />
      {label}
    </label>
  );
}

function RandRezultat({ eticheta, valoare, retinere = false, ultim = false }: {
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

export default function CalculatorConcediuMedical() {
  const [venit, setVenit] = useState("");
  const [cod, setCod] = useState<CodConcediuMedical>("01");
  const [deLa, setDeLa] = useState("");
  const [panaLa, setPanaLa] = useState("");
  const [zileAnterioare, setZileAnterioare] = useState("");
  const [scutitPrimaZi, setScutitPrimaZi] = useState(false);
  const [avansat, setAvansat] = useState(false);
  const [eroareVenit, setEroareVenit] = useState(false);
  const [eroareDate, setEroareDate] = useState(false);
  const [rezAfisat, setRezAfisat] = useState<RezultatAfisat | null>(null);

  const info = infoCodMedical(cod);
  const dateCurente: DateMedical = { venit, cod, deLa, panaLa, zileAnterioare, scutitPrimaZi };
  const cheieCurenta = JSON.stringify(dateCurente);
  const stale = rezAfisat !== null && rezAfisat.key !== cheieCurenta;
  const r = rezAfisat?.rezultat;
  const certificat = citesteCertificat(deLa, panaLa);
  const problemaDate = certificat && "eroare" in certificat ? certificat.eroare : null;
  const certificatBun = certificat && !("eroare" in certificat) ? certificat : null;
  const zileInainte = Number(zileAnterioare) || 0;
  const procent = certificatBun
    ? Math.round((info.procentFix ?? procentBoalaObisnuita(certificatBun.calendaristice + zileInainte)) * 100)
    : null;

  const calculeaza = () => {
    const v = Number(venit);
    const lipsaV = !v || v <= 0;
    setEroareVenit(lipsaV);
    setEroareDate(!certificatBun);
    if (lipsaV || !certificatBun) return;

    const rez = calculeazaDinCertificat({
      venitBrutMediu6Luni: v,
      cod,
      deLa: certificatBun.start,
      panaLa: certificatBun.final,
      zileAnterioare: zileInainte,
      scutitPrimaZi,
    });
    if (!rez) return;
    setRezAfisat({ rezultat: rez, key: cheieCurenta });
    masoaraCalcul("concediu_medical", { varianta: `cod_${cod}` });
    deruleazaLaRezultat("rezultat-medical", "calc-medical");
  };

  return (
    <section className="border-b border-stone-200 bg-canvas" aria-labelledby="calculator-medical-titlu">
      <div id="calc-medical" className={`mx-auto grid max-w-6xl items-start gap-6 px-4 pt-5 sm:px-6 sm:pt-6 ${SPATIU_JOS} md:grid-cols-5`}>
        <form
          className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            calculeaza();
          }}
        >
          <h2 id="calculator-medical-titlu" className={colHeader}>Datele concediului</h2>

          <div className="mb-5 min-w-0">
            <label htmlFor="cm-venit" className={fieldLabel}>Salariul brut, în medie pe ultimele 6 luni</label>
            <div className={`flex min-w-0 overflow-hidden rounded border bg-surface transition focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)] ${
              eroareVenit ? "border-stone-500" : "border-stone-300 focus-within:border-stone-400"
            }`}>
              <input
                id="cm-venit"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                enterKeyHint="next"
                value={venit ? fmt(Number(venit)) : ""}
                placeholder="ex: 6.000"
                aria-invalid={eroareVenit}
                onChange={(e) => {
                  setVenit(e.target.value.replace(/\D/g, ""));
                  if (eroareVenit) setEroareVenit(false);
                }}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
              />
              <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                lei / lună
              </span>
            </div>
            {eroareVenit && (
              <p role="alert" className="mt-2 text-xs font-medium text-stone-900">Scrie salariul brut din contract sau de pe fluturaș.</p>
            )}
          </div>

          <div className="mb-5 min-w-0">
            <label htmlFor="cm-cod" className={fieldLabel}>Codul de indemnizație de pe certificat</label>
            <div className="relative min-w-0">
              <select
                id="cm-cod"
                value={cod}
                onChange={(e) => setCod(e.target.value as CodConcediuMedical)}
                className={`${controlBox} min-h-11 cursor-pointer appearance-none pr-9`}
              >
                {CODURI_CONCEDIU_MEDICAL.map((item) => (
                  <option key={item.cod} value={item.cod}>{item.nume}</option>
                ))}
              </select>
              <Chevron />
            </div>
          </div>

          <div className="mb-5 min-w-0">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
              <CampData
                id="cm-de"
                eticheta="Prima zi de concediu"
                valoare={deLa}
                invalid={eroareDate && !certificatBun}
                onChange={setDeLa}
              />
              <CampData
                id="cm-pana"
                eticheta="Ultima zi de concediu"
                valoare={panaLa}
                invalid={eroareDate && !certificatBun}
                onChange={setPanaLa}
              />
            </div>
            <p className="mt-2 text-xs text-stone-600" aria-live="polite">
              {certificatBun ? (
                <>
                  {zile(certificatBun.calendaristice)} în calendar, din care {zile(certificatBun.lucratoare)} lucrătoare. Se plătește{" "}
                  <strong className="font-medium text-stone-900">{procent}%</strong> din salariu.
                </>
              ) : problemaDate ? (
                <span className="font-medium text-stone-900">{problemaDate}</span>
              ) : (
                "Numărăm noi zilele lucrătoare și sărbătorile."
              )}
            </p>
            {eroareDate && !certificat && (
              <p role="alert" className="mt-2 text-xs font-medium text-stone-900">Scrie cele două date de pe certificat, ca 04.01.2027.</p>
            )}
          </div>

          <button
            type="button"
            aria-expanded={avansat}
            aria-controls="optiuni-avansate-cm"
            onClick={() => {
              if (avansat) {
                setZileAnterioare("");
                setScutitPrimaZi(false);
              }
              setAvansat(!avansat);
            }}
            className="mb-5 flex min-h-11 w-full items-center justify-center rounded border border-dashed border-stone-300 px-4 text-xs font-medium text-stone-600 transition-colors hover:border-stone-400 hover:text-stone-700"
          >
            {avansat ? "▲ Ascunde" : "▼ Prelungire, internare sau program național"}
          </button>

          {avansat && (
            <div id="optiuni-avansate-cm" className="mb-5 min-w-0">
              <div className="mb-4 min-w-0">
                <label htmlFor="cm-zile-anterioare" className={fieldLabel}>Zile din certificatele anterioare, pentru aceeași boală</label>
                <div className="flex min-w-0 overflow-hidden rounded border border-stone-300 bg-surface transition focus-within:border-stone-400 focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)]">
                  <input
                    id="cm-zile-anterioare"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={zileAnterioare}
                    placeholder="0"
                    onChange={(e) => setZileAnterioare(e.target.value.replace(/\D/g, "").slice(0, 3))}
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                  />
                  <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                    zile
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-stone-600">Se adună la durata bolii și pot urca procentul.</p>
              </div>

              {!info.exceptatPrimaZi && (
                <Toggle
                  label="Internare în spital sau program național de sănătate"
                  checked={scutitPrimaZi}
                  onChange={setScutitPrimaZi}
                />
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
          id="rezultat-medical"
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
              <table aria-label="Calcul indemnizație concediu medical" className={tabelRezultat}>
                <colgroup><col /><col className="w-28 sm:w-36" /></colgroup>
                <thead>
                  <tr className="bg-canvas">
                    <th scope="col" className={`${celulaIndicator} font-medium`}>Indicator</th>
                    <th scope="col" className={`${celulaSuma} font-medium`}>Sumă</th>
                  </tr>
                </thead>
                <tbody>
                  <RandRezultat
                    eticheta={r ? `Indemnizație brută (${Math.round(r.procent * 100)}%, ${zile(r.zilePlatite)} plătite)` : "Indemnizație brută"}
                    valoare={r?.indemnizatieBruta}
                  />
                  <RandRezultat eticheta="Pensie (CAS)" valoare={r?.cas} retinere />
                  <RandRezultat eticheta="Sănătate (CASS)" valoare={r?.cass} retinere />
                  <RandRezultat eticheta="Impozit pe venit" valoare={r?.impozit} retinere />
                  <tr className="bg-stone-900 font-bold text-white">
                    <th scope="row" className="border-r border-stone-600 px-3 py-3 text-left">Primești în mână</th>
                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      {r ? <span className="marcaj">{suma(r.indemnizatieNeta)}</span> : "—"}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-3 overflow-hidden rounded border border-stone-300">
              <table aria-label="Cine suportă plata concediului medical" className={tabelRezultat}>
                <colgroup><col /><col className="w-28 sm:w-36" /></colgroup>
                <tbody>
                  <RandRezultat
                    eticheta={r ? `Plătește firma, pentru ${zile(r.zileAngajator)}` : "Plătește firma"}
                    valoare={r?.brutAngajator}
                  />
                  <RandRezultat
                    eticheta={r ? `Plătește statul, pentru ${zile(r.zileFnuass)}` : "Plătește statul"}
                    valoare={r?.brutFnuass}
                    ultim
                  />
                </tbody>
              </table>
            </div>

            {r && (
              <details className="mt-3 text-sm text-stone-600">
                <summary className="min-h-11 cursor-pointer py-3 font-medium text-stone-900">Detalii de calcul</summary>
                <p className="mb-2">
                  Baza pe zi e {r.bazaZilnica.toLocaleString("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lei: venitul pe 6 luni împărțit la cele {r.zileLucratoare6Luni} de zile lucrătoare din ele.{" "}
                  {r.zileNeplatite ? "Prima zi lucrătoare nu se plătește." : "Toate zilele lucrătoare se plătesc."}
                </p>
                <p className="mb-2">
                  Contribuția la pensie nu se ia din indemnizație, ci dintr-o sumă fixată de lege: 35% din {fmt(CASTIG_MEDIU_BASS)} lei, pe zilele plătite. Aici înseamnă 25% din {fmt(r.bazaCas)} lei.
                </p>
                {r.plafonAplicat && (
                  <p className="mb-2">
                    Salariul depășește 12 salarii minime, așa că baza se oprește la {fmt(r.venitPlafonat)} lei pe lună.
                  </p>
                )}
                <p>Zilele lucrate în aceeași lună se plătesc separat, ca salariu.</p>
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
