// Adegan video untuk kelompok fitur menu Beranda, Sumber Data, dan Dataset (urutan sama dengan fitur-data.ts).

import { bab, ikon, t, type BabFitur } from "./adegan-alat";
import { daftarDataset, isiDataset, judul } from "./adegan-contoh";
import type { ElemenAdegan } from "./adegan-tipe";

const tabelSumber: ElemenAdegan = {
  jenis: "tabel",
  id: "sumber",
  kolom: ["Nama Sistem", "Tipe", "Host/Endpoint", "Status", "Terakhir Sinkron"],
  isi: [
    ["SIAKAD", "PostgreSQL", "10.0.0.5", "● Terhubung", "5 menit lalu"],
    ["Neo Feeder", "Feeder", "feeder.kampus", "● Terhubung", "1 jam lalu"],
    ["SIMPEG", "MySQL", "10.0.0.9", "● Gangguan", "kemarin"],
  ],
  baris: 3,
};

export const BAB_DATA: Record<string, BabFitur[]> = {
  "/superadmin/beranda": [
    bab(
      "Beranda",
      [
        judul("Selamat datang, Admin", "Tahun Akademik 2025/2026"),
        { jenis: "kartu", id: "k", isi: ["Sumber Data Aktif", "Grafik Tersimpan", "Menu Dashboard", "Pengguna Aktif"] },
      ],
      ["k.0", "k.1", "k.2", "k.3"],
    ),
    bab(
      "Beranda",
      [
        judul("Panduan Memulai", "Selesaikan langkah berikut agar dashboard kampus siap dipakai pimpinan."),
        {
          jenis: "pilihan",
          id: "l",
          opsi: ["✓ Isi identitas kampus", "✓ Hubungkan sumber data", "○ Tarik data pertama", "○ Susun grafik & halaman", "○ Buat akun pengguna"],
          pilih: 0,
        },
        { jenis: "tombol", tombol: [t("Panduan lengkap", "lengkap", "garis")] },
        { jenis: "teks", id: "hilang", teks: "Kotak ini hilang sendiri setelah kelima langkah selesai." },
      ],
      ["l.0", "l.2", "lengkap", "hilang"],
    ),
    bab(
      "Beranda",
      [
        judul("Status Koneksi Sumber Data", "Live Status"),
        {
          jenis: "tabel",
          id: "st",
          kolom: ["Identitas Sumber Data", "Alamat IP / Endpoint", "Dataset", "Latency", "Status"],
          isi: [
            ["SIAKAD · PostgreSQL", "10.0.0.5", "6", "32 ms", "Terhubung"],
            ["SIMPEG · MySQL", "10.0.0.9", "2", "—", "Gangguan"],
          ],
          baris: 2,
          aksi: true,
        },
        { jenis: "tombol", kanan: true, tombol: [t("Kelola Sumber Data →", "kelola", "garis")] },
      ],
      ["st.kepala", "st.0", "st.1", "st.1.aksi", "kelola"],
    ),
    bab(
      "Beranda",
      [
        judul("Pintasan Cepat"),
        { jenis: "pilihan", id: "p", opsi: ["Buat grafik baru", "Tanya Asisten Datains", "Susun halaman dashboard", "Lihat situs publik ↗"] },
        { jenis: "kartu", isi: ["Sumber Data Aktif", "Grafik Tersimpan", "Menu Dashboard", "Pengguna Aktif"] },
      ],
      ["p.0", "p.1", "p.2", "p.3"],
    ),
    bab(
      "Beranda",
      [
        judul("Aktivitas Terbaru", "Perubahan dan login terakhir di panel admin."),
        {
          jenis: "tabel",
          id: "akt",
          kolom: ["Siapa", "Aktivitas", "Waktu"],
          isi: [
            ["● Siti Aminah", "mengubah grafik · Mahasiswa Aktif", "17 Nov 10.42"],
            ["● admin", "login berhasil", "17 Nov 10.15"],
            ["● tamu", "percobaan login gagal", "17 Nov 09.58"],
          ],
          baris: 3,
        },
        { jenis: "tombol", kanan: true, tombol: [t("Semua log →", "semua", "garis")] },
      ],
      ["akt.0", "semua"],
    ),
  ],
  "/superadmin/sumber-data": [
    bab(
      "Sumber Data",
      [judul("Manajemen Sumber Data"), { jenis: "kartu", id: "k", isi: ["Total Koneksi", "Koneksi Aktif", "Koneksi Sehat", "Rata-rata Latensi"] }],
      ["k.0", "k.1", "k.2", "k.3"],
    ),
    bab(
      "Sumber Data",
      [
        judul("Manajemen Sumber Data"),
        { jenis: "tombol", kanan: true, tombol: [t("Unggah CSV / Excel", "unggah", "garis"), t("+ Tambah Sumber Data Baru", "tambah")] },
        tabelSumber,
      ],
      ["tambah", "unggah"],
    ),
    bab(
      "Sumber Data",
      [
        judul("Daftar Koneksi Database"),
        { jenis: "tombol", tombol: [t("Semua Tipe DB ▾", "tipe", "garis"), t("Semua Status ▾", "status", "garis"), ikon("↺", "reset")] },
        tabelSumber,
      ],
      ["tipe", "status", "reset"],
    ),
    bab(
      "Sumber Data",
      [
        judul("Daftar Koneksi Database"),
        tabelSumber,
        { jenis: "tombol", kanan: true, tombol: [ikon("⟳", "sinkron"), ikon("⚡", "uji"), ikon("▤", "atur"), ikon("✎", "edit"), ikon("🗑", "hapus")] },
        { jenis: "tombol", kanan: true, tombol: [t("Sebelumnya", "prev", "garis"), t("Selanjutnya", undefined, "garis")] },
      ],
      ["sumber.kepala", "sumber.2", "sinkron", "uji", "atur", "edit", "hapus", "prev"],
    ),
    bab(
      "Sumber Data",
      [judul("Manajemen Sumber Data"), tabelSumber],
      ["nama", "tipe.0", "host", "db", "skema", "user", "ssl.1", "interval.2", "ujiK", "simpan", "desk", "aktif.0", "oto.0", "notif.0", "panduan"],
      {
        judul: "Tambah / Edit Sumber Data",
        isi: [
          {
            jenis: "kolom",
            kiri: [
              { jenis: "isian", id: "nama", label: "Nama Sistem", nilai: "SIAKAD" },
              { jenis: "isian", id: "host", label: "Host / Port", nilai: "10.0.0.5 : 5432" },
              { jenis: "isian", id: "user", label: "Username & Password", nilai: "datains_baca · ••••••" },
              { jenis: "isian", id: "desk", label: "Deskripsi (opsional)", nilai: "Sistem akademik" },
            ],
            kanan: [
              { jenis: "pilihan", id: "tipe", label: "Tipe Database", opsi: ["PostgreSQL", "MySQL", "Feeder", "REST API"], pilih: 0 },
              { jenis: "isian", id: "db", label: "Nama Database", nilai: "siakad" },
              { jenis: "isian", id: "skema", label: "Skema (opsional)", contoh: "public" },
              { jenis: "pilihan", id: "ssl", label: "Gunakan SSL", opsi: ["Mati", "Nyala"] },
            ],
          },
          { jenis: "pilihan", id: "interval", label: "Interval Sinkronisasi", opsi: ["5 Menit", "1 Jam", "Harian", "Mingguan"] },
          {
            jenis: "kolom",
            kiri: [
              { jenis: "pilihan", id: "aktif", label: "Sumber Aktif", opsi: ["Ya"], pilih: 0 },
              { jenis: "pilihan", id: "oto", label: "Sinkronisasi Otomatis", opsi: ["Ya"], pilih: 0 },
            ],
            kanan: [{ jenis: "pilihan", id: "notif", label: "Notifikasi Gangguan", opsi: ["Ya"], pilih: 0 }],
          },
          { jenis: "tombol", tombol: [t("? Lihat panduan", "panduan", "garis"), t("Uji Koneksi", "ujiK", "garis"), t("Simpan Koneksi", "simpan")] },
        ],
      },
    ),
    bab(
      "Sumber Data",
      [judul("Manajemen Sumber Data"), tabelSumber],
      [
        "tpl",
        "tambahQ",
        "cara.0",
        "cara.1",
        "tabel",
        "bentuk.0",
        "kelompok",
        "hitung",
        "saring",
        "lihatSql",
        "act",
        "perkolom",
        "pratinjau",
        "simpanS",
        "ds.0.aksi",
        "hapusDs",
        "lepas",
      ],
      {
        judul: "Atur dataset: SIAKAD",
        isi: [
          { jenis: "peringatan", id: "tpl", teks: "Template Dashboard Statistik PDDikti (khusus Neo Feeder)", tombol: "Pasang Template" },
          { jenis: "tabel", id: "ds", kolom: ["Dataset dari sumber ini"], isi: [["Mahasiswa per Prodi"]], baris: 1, aksi: true },
          {
            jenis: "tombol",
            tombol: [t("+ Tambah Dataset dari Query", "tambahQ"), t("Hapus dataset & isinya", "hapusDs", "bahaya"), t("Lepas saja", "lepas", "garis")],
          },
          { jenis: "pilihan", id: "cara", opsi: ["Pilih dari tabel (tanpa SQL)", "Tulis SQL (untuk tim IT)"], pilih: 0 },
          {
            jenis: "kolom",
            kiri: [
              { jenis: "isian", id: "tabel", label: "1. Pilih tabel", nilai: "mahasiswa", pilihan: true },
              { jenis: "isian", id: "kelompok", label: "3. Kelompokkan per", nilai: "☑ prodi ☑ angkatan" },
              { jenis: "isian", id: "saring", label: "5. Saring data", nilai: "status = AKTIF" },
              { jenis: "isian", id: "act", label: "Nama Act (Feeder)", nilai: "GetListMahasiswa", pilihan: true },
            ],
            kanan: [
              { jenis: "pilihan", id: "bentuk", label: "2. Bentuk data", opsi: ["Ringkasan", "Daftar per baris"], pilih: 0 },
              { jenis: "isian", id: "hitung", label: "4. Yang dihitung", nilai: "Banyaknya data", pilihan: true },
              { jenis: "isian", id: "perkolom", label: "Hitung jumlah per kolom", nilai: "☑" },
            ],
          },
          {
            jenis: "tombol",
            tombol: [t("Lihat SQL / Ubah sebagai SQL", "lihatSql", "garis"), t("Pratinjau", "pratinjau", "garis"), t("Simpan & Sinkronkan", "simpanS")],
          },
        ],
      },
    ),
    bab("Sumber Data", [judul("Manajemen Sumber Data"), tabelSumber], ["file", "sheet", "ke.0", "ke.1", "ke.2", "simpanD"], {
      judul: "Unggah CSV / Excel",
      isi: [
        { jenis: "isian", id: "file", label: "File (maks. 10 MB, 5.000 baris)", nilai: "rekap-beasiswa.xlsx" },
        { jenis: "isian", id: "sheet", label: "Lembar Kerja (Sheet)", nilai: "Sheet1", pilihan: true },
        { jenis: "pilihan", id: "ke", label: "Simpan ke", opsi: ["Dataset baru", "Tambah data ke dataset yang ada", "Ganti isi dataset yang ada"], pilih: 0 },
        { jenis: "tombol", kanan: true, tombol: [t("Simpan Dataset", "simpanD")] },
      ],
    }),
  ],
  "/superadmin/data": [
    bab(
      "Dataset",
      [
        judul("Dataset"),
        {
          jenis: "kolom",
          kiri: [{ jenis: "isian", id: "cari", label: "Cari", contoh: "Cari dataset..." }],
          kanan: [{ jenis: "pilihan", id: "asal", label: "Asal data", opsi: ["Semua", "Sinkron", "Unggahan", "Manual"], pilih: 0 }],
        },
        daftarDataset,
      ],
      ["cari", "asal.1"],
    ),
    bab(
      "Dataset",
      [
        judul("Dataset"),
        { jenis: "tombol", kanan: true, tombol: [t("Unggah CSV / Excel", "unggah", "garis"), t("+ Buat Dataset Baru", "baru")] },
        daftarDataset,
      ],
      ["unggah", "baru"],
    ),
    bab(
      "Dataset",
      [
        judul("Dataset"),
        {
          jenis: "tabel",
          id: "d",
          kolom: ["Nama dataset", "Asal data", "Status"],
          isi: [
            ["Mahasiswa per Prodi", "Dari SIAKAD", "Sinkron gagal"],
            ["Beasiswa per Fakultas", "File rekap.xlsx", "—"],
          ],
          baris: 2,
        },
        { jenis: "tombol", kanan: true, tombol: [t("Edit Data", "edit", "garis"), t("Unduh", "unduh", "garis")] },
      ],
      ["d.1", "d.0", "edit", "unduh"],
    ),
  ],
  "/superadmin/data/*": [
    bab(
      "Dataset",
      [
        { jenis: "isian", id: "nama", label: "Nama dataset & Deskripsi", nilai: "Mahasiswa per Prodi" },
        { jenis: "peringatan", id: "kunci", teks: "Dataset ini disinkronkan otomatis dari SIAKAD; isi barisnya tidak bisa diedit di sini." },
        { jenis: "teks", id: "pimpinan", teks: "Akun Pimpinan: hanya bisa melihat dan mengunduh." },
        isiDataset,
      ],
      ["nama", "kunci", "pimpinan"],
    ),
    bab(
      "Dataset",
      [
        judul("Kolom", "Teks / Kategori untuk label, Angka untuk nilai"),
        { jenis: "pilihan", id: "tipe", label: "Tipe kolom", opsi: ["Teks / Kategori", "Angka"] },
        { jenis: "teks", id: "kode", teks: "Kode kolom: mahasiswa_aktif (dipakai grafik, tidak bisa diubah)" },
        { jenis: "tombol", tombol: [ikon("◀", "geser"), ikon("▶"), t("Tambah kolom", "tambah", "garis"), t("Hapus kolom", "hapus", "bahaya")] },
      ],
      ["tipe.0", "tipe.1", "kode", "geser", "tambah", "hapus"],
    ),
    bab(
      "Dataset",
      [
        judul("Baris Data"),
        { jenis: "isian", id: "cari", label: "Cari baris", contoh: "Cari baris..." },
        {
          jenis: "tabel",
          id: "b",
          kolom: ["Prodi", "Fakultas", "Mahasiswa Aktif"],
          isi: [
            ["Informatika", "Teknik", "1.204"],
            ["Akuntansi", "Ekonomi", "986"],
          ],
          baris: 2,
          aksi: true,
        },
        { jenis: "tombol", tombol: [t("+ Tambah baris", "tambah", "garis")] },
      ],
      ["b.0", "cari", "tambah", "b.1.aksi"],
    ),
    bab(
      "Dataset",
      [
        judul("Mahasiswa per Prodi"),
        { jenis: "tombol", tombol: [t("Tempel dari Excel", "tempel", "garis"), t("Salin ke Excel", "salin", "garis"), t("Unduh CSV", "unduh", "garis")] },
        isiDataset,
      ],
      ["tempel", "salin", "unduh"],
    ),
    bab(
      "Dataset",
      [
        judul("Mahasiswa per Prodi"),
        { jenis: "tombol", kanan: true, tombol: [t("Hapus dataset", "hapus", "bahaya"), t("Batal", "batal", "garis"), t("Simpan", "simpan")] },
        { jenis: "tombol", tombol: [t("Buat Grafik dari Dataset Ini", "grafik")] },
        isiDataset,
      ],
      ["simpan", "batal", "grafik", "hapus"],
    ),
  ],
};
