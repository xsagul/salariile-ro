"use client";

import { useState } from "react";
import FeedbackContextual from "@/app/components/FeedbackContextual";
import IconCalculeaza from "@/app/components/IconCalculeaza";
import { SPATIU_JOS } from "@/app/components/ui";
import {
  CASTIG_MEDIU_BASS_2026,
  PENSIE_MINIMA_2026,
  PLAFON_TAXARE_PENSIE,
  STAGIU_MINIM_PENSIE,
  VPR_2026,
  calculeazaPensieDinPuncte,
  calculeazaPensieDinSalariu,
  calculeazaPensieNeta,
  calculeazaVarstaPensionare,
  type RezultatPensieDinPuncte,
  type RezultatPensieDinSalariu,
  type RezultatPensieNeta,
  type RezultatVarstaPensionare,
  type SexPensie,
} from "@/lib/pensie";
import { deruleazaLaRezultat } from "@/lib/deruleaza-la-rezultat";
import { masoaraCalcul } from "@/lib/analytics";

const fmt = (n: number) => new Intl.NumberFormat("ro-RO").format(Math.round(n));
const suma = (n: number | undefined, semn = "") => (n === undefined ? "—" : `${semn}${fmt(n)} lei`);

const LUNI = [
  "Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie",
  "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie",
] as const;

const fieldLabel = "mb-2 block text-xs font-medium text-stone-600";
const colHeader = "mb-4 border-b border-stone-200 pb-2 text-lg font-medium text-stone-900";
const controlBox =
  "w-full min-w-0 rounded border border-stone-300 bg-surface px-3 py-2 text-base text-stone-900 outline-none transition focus:border-stone-400 focus:shadow-[0_0_6px_rgba(28,25,23,0.12)] sm:text-sm";
const tabelRezultat = "w-full table-fixed border-collapse text-sm tabular-nums text-stone-700";
const celulaIndicator = "border-b border-r border-stone-300 px-3 py-3 text-left";
const celulaSuma = "border-b border-stone-300 px-3 py-3 text-right whitespace-nowrap";

type ModPensie = "salariu" | "decizie" | "varsta";
type SubModDecizie = "net" | "puncte";

type RezultatAfisat =
  | { mod: "salariu"; date: RezultatPensieDinSalariu; key: string }
  | { mod: "net"; date: RezultatPensieNeta; key: string }
  | { mod: "puncte"; date: RezultatPensieDinPuncte; key: string }
  | { mod: "varsta"; date: RezultatVarstaPensionare; key: string };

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

function formatAniLuni(ani: number, luni: number): string {
  if (luni === 0) return `${ani} ani`;
  return `${ani} ani și ${luni} ${luni === 1 ? "lună" : "luni"}`;
}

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

export default function CalculatorPensie() {
  const [mod, setMod] = useState<ModPensie>("salariu");
  const [subModDecizie, setSubModDecizie] = useState<SubModDecizie>("net");
  const [salariuBrut, setSalariuBrut] = useState("");
  const [aniStagiuSalariu, setAniStagiuSalariu] = useState("35");
  const [pilon2, setPilon2] = useState(true);
  const [aniAsimilati, setAniAsimilati] = useState("0");
  const [castigMediu, setCastigMediu] = useState(String(CASTIG_MEDIU_BASS_2026));
  const [pensieBruta, setPensieBruta] = useState("");
  const [puncte, setPuncte] = useState("");
  const [aniStagiuPuncte, setAniStagiuPuncte] = useState("35");
  const [vprCustom, setVprCustom] = useState(String(VPR_2026));
  const [sex, setSex] = useState<SexPensie>("F");
  const [anNastere, setAnNastere] = useState("1967");
  const [lunaNastere, setLunaNastere] = useState("6");
  const [copii, setCopii] = useState("0");
  const [avansat, setAvansat] = useState(false);
  const [eroare, setEroare] = useState(false);
  const [rezAfisat, setRezAfisat] = useState<RezultatAfisat | null>(null);

  const cheieCurenta = JSON.stringify({
    mod, subModDecizie, salariuBrut, aniStagiuSalariu, pilon2, aniAsimilati, castigMediu,
    pensieBruta, puncte, aniStagiuPuncte, vprCustom, sex, anNastere, lunaNastere, copii,
  });
  const stale = rezAfisat !== null && rezAfisat.key !== cheieCurenta;

  const calculeaza = () => {
    setEroare(false);
    const vpr = Number(vprCustom.replace(",", ".")) || VPR_2026;
    if (mod === "salariu") {
      const rez = calculeazaPensieDinSalariu({
        salariuBrut: Number(salariuBrut),
        aniContributivi: Number(aniStagiuSalariu.replace(",", ".")),
        participaPilon2: pilon2,
        aniAsimilati: Number(aniAsimilati.replace(",", ".")) || 0,
        castigMediuBrut: Number(castigMediu) || CASTIG_MEDIU_BASS_2026,
        vpr,
      });
      if (!rez) {
        setEroare(true);
        return;
      }
      setRezAfisat({ mod: "salariu", date: rez, key: cheieCurenta });
      masoaraCalcul("pensie", { varianta: pilon2 ? "salariu_p2" : "salariu_p1", avansat });
    } else if (mod === "decizie") {
      if (subModDecizie === "net") {
        const rez = calculeazaPensieNeta(Number(pensieBruta));
        if (!rez) {
          setEroare(true);
          return;
        }
        setRezAfisat({ mod: "net", date: rez, key: cheieCurenta });
        masoaraCalcul("pensie", { varianta: "brut_net" });
      } else {
        const rez = calculeazaPensieDinPuncte({
          puncteContributive: Number(puncte.replace(",", ".")),
          aniContributivi: Number(aniStagiuPuncte.replace(",", ".")) || 0,
          vpr,
        });
        if (!rez) {
          setEroare(true);
          return;
        }
        setRezAfisat({ mod: "puncte", date: rez, key: cheieCurenta });
        masoaraCalcul("pensie", { varianta: "puncte", avansat });
      }
    } else {
      const rez = calculeazaVarstaPensionare({
        sex,
        anNastere: Number(anNastere),
        lunaNastere: Number(lunaNastere),
        numarCopii: Number(copii) || 0,
      });
      if (!rez) {
        setEroare(true);
        return;
      }
      setRezAfisat({ mod: "varsta", date: rez, key: cheieCurenta });
      masoaraCalcul("pensie", { varianta: `varsta_${sex.toLowerCase()}` });
    }
    deruleazaLaRezultat("rezultat-pensie", "calc-pensie");
  };

  const rSalariu = rezAfisat?.mod === "salariu" ? rezAfisat.date : undefined;
  const rPuncte = rezAfisat?.mod === "puncte" ? rezAfisat.date : undefined;
  const rNet =
    rezAfisat?.mod === "salariu"
      ? rezAfisat.date.net
      : rezAfisat?.mod === "net"
        ? rezAfisat.date
        : rezAfisat?.mod === "puncte"
          ? rezAfisat.date.net
          : undefined;
  const rVarsta = rezAfisat?.mod === "varsta" ? rezAfisat.date : undefined;

  return (
    <section className="border-b border-stone-200 bg-canvas" aria-labelledby="calculator-pensie-titlu">
      <div id="calc-pensie" className={`mx-auto grid max-w-6xl items-start gap-6 px-4 pt-5 sm:px-6 sm:pt-6 ${SPATIU_JOS} md:grid-cols-5`}>
        <form
          className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            calculeaza();
          }}
        >
          <h2 id="calculator-pensie-titlu" className={colHeader}>Date de calcul</h2>

          <div className="mb-5 grid grid-cols-3 gap-1 rounded border border-stone-200 bg-canvas p-1">
            {(
              [
                { id: "salariu", label: "Din salariu" },
                { id: "decizie", label: "Puncte / Net" },
                { id: "varsta", label: "Vârstă" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={mod === tab.id}
                onClick={() => {
                  setMod(tab.id);
                  setEroare(false);
                }}
                className={`min-h-11 rounded px-1.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  mod === tab.id ? "bg-stone-900 text-white" : "text-stone-700 hover:bg-surface"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {mod === "salariu" && (
            <>
              <div className="mb-5 min-w-0">
                <label htmlFor="pen-salariu" className={fieldLabel}>Salariu brut lunar mediu</label>
                <div
                  className={`flex min-w-0 overflow-hidden rounded border bg-surface transition focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)] ${
                    eroare ? "border-stone-500" : "border-stone-300 focus-within:border-stone-400"
                  }`}
                >
                  <input
                    id="pen-salariu"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    enterKeyHint="done"
                    value={salariuBrut ? fmt(Number(salariuBrut)) : ""}
                    placeholder="ex: 9.192"
                    aria-invalid={eroare}
                    onChange={(e) => {
                      setSalariuBrut(e.target.value.replace(/\D/g, "").slice(0, 6));
                      if (eroare) setEroare(false);
                    }}
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                  />
                  <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                    lei / lună
                  </span>
                </div>
                {eroare && (
                  <p role="alert" className="mt-2 text-xs font-medium text-stone-900">
                    Introdu salariul brut (minim 500 lei) și stagiul de cotizare (1–55 ani).
                  </p>
                )}
              </div>

              <div className="mb-5 min-w-0">
                <label htmlFor="pen-stagiu-sal" className={fieldLabel}>Stagiu contributiv (ani lucrați cu CAS)</label>
                <div className="flex min-w-0 overflow-hidden rounded border border-stone-300 bg-surface transition focus-within:border-stone-400 focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)]">
                  <input
                    id="pen-stagiu-sal"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={aniStagiuSalariu}
                    placeholder="35"
                    onChange={(e) => {
                      setAniStagiuSalariu(e.target.value.replace(/[^0-9.,]/g, "").slice(0, 5));
                      if (eroare) setEroare(false);
                    }}
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                  />
                  <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                    ani
                  </span>
                </div>
              </div>

              <fieldset className="mb-5 min-w-0">
                <legend className={fieldLabel}>Contribui la Pilonul II (pensie privată obligatorie)?</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: true, label: "Da (4,75% Pilon II)" },
                      { id: false, label: "Nu (100% la stat)" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={String(opt.id)}
                      type="button"
                      aria-pressed={pilon2 === opt.id}
                      onClick={() => setPilon2(opt.id)}
                      className={`min-h-11 rounded border px-2.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                        pilon2 === opt.id
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-300 bg-surface text-stone-700 hover:bg-canvas"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <button
                type="button"
                aria-expanded={avansat}
                aria-controls="optiuni-avansate-salariu"
                onClick={() => {
                  if (avansat) {
                    setAniAsimilati("0");
                    setCastigMediu(String(CASTIG_MEDIU_BASS_2026));
                    setVprCustom(String(VPR_2026));
                  }
                  setAvansat(!avansat);
                }}
                className="mb-5 flex min-h-11 w-full items-center justify-center rounded border border-dashed border-stone-300 px-4 text-xs font-medium text-stone-600 transition-colors hover:border-stone-400 hover:text-stone-700"
              >
                {avansat ? "▲ Ascunde opțiuni avansate" : "▼ Opțiuni avansate (facultate, salariu mediu, VPR)"}
              </button>

              {avansat && (
                <div id="optiuni-avansate-salariu" className="mb-5 space-y-4">
                  <div className="grid grid-cols-2 items-end gap-3">
                    <div>
                      <label htmlFor="pen-asimilati" className={fieldLabel}>Ani asimilați (facultate/armată)</label>
                      <input
                        id="pen-asimilati"
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={aniAsimilati}
                        placeholder="0"
                        onChange={(e) => setAniAsimilati(e.target.value.replace(/[^0-9.,]/g, "").slice(0, 4))}
                        className={`${controlBox} min-h-11 tabular-nums`}
                      />
                    </div>
                    <div>
                      <label htmlFor="pen-vpr-sal" className={fieldLabel}>VPR (lei / punct)</label>
                      <input
                        id="pen-vpr-sal"
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={vprCustom}
                        placeholder={String(VPR_2026)}
                        onChange={(e) => setVprCustom(e.target.value.replace(/[^0-9.,]/g, "").slice(0, 6))}
                        className={`${controlBox} min-h-11 tabular-nums`}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="pen-mediu" className={fieldLabel}>Câștig salarial mediu brut (BASS 2026)</label>
                    <div className="flex min-w-0 overflow-hidden rounded border border-stone-300 bg-surface transition focus-within:border-stone-400 focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)]">
                      <input
                        id="pen-mediu"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={castigMediu ? fmt(Number(castigMediu)) : ""}
                        placeholder={fmt(CASTIG_MEDIU_BASS_2026)}
                        onChange={(e) => setCastigMediu(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                      />
                      <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                        lei
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {mod === "decizie" && (
            <>
              <div className="mb-5 grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "net", label: "Am pensia brută" },
                    { id: "puncte", label: "Am punctele CNPP" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={subModDecizie === opt.id}
                    onClick={() => {
                      setSubModDecizie(opt.id);
                      setEroare(false);
                    }}
                    className={`min-h-11 rounded border px-2.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                      subModDecizie === opt.id
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-300 bg-surface text-stone-700 hover:bg-canvas"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {subModDecizie === "net" ? (
                <div className="mb-5 min-w-0">
                  <label htmlFor="pen-brut" className={fieldLabel}>Pensia brută lunară</label>
                  <div
                    className={`flex min-w-0 overflow-hidden rounded border bg-surface transition focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)] ${
                      eroare ? "border-stone-500" : "border-stone-300 focus-within:border-stone-400"
                    }`}
                  >
                    <input
                      id="pen-brut"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      enterKeyHint="done"
                      value={pensieBruta ? fmt(Number(pensieBruta)) : ""}
                      placeholder="ex: 4.500"
                      aria-invalid={eroare}
                      onChange={(e) => {
                        setPensieBruta(e.target.value.replace(/\D/g, "").slice(0, 7));
                        if (eroare) setEroare(false);
                      }}
                      className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                    />
                    <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                      lei / lună
                    </span>
                  </div>
                  {eroare && (
                    <p role="alert" className="mt-2 text-xs font-medium text-stone-900">Introdu pensia brută lunară.</p>
                  )}
                </div>
              ) : (
                <>
                  <div className="mb-5 min-w-0">
                    <label htmlFor="pen-puncte" className={fieldLabel}>Puncte contributive (de pe decizie / CNPP)</label>
                    <div
                      className={`flex min-w-0 overflow-hidden rounded border bg-surface transition focus-within:shadow-[0_0_6px_rgba(28,25,23,0.12)] ${
                        eroare ? "border-stone-500" : "border-stone-300 focus-within:border-stone-400"
                      }`}
                    >
                      <input
                        id="pen-puncte"
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={puncte}
                        placeholder="ex: 45,5"
                        aria-invalid={eroare}
                        onChange={(e) => {
                          setPuncte(e.target.value.replace(/[^0-9.,]/g, "").slice(0, 8));
                          if (eroare) setEroare(false);
                        }}
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base tabular-nums text-stone-900 outline-none"
                      />
                      <span className="flex shrink-0 items-center whitespace-nowrap border-l border-stone-200 px-3 text-xs font-medium text-stone-600">
                        puncte
                      </span>
                    </div>
                    {eroare && (
                      <p role="alert" className="mt-2 text-xs font-medium text-stone-900">Introdu numărul de puncte contributive.</p>
                    )}
                  </div>

                  <div className="mb-5 grid grid-cols-2 items-end gap-3">
                    <div>
                      <label htmlFor="pen-stagiu" className={fieldLabel}>Stagiu contributiv (ani)</label>
                      <input
                        id="pen-stagiu"
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={aniStagiuPuncte}
                        placeholder="35"
                        onChange={(e) => setAniStagiuPuncte(e.target.value.replace(/[^0-9.,]/g, "").slice(0, 5))}
                        className={`${controlBox} min-h-11 tabular-nums`}
                      />
                    </div>
                    <div>
                      <label htmlFor="pen-vpr" className={fieldLabel}>VPR (lei / punct)</label>
                      <input
                        id="pen-vpr"
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={vprCustom}
                        placeholder={String(VPR_2026)}
                        onChange={(e) => setVprCustom(e.target.value.replace(/[^0-9.,]/g, "").slice(0, 6))}
                        className={`${controlBox} min-h-11 tabular-nums`}
                      />
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {mod === "varsta" && (
            <>
              <fieldset className="mb-5 min-w-0">
                <legend className={fieldLabel}>Gen</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "F", label: "Femeie" },
                      { id: "M", label: "Bărbat" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={sex === opt.id}
                      onClick={() => setSex(opt.id)}
                      className={`min-h-11 rounded border px-3 py-2 text-sm font-medium transition-colors ${
                        sex === opt.id
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-300 bg-surface text-stone-700 hover:bg-canvas"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="mb-5 grid grid-cols-2 items-end gap-3">
                <div className="min-w-0">
                  <label htmlFor="pen-luna" className={fieldLabel}>Luna nașterii</label>
                  <div className="relative min-w-0">
                    <select
                      id="pen-luna"
                      value={lunaNastere}
                      onChange={(e) => setLunaNastere(e.target.value)}
                      className={`${controlBox} min-h-11 cursor-pointer appearance-none bg-none pr-9`}
                    >
                      {LUNI.map((l, idx) => (
                        <option key={l} value={String(idx + 1)}>{l}</option>
                      ))}
                    </select>
                    <Chevron />
                  </div>
                </div>
                <div className="min-w-0">
                  <label htmlFor="pen-an" className={fieldLabel}>Anul nașterii</label>
                  <input
                    id="pen-an"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={anNastere}
                    placeholder="ex: 1967"
                    aria-invalid={eroare}
                    onChange={(e) => {
                      setAnNastere(e.target.value.replace(/\D/g, "").slice(0, 4));
                      if (eroare) setEroare(false);
                    }}
                    className={`${controlBox} min-h-11 tabular-nums`}
                  />
                </div>
              </div>

              {sex === "F" && (
                <div className="mb-5 min-w-0">
                  <label htmlFor="pen-copii" className={fieldLabel}>Copii născuți și crescuți până la 16 ani (opțional)</label>
                  <div className="relative min-w-0">
                    <select
                      id="pen-copii"
                      value={copii}
                      onChange={(e) => setCopii(e.target.value)}
                      className={`${controlBox} min-h-11 cursor-pointer appearance-none bg-none pr-9`}
                    >
                      <option value="0">Fără reducere</option>
                      <option value="1">1 copil (−6 luni)</option>
                      <option value="2">2 copii (−1 an)</option>
                      <option value="3">3 copii (−1 an și 6 luni)</option>
                      <option value="4">4 copii (−2 ani)</option>
                      <option value="5">5 copii (−2 ani și 6 luni)</option>
                      <option value="6">6 copii (−3 ani)</option>
                      <option value="7">7+ copii (−3 ani și 6 luni)</option>
                    </select>
                    <Chevron />
                  </div>
                </div>
              )}

              {eroare && (
                <p role="alert" className="mb-4 text-xs font-medium text-stone-900">
                  Introdu un an de naștere valid (între 1945 și 2010).
                </p>
              )}
            </>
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
          id="rezultat-pensie"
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
            {mod !== "varsta" ? (
              <>
                <div className="overflow-hidden rounded border border-stone-300">
                  <table aria-label="Calcul pensie publică" className={tabelRezultat}>
                    <colgroup><col /><col className="w-32 sm:w-40" /></colgroup>
                    <thead>
                      <tr className="bg-canvas">
                        <th scope="col" className={`${celulaIndicator} font-medium`}>Indicator</th>
                        <th scope="col" className={`${celulaSuma} font-medium`}>Sumă</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rSalariu && (
                        <>
                          <tr>
                            <th scope="row" className={`${celulaIndicator} font-normal`}>
                              Puncte contributive{rSalariu.puncteAsimilate > 0 ? " + asimilate" : ""}
                            </th>
                            <td className={celulaSuma}>
                              {(rSalariu.puncteContributive + rSalariu.puncteAsimilate).toLocaleString("ro-RO", { maximumFractionDigits: 2 })} pt
                            </td>
                          </tr>
                          <tr>
                            <th scope="row" className={`${celulaIndicator} font-normal`}>Puncte de stabilitate (peste 25 ani)</th>
                            <td className={celulaSuma}>
                              {rSalariu.puncteStabilitate.toLocaleString("ro-RO", { maximumFractionDigits: 2 })} pt
                            </td>
                          </tr>
                          <tr>
                            <th scope="row" className={`${celulaIndicator} font-normal`}>Total puncte × VPR ({rSalariu.vpr} lei)</th>
                            <td className={celulaSuma}>
                              {rSalariu.totalPuncte.toLocaleString("ro-RO", { maximumFractionDigits: 2 })} pt
                            </td>
                          </tr>
                        </>
                      )}
                      {rPuncte && (
                        <>
                          <tr>
                            <th scope="row" className={`${celulaIndicator} font-normal`}>Puncte totale (contributive + stabilitate)</th>
                            <td className={celulaSuma}>
                              {rPuncte.totalPuncte.toLocaleString("ro-RO", { maximumFractionDigits: 2 })} pt
                            </td>
                          </tr>
                          <tr>
                            <th scope="row" className={`${celulaIndicator} font-normal`}>Din care puncte de stabilitate</th>
                            <td className={celulaSuma}>
                              {rPuncte.puncteStabilitate.toLocaleString("ro-RO", { maximumFractionDigits: 2 })} pt
                            </td>
                          </tr>
                        </>
                      )}
                      <RandRezultat
                        eticheta={rSalariu?.aplicaPensieMinima ? "Pensie brută (completată la pensia minimă)" : "Pensie brută"}
                        valoare={rNet?.pensieBruta}
                      />
                      <RandRezultat
                        eticheta={`CASS (10% peste ${fmt(PLAFON_TAXARE_PENSIE)} lei)`}
                        valoare={rNet?.cass}
                        retinere
                      />
                      <RandRezultat
                        eticheta={`Impozit pe venit (10% peste ${fmt(PLAFON_TAXARE_PENSIE)} lei − CASS)`}
                        valoare={rNet?.impozit}
                        retinere
                      />
                      <tr className="bg-stone-900 font-bold text-white">
                        <th scope="row" className="border-r border-stone-600 px-3 py-3 text-left">Pensie netă în mână</th>
                        <td className="px-3 py-3 text-right whitespace-nowrap">
                          {rNet ? <span className="marcaj">{suma(rNet.pensieNeta)}</span> : "—"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {rSalariu?.subStagiuMinim && (
                  <p className="mt-3 rounded border border-stone-300 bg-canvas px-3 py-2 text-xs text-stone-700">
                    Atenție: stagiul minim de cotizare pentru pensia pentru limită de vârstă este de{" "}
                    <strong className="font-semibold text-stone-900">{STAGIU_MINIM_PENSIE} ani</strong>. Sub 15 ani nu se
                    acordă pensie pentru limită de vârstă din sistemul public.
                  </p>
                )}

                {rNet && (
                  <details className="mt-3 text-sm text-stone-600">
                    <summary className="min-h-11 cursor-pointer py-3 font-medium text-stone-900">Detalii de calcul</summary>
                    {rSalariu && (
                      <p className="mb-2">
                        Punctaj anual estimat: {fmt(rSalariu.salariuBrut)} ÷ {fmt(rSalariu.castigMediuBrut)}
                        {rSalariu.participaPilon2 ? " × 0,81 (ajustare Pilon II)" : ""} ={" "}
                        <strong>{rSalariu.punctAnual.toLocaleString("ro-RO", { maximumFractionDigits: 3 })} pt/an</strong>.
                        {rSalariu.aplicaPensieMinima
                          ? ` Din puncte rezultă ${fmt(rSalariu.pensieBrutaCalculata)} lei, dar statul completează până la indemnizația socială minimă de ${fmt(PENSIE_MINIMA_2026)} lei.`
                          : ""}
                        {rSalariu.participaPilon2
                          ? " Suma estimată acoperă exclusiv pensia de stat (Pilonul I); separat vei încasa fondul acumulat în Pilonul II."
                          : ""}
                      </p>
                    )}
                    {rNet.pensieBruta <= PLAFON_TAXARE_PENSIE ? (
                      <p>
                        Pensia brută este sub plafonul de {fmt(PLAFON_TAXARE_PENSIE)} lei, deci nu se reține nici CASS, nici impozit pe venit.
                      </p>
                    ) : (
                      <p>
                        Peste plafonul scutit de {fmt(PLAFON_TAXARE_PENSIE)} lei rămân {fmt(rNet.bazaCass)} lei. CASS = 10% × {fmt(rNet.bazaCass)} = {fmt(rNet.cass)} lei. Impozitul = 10% × ({fmt(rNet.bazaCass)} − {fmt(rNet.cass)}) = {fmt(rNet.impozit)} lei.
                      </p>
                    )}
                  </details>
                )}
              </>
            ) : (
              <>
                <div className="overflow-hidden rounded border border-stone-300">
                  <table aria-label="Vârsta standard de pensionare" className={tabelRezultat}>
                    <colgroup><col /><col className="w-40 sm:w-48" /></colgroup>
                    <thead>
                      <tr className="bg-canvas">
                        <th scope="col" className={`${celulaIndicator} font-medium`}>Criteriu legal (Anexa nr. 5)</th>
                        <th scope="col" className={`${celulaSuma} font-medium`}>Rezultat</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <th scope="row" className={`${celulaIndicator} font-normal`}>Vârsta standard</th>
                        <td className={celulaSuma}>
                          {rVarsta ? formatAniLuni(rVarsta.varstaStandardAni, rVarsta.varstaStandardLuni) : "—"}
                        </td>
                      </tr>
                      {rVarsta && rVarsta.reducereCopiiLuni > 0 && (
                        <tr>
                          <th scope="row" className={`${celulaIndicator} font-normal`}>Reducere mame (art. 51)</th>
                          <td className={celulaSuma}>− {rVarsta.reducereCopiiLuni} luni</td>
                        </tr>
                      )}
                      <tr>
                        <th scope="row" className={`${celulaIndicator} font-normal`}>Stagiu complet / minim</th>
                        <td className={celulaSuma}>
                          {rVarsta
                            ? `${formatAniLuni(rVarsta.stagiuCompletAni, rVarsta.stagiuCompletLuni)} / ${rVarsta.stagiuMinimAni} ani`
                            : "—"}
                        </td>
                      </tr>
                      <tr>
                        <th scope="row" className={`${celulaIndicator} font-normal`}>Pensie anticipată (cu stagiu complet)</th>
                        <td className={celulaSuma}>
                          {rVarsta ? `din ${LUNI[rVarsta.lunaPensionare - 1]} ${rVarsta.anPensionare - 5}` : "—"}
                        </td>
                      </tr>
                      <tr className="bg-stone-900 font-bold text-white">
                        <th scope="row" className="border-r border-stone-600 px-3 py-3 text-left">Luna pensionării standard</th>
                        <td className="px-3 py-3 text-right whitespace-nowrap">
                          {rVarsta ? (
                            <span className="marcaj">
                              {LUNI[rVarsta.lunaPensionare - 1]} {rVarsta.anPensionare}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {rVarsta && (
                  <p className="mt-3 text-xs text-stone-600">
                    {rVarsta.reducereCopiiLuni > 0
                      ? `Cu reducerea de ${rVarsta.reducereCopiiLuni} luni pentru copii, vârsta efectivă devine ${formatAniLuni(rVarsta.varstaEfectivaAni, rVarsta.varstaEfectivaLuni)} (condiționată de realizarea stagiului complet de cotizare contributiv). `
                      : ""}
                    Pensia anticipată (cu până la 5 ani mai devreme) cere stagiul complet contributiv și se diminuează cu 0,20%–0,40% pe lună de anticipare (art. 58); la depășirea stagiului complet cu 5 ani nu se aplică penalizare.
                  </p>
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
