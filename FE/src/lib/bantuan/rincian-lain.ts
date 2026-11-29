// Penjelasan rinci fitur Sumber Data, Dataset, Halaman & Menu, dan Pengguna.

import { dataMhs, S, D, H } from "./rincian-contoh";
import type { RincianFitur } from "./rincian-tipe";

export const RINCIAN_LAIN: Record<string, RincianFitur> = {
  // ======================= Sumber Data =======================
  [`${S}|Bentuk data`]: {
    teks: "Menentukan isi dataset yang akan disalin dari database. Ringkasan (dihitung per kelompok) = database yang menghitung, Datains hanya menyimpan hasilnya: kecil, cepat, cocok untuk grafik dan Kartu Angka. Daftar per baris = setiap baris tabel disalin apa adanya (maks. 5.000 baris), cocok untuk Tabel Rincian atau bila ingin menghitung sendiri di Pembuat Grafik.",
    contoh: {
      pengantar: "Tabel mahasiswa di SIAKAD berisi 12.000 baris:",
      tabel: [
        {
          judul: "Ringkasan, kelompokkan per prodi → 3 baris saja",
          kolom: ["prodi", "jumlah_data"],
          baris: [
            ["Informatika", "5.120"],
            ["Akuntansi", "4.300"],
            ["Hukum", "2.580"],
          ],
        },
        {
          judul: "Daftar per baris → tiap mahasiswa satu baris (dibatasi 5.000)",
          kolom: ["nim", "nama", "prodi"],
          baris: [
            ["2101", "Ani", "Informatika"],
            ["2102", "Budi", "Informatika"],
            ["…", "…", "…"],
          ],
        },
      ],
    },
  },
  [`${S}|Kelompokkan per`]: {
    teks: "Kolom yang menjadi dasar pengelompokan pada bentuk Ringkasan. Setiap kombinasi nilai kolom yang dicentang menjadi satu baris dataset. Centang satu kolom (prodi) untuk jumlah per prodi; centang dua (prodi + angkatan) untuk jumlah per prodi per angkatan. Kosongkan semua centang untuk mendapat satu angka total saja.",
    contoh: {
      tabel: [
        {
          judul: "Dicentang: prodi + angkatan",
          kolom: ["prodi", "angkatan", "jumlah_data"],
          baris: [
            ["Informatika", "2023", "1.300"],
            ["Informatika", "2024", "1.420"],
            ["Akuntansi", "2023", "1.050"],
            ["…", "…", "…"],
          ],
        },
      ],
    },
  },
  [`${S}|Yang dihitung`]: {
    teks: "Angka yang dihitung database untuk setiap kelompok. Banyaknya data (hitung baris) = jumlah baris, mis. jumlah mahasiswa. Total (jumlahkan) kolom = SUM, mis. total SKS. Rata-rata kolom = AVG, mis. rata-rata IPK. Nilai terbesar / terkecil = MAX / MIN. Banyaknya nilai berbeda di kolom = menghitung macam isi yang berbeda, mis. banyak dosen berbeda yang mengajar di prodi itu. Bisa lebih dari satu hitungan (klik Tambah hitungan); masing-masing menjadi satu kolom angka di dataset.",
    contoh: {
      pengantar: "Kelompokkan per prodi; hitungan: Banyaknya data + Rata-rata ipk:",
      tabel: [
        {
          judul: "Hasil dataset",
          kolom: ["prodi", "jumlah_data", "rata_rata_ipk"],
          baris: [
            ["Informatika", "3", "3,33"],
            ["Akuntansi", "2", "3,35"],
            ["Hukum", "1", "3,60"],
          ],
        },
      ],
    },
  },
  [`${S}|Saring data (opsional)`]: {
    teks: "Hanya baris yang memenuhi syarat yang diambil dari database. Pilih kolom, jenis saringan, lalu nilainya. Jenis saringan: sama dengan, tidak sama dengan, lebih dari, minimal (≥), kurang dari, maksimal (≤), mengandung kata, kosong, tidak kosong. Beberapa saringan berlaku bersamaan (semuanya harus terpenuhi).",
    contoh: {
      tabel: [
        {
          judul: "Contoh saringan",
          kolom: ["Kolom", "Saringan", "Nilai", "Artinya"],
          baris: [
            ["status", "sama dengan", "AKTIF", "hanya mahasiswa aktif"],
            ["angkatan", "minimal", "2020", "angkatan 2020 ke atas"],
            ["nama_prodi", "mengandung kata", "Teknik", "semua prodi berkata Teknik"],
            ["tanggal_lulus", "tidak kosong", "", "yang sudah lulus"],
          ],
        },
      ],
    },
  },
  [`${S}|Hitung jumlah per kolom`]: {
    teks: "Khusus Neo Feeder dan REST API. Bila dicentang, Datains menghitung jumlah data per kombinasi kolom yang dipilih (sama seperti bentuk Ringkasan), mis. jumlah mahasiswa per prodi dan status. Tanpa centang, setiap data dari Feeder/API disalin sebagai satu baris.",
  },
  [`${S}|Interval Sinkronisasi`]: {
    teks: "Seberapa sering Datains menarik ulang data dari sumber secara otomatis. 5 Menit = untuk data yang berubah sangat cepat (jarang perlu, membebani server sumber). 1 Jam = data operasional harian. Harian = pilihan terbaik untuk kebanyakan data akademik (mahasiswa, dosen, lulusan). Mingguan = data yang jarang berubah (profil PT, referensi). Untuk memperbarui saat itu juga, klik Sinkronkan sekarang.",
  },
  [`${S}|Tulis SQL (untuk tim IT)`]: {
    teks: "Untuk tim IT yang paham SQL: tulis query SELECT sendiri, hasilnya menjadi isi dataset. Hanya SELECT yang diizinkan (data sumber tidak bisa diubah), maksimal 5.000 baris. Sebaiknya hitung langsung di query dengan GROUP BY agar ringan. Kolom berisi angka otomatis menjadi kolom Angka.",
    contoh: {
      tabel: [
        {
          judul: "Contoh query",
          kolom: ["SQL"],
          baris: [["SELECT prodi, angkatan, COUNT(*) AS jumlah_mahasiswa"], ["FROM mahasiswa WHERE status = 'AKTIF'"], ["GROUP BY prodi, angkatan"]],
        },
      ],
    },
  },
  [`${S}|Simpan ke: Tambah data ke dataset yang ada`]: {
    teks: "Baris file ditambahkan ke dataset yang sudah ada, data lama tetap. Pilih Kolom periode (Datains menebak otomatis kolom seperti tahun, semester, angkatan, tanggal, bulan): bila file berisi periode yang sudah ada di dataset, baris periode itu DIGANTI isi file; periode lain tetap. Dengan begitu mengunggah file yang sama dua kali tidak membuat data dobel.",
    awas: "Tanpa kolom periode, semua baris file selalu ditambahkan: file yang sama terunggah dua kali = data dobel. Judul kolom file harus sama dengan dataset tujuan.",
    contoh: {
      tabel: [
        {
          judul: "Dataset sekarang",
          kolom: ["tahun", "penerima"],
          baris: [
            ["2023", "120"],
            ["2024", "135"],
          ],
          sorot: [0],
        },
        {
          judul: "File yang diunggah",
          kolom: ["tahun", "penerima"],
          baris: [
            ["2024", "140"],
            ["2025", "150"],
          ],
          sorot: [0],
        },
        {
          judul: "Hasil dengan Kolom periode = tahun",
          kolom: ["tahun", "penerima"],
          baris: [
            ["2023", "120"],
            ["2024", "140"],
            ["2025", "150"],
          ],
        },
      ],
      hasil: ["2023 tetap, 2024 diperbarui (135 → 140), 2025 ditambahkan.", "Tanpa kolom periode hasilnya 4 baris dan 2024 muncul dua kali."],
    },
  },
  [`${S}|Simpan ke: Ganti isi dataset yang ada`]: {
    teks: "Seluruh baris dataset dihapus lalu diganti isi file. Pakai bila file Anda selalu berisi data lengkap terbaru (mis. rekap seluruh tahun). Grafik yang memakai dataset ini langsung ikut berubah.",
    awas: "Data lama hilang. Judul kolom di file harus sama dengan sebelumnya, kalau tidak grafik yang memakai kolom itu akan kosong.",
  },
  [`${S}|Lepas saja (data tetap di menu Dataset)`]: {
    teks: "Memutus hubungan dataset dengan sumber datanya. Isinya tetap ada dan grafik tetap jalan, tetapi tidak diperbarui otomatis lagi, dan barisnya menjadi bisa diedit manual di menu Dataset. Pakai bila sistem sumber akan dimatikan atau datanya ingin dibekukan (mis. arsip tahun lalu).",
  },

  // ======================= Edit Dataset =======================
  [`${D}|Teks / Kategori`]: {
    teks: "Tipe kolom untuk isi yang dipakai MENGELOMPOKKAN atau sebagai LABEL, bukan untuk dijumlahkan: nama prodi, fakultas, tahun, status, nama orang, termasuk kode yang berupa angka seperti NIM atau NIDN (menjumlahkan NIM tidak bermakna). Kolom inilah yang biasanya dipilih sebagai Kategori di Pembuat Grafik.",
    contoh: { tabel: [dataMhs([0, 1, 2, 3, 4])], hasil: ["nim, nama, prodi, fakultas, status → Teks / Kategori"] },
  },
  [`${D}|Angka`]: {
    teks: "Tipe kolom untuk nilai yang dihitung: jumlah, IPK, SKS, persen, nominal. Hanya kolom Angka yang bermakna untuk Jumlah total (SUM), Rata-rata (AVG), Terkecil (MIN), dan Terbesar (MAX). Penulisan angka boleh gaya Indonesia (1.150 atau 3,5).",
    contoh: { tabel: [dataMhs([5, 6])], hasil: ["ipk, sks → Angka (bisa dirata-rata dan dijumlahkan)"] },
  },
  [`${D}|Kode kolom`]: {
    teks: "Setiap kolom punya kode tetap (huruf kecil, tanpa spasi, mis. mahasiswa_aktif) yang dipakai grafik dan rumus untuk merujuk kolom itu. Karena grafik memakai kode, Anda bebas mengganti NAMA tampilan kolom (mis. “Mahasiswa Aktif” jadi “Jumlah Mhs Aktif”) tanpa merusak grafik. Kode inilah yang ditulis di Rumus, mis. SUM(mahasiswa_aktif).",
  },
  [`${D}|Tempel dari Excel / Google Sheets`]: {
    teks: "Cara tercepat mengisi banyak data: di Excel/Google Sheets, blok sel termasuk BARIS JUDUL KOLOM, salin (Ctrl+C), lalu klik Tempel dari Excel dan tempel (Ctrl+V) di kotak. Datains mencocokkan judul kolom dengan nama kolom dataset. Pilih Tambahkan ke baris yang ada (data lama tetap) atau Ganti semua baris (data lama dihapus). Periksa hasilnya, lalu klik Simpan.",
    awas: "Kolom yang judulnya tidak dikenal dilewati (Datains menyebutkan kolom mana saja). Tempel minimal 2 baris: judul + data.",
  },

  // ======================= Editor Halaman =======================
  [`${H}|Lebar blok`]: {
    teks: "Lebar blok di layar lebar (laptop/monitor), dihitung dari lebar halaman. Blok-blok yang tidak penuh otomatis berjajar ke samping sampai baris penuh, lalu turun ke baris berikutnya. Di HP semua blok tetap bertumpuk penuh agar mudah dibaca.",
    contoh: {
      tabel: [
        {
          judul: "Contoh susunan satu baris",
          kolom: ["Pilihan", "Hasil di layar lebar"],
          baris: [
            ["4 Kartu Angka × 1/4", "4 kartu berjajar dalam satu baris"],
            ["Grafik 2/3 + Catatan 1/3", "grafik besar di kiri, catatan di kanan"],
            ["2 Grafik × 1/2", "dua grafik berdampingan sama besar"],
            ["Tabel Penuh", "tabel memenuhi lebar halaman"],
          ],
        },
      ],
    },
  },
  [`${H}|Teks + isi kolom (tulis sendiri)`]: {
    teks: "Isi kolom tabel yang menggabungkan teks dengan isi kolom dataset. Tulis nama kolom dalam kurung kurawal: {nama_kolom} diganti isi baris itu. {= rumus} menghitung rumus untuk baris itu saja, mis. {= lulus / total * 100}. {# rumus} menghitung rumus atas SELURUH dataset rumus, dengan @kolom diganti nilai baris tabel, mis. {# COUNT(jenjang = @jenjang)}. Tambahkan angka setelah = atau # untuk desimal tetap, mis. {=2 …}.",
    contoh: {
      tabel: [
        {
          judul: "Contoh pola kolom (baris: Informatika, lulus 120, total 150)",
          kolom: ["Ditulis", "Yang tampil"],
          baris: [
            ["Prodi {prodi}", "Prodi Informatika"],
            ["{lulus} dari {total} mahasiswa", "120 dari 150 mahasiswa"],
            ["{=2 lulus / total * 100}%", "80,00%"],
          ],
        },
      ],
    },
  },
  [`${H}|Baris total`]: {
    teks: "Baris tambahan di paling bawah tabel. Tidak ada = tanpa baris total. Otomatis (jumlahkan kolom angka) = setiap kolom angka dijumlahkan. Isi manual / Tulis sendiri = Anda menulis isi tiap kolom total, boleh dengan rumus, mis. kolom persen diisi rata-rata alih-alih dijumlah.",
  },
  [`${H}|Sumber data`]: {
    teks: "Isi manual = isi tabel diketik sendiri (atau diimpor dari Excel) dan tidak berubah sampai Anda mengubahnya. Dari dataset = baris tabel diambil dari dataset dan ikut berubah saat dataset diperbarui; Anda memilih kolom dataset mana yang tampil dan bagaimana formatnya.",
  },
  [`${H}|Grafik / Kartu Angka`]: {
    teks: "Blok untuk menempelkan grafik atau Kartu Angka yang sudah disimpan di Pembuat Grafik. Pilih grafiknya di jendela Edit Blok (atau seret dari tab Dari Folder). Judul dan deskripsi blok boleh dikosongkan agar memakai judul/deskripsi grafik. Mengubah grafik di Pembuat Grafik otomatis mengubah semua blok yang memakainya.",
  },

  // ======================= Halaman & Menu, Pengguna, Log =======================
  ["/superadmin/halaman|Pindah ke"]: {
    teks: "Memindah halaman ke grup lain, atau menjadikannya menu utama sendiri. Pilih tujuannya di kotak Pindah ke pada baris halaman; perubahan langsung tersimpan dan tampil di sidebar situs. Halaman yang dipindah ditaruh di urutan terakhir grup barunya, lalu bisa diatur dengan ↑ ↓.",
    contoh: {
      pengantar: "Memasukkan Publikasi ke dalam grup Tata Kelola:",
      tabel: [
        { judul: "Sebelum", kolom: ["Sidebar"], baris: [["▣ Publikasi"], ["▣ Tata Kelola"], ["   ↳ Keuangan"]] },
        { judul: "Pindah ke: dalam “Tata Kelola” → sesudah", kolom: ["Sidebar"], baris: [["▣ Tata Kelola"], ["   ↳ Keuangan"], ["   ↳ Publikasi"]] },
      ],
    },
  },
  ["/superadmin/pengguna|Peran: Superadmin"]: {
    teks: "Akses penuh ke semua menu, termasuk yang sensitif: Sumber Data (kredensial database), Pengguna, Pengaturan, dan Log Aktivitas. Berikan hanya kepada pengelola utama Datains (1–2 orang).",
  },
  ["/superadmin/pengguna|Peran: Editor"]: {
    teks: "Untuk staf yang mengelola isi dashboard: Dataset (termasuk unggah Excel), Pembuat Grafik, Asisten Datains, dan Halaman & Menu. Tidak bisa membuka Sumber Data, Pengguna, Pengaturan, dan Log Aktivitas.",
  },
  ["/superadmin/pengguna|Peran: Pimpinan"]: {
    teks: "Untuk Rektor/Wakil Rektor/Dekan yang hanya perlu melihat: bisa membuka Beranda dan melihat serta mengunduh Dataset, tetapi tidak bisa mengubah apa pun. Menu pengelolaan disembunyikan.",
  },
};
