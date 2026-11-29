// CSV yang langsung terbuka rapi di Excel: BOM UTF-8, baris "sep=;" (agar Excel memakai ";"
// di semua pengaturan bahasa), dan pemisah ";" yang aman untuk angka gaya Indonesia ("3,5").

function sel(value: string | number | null | undefined) {
  const text = value === null || value === undefined ? "" : String(value);
  return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function buatCsvExcel(rows: (string | number | null | undefined)[][]) {
  return "﻿" + "sep=;\r\n" + rows.map((row) => row.map(sel).join(";")).join("\r\n");
}

/** Nama file aman dari judul bebas. */
export function namaFileCsv(judul: string, cadangan = "data") {
  return `${judul.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").toLowerCase() || cadangan}.csv`;
}

