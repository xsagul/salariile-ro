// src/lib/modele-cereri.ts
// Sursă unică pentru modelele de cereri HR (demisie, concediu de odihnă, concediu fără plată,
// concediu evenimente familiale) și desenul PDF A4 curat (font Liberation, diacritice românești).

import type { jsPDF } from "jspdf";

export type CampuriCerere = {
  nume?: string;
  firma?: string;
  functie?: string;
  departament?: string;
  dataDepunere?: string;
  /** Pentru demisie: ultima zi lucrată / data încetării; pentru concediu: prima zi de concediu. */
  dataStart?: string;
  /** Pentru concediu: ultima zi de concediu. */
  dataSfarsit?: string;
  /** Zile lucrătoare (preaviz sau concediu). */
  zile?: string;
  /** Opțional: motiv (concediu fără plată / demisie fără preaviz / eveniment familial) sau înlocuitor. */
  detaliu?: string;
};

export type VariantaCerere = {
  id: string;
  eticheta: string;
  subtitlu: string;
  titluDocument: string;
  fisierPdf: string;
  temeiLegal: string;
  confirmarePrimire: boolean;
  /** Câmpuri afișate în panoul opțional de completare. */
  etichetaDataStart: string;
  etichetaDataSfarsit?: string;
  etichetaZile?: string;
  placeholderZile?: string;
  etichetaDetaliu?: string;
  placeholderDetaliu?: string;
  genereaza: (c: CampuriCerere, pentruPdf: boolean) => string;
};

const v = (val: string | undefined, golText: string, golPdf: string, pdf: boolean) => {
  const curat = (val ?? "").trim();
  if (curat) return curat;
  return pdf ? golPdf : golText;
};

export const DEMISIE_VARIANTE: readonly VariantaCerere[] = [
  {
    id: "cu_preaviz",
    eticheta: "Demisie cu preaviz",
    subtitlu: "art. 81 alin. (1) · 20 / 45 zile",
    titluDocument: "CERERE DE DEMISIE",
    fisierPdf: "model-cerere-demisie-cu-preaviz.pdf",
    temeiLegal: "Codul Muncii (Legea 53/2003), art. 81 alin. (1)–(4)",
    confirmarePrimire: true,
    etichetaDataStart: "Ultima zi lucrată (final preaviz)",
    etichetaZile: "Zile lucrătoare preaviz",
    placeholderZile: "20",
    genereaza: (c, pdf) => {
      const firma = v(c.firma, "[Denumirea firmei / Angajator]", "____________________________", pdf);
      const nume = v(c.nume, "[Nume și Prenume]", "____________________________", pdf);
      const functie = v(c.functie, "[Funcția din contract]", "________________________", pdf);
      const zile = v(c.zile, "[20 / 45]", "______", pdf);
      const ultimaZi = v(c.dataStart, "[zz.ll.aaaa]", "______________", pdf);
      const data = v(c.dataDepunere, "[zz.ll.aaaa]", "______________", pdf);

      return [
        `Către: ${firma}`,
        "În atenția: Conducerii / Departamentului Resurse Umane",
        "",
        `Subsemnatul(a) ${nume}, angajat(ă) în cadrul societății pe funcția de ${functie}, prin prezenta vă notific decizia mea unilaterală de încetare a contractului individual de muncă prin DEMISIE, în temeiul art. 81 din Legea nr. 53/2003 – Codul Muncii.`,
        "",
        `Voi respecta termenul de preaviz prevăzut în contractul individual de muncă, de ${zile} zile lucrătoare, astfel încât ultima zi lucrată va fi data de ${ultimaZi}.`,
        "",
        "Vă rog să dispuneți înregistrarea prezentei notificări și efectuarea formalităților legale de lichidare, inclusiv compensarea în bani a zilelor de concediu de odihnă neefectuate și eliberarea adeverinței de vechime la încetarea contractului.",
        "",
        `Data: ${data}                                      Semnătura: ______________________`,
      ].join("\n");
    },
  },
  {
    id: "acordul_partilor",
    eticheta: "Cu acordul părților",
    subtitlu: "art. 55 lit. b) · fără preaviz",
    titluDocument: "CERERE DE ÎNCETARE A CONTRACTULUI CU ACORDUL PĂRȚILOR",
    fisierPdf: "model-cerere-incetare-acordul-partilor.pdf",
    temeiLegal: "Codul Muncii (Legea 53/2003), art. 55 lit. b)",
    confirmarePrimire: true,
    etichetaDataStart: "Data încetării dorite (ultima zi lucrată)",
    genereaza: (c, pdf) => {
      const firma = v(c.firma, "[Denumirea firmei / Angajator]", "____________________________", pdf);
      const nume = v(c.nume, "[Nume și Prenume]", "____________________________", pdf);
      const functie = v(c.functie, "[Funcția din contract]", "________________________", pdf);
      const ultimaZi = v(c.dataStart, "[zz.ll.aaaa]", "______________", pdf);
      const data = v(c.dataDepunere, "[zz.ll.aaaa]", "______________", pdf);

      return [
        `Către: ${firma}`,
        "În atenția: Conducerii / Departamentului Resurse Umane",
        "",
        `Subsemnatul(a) ${nume}, angajat(ă) în cadrul societății pe funcția de ${functie}, vă rog să aprobați încetarea contractului meu individual de muncă prin acordul părților, în temeiul art. 55 lit. b) din Legea nr. 53/2003 – Codul Muncii, fără efectuarea termenului de preaviz, începând cu data de ${ultimaZi} (ultima zi lucrată).`,
        "",
        "Menționez că, în măsura în care nu sunteți de acord cu încetarea prin acordul părților la data propusă, vă rog să luați act de prezenta ca notificare de demisie cu respectarea termenului legal de preaviz prevăzut în contract.",
        "",
        "Vă rog să dispuneți întocmirea documentelor de lichidare, compensarea în bani a zilelor de concediu de odihnă neefectuate și eliberarea adeverinței de vechime.",
        "",
        `Data: ${data}                                      Semnătura: ______________________`,
      ].join("\n");
    },
  },
  {
    id: "fara_preaviz",
    eticheta: "Fără preaviz (art. 81 alin. 8)",
    subtitlu: "obligații nerespectate de firmă",
    titluDocument: "NOTIFICARE DE DEMISIE FĂRĂ PREAVIZ",
    fisierPdf: "model-cerere-demisie-fara-preaviz.pdf",
    temeiLegal: "Codul Muncii (Legea 53/2003), art. 81 alin. (8)",
    confirmarePrimire: true,
    etichetaDataStart: "Data încetării efective",
    etichetaDetaliu: "Obligația nerespectată (ex. neplata salariului)",
    placeholderDetaliu: "neplata drepturilor salariale la termenul din contract",
    genereaza: (c, pdf) => {
      const firma = v(c.firma, "[Denumirea firmei / Angajator]", "____________________________", pdf);
      const nume = v(c.nume, "[Nume și Prenume]", "____________________________", pdf);
      const functie = v(c.functie, "[Funcția din contract]", "________________________", pdf);
      const dataIncetare = v(c.dataStart, "[zz.ll.aaaa]", "______________", pdf);
      const motiv = v(
        c.detaliu,
        "[ex. neplata salariului aferent lunii ... la data scadentă prevăzută în contract]",
        "____________________________________________________________________",
        pdf,
      );
      const data = v(c.dataDepunere, "[zz.ll.aaaa]", "______________", pdf);

      return [
        `Către: ${firma}`,
        "În atenția: Conducerii / Departamentului Resurse Umane",
        "",
        `Subsemnatul(a) ${nume}, angajat(ă) în cadrul societății pe funcția de ${functie}, vă notific încetarea contractului individual de muncă prin DEMISIE FĂRĂ PREAVIZ, în temeiul art. 81 alin. (8) din Legea nr. 53/2003 – Codul Muncii, cu efect de la data de ${dataIncetare}.`,
        "",
        `Motivul încetării fără preaviz îl constituie neîndeplinirea obligațiilor asumate de angajator prin contractul individual de muncă, respectiv: ${motiv}.`,
        "",
        "Vă solicit înregistrarea prezentei notificări, achitarea tuturor drepturilor salariale restante și a concediului de odihnă neefectuat, precum și eliberarea adeverinței de vechime și a deciziei de încetare.",
        "",
        `Data: ${data}                                      Semnătura: ______________________`,
      ].join("\n");
    },
  },
];

export const CONCEDIU_VARIANTE: readonly VariantaCerere[] = [
  {
    id: "odihna",
    eticheta: "Concediu de odihnă",
    subtitlu: "art. 145–150 · plătit",
    titluDocument: "CERERE DE CONCEDIU DE ODIHNĂ",
    fisierPdf: "model-cerere-concediu-odihna.pdf",
    temeiLegal: "Codul Muncii (Legea 53/2003), art. 145–150",
    confirmarePrimire: false,
    etichetaDataStart: "Prima zi de concediu",
    etichetaDataSfarsit: "Ultima zi de concediu",
    etichetaZile: "Număr zile lucrătoare",
    placeholderZile: "5",
    etichetaDetaliu: "Persoană care preia atribuțiile (opțional)",
    placeholderDetaliu: "ex. Popescu Andrei",
    genereaza: (c, pdf) => {
      const firma = v(c.firma, "[Denumirea firmei / Angajator]", "____________________________", pdf);
      const nume = v(c.nume, "[Nume și Prenume]", "____________________________", pdf);
      const functie = v(c.functie, "[Funcția din contract]", "________________________", pdf);
      const zile = v(c.zile, "[N]", "____", pdf);
      const deLa = v(c.dataStart, "[zz.ll.aaaa]", "______________", pdf);
      const panaLa = v(c.dataSfarsit, "[zz.ll.aaaa]", "______________", pdf);
      const data = v(c.dataDepunere, "[zz.ll.aaaa]", "______________", pdf);
      const inlocuitor = (c.detaliu ?? "").trim();

      const linii = [
        `Către: ${firma}`,
        "În atenția: Conducerii / Departamentului Resurse Umane",
        "",
        `Subsemnatul(a) ${nume}, angajat(ă) în cadrul societății pe funcția de ${functie}, vă rog să îmi aprobați efectuarea a ${zile} zile lucrătoare din concediul de odihnă cuvenit, în perioada ${deLa} – ${panaLa} inclusiv.`,
      ];
      if (inlocuitor) {
        linii.push("", `Pe durata concediului, atribuțiile curente vor fi preluate de către ${inlocuitor}.`);
      } else {
        linii.push(
          "",
          pdf
            ? "Pe durata concediului, atribuțiile curente vor fi preluate de (dacă este cazul): __________________________."
            : "Pe durata concediului, atribuțiile curente vor fi preluate de [Nume coleg, dacă este cazul].",
        );
      }
      linii.push(
        "",
        `Data: ${data}                                      Semnătura: ______________________`,
        "",
        "Aprobat (Conducere / Șef direct): __________________________     Data: ______________",
      );
      return linii.join("\n");
    },
  },
  {
    id: "fara_plata",
    eticheta: "Concediu fără plată",
    subtitlu: "art. 153 · interese personale",
    titluDocument: "CERERE DE CONCEDIU FĂRĂ PLATĂ",
    fisierPdf: "model-cerere-concediu-fara-plata.pdf",
    temeiLegal: "Codul Muncii (Legea 53/2003), art. 153",
    confirmarePrimire: false,
    etichetaDataStart: "Prima zi de concediu",
    etichetaDataSfarsit: "Ultima zi de concediu",
    etichetaZile: "Număr zile lucrătoare",
    placeholderZile: "3",
    etichetaDetaliu: "Motiv (opțional)",
    placeholderDetaliu: "rezolvarea unor situații personale",
    genereaza: (c, pdf) => {
      const firma = v(c.firma, "[Denumirea firmei / Angajator]", "____________________________", pdf);
      const nume = v(c.nume, "[Nume și Prenume]", "____________________________", pdf);
      const functie = v(c.functie, "[Funcția din contract]", "________________________", pdf);
      const zile = v(c.zile, "[N]", "____", pdf);
      const deLa = v(c.dataStart, "[zz.ll.aaaa]", "______________", pdf);
      const panaLa = v(c.dataSfarsit, "[zz.ll.aaaa]", "______________", pdf);
      const motiv = v(c.detaliu, "rezolvarea unor situații personale", "rezolvarea unor situații personale", pdf);
      const data = v(c.dataDepunere, "[zz.ll.aaaa]", "______________", pdf);

      return [
        `Către: ${firma}`,
        "În atenția: Conducerii / Departamentului Resurse Umane",
        "",
        `Subsemnatul(a) ${nume}, angajat(ă) în cadrul societății pe funcția de ${functie}, vă rog să îmi aprobați acordarea unui concediu fără plată în temeiul art. 153 din Codul Muncii, pentru ${motiv}, pe o durată de ${zile} zile lucrătoare, în perioada ${deLa} – ${panaLa} inclusiv.`,
        "",
        "Am luat la cunoștință că pe durata concediului fără plată contractul individual de muncă se suspendă conform prevederilor legale.",
        "",
        `Data: ${data}                                      Semnătura: ______________________`,
        "",
        "Aprobat (Conducere / Șef direct): __________________________     Data: ______________",
      ].join("\n");
    },
  },
  {
    id: "evenimente",
    eticheta: "Evenimente familiale",
    subtitlu: "art. 152 · zile libere plătite",
    titluDocument: "CERERE DE ZILE LIBERE PLĂTITE PENTRU EVENIMENTE FAMILIALE",
    fisierPdf: "model-cerere-concediu-evenimente-familiale.pdf",
    temeiLegal: "Codul Muncii (Legea 53/2003), art. 152",
    confirmarePrimire: false,
    etichetaDataStart: "Prima zi liberă",
    etichetaDataSfarsit: "Ultima zi liberă",
    etichetaZile: "Număr zile libere plătite",
    placeholderZile: "5",
    etichetaDetaliu: "Evenimentul (căsătorie, naștere copil, deces rudă)",
    placeholderDetaliu: "căsătoria salariatului",
    genereaza: (c, pdf) => {
      const firma = v(c.firma, "[Denumirea firmei / Angajator]", "____________________________", pdf);
      const nume = v(c.nume, "[Nume și Prenume]", "____________________________", pdf);
      const functie = v(c.functie, "[Funcția din contract]", "________________________", pdf);
      const zile = v(c.zile, "[N]", "____", pdf);
      const deLa = v(c.dataStart, "[zz.ll.aaaa]", "______________", pdf);
      const panaLa = v(c.dataSfarsit, "[zz.ll.aaaa]", "______________", pdf);
      const eveniment = v(c.detaliu, "[căsătorie / naștere copil / deces rudă]", "________________________________", pdf);
      const data = v(c.dataDepunere, "[zz.ll.aaaa]", "______________", pdf);

      return [
        `Către: ${firma}`,
        "În atenția: Conducerii / Departamentului Resurse Umane",
        "",
        `Subsemnatul(a) ${nume}, angajat(ă) în cadrul societății pe funcția de ${functie}, vă rog să îmi aprobați acordarea a ${zile} zile libere plătite pentru evenimente familiale deosebite (${eveniment}), în temeiul art. 152 din Codul Muncii și al regulamentului intern / contractului colectiv de muncă, în perioada ${deLa} – ${panaLa} inclusiv.`,
        "",
        "Aceste zile nu se scad din durata concediului anual de odihnă. Anexez / voi depune documentul justificativ corespunzător.",
        "",
        `Data: ${data}                                      Semnătura: ______________________`,
        "",
        "Aprobat (Conducere / Șef direct): __________________________     Data: ______________",
      ].join("\n");
    },
  },
];

/**
 * Desenează o cerere HR curată, A4 portrait, pe fundal alb (gata de tipărit sau semnat digital),
 * folosind fontul Liberation (cu diacritice românești).
 */
export function deseneazaPdfCerere(
  doc: jsPDF,
  opts: { titluDocument: string; text: string; confirmarePrimire: boolean },
) {
  const pageW = doc.internal.pageSize.getWidth(); // 210 mm
  const margin = 22;
  const maxW = pageW - margin * 2;

  doc.setTextColor("#1c1917");
  // Titlu centrat, curat
  doc.setFont("Liberation", "bold").setFontSize(14);
  const titluLinii = doc.splitTextToSize(opts.titluDocument, maxW);
  let y = 30;
  for (const linie of titluLinii) {
    doc.text(linie, pageW / 2, y, { align: "center" });
    y += 7;
  }

  doc.setDrawColor("#d6d3d1").setLineWidth(0.3).line(margin, y + 2, pageW - margin, y + 2);
  y += 14;

  // Corpul cererii
  doc.setFont("Liberation", "normal").setFontSize(11);
  const paragrafe = opts.text.split("\n");
  for (const p of paragrafe) {
    if (!p.trim()) {
      y += 4.5;
      continue;
    }
    const linii = doc.splitTextToSize(p, maxW);
    for (const l of linii) {
      doc.text(l, margin, y);
      y += 6;
    }
  }

  if (opts.confirmarePrimire) {
    const yBox = Math.max(y + 18, 222);
    doc.setDrawColor("#a8a29e").setLineWidth(0.25).line(margin, yBox, pageW - margin, yBox);
    doc.setFont("Liberation", "bold").setFontSize(9.5).setTextColor("#44403c");
    doc.text("CONFIRMARE DE PRIMIRE / ÎNREGISTRARE (exemplarul salariatului)", margin, yBox + 7);
    doc.setFont("Liberation", "normal").setFontSize(9.5);
    doc.text("Nr. de înregistrare: ______________________     Data primirii: ____________________", margin, yBox + 15);
    doc.text("Nume și funcție reprezentant angajator / HR: _____________________________________", margin, yBox + 23);
    doc.text("Semnătura: __________________________________", margin, yBox + 31);
  }

  // Subsol discret
  doc.setFont("Liberation", "normal").setFontSize(8).setTextColor("#78716c");
  doc.text("Model orientativ · salariile.ro", pageW - margin, 286, { align: "right" });
}
