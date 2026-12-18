// src/lib/docx.ts
// Generator minimal, fără dependențe externe, de fișiere Word (.docx / OOXML) valide,
// A4, cu diacritice românești (UTF-8), compatibil Microsoft Word, Google Docs și LibreOffice.

const enc = new TextEncoder();

// Tabel CRC-32 IEEE 802.3 (standard ZIP).
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

type ZipEntry = { name: string; data: Uint8Array };

/** Empachetează fișierele XML într-o arhivă ZIP validă (metoda STORE, flags UTF-8). */
function buildZip(entries: ZipEntry[]): Uint8Array {
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;

  // Data/ora DOS fixă (18.12.2026 00:00) pentru output determinist.
  const dosTime = 0x0000;
  const dosDate = ((2026 - 1980) << 9) | (12 << 5) | 18;

  for (const entry of entries) {
    const nameBytes = enc.encode(entry.name);
    const data = entry.data;
    const crc = crc32(data);

    const local = new Uint8Array(30 + nameBytes.length + data.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed (2.0)
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Compression: STORE
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);
    local.set(data, 30 + nameBytes.length);
    locals.push(local);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central directory header signature
    cv.setUint16(4, 20, true); // Version made by
    cv.setUint16(6, 20, true); // Version needed
    cv.setUint16(8, 0x0800, true); // UTF-8 filename flag
    cv.setUint16(10, 0, true); // Compression: STORE
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    centrals.push(central);

    offset += local.length;
  }

  const centralSize = centrals.reduce((s, a) => s + a.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true); // End of central directory signature
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const out = new Uint8Array(offset + centralSize + eocd.length);
  let pos = 0;
  for (const a of locals) {
    out.set(a, pos);
    pos += a.length;
  }
  for (const a of centrals) {
    out.set(a, pos);
    pos += a.length;
  }
  out.set(eocd, pos);
  return out;
}

function xmlEsc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function pXml(text: string, opts?: { bold?: boolean; center?: boolean; sizeHalfPt?: number; spaceBefore?: number; spaceAfter?: number; topBorder?: boolean; color?: string }): string {
  const sz = opts?.sizeHalfPt ?? 22; // 11pt
  const before = opts?.spaceBefore ?? 0;
  const after = opts?.spaceAfter ?? 160;
  const jc = opts?.center ? `<w:jc w:val="center"/>` : "";
  const bdr = opts?.topBorder
    ? `<w:pBdr><w:top w:val="single" w:sz="4" w:space="8" w:color="A8A29E"/></w:pBdr>`
    : "";
  const bold = opts?.bold ? "<w:b/>" : "";
  const color = opts?.color ? `<w:color w:val="${opts.color}"/>` : `<w:color w:val="1C1917"/>`;

  return (
    `<w:p>` +
    `<w:pPr>${jc}${bdr}<w:spacing w:before="${before}" w:after="${after}" w:line="276" w:lineRule="auto"/></w:pPr>` +
    `<w:r>` +
    `<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>${bold}${color}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr>` +
    `<w:t xml:space="preserve">${xmlEsc(text)}</w:t>` +
    `</w:r>` +
    `</w:p>`
  );
}

const CONTENT_TYPES_XML =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
  `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
  `<Default Extension="xml" ContentType="application/xml"/>` +
  `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
  `<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>` +
  `</Types>`;

const RELS_XML =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
  `</Relationships>`;

const DOC_RELS_XML =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
  `</Relationships>`;

const STYLES_XML =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
  `<w:docDefaults>` +
  `<w:rPrDefault><w:rPr>` +
  `<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>` +
  `<w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="ro-RO"/>` +
  `</w:rPr></w:rPrDefault>` +
  `<w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault>` +
  `</w:docDefaults>` +
  `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>` +
  `</w:styles>`;

/** Construiește un fișier Word (.docx) A4 curat, gata de editat sau printat. */
export function genereazaDocxCerere(opts: {
  titluDocument: string;
  text: string;
  confirmarePrimire: boolean;
}): Uint8Array {
  const blocks: string[] = [];

  if (opts.confirmarePrimire) {
    blocks.push(
      pXml("Nr. înregistrare: ____________ / Data: ______________", {
        sizeHalfPt: 19,
        spaceAfter: 240,
        color: "57534E",
      }),
    );
  }

  blocks.push(
    pXml(opts.titluDocument, {
      bold: true,
      center: true,
      sizeHalfPt: 28, // 14pt
      spaceAfter: 280,
    }),
  );

  for (const linie of opts.text.split("\n")) {
    const trimmed = linie.trim();
    if (!trimmed) continue;
    const esteSemnatura = trimmed.startsWith("Data:") || trimmed.startsWith("Aprobat");
    blocks.push(
      pXml(trimmed, {
        spaceBefore: esteSemnatura ? 200 : 0,
        spaceAfter: 160,
      }),
    );
  }

  if (opts.confirmarePrimire) {
    blocks.push(
      pXml("CONFIRMARE DE PRIMIRE / ÎNREGISTRARE (exemplarul salariatului)", {
        bold: true,
        sizeHalfPt: 19,
        spaceBefore: 420,
        spaceAfter: 120,
        topBorder: true,
        color: "44403C",
      }),
    );
    blocks.push(
      pXml("Nr. de înregistrare: ______________________     Data primirii: ____________________", {
        sizeHalfPt: 19,
        spaceAfter: 100,
        color: "44403C",
      }),
    );
    blocks.push(
      pXml("Nume și funcție reprezentant angajator / HR: _____________________________________", {
        sizeHalfPt: 19,
        spaceAfter: 100,
        color: "44403C",
      }),
    );
    blocks.push(
      pXml("Semnătura: __________________________________", {
        sizeHalfPt: 19,
        spaceAfter: 80,
        color: "44403C",
      }),
    );
  }

  const documentXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:body>` +
    blocks.join("") +
    `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1247" w:right="1247" w:bottom="1247" w:left="1247" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>` +
    `</w:body>` +
    `</w:document>`;

  return buildZip([
    { name: "[Content_Types].xml", data: enc.encode(CONTENT_TYPES_XML) },
    { name: "_rels/.rels", data: enc.encode(RELS_XML) },
    { name: "word/document.xml", data: enc.encode(documentXml) },
    { name: "word/_rels/document.xml.rels", data: enc.encode(DOC_RELS_XML) },
    { name: "word/styles.xml", data: enc.encode(STYLES_XML) },
  ]);
}
