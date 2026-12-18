"use client";

// src/app/components/GeneratorCerere.tsx
// Componentă interactivă pentru paginile dedicate de modele HR (/model-cerere-demisie,
// /model-cerere-concediu): selecție variantă, completare opțională (100% locală în browser,
// fără a trimite date personale), copiere 1-click pentru Word/email și descărcare PDF A4.

import { useState } from "react";
import { documentNou } from "@/app/components/DescarcaZileLucratoare";
import { trimiteEveniment } from "@/lib/analytics";
import { SPATIU_JOS } from "@/app/components/ui";
import {
  CONCEDIU_VARIANTE,
  DEMISIE_VARIANTE,
  deseneazaPdfCerere,
  type CampuriCerere,
} from "@/lib/modele-cereri";

const fieldLabel = "mb-1.5 block text-xs font-medium text-stone-600";
const inputBox =
  "min-h-11 w-full min-w-0 rounded border border-stone-300 bg-surface px-3 py-2 text-base text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-stone-400 focus:shadow-[0_0_6px_rgba(28,25,23,0.12)] sm:text-sm";

function astaziRo(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
}

export default function GeneratorCerere({ tip }: { tip: "demisie" | "concediu" }) {
  const variante = tip === "demisie" ? DEMISIE_VARIANTE : CONCEDIU_VARIANTE;
  const [selectatId, setSelectatId] = useState(variante[0].id);
  const [campuri, setCampuri] = useState<CampuriCerere>({ dataDepunere: astaziRo() });
  const [copiat, setCopiat] = useState(false);
  const [seDescarca, setSeDescarca] = useState(false);
  const [eroarePdf, setEroarePdf] = useState(false);

  const varianta = variante.find((x) => x.id === selectatId) ?? variante[0];
  const textAfisat = `${varianta.titluDocument}\n\n${varianta.genereaza(campuri, false)}`;

  const seteaza = (cheie: keyof CampuriCerere, valoare: string) => {
    setCampuri((prev) => ({ ...prev, [cheie]: valoare }));
  };

  const copiaza = async () => {
    try {
      await navigator.clipboard.writeText(textAfisat);
      setCopiat(true);
      setTimeout(() => setCopiat(false), 2000);
    } catch {
      // Utilizatorul poate selecta textul manual din caseta de previzualizare.
    }
  };

  const descarcaPdf = async () => {
    setSeDescarca(true);
    setEroarePdf(false);
    try {
      const doc = await documentNou("portrait");
      deseneazaPdfCerere(doc, {
        titluDocument: varianta.titluDocument,
        text: varianta.genereaza(campuri, true),
        confirmarePrimire: varianta.confirmarePrimire,
      });
      doc.save(varianta.fisierPdf);
      // Trimitem exclusiv tipul fișierului descărcat, niciodată datele introduse de utilizator.
      trimiteEveniment("file_download", {
        file_extension: "pdf",
        file_name: varianta.fisierPdf,
        link_text: varianta.id,
      });
    } catch {
      setEroarePdf(true);
    } finally {
      setSeDescarca(false);
    }
  };

  return (
    <section className="border-b border-stone-200 bg-canvas" aria-labelledby="generator-cerere-titlu">
      <div className={`mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-6 ${SPATIU_JOS}`}>
        {/* Selector de variantă */}
        <div
          role="group"
          aria-label="Alege tipul cererii"
          className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-3"
        >
          {variante.map((opt) => {
            const activ = opt.id === varianta.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={activ}
                onClick={() => setSelectatId(opt.id)}
                className={`min-h-12 rounded-md border px-4 py-2.5 text-left transition-colors ${
                  activ
                    ? "border-stone-900 bg-stone-900 text-white shadow-soft"
                    : "border-stone-300 bg-surface text-stone-800 hover:border-stone-400"
                }`}
              >
                <span className="block text-sm font-semibold">{opt.eticheta}</span>
                <span className={`block text-xs ${activ ? "text-stone-300" : "text-stone-600"}`}>
                  {opt.subtitlu}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid items-start gap-6 md:grid-cols-5">
          {/* Previzualizare model + acțiuni directe (prim-plan pe mobil și PC) */}
          <div className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-3">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
              <div>
                <h2 id="generator-cerere-titlu" className="text-lg font-medium text-stone-900">
                  {varianta.eticheta}
                </h2>
                <p className="text-xs text-stone-600">{varianta.temeiLegal}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copiaza}
                  className="inline-flex min-h-11 items-center rounded border border-stone-300 bg-canvas px-4 text-sm font-medium text-stone-900 transition-colors hover:bg-stone-100"
                >
                  {copiat ? "Text copiat ✓" : "Copiază pentru Word"}
                </button>
                <button
                  type="button"
                  disabled={seDescarca}
                  onClick={descarcaPdf}
                  className="inline-flex min-h-11 items-center rounded border border-stone-900 bg-stone-900 px-4 text-sm font-medium text-white shadow-soft transition-colors hover:bg-stone-800 disabled:opacity-60"
                >
                  {seDescarca ? "Se pregătește…" : "Descarcă PDF"}
                </button>
              </div>
            </div>

            {eroarePdf && (
              <p role="alert" className="mb-3 text-xs font-medium text-stone-900">
                Nu s-a putut genera PDF-ul. Încearcă din nou sau copiază textul de mai jos.
              </p>
            )}

            <pre className="overflow-x-auto whitespace-pre-wrap rounded border border-stone-200 bg-canvas p-4 font-sans text-sm text-stone-800">
              {textAfisat}
            </pre>

            <p className="mt-3 text-xs text-stone-600">
              Poți descărca PDF-ul gol (cu linii pentru completare de mână) sau îl poți completa din câmpurile alăturate.
              Datele rămân doar în browserul tău și nu sunt trimise pe niciun server.
            </p>
          </div>

          {/* Completare rapidă opțională */}
          <div className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-2">
            <div className="mb-4 flex items-center justify-between border-b border-stone-200 pb-2">
              <h3 className="text-base font-medium text-stone-900">Completează rapid (opțional)</h3>
              <button
                type="button"
                onClick={() => setCampuri({ dataDepunere: astaziRo() })}
                className="text-xs text-stone-600 underline underline-offset-2 hover:text-stone-900"
              >
                Golește
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label htmlFor="cerere-nume" className={fieldLabel}>Nume și prenume</label>
                <input
                  id="cerere-nume"
                  type="text"
                  autoComplete="off"
                  placeholder="ex. Ionescu Maria"
                  value={campuri.nume ?? ""}
                  onChange={(e) => seteaza("nume", e.target.value)}
                  className={inputBox}
                />
              </div>

              <div>
                <label htmlFor="cerere-firma" className={fieldLabel}>Denumirea firmei / angajatorului</label>
                <input
                  id="cerere-firma"
                  type="text"
                  autoComplete="off"
                  placeholder="ex. Exemplu SRL"
                  value={campuri.firma ?? ""}
                  onChange={(e) => seteaza("firma", e.target.value)}
                  className={inputBox}
                />
              </div>

              <div>
                <label htmlFor="cerere-functie" className={fieldLabel}>Funcția din contract</label>
                <input
                  id="cerere-functie"
                  type="text"
                  autoComplete="off"
                  placeholder="ex. Economist / Programator"
                  value={campuri.functie ?? ""}
                  onChange={(e) => seteaza("functie", e.target.value)}
                  className={inputBox}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="cerere-data-start" className={fieldLabel}>{varianta.etichetaDataStart}</label>
                  <input
                    id="cerere-data-start"
                    type="text"
                    autoComplete="off"
                    placeholder="zz.ll.aaaa"
                    value={campuri.dataStart ?? ""}
                    onChange={(e) => seteaza("dataStart", e.target.value)}
                    className={`${inputBox} tabular-nums`}
                  />
                </div>

                {varianta.etichetaDataSfarsit ? (
                  <div>
                    <label htmlFor="cerere-data-sfarsit" className={fieldLabel}>{varianta.etichetaDataSfarsit}</label>
                    <input
                      id="cerere-data-sfarsit"
                      type="text"
                      autoComplete="off"
                      placeholder="zz.ll.aaaa"
                      value={campuri.dataSfarsit ?? ""}
                      onChange={(e) => seteaza("dataSfarsit", e.target.value)}
                      className={`${inputBox} tabular-nums`}
                    />
                  </div>
                ) : (
                  <div>
                    <label htmlFor="cerere-data-depunere" className={fieldLabel}>Data depunerii</label>
                    <input
                      id="cerere-data-depunere"
                      type="text"
                      autoComplete="off"
                      placeholder="zz.ll.aaaa"
                      value={campuri.dataDepunere ?? ""}
                      onChange={(e) => seteaza("dataDepunere", e.target.value)}
                      className={`${inputBox} tabular-nums`}
                    />
                  </div>
                )}
              </div>

              {varianta.etichetaZile && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cerere-zile" className={fieldLabel}>{varianta.etichetaZile}</label>
                    <input
                      id="cerere-zile"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder={varianta.placeholderZile ?? ""}
                      value={campuri.zile ?? ""}
                      onChange={(e) => seteaza("zile", e.target.value.replace(/\D/g, "").slice(0, 3))}
                      className={`${inputBox} tabular-nums`}
                    />
                  </div>
                  {varianta.etichetaDataSfarsit && (
                    <div>
                      <label htmlFor="cerere-data-depunere" className={fieldLabel}>Data depunerii</label>
                      <input
                        id="cerere-data-depunere"
                        type="text"
                        autoComplete="off"
                        placeholder="zz.ll.aaaa"
                        value={campuri.dataDepunere ?? ""}
                        onChange={(e) => seteaza("dataDepunere", e.target.value)}
                        className={`${inputBox} tabular-nums`}
                      />
                    </div>
                  )}
                </div>
              )}

              {varianta.etichetaDetaliu && (
                <div>
                  <label htmlFor="cerere-detaliu" className={fieldLabel}>{varianta.etichetaDetaliu}</label>
                  <input
                    id="cerere-detaliu"
                    type="text"
                    autoComplete="off"
                    placeholder={varianta.placeholderDetaliu ?? ""}
                    value={campuri.detaliu ?? ""}
                    onChange={(e) => seteaza("detaliu", e.target.value)}
                    className={inputBox}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
