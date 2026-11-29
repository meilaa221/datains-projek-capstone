// Adegan video untuk kelompok fitur menu Pembuat Grafik dan Asisten Datains (urutan sama dengan fitur-visual.ts).

import { bab, ikon, t, type BabFitur } from "./adegan-alat";
import { daftarGrafik, judul } from "./adegan-contoh";

export const BAB_VISUAL: Record<string, BabFitur[]> = {
  "/superadmin/grafik": [
    bab(
      "Pembuat Grafik",
      [
        judul("Pembuat Grafik"),
        { jenis: "pilihan", id: "f", label: "Folder", opsi: ["Semua grafik", "Tanpa folder", "Akademik", "+ Folder baru"], pilih: 0 },
        { jenis: "tombol", tombol: [ikon("✎", "ubah"), ikon("🗑")] },
        daftarGrafik,
      ],
      ["f.0", "f.3", "ubah"],
    ),
    bab(
      "Pembuat Grafik",
      [
        judul("Pembuat Grafik"),
        { jenis: "tombol", kanan: true, tombol: [t("+ Buat Grafik Baru", "baru")] },
        daftarGrafik,
        { jenis: "tombol", kanan: true, tombol: [t("Edit", "edit", "garis"), t("Hapus", "hapus", "bahaya")] },
      ],
      ["baru", "grafik.0", "edit", "hapus"],
    ),
    bab(
      "Pembuat Grafik",
      [
        judul("Pembuat Grafik", "2 grafik dipilih"),
        {
          jenis: "tombol",
          tombol: [
            t("Pilih semua", "semua", "garis"),
            t("Pindahkan ke… ▾", "pindah", "garis"),
            t("Salin", "salin", "garis"),
            t("Potong", undefined, "garis"),
            t("Tempel", undefined, "garis"),
            t("Kosongkan papan", "kosong", "garis"),
          ],
        },
        daftarGrafik,
      ],
      ["semua", "pindah", "salin", "kosong"],
    ),
  ],
  "/superadmin/grafik/*": [
    bab(
      "Pembuat Grafik",
      [
        judul("1. Pilih Template"),
        { jenis: "pilihan", id: "tp", opsi: ["Kartu Angka", "Batang", "Garis", "Donut", "Daftar Progres", "Tabel", "Tabel Rincian", "Peta Sebaran"] },
        { jenis: "kolom", kiri: [{ jenis: "grafik", bentuk: "angka", judul: "Kartu Angka" }], kanan: [{ jenis: "grafik", bentuk: "batang", judul: "Batang" }] },
      ],
      ["tp.0", "tp.1", "tp.2", "tp.3", "tp.4", "tp.5", "tp.6", "tp.7"],
    ),
    bab(
      "Pembuat Grafik",
      [
        judul("2. Pilih Data"),
        {
          jenis: "kolom",
          kiri: [
            { jenis: "isian", id: "ds", label: "Dataset", nilai: "Mahasiswa per Prodi", pilihan: true },
            { jenis: "isian", id: "tumpuk", label: "Tumpuk dengan dataset lain", nilai: "Tidak ditumpuk", pilihan: true },
            { jenis: "isian", id: "gabung", label: "Gabungkan dengan dataset lain", nilai: "Tidak digabung", pilihan: true },
            { jenis: "isian", id: "kat", label: "Kategori (sumbu X / irisan)", nilai: "Prodi", pilihan: true },
          ],
          kanan: [
            { jenis: "isian", id: "cara", label: "Cara menghitung", nilai: "Jumlah total (SUM)", pilihan: true },
            { jenis: "isian", id: "nilai", label: "Nilai", nilai: "Mahasiswa Aktif", pilihan: true },
            { jenis: "isian", id: "rumus", label: "Rumus sendiri", nilai: 'COUNT(status = "Aktif") / COUNT() * 100' },
            { jenis: "teks", id: "contoh", teks: "Contoh: Persen mahasiswa aktif · Rata-rata IPK · Selisih dua kolom" },
          ],
        },
      ],
      ["ds", "tumpuk", "gabung", "kat", "cara", "nilai", "rumus", "contoh"],
    ),
    bab(
      "Pembuat Grafik",
      [
        judul("3. Saring & Urutkan (opsional)"),
        {
          jenis: "kolom",
          kiri: [
            { jenis: "isian", id: "filter", label: "Filter kolom = nilai", nilai: "Fakultas = Teknik", pilihan: true },
            { jenis: "isian", id: "maks", label: "Tampilkan maks.", nilai: "10" },
          ],
          kanan: [{ jenis: "pilihan", id: "urut", label: "Urutan", opsi: ["Sesuai data", "Kecil ke besar", "Besar ke kecil"] }],
        },
        { jenis: "grafik", bentuk: "batang", judul: "Pratinjau" },
      ],
      ["filter", "urut.2", "maks"],
    ),
    bab(
      "Pembuat Grafik",
      [
        judul("4. Beri Judul"),
        { jenis: "isian", id: "judul", label: "Judul grafik", nilai: "Mahasiswa Aktif per Prodi" },
        { jenis: "isian", id: "desk", label: "Deskripsi (opsional)", contoh: "Keterangan singkat untuk pembaca dashboard" },
        { jenis: "isian", id: "folder", label: "Simpan di folder", nilai: "Akademik", pilihan: true },
      ],
      ["judul", "desk", "folder"],
    ),
    bab(
      "Pembuat Grafik",
      [
        judul("5. Atur Tampilan"),
        {
          jenis: "kolom",
          kiri: [
            { jenis: "pilihan", id: "warna", label: "Warna utama", opsi: ["Hijau", "Biru", "#E11D48"], pilih: 0 },
            { jenis: "pilihan", id: "arah", label: "Arah batang", opsi: ["Otomatis", "Tegak", "Mendatar"], pilih: 0 },
            { jenis: "pilihan", id: "garis", label: "Garis", opsi: ["Area lembut", "Angka di ujung"] },
            { jenis: "pilihan", id: "bar", label: "Daftar Progres: panjang bar", opsi: ["% dari total", "Sudah persen", "Dibanding terbesar"] },
            { jenis: "isian", id: "rincian", label: "Tabel Rincian: kolom", nilai: "Nama · Prodi · IPK" },
          ],
          kanan: [
            { jenis: "isian", id: "ikon", label: "Kartu Angka: label & ikon", nilai: "Total Mahasiswa · people-fill" },
            { jenis: "isian", id: "sebagai", label: "Tampilkan sebagai", nilai: "Persen (÷ pembanding)", pilihan: true },
            { jenis: "isian", id: "pembanding", label: "Grafik pembanding", nilai: "Total Mahasiswa", pilihan: true },
            { jenis: "isian", id: "koma", label: "Koma & satuan", nilai: "1 · %" },
            { jenis: "isian", id: "badge", label: "Badge & keterangan", nilai: "{selisih} dari tahun lalu" },
            { jenis: "pilihan", id: "tren", label: "Ikon tren", opsi: ["Tidak ada", "Naik", "Turun", "Otomatis"] },
          ],
        },
      ],
      ["warna.2", "arah.1", "garis.0", "bar.0", "ikon", "sebagai", "pembanding", "koma", "badge", "tren.3", "rincian"],
    ),
    bab(
      "Pembuat Grafik",
      [
        judul("Pratinjau"),
        { jenis: "grafik", id: "prev", bentuk: "batang", judul: "Mahasiswa Aktif per Prodi" },
        { jenis: "tombol", kanan: true, tombol: [t("Kembali", "kembali", "garis"), t("Simpan Grafik", "simpan")] },
      ],
      ["prev", "simpan", "kembali"],
    ),
  ],
  "/superadmin/asisten": [
    bab(
      "Asisten Datains",
      [
        judul("Asisten Datains", "Mau buat grafik apa?"),
        { jenis: "isian", id: "tanya", label: "Pertanyaan untuk asisten", nilai: "jumlah dosen per jabatan, bentuk donut" },
        { jenis: "teks", id: "enter", teks: "Enter untuk mengirim, Shift+Enter untuk baris baru." },
        { jenis: "pilihan", id: "contoh", label: "Coba juga:", opsi: ["Mahasiswa aktif per prodi", "Cek kualitas data dosen"] },
        { jenis: "teks", id: "mesin", teks: "Mesin: aturan bawaan (gratis, tanpa internet)." },
      ],
      ["tanya", "enter", "contoh.0", "mesin"],
    ),
    bab(
      "Asisten Datains",
      [
        {
          jenis: "chat",
          tanya: "jumlah dosen per jabatan, bentuk donut",
          jawab: "Draf siap: dataset Data Dosen, dikelompokkan per jabatan.",
          bentuk: "donut",
          id: "jawab",
        },
        {
          jenis: "kolom",
          kiri: [
            { jenis: "teks", id: "cara", teks: "▸ Cara membuatnya sendiri di Pembuat Grafik" },
            { jenis: "teks", id: "cek", teks: "▸ Pemeriksaan data · aman" },
          ],
          kanan: [
            { jenis: "teks", id: "sql", teks: "▸ Saran SQL · SIMPEG (MySQL)" },
            { jenis: "tombol", tombol: [t("▶ Uji di SIMPEG", "uji", "garis")] },
          ],
        },
        { jenis: "pilihan", id: "lanjut", opsi: ["Bandingkan per fakultas", "Tampilkan sebagai tabel"] },
      ],
      ["jawab", "cara", "cek", "sql", "uji", "lanjut.0"],
    ),
    bab(
      "Asisten Datains",
      [
        { jenis: "chat", tanya: "jumlah dosen per jabatan, bentuk donut", jawab: "Draf grafik siap disimpan.", bentuk: "donut" },
        {
          jenis: "tombol",
          tombol: [
            t("Simpan grafik", "simpan"),
            t("Simpan dataset & grafik", "simpanDs"),
            t("Buka di Pembuat Grafik", "buka", "garis"),
            t("Lihat dataset", "lihat", "garis"),
          ],
        },
      ],
      ["simpan", "simpanDs", "buka", "lihat"],
    ),
  ],
};
