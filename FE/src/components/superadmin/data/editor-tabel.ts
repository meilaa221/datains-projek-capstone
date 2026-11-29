// Alat bantu tabel di editor dataset: baris editor, kunci kolom, dan tempel/salin dari Excel.

export interface EditorRow {
  uid: number;
  values: Record<string, string>;
}

let nextUid = 1;
/** Baris editor baru; `uid` unik dipakai sebagai key React selama halaman terbuka. */
export const barisEditor = (values: Record<string, string>): EditorRow => ({ uid: nextUid++, values });
export const toEditorRows = (rows: Record<string, string>[]) => rows.map(barisEditor);

/** Kode kolom dari nama kolom: huruf kecil, angka, garis bawah; selalu diawali huruf dan unik. */
export function makeKey(label: string, taken: string[]) {
  let base = label
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 30);
  if (!base) base = "kolom";
  if (!/^[a-z]/.test(base)) base = `k_${base}`;
  let key = base;
  for (let suffix = 2; taken.includes(key); suffix++) key = `${base}_${suffix}`;
  return key;
}

/** Membaca teks tempelan dari Excel/Google Sheets (tab) atau CSV (koma/titik koma), termasuk sel bertanda kutip. */
export function parseTable(text: string): string[][] {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = firstLine.includes("\t") ? "\t" : firstLine.includes(";") ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        cell += '"';
        index++;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"' && cell === "") {
      quoted = true;
    } else if (char === delimiter) {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((value) => value.trim() !== ""));
}

export const toTsvCell = (value: string) => (/[\t\n"]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

export const smallButton =
  "flex items-center gap-1.5 rounded-lg border border-[#d1d5db] bg-white px-3 py-2 font-inter text-xs font-semibold text-[#003421] hover:bg-[#f9fafb]";
