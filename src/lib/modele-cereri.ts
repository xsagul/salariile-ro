// src/lib/modele-cereri.ts
// Sursă unică pentru modelele de cereri HR (demisie, concediu de odihnă, concediu fără plată,
// concediu evenimente familiale) + desenul PDF A4 curat (font Liberation, diacritice românești)
// și fișiere Word (.docx) prin src/lib/docx.ts.

import type { jsPDF } from "jspdf";

export type CampuriCerere = {
  nume?: string;
  firma?: string;
  functie?: string;
  dataDepunere?: string;
  /** Pentru demisie: ultima zi lucrată / data încetării; pentru concediu: prima zi de concediu. */
  dataStart?: string;
  /** Pentru concediu: ultima zi de concediu. */
  dataSfarsit?: string;
  /** Zile lucrătoare (preaviz sau concediu). */
  zile?: string;
  /** Pentru concediu de odihnă: anul căruia îi aparțin zilele de concediu (ex. 2026 / 2027). */
  anConcediu?: string;
  /** Opțional: motiv (concediu fără plată / demisie fără preaviz / eveniment familial) sau înlocuitor. */
  detaliu?: string;
};

export type VariantaCerere = {
  id: string;
  eticheta: string;
  subtitlu: string;
  titluDocument: string;
  fisierPdf: string;
  fisierDocx: string;
  temeiLegal: string;
  confirmarePrimire: boolean;
  /** Etichete scurte pe un singur rând, ca toate câmpurile din grila 2 coloane să rămână aliniate. */
  etichetaDataStart: string;
  etichetaDataSfarsit?: string;
  etichetaZile?: string;
  placeholderZile?: string;
  cuAnConcediu?: boolean;
  etichetaDetaliu?: string;
  placeholderDetaliu?: string;
  genereaza: (c: CampuriCerere, pentruDocument: boolean) => string;
};

const v = (val: string | undefined, golText: string, golDoc: string, doc: boolean) => {
  const curat = (val ?? "").trim();
  if (curat) return curat;
  return doc ? golDoc : golText;
};

export const DEMISIE_VARIANTE: readonly VariantaCerere[] = [
  {
    id: "cu_preaviz",
    eticheta: "Cu preaviz",
    subtitlu: "art. 81 alin. (1) · 20 / 45 zile",
    titluDocument: "CERERE DE DEMISIE",
    fisierPdf: "model-cerere-demisie-cu-preaviz.pdf",
    fisierDocx: "model-cerere-demisie-cu-preaviz.docx",
    temeiLegal: "Codul Muncii (Legea 53/2003), art. 81 alin. (1)–(4)",
    confirmarePrimire: true,
    etichetaDataStart: "Ultima zi lucrată",
    etichetaZile: "Zile de preaviz",
    placeholderZile: "20",
    genereaza: (c, doc) => {
      const firma = v(c.firma, "[Denumirea firmei / Angajator]", "____________________________", doc);
      const nume = v(c.nume, "[Nume și Prenume]", "____________________________", doc);
      const functie = v(c.functie, "[Funcția din contract]", "________________________", doc);
      const zile = v(c.zile, "[20 / 45]", "______", doc);
      const ultimaZi = v(c.dataStart, "[zz.ll.aaaa]", "______________", doc);
      const data = v(c.dataDepunere, "[zz.ll.aaaa]", "______________", doc);

      return [
        `Către: ${firma}`,
        "În atenția: Conducerii / Departamentului Resurse Umane",
        "",
        `Subsemnatul(a) ${nume}, angajat(ă) în cadrul societății pe funcția de ${functie}, prin prezenta vă notific decizia mea unilaterală de încetare a contractului individual de muncă prin DEMISIE, în temeiul art. 81 din Legea nr. 53/2003 – Codul Muncii.`,
        "",
        `Voi respecta termenul de preaviz prevăzut în contractul individual de muncă, de ${zile} zile lucrătoare, astfel încât ultima zi lucrată va fi data de ${ultimaZi}. În cazul în care doriți renunțarea parțială sau totală la termenul de preaviz (art. 81 alin. 7), vă rog să îmi comunicați acordul dumneavoastră scris.`,
        "",
        "Vă rog să dispuneți înregistrarea prezentei notificări și efectuarea formalităților legale de lichidare, inclusiv compensarea în bani a zilelor de concediu de odihnă neefectuate și eliberarea adeverinței de vechime la încetarea contractului.",
        "",
        `Data: ${data}                                      Semnătura: ______________________`,
      ].join("\n");
    },
  },
  {
    id: "acordul_partilor",
    eticheta: "Acordul părților",
    subtitlu: "art. 55 lit. b) · fără preaviz",
    titluDocument: "CERERE DE ÎNCETARE A CONTRACTULUI CU ACORDUL PĂRȚILOR",
    fisierPdf: "model-cerere-incetare-acordul-partilor.pdf",
    fisierDocx: "model-cerere-incetare-acordul-partilor.docx",
    temeiLegal: "Codul Muncii (Legea 53/2003), art. 55 lit. b)",
    confirmarePrimire: true,
    etichetaDataStart: "Data încetării",
    genereaza: (c, doc) => {
      const firma = v(c.firma, "[Denumirea firmei / Angajator]", "____________________________", doc);
      const nume = v(c.nume, "[Nume și Prenume]", "____________________________", doc);
      const functie = v(c.functie, "[Funcția din contract]", "________________________", doc);
      const ultimaZi = v(c.dataStart, "[zz.ll.aaaa]", "______________", doc);
      const data = v(c.dataDepunere, "[zz.ll.aaaa]", "______________", doc);

      return [
        `Către: ${firma}`,
        "În atenția: Conducerii / Departamentului Resurse Umane",
        "",
        `Subsemnatul(a) ${nume}, angajat(ă) în cadrul societății pe funcția de ${functie}, vă rog să aprobați încetarea contractului meu individual de muncă prin acordul părților, în temeiul art. 55 lit. b) din Legea nr. 53/2003 – Codul Muncii, fără efectuarea termenului de preaviz, cu ultima zi lucrată în data de ${ultimaZi}.`,
        "",
        "Vă rog să dispuneți întocmirea deciziei de încetare, achitarea drepturilor salariale cuvenite și compensarea în bani a zilelor de concediu de odihnă neefectuate, precum și eliberarea adeverinței de vechime.",
        "",
        `Data: ${data}                                      Semnătura: ______________________`,
        "",
        "De acord (Reprezentant angajator): __________________________     Data: ______________",
      ].join("\n");
    },
  },
  {
    id: "perioada_proba",
    eticheta: "Perioadă de probă",
    subtitlu: "art. 31 alin. (3) · 0 zile preaviz",
    titluDocument: "NOTIFICARE DE ÎNCETARE ÎN PERIOADA DE PROBĂ",
    fisierPdf: "model-notificare-incetare-perioada-proba.pdf",
    fisierDocx: "model-notificare-incetare-perioada-proba.docx",
    temeiLegal: "Codul Muncii (Legea 53/2003), art. 31 alin. (3)",
    confirmarePrimire: true,
    etichetaDataStart: "Data încetării",
    genereaza: (c, doc) => {
      const firma = v(c.firma, "[Denumirea firmei / Angajator]", "____________________________", doc);
      const nume = v(c.nume, "[Nume și Prenume]", "____________________________", doc);
      const functie = v(c.functie, "[Funcția din contract]", "________________________", doc);
      const dataIncetare = v(c.dataStart, "[zz.ll.aaaa]", "______________", doc);
      const data = v(c.dataDepunere, "[zz.ll.aaaa]", "______________", doc);

      return [
        `Către: ${firma}`,
        "În atenția: Conducerii / Departamentului Resurse Umane",
        "",
        `Subsemnatul(a) ${nume}, angajat(ă) în cadrul societății pe funcția de ${functie}, aflat(ă) în perioada de probă, vă notific prin prezenta încetarea contractului individual de muncă fără preaviz, în temeiul art. 31 alin. (3) din Legea nr. 53/2003 – Codul Muncii, începând cu data de ${dataIncetare}.`,
        "",
        "Vă rog să dispuneți înregistrarea prezentei notificări, achitarea drepturilor salariale pentru zilele lucrate și a zilelor de concediu de odihnă cuvenite proporțional, precum și eliberarea adeverinței de vechime.",
        "",
        `Data: ${data}                                      Semnătura: ______________________`,
      ].join("\n");
    },
  },
  {
    id: "fara_preaviz",
    eticheta: "Fără preaviz",
    subtitlu: "art. 81 alin. (8) · culpa firmei",
    titluDocument: "NOTIFICARE DE DEMISIE FĂRĂ PREAVIZ",
    fisierPdf: "model-cerere-demisie-fara-preaviz.pdf",
    fisierDocx: "model-cerere-demisie-fara-preaviz.docx",
    temeiLegal: "Codul Muncii (Legea 53/2003), art. 81 alin. (8)",
    confirmarePrimire: true,
    etichetaDataStart: "Data încetării",
    etichetaDetaliu: "Obligația nerespectată de angajator",
    placeholderDetaliu: "neplata salariului la termenul din contract",
    genereaza: (c, doc) => {
      const firma = v(c.firma, "[Denumirea firmei / Angajator]", "____________________________", doc);
      const nume = v(c.nume, "[Nume și Prenume]", "____________________________", doc);
      const functie = v(c.functie, "[Funcția din contract]", "________________________", doc);
      const dataIncetare = v(c.dataStart, "[zz.ll.aaaa]", "______________", doc);
      const motiv = v(
        c.detaliu,
        "[ex. neplata salariului aferent lunii ... la data scadentă prevăzută în contract]",
        "____________________________________________________________________",
        doc,
      );
      const data = v(c.dataDepunere, "[zz.ll.aaaa]", "______________", doc);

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
    fisierDocx: "model-cerere-concediu-odihna.docx",
    temeiLegal: "Codul Muncii (Legea 53/2003), art. 145–150",
    confirmarePrimire: false,
    etichetaDataStart: "Prima zi de concediu",
    etichetaDataSfarsit: "Ultima zi de concediu",
    etichetaZile: "Zile lucrătoare",
    placeholderZile: "5",
    cuAnConcediu: true,
    etichetaDetaliu: "Înlocuitor pe durata concediului (opțional)",
    placeholderDetaliu: "ex. Popescu Andrei",
    genereaza: (c, doc) => {
      const firma = v(c.firma, "[Denumirea firmei / Angajator]", "____________________________", doc);
      const nume = v(c.nume, "[Nume și Prenume]", "____________________________", doc);
      const functie = v(c.functie, "[Funcția din contract]", "________________________", doc);
      const zile = v(c.zile, "[N]", "____", doc);
      const an = v(c.anConcediu, "[An]", "______", doc);
      const deLa = v(c.dataStart, "[zz.ll.aaaa]", "______________", doc);
      const panaLa = v(c.dataSfarsit, "[zz.ll.aaaa]", "______________", doc);
      const data = v(c.dataDepunere, "[zz.ll.aaaa]", "______________", doc);
      const inlocuitor = (c.detaliu ?? "").trim();

      const linii = [
        `Către: ${firma}`,
        "În atenția: Conducerii / Departamentului Resurse Umane",
        "",
        `Subsemnatul(a) ${nume}, angajat(ă) în cadrul societății pe funcția de ${functie}, vă rog să îmi aprobați efectuarea a ${zile} zile lucrătoare din concediul de odihnă aferent anului ${an}, în perioada ${deLa} – ${panaLa} inclusiv.`,
      ];
      if (inlocuitor) {
        linii.push("", `Pe durata concediului, atribuțiile curente vor fi preluate de către ${inlocuitor}.`);
      } else {
        linii.push(
          "",
          doc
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
    fisierDocx: "model-cerere-concediu-fara-plata.docx",
    temeiLegal: "Codul Muncii (Legea 53/2003), art. 153",
    confirmarePrimire: false,
    etichetaDataStart: "Prima zi de concediu",
    etichetaDataSfarsit: "Ultima zi de concediu",
    etichetaZile: "Zile lucrătoare",
    placeholderZile: "3",
    etichetaDetaliu: "Motiv (opțional)",
    placeholderDetaliu: "rezolvarea unor situații personale",
    genereaza: (c, doc) => {
      const firma = v(c.firma, "[Denumirea firmei / Angajator]", "____________________________", doc);
      const nume = v(c.nume, "[Nume și Prenume]", "____________________________", doc);
      const functie = v(c.functie, "[Funcția din contract]", "________________________", doc);
      const zile = v(c.zile, "[N]", "____", doc);
      const deLa = v(c.dataStart, "[zz.ll.aaaa]", "______________", doc);
      const panaLa = v(c.dataSfarsit, "[zz.ll.aaaa]", "______________", doc);
      const motiv = v(c.detaliu, "rezolvarea unor situații personale", "rezolvarea unor situații personale", doc);
      const data = v(c.dataDepunere, "[zz.ll.aaaa]", "______________", doc);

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
    fisierDocx: "model-cerere-concediu-evenimente-familiale.docx",
    temeiLegal: "Codul Muncii (Legea 53/2003), art. 152",
    confirmarePrimire: false,
    etichetaDataStart: "Prima zi liberă",
    etichetaDataSfarsit: "Ultima zi liberă",
    etichetaZile: "Zile libere plătite",
    placeholderZile: "5",
    etichetaDetaliu: "Evenimentul (căsătorie, naștere, deces)",
    placeholderDetaliu: "căsătoria salariatului",
    genereaza: (c, doc) => {
      const firma = v(c.firma, "[Denumirea firmei / Angajator]", "____________________________", doc);
      const nume = v(c.nume, "[Nume și Prenume]", "____________________________", doc);
      const functie = v(c.functie, "[Funcția din contract]", "________________________", doc);
      const zile = v(c.zile, "[N]", "____", doc);
      const deLa = v(c.dataStart, "[zz.ll.aaaa]", "______________", doc);
      const panaLa = v(c.dataSfarsit, "[zz.ll.aaaa]", "______________", doc);
      const eveniment = v(c.detaliu, "[căsătorie / naștere copil / deces rudă]", "________________________________", doc);
      const data = v(c.dataDepunere, "[zz.ll.aaaa]", "______________", doc);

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

  let y = 24;
  if (opts.confirmarePrimire) {
    doc.setFont("Liberation", "normal").setFontSize(9).setTextColor("#57534e");
    doc.text("Nr. înregistrare: ____________ / Data: ______________", margin, y);
    y += 12;
  }

  doc.setTextColor("#1c1917");
  doc.setFont("Liberation", "bold").setFontSize(14);
  const titluLinii = doc.splitTextToSize(opts.titluDocument, maxW);
  for (const linie of titluLinii) {
    doc.text(linie, pageW / 2, y, { align: "center" });
    y += 7;
  }

  doc.setDrawColor("#d6d3d1").setLineWidth(0.3).line(margin, y + 2, pageW - margin, y + 2);
  y += 14;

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

  doc.setFont("Liberation", "normal").setFontSize(8).setTextColor("#78716c");
  doc.text("Model orientativ · salariile.ro", pageW - margin, 286, { align: "right" });
}
