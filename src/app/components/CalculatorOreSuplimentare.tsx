"use client";

// src/app/components/CalculatorOreSuplimentare.tsx
// Ore suplimentare, muncă de noapte și sărbători legale — Codul Muncii.
//
// Toată aritmetica stă în `@/lib/ore-suplimentare`. Aici nu se calculează
// nimic: componenta colectează orele și afișează rezultatul cu articolul din
// lege pe fiecare linie.
//
// De ce luna e un selector și nu un câmp de ore: tariful orar depinde de câte
// zile lucrătoare are luna aceea. Februarie 2026 are 160 de ore, septembrie
// 176. Dacă utilizatorul ar tasta orele lunare, ar tasta 168 și ar greși în
// zece luni din douăsprezece.

import { useState } from "react";
import FeedbackContextual from "@/app/components/FeedbackContextual";
import { SelectorPastile, type OptiunePastila } from "@/app/components/SelectorPastile";
import {
  calculeazaOre,
  oreNormaleLuna,
  COTA_MINIMA_NOAPTE,
  COTA_MINIMA_SARBATOARE,
  COTA_MINIMA_SUPLIMENTARE,
  INTERVAL_NOAPTE,
  LUNI,
  PRAG_ORE_NOAPTE_ZI,
  TEMEI,
  type RezultatOre,
} from "@/lib/ore-suplimentare";
import { deruleazaLaRezultat } from "@/lib/deruleaza-la-rezultat";
import { masoaraCalcul } from "@/lib/analytics";
import IconCalculeaza from "@/app/components/IconCalculeaza";
import { SPATIU_JOS } from "@/app/components/ui";
import { tabelRezultat } from "@/app/components/tabel-rezultat";

const fmt = (n: number) => new Intl.NumberFormat("ro-RO").format(Math.round(n));
const fmt2 = (n: number) =>
  new Intl.NumberFormat("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
const colHeader = "mb-4 border-b border-stone-200 pb-2 text-lg font-medium text-stone-900";

const AN = 2026;

function Camp({ eticheta, ajutor, valoare, onChange, sufix, min = 0, pas = 1 }: {
  eticheta: string; ajutor?: string; valoare: string; onChange: (v: string) => void;
  sufix: string; min?: number; pas?: number;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-xs font-medium text-stone-600">{eticheta}</span>
      <span className="flex min-w-0 overflow-hidden rounded border border-stone-300 bg-surface transition focus-within:border-stone-400 focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)]">
        <input
          type="number"
          inputMode="decimal"
          min={min}
          step={pas}
          value={valoare}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-11 min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
        />
        <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
          {sufix}
        </span>
      </span>
      {ajutor ? <span className="mt-1.5 block text-xs text-stone-600">{ajutor}</span> : null}
    </label>
  );
}

function Row({ label, value, sub, bold, ultim }: {
  label: string; value: string | null; sub?: boolean; bold?: boolean; ultim?: boolean;
}) {
  const b = ultim ? "" : "border-b ";
  return (
    <tr>
      <td className={`${b}border-r border-stone-300 px-3 py-3 text-left ${sub ? "sm:pl-8" : ""} ${bold ? "font-bold text-stone-900" : ""}`}>
        {label}
      </td>
      <td className={`${b}border-stone-300 px-3 py-3 text-right tabular-nums whitespace-nowrap ${bold ? "font-bold text-stone-900" : ""}`}>
        {value === null ? "–" : value}
      </td>
    </tr>
  );
}

export default function CalculatorOreSuplimentare() {
  const [baza, setBaza] = useState("5000");
  const [luna0, setLuna0] = useState(new Date().getMonth());
  const [oreSup, setOreSup] = useState("8");
  const [oreNoapte, setOreNoapte] = useState("0");
  const [oreSarb, setOreSarb] = useState("0");
  const [cotaSup, setCotaSup] = useState("75");
  const [cotaNoapte, setCotaNoapte] = useState("25");
  const [cotaSarb, setCotaSarb] = useState("100");
  const [rez, setRez] = useState<RezultatOre | null>(null);

  const optiuniLuni: OptiunePastila<number>[] = LUNI.map((nume, i) => ({
    valoare: i,
    eticheta: nume.charAt(0).toLocaleUpperCase("ro-RO") + nume.slice(1),
    detaliu: `${oreNormaleLuna(AN, i)} ore de program normal în ${nume} ${AN}.`,
  }));

  function calculeaza() {
    setRez(
      calculeazaOre({
        salariuDeBaza: Number(baza),
        an: AN,
        luna0,
        oreSuplimentare: Number(oreSup) || 0,
        cotaSuplimentare: (Number(cotaSup) || 75) / 100,
        oreNoapte: Number(oreNoapte) || 0,
        cotaNoapte: (Number(cotaNoapte) || 25) / 100,
        oreSarbatoare: Number(oreSarb) || 0,
        cotaSarbatoare: (Number(cotaSarb) || 100) / 100,
      }),
    );
    masoaraCalcul("ore_suplimentare");
    deruleazaLaRezultat("rezultat-ore", "calc-ore");
  }

  const r = rez;
  const castig = r && r.netFaraSporuri !== null ? r.fiscal.netBani - r.netFaraSporuri : null;
  const reset = () => setRez(null);

  return (
    <section className="border-b border-stone-200 bg-canvas" aria-labelledby="calculator-ore-titlu">
      <div id="calc-ore" className={`mx-auto grid max-w-6xl items-start gap-6 px-4 pt-5 sm:px-6 sm:pt-6 ${SPATIU_JOS} md:grid-cols-5`}>
        {/* ─── Intrări ─────────────────────────────────────────────────── */}
        <form
          className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            calculeaza();
          }}
        >
          <h2 id="calculator-ore-titlu" className={colHeader}>Orele tale</h2>

        <div className="flex flex-col gap-5">
          <Camp
            eticheta="Salariul de bază brut"
            ajutor="Din contract, înainte de sporuri."
            valoare={baza}
            onChange={(v) => { setBaza(v); reset(); }}
            sufix="lei"
            pas={50}
          />

          <SelectorPastile
            eticheta="Luna"
            ajutor="Tariful orar depinde de zilele lucrătoare ale lunii."
            optiuni={optiuniLuni}
            valoare={luna0}
            onChange={(v) => { setLuna0(v); reset(); }}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Camp
              eticheta="Ore suplimentare"
              ajutor="Doar cele neplătite cu timp liber."
              valoare={oreSup}
              onChange={(v) => { setOreSup(v); reset(); }}
              sufix="ore"
              pas={0.5}
            />
            <Camp
              eticheta="Spor"
              ajutor={`Minimul legal: ${COTA_MINIMA_SUPLIMENTARE * 100}%.`}
              valoare={cotaSup}
              onChange={(v) => { setCotaSup(v); reset(); }}
              sufix="%"
              pas={5}
            />
            <Camp
              eticheta="Ore de noapte"
              ajutor={`Prestate între ${INTERVAL_NOAPTE}.`}
              valoare={oreNoapte}
              onChange={(v) => { setOreNoapte(v); reset(); }}
              sufix="ore"
              pas={0.5}
            />
            <Camp
              eticheta="Spor"
              ajutor={`Minimul legal: ${COTA_MINIMA_NOAPTE * 100}%.`}
              valoare={cotaNoapte}
              onChange={(v) => { setCotaNoapte(v); reset(); }}
              sufix="%"
              pas={5}
            />
            <Camp
              eticheta="Ore în sărbători legale"
              ajutor="Necompensate cu timp liber."
              valoare={oreSarb}
              onChange={(v) => { setOreSarb(v); reset(); }}
              sufix="ore"
              pas={0.5}
            />
            <Camp
              eticheta="Spor"
              ajutor={`Minimul legal: ${COTA_MINIMA_SARBATOARE * 100}%.`}
              valoare={cotaSarb}
              onChange={(v) => { setCotaSarb(v); reset(); }}
              sufix="%"
              pas={25}
            />
          </div>

          <button
            type="submit"
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded bg-stone-900 px-4 py-3 text-sm font-medium text-white shadow-soft transition-colors hover:bg-stone-800 active:translate-y-px"
          >
            <IconCalculeaza />
            Calculează
          </button>
        </div>
        </form>

      {/* ─── Rezultat ────────────────────────────────────────────────── */}
      <div id="rezultat-ore" className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-3">
        <h2 className={colHeader}>Rezultatul</h2>

        <div className="overflow-hidden rounded border border-stone-300">
          <table className={tabelRezultat}>
            <colgroup><col /><col className="w-32 sm:w-40" /></colgroup>
            <thead>
              <tr>
                <th className="border-b border-r border-b-stone-300 border-r-stone-300 bg-canvas px-3 py-3 text-left text-sm font-medium text-stone-700">
                  Element
                </th>
                <th className="border-b border-stone-300 bg-canvas px-3 py-3 text-right text-sm font-medium text-stone-700">
                  Valoare
                </th>
              </tr>
            </thead>
            <tbody>
              <Row
                label="Program normal"
                value={r ? `${r.oreNormale} ore` : null}
              />
              <Row
                label="Tarif orar"
                value={r ? `${fmt2(r.tarifOrar)} lei/oră` : null}
                sub
              />
              <Row label="Salariu de bază" value={r ? `${fmt(Number(baza))} lei` : null} bold />

              {(r?.linii ?? []).map((l) => (
                <Row
                  key={l.eticheta}
                  label={l.eticheta}
                  value={`${fmt(l.suma)} lei`}
                  sub
                />
              ))}

              <Row label="Brut total" value={r ? `${fmt(r.brutTotal)} lei` : null} bold />
              <Row label="CAS, pensie (25%)" value={r ? `− ${fmt(r.fiscal.cas)} lei` : null} sub />
              <Row label="CASS, sănătate (10%)" value={r ? `− ${fmt(r.fiscal.cass)} lei` : null} sub />
              <Row label="Impozit pe venit (10%)" value={r ? `− ${fmt(r.fiscal.impozit)} lei` : null} sub />
              <tr className="bg-stone-900 font-bold text-white">
                <th scope="row" className="border-b border-r border-b-stone-700 border-r-stone-600 px-3 py-3 text-left">
                  Salariu net
                </th>
                <td className="border-b border-b-stone-700 px-3 py-3 text-right tabular-nums whitespace-nowrap">
                  {r ? <span className="marcaj">{fmt(r.fiscal.netBani)} lei</span> : "—"}
                </td>
              </tr>
              <Row
                label="Net din ore în plus"
                value={castig === null ? null : `${fmt(castig)} lei`}
                sub
                ultim
              />
            </tbody>
          </table>
        </div>

        {r ? (
          <details className="mt-3 text-sm text-stone-600">
            <summary className="min-h-11 cursor-pointer py-3 font-medium text-stone-900">Detalii de calcul</summary>
            <p className="mb-2">
              Programul normal are {r.zileLucratoare} {r.zileLucratoare >= 20 ? "de zile" : "zile"} lucrătoare × 8 ore = {r.oreNormale} ore ({TEMEI.norma}).
              Tariful orar e salariul de bază împărțit la aceste ore.
            </p>
            {r.linii.map((l) => (
              <p key={l.eticheta} className="mb-2">
                {l.eticheta}: {l.ore} ore, cu spor de {Math.round(l.cota * 100)}%. {l.detaliu} Temei: {l.temei}.
              </p>
            ))}
            <p>Netul din orele în plus e diferența față de netul salariului de bază singur.</p>
          </details>
        ) : null}

        {r?.avertismentNoapte ? (
          <p className="mt-4 rounded border border-stone-300 bg-canvas p-3 text-sm text-stone-700">
            <strong className="text-stone-900">Pragul de {PRAG_ORE_NOAPTE_ZI} ore.</strong>{" "}
            Sporul de noapte se cuvine salariatului care lucrează cel puțin {PRAG_ORE_NOAPTE_ZI} ore
            de noapte din ziua de lucru, sau cel puțin 30% din timpul lunar ({TEMEI.noapteDefinitie}).
            Sub prag, sporul poate veni doar din contractul colectiv, nu din lege.
          </p>
        ) : null}

        {!r ? (
          <p className="mt-4 text-sm text-stone-600">
            Completează orele și apasă <strong className="text-stone-900">Calculează</strong>.
          </p>
        ) : null}

        {r ? (
          <div className="mt-4">
            <FeedbackContextual context="calcul" />
          </div>
        ) : null}
      </div>
      </div>
    </section>
  );
}
