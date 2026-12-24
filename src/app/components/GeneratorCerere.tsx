"use client";

// src/app/components/GeneratorCerere.tsx
// Componentă interactivă pentru paginile dedicate de modele HR (/model-cerere-demisie,
// /model-cerere-concediu): selecție variantă, completare opțională (100% locală în browser,
// fără a trimite date personale), descărcare reală Word (.docx), descărcare PDF A4 și copiere text.

import { useState } from "react";
import { documentNou } from "@/app/components/DescarcaZileLucratoare";
import { trimiteEveniment } from "@/lib/analytics";
import { genereazaDocxCerere } from "@/lib/docx";
import { SPATIU_JOS } from "@/app/components/ui";
import {
  ADEVERINTA_VARIANTE,
  CONCEDIU_VARIANTE,
  DEMISIE_VARIANTE,
  deseneazaPdfCerere,
  ultimaZiPreaviz,
  type CampuriCerere,
} from "@/lib/modele-cereri";

const fieldLabel = "mb-1.5 block text-xs font-medium text-stone-600";
const inputBox =
  "min-h-11 w-full min-w-0 rounded border border-stone-300 bg-surface px-3 py-2 text-base text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-stone-400 focus:shadow-[0_0_6px_rgba(28,25,23,0.12)] sm:text-sm";

function astaziRo(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
}

export default function GeneratorCerere({ tip }: { tip: "demisie" | "concediu" | "adeverinta" }) {
  const variante = { demisie: DEMISIE_VARIANTE, concediu: CONCEDIU_VARIANTE, adeverinta: ADEVERINTA_VARIANTE }[tip];
  const anCurent = String(new Date().getFullYear());
  const [selectatId, setSelectatId] = useState(variante[0].id);
  const [campuri, setCampuri] = useState<CampuriCerere>({ dataDepunere: astaziRo(), anConcediu: anCurent });
  const [copiat, setCopiat] = useState(false);
  const [seDescarcaPdf, setSeDescarcaPdf] = useState(false);
  const [eroareDescarcare, setEroareDescarcare] = useState(false);

  const varianta = variante.find((x) => x.id === selectatId) ?? variante[0];
  const textAfisat = `${varianta.titluDocument}\n\n${varianta.genereaza(campuri, false)}`;

  const ultimaZi = varianta.id === "cu_preaviz" ? ultimaZiPreaviz(campuri.dataDepunere, campuri.zile) : null;
  const etichetaDepunere = varianta.etichetaDataDepunere ?? "Data depunerii";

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

  const descarcaWord = () => {
    setEroareDescarcare(false);
    try {
      const bytes = genereazaDocxCerere({
        titluDocument: varianta.titluDocument,
        text: varianta.genereaza(campuri, true),
        confirmarePrimire: varianta.confirmarePrimire,
      });
      const blob = new Blob([bytes as BlobPart], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = varianta.fisierDocx;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      trimiteEveniment("descarca_word_cerere", { tip, varianta: varianta.id });
    } catch {
      setEroareDescarcare(true);
    }
  };

  const descarcaPdf = async () => {
    setSeDescarcaPdf(true);
    setEroareDescarcare(false);
    try {
      const doc = await documentNou("portrait");
      deseneazaPdfCerere(doc, {
        titluDocument: varianta.titluDocument,
        text: varianta.genereaza(campuri, true),
        confirmarePrimire: varianta.confirmarePrimire,
      });
      doc.save(varianta.fisierPdf);
      trimiteEveniment("descarca_pdf_cerere", { tip, varianta: varianta.id });
    } catch {
      setEroareDescarcare(true);
    } finally {
      setSeDescarcaPdf(false);
    }
  };

  const goleste = () => setCampuri({ dataDepunere: astaziRo(), anConcediu: anCurent });
  const grilaTaburi = variante.length === 4 ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-1 sm:grid-cols-3";

  return (
    <section className="border-b border-stone-200 bg-canvas" aria-label="Generator model cerere">
      <div className={`mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-6 ${SPATIU_JOS}`}>
        {/* Selector variantă */}
        <div role="tablist" aria-label="Tipuri de cerere" className={`mb-5 grid gap-2 ${grilaTaburi}`}>
          {variante.map((x) => {
            const activ = x.id === varianta.id;
            return (
              <button
                key={x.id}
                type="button"
                role="tab"
                aria-selected={activ}
                onClick={() => setSelectatId(x.id)}
                className={`flex min-h-11 flex-col items-start justify-center rounded-md border px-4 py-2.5 text-left transition-colors ${
                  activ
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 bg-surface text-stone-800 hover:border-stone-300"
                }`}
              >
                <span className="text-sm font-semibold">{x.eticheta}</span>
                <span className={`text-xs ${activ ? "text-stone-300" : "text-stone-600"}`}>{x.subtitlu}</span>
              </button>
            );
          })}
        </div>

        {/* Grilă 3+2: documentul gata de descărcat/copiat (stânga) + completare opțională (dreapta) */}
        <div className="grid items-start gap-6 md:grid-cols-5">
          <div className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-3">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
              <div>
                <h2 className="text-base font-bold text-stone-900">{varianta.eticheta}</h2>
                <p className="text-xs text-stone-600">{varianta.temeiLegal}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={descarcaWord}
                  className="inline-flex min-h-11 items-center rounded bg-stone-900 px-3.5 text-xs font-medium text-white transition-colors hover:bg-stone-800"
                >
                  Descarcă Word (.docx)
                </button>
                <button
                  type="button"
                  onClick={descarcaPdf}
                  disabled={seDescarcaPdf}
                  className="inline-flex min-h-11 items-center rounded border border-stone-300 bg-surface px-3.5 text-xs font-medium text-stone-900 transition-colors hover:bg-canvas disabled:opacity-60"
                >
                  {seDescarcaPdf ? "Se generează…" : "Descarcă PDF"}
                </button>
                <button
                  type="button"
                  onClick={copiaza}
                  className="inline-flex min-h-11 items-center rounded border border-stone-200 bg-canvas px-3 text-xs font-medium text-stone-700 transition-colors hover:border-stone-300 hover:text-stone-900"
                >
                  {copiat ? "Copiat" : "Copiază text"}
                </button>
              </div>
            </div>

            {eroareDescarcare && (
              <p role="alert" className="mb-3 rounded border border-stone-300 bg-canvas px-3 py-2 text-xs text-stone-900">
                Fișierul nu s-a putut genera automat în acest browser. Folosește butonul „Copiază text” pentru a-l lipi direct în Word.
              </p>
            )}

            <pre className="whitespace-pre-wrap rounded border border-stone-200 bg-canvas p-4 font-sans text-sm text-stone-800 sm:p-5">
              {textAfisat}
            </pre>

            <p className="mt-3 text-xs text-stone-600">
              Poți descărca modelul gol (cu linii de completat de mână) sau îl poți completa mai jos înainte de descărcare. Datele rămân exclusiv în browserul tău și nu sunt trimise pe niciun server.
            </p>
          </div>

          <div className="min-w-0 rounded-md border border-stone-200 bg-surface p-4 shadow-soft sm:p-6 md:col-span-2">
            <div className="mb-4 flex items-baseline justify-between gap-2 border-b border-stone-200 pb-2">
              <h2 className="text-base font-bold text-stone-900">Completează rapid (opțional)</h2>
              <button
                type="button"
                onClick={goleste}
                className="-my-2 inline-flex min-h-11 items-center px-2 text-xs font-medium text-stone-600 underline underline-offset-2 hover:text-stone-900"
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

              {varianta.campuriExtra?.map((x) => (
                <div key={x.cheie}>
                  <label htmlFor={`cerere-${x.cheie}`} className={fieldLabel}>{x.eticheta}</label>
                  <input
                    id={`cerere-${x.cheie}`}
                    type="text"
                    autoComplete="off"
                    placeholder={x.placeholder}
                    value={campuri[x.cheie] ?? ""}
                    onChange={(e) => seteaza(x.cheie, e.target.value)}
                    className={inputBox}
                  />
                </div>
              ))}

              {/* `items-end`: toate căsuțele de pe același rând rămân aliniate exact pe aceeași linie */}
              <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2">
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
                    <label htmlFor="cerere-data-depunere" className={fieldLabel}>{etichetaDepunere}</label>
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
                <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2">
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
                  {varianta.cuAnConcediu ? (
                    <div>
                      <label htmlFor="cerere-an-concediu" className={fieldLabel}>Aferent anului</label>
                      <input
                        id="cerere-an-concediu"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder={anCurent}
                        value={campuri.anConcediu ?? ""}
                        onChange={(e) => seteaza("anConcediu", e.target.value.replace(/\D/g, "").slice(0, 4))}
                        className={`${inputBox} tabular-nums`}
                      />
                    </div>
                  ) : varianta.etichetaDataSfarsit ? (
                    <div>
                      <label htmlFor="cerere-data-depunere" className={fieldLabel}>{etichetaDepunere}</label>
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
                  ) : null}
                </div>
              )}

              {ultimaZi && (
                <p className="rounded border border-stone-200 bg-canvas px-3 py-2.5 text-sm text-stone-700" aria-live="polite">
                  Cu {campuri.zile || "20"} de zile de preaviz, ultima zi lucrată e{" "}
                  <strong className="font-semibold text-stone-900 tabular-nums">{ultimaZi}</strong>. Weekendurile și
                  sărbătorile legale nu se numără.
                </p>
              )}

              {varianta.cuAnConcediu && varianta.etichetaDataSfarsit && (
                <div>
                  <label htmlFor="cerere-data-depunere" className={fieldLabel}>{etichetaDepunere}</label>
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
