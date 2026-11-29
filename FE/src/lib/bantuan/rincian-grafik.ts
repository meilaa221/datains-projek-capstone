// Penjelasan rinci fitur Editor Grafik (template, data, rumus, tampilan).

import { dataMhs, G } from "./rincian-contoh";
import type { RincianFitur } from "./rincian-tipe";

export const RINCIAN_GRAFIK: Record<string, RincianFitur> = {
  // ======================= Editor Grafik: template =======================
  [`${G}|Kartu Angka`]: {
    teks: "Menampilkan SATU angka penting dalam kotak besar, lengkap dengan ikon, warna, badge, dan keterangan. Pakai untuk angka ringkasan yang ingin langsung terlihat pimpinan: total mahasiswa, persentase mahasiswa aktif, rasio dosen : mahasiswa, IPK rata-rata. Kartu Angka tidak memakai kategori: seluruh baris dataset (setelah disaring) dihitung jadi satu angka.",
    contoh: {
      pengantar: "Dari Data Mahasiswa, cara menghitung “Banyak baris” dengan filter status = Aktif:",
      tabel: [dataMhs([4])],
      hasil: ["Kartu “Mahasiswa Aktif” menampilkan: 4", "Dengan Tampilkan sebagai Persen dan pembanding Total Mahasiswa (6): 66,67%"],
    },
  },
  [`${G}|Batang`]: {
    teks: "Batang (bar chart) membandingkan besar nilai antar kategori. Setiap nilai di kolom Kategori menjadi satu batang. Cocok untuk: mahasiswa per prodi, dosen per fakultas, publikasi per tahun. Bisa memuat sampai 4 nilai sekaligus (mis. Mahasiswa Aktif dan Cuti berdampingan, atau ditumpuk).",
    contoh: {
      pengantar: "Kategori = prodi, Cara menghitung = Banyak baris:",
      tabel: [
        dataMhs([2]),
        {
          judul: "Hasil: 3 batang",
          kolom: ["prodi (batang)", "tinggi batang"],
          baris: [
            ["Informatika", "3"],
            ["Akuntansi", "2"],
            ["Hukum", "1"],
          ],
        },
      ],
    },
  },
  [`${G}|Garis`]: {
    teks: "Garis (line chart) menunjukkan naik-turun nilai dari waktu ke waktu. Kolom Kategori sebaiknya berisi urutan waktu: tahun, semester, atau bulan, dan urutannya biarkan “Sesuai data” atau “Kecil ke besar”. Bisa sampai 4 garis, mis. pendaftar vs diterima per tahun.",
    contoh: {
      tabel: [
        {
          judul: "Dataset “Lulusan per Tahun”",
          kolom: ["tahun", "lulusan"],
          baris: [
            ["2021", "820"],
            ["2022", "905"],
            ["2023", "940"],
            ["2024", "1.010"],
          ],
          sorot: [0],
        },
      ],
      hasil: ["Kategori = tahun, Nilai = lulusan (SUM) → garis naik dari 820 ke 1.010."],
    },
  },
  [`${G}|Donut`]: {
    teks: "Donut menunjukkan KOMPOSISI: seberapa besar bagian masing-masing dari keseluruhan (100%). Setiap kategori menjadi satu irisan. Pakai bila jumlah kategorinya sedikit (idealnya ≤ 6), mis. status mahasiswa atau jabatan fungsional dosen. Hanya 1 nilai.",
    contoh: {
      pengantar: "Kategori = status, Cara menghitung = Banyak baris:",
      tabel: [
        dataMhs([4]),
        {
          judul: "Hasil irisan",
          kolom: ["status", "jumlah", "porsi"],
          baris: [
            ["Aktif", "4", "66,7%"],
            ["Cuti", "1", "16,7%"],
            ["Lulus", "1", "16,7%"],
          ],
        },
      ],
    },
  },
  [`${G}|Daftar Progres`]: {
    teks: "Daftar label dengan bar memanjang seperti progress bar, satu bar per kategori. Cocok untuk persentase capaian, mis. capaian target IKU per fakultas atau persentase dosen bersertifikat per prodi. Panjang bar diatur di langkah 5 (persentase dari total, nilai yang sudah berupa persen, atau dibanding nilai terbesar).",
    contoh: {
      tabel: [
        {
          judul: "Dataset “Capaian IKU”",
          kolom: ["fakultas", "capaian (%)"],
          baris: [
            ["Teknik", "87,5"],
            ["Ekonomi", "72,0"],
            ["Hukum", "95,2"],
          ],
          sorot: [1],
        },
      ],
      hasil: ["Panjang bar = “Nilai sudah berupa persen” → bar Teknik 87,5%, Ekonomi 72%, Hukum 95,2%."],
    },
  },
  [`${G}|Tabel`]: {
    teks: "Tabel ringkasan: satu baris per kategori dengan kolom-kolom nilai yang sudah dihitung (sampai 6 nilai). Pakai bila angka persisnya lebih penting daripada bentuk grafik, mis. tabel jumlah mahasiswa Aktif, Cuti, Lulus per prodi.",
    contoh: {
      pengantar: "Kategori = prodi; Nilai = sks (SUM) dan ipk (AVG):",
      tabel: [
        {
          judul: "Hasil tabel",
          kolom: ["prodi", "Total SKS", "Rata-rata IPK"],
          baris: [
            ["Informatika", "38", "3,33"],
            ["Akuntansi", "22", "3,35"],
            ["Hukum", "20", "3,60"],
          ],
        },
      ],
    },
  },
  [`${G}|Tabel Rincian`]: {
    teks: "Berbeda dengan Tabel biasa, Tabel Rincian TIDAK menghitung per kategori: setiap baris dataset tampil sebagai satu baris tabel apa adanya (mis. daftar nama mahasiswa berprestasi). Kolom tabel bisa diambil langsung dari kolom dataset, atau berupa teks campuran seperti “IPK {ipk} – {status}”. Kolom-kolomnya diatur di langkah 5.",
    contoh: {
      tabel: [
        {
          judul: "Hasil Tabel Rincian dari Data Mahasiswa",
          kolom: ["No", "Nama", "Prodi", "Keterangan"],
          baris: [
            ["1", "Ani", "Informatika", "IPK 3,50 – Aktif"],
            ["2", "Budi", "Informatika", "IPK 3,10 – Aktif"],
            ["…", "…", "…", "…"],
          ],
        },
      ],
    },
  },
  [`${G}|Peta Sebaran`]: {
    teks: "Peta Indonesia yang mewarnai setiap provinsi menurut nilainya, sehingga sebaran terlihat sekilas. Kolom Kategori WAJIB berisi nama provinsi yang ditulis sesuai peta, mis. “Jawa Barat”, “DKI Jakarta”. Cocok untuk asal daerah mahasiswa atau sebaran alumni.",
    awas: "Nama provinsi yang ejaannya berbeda (mis. “Jabar”, “Prov. Jawa Barat”) tidak akan terwarnai. Rapikan dulu di dataset.",
  },

  // ======================= Editor Grafik: data =======================
  [`${G}|Dataset`]: {
    teks: "Dataset adalah tabel sumber angka grafik (dibuat di menu Dataset atau hasil sinkron Sumber Data). Semua pilihan kolom di langkah berikutnya diambil dari dataset ini. Pilih dataset yang barisnya sesuai dengan yang ingin dihitung: untuk menghitung mahasiswa, pilih dataset yang 1 barisnya = 1 mahasiswa, atau dataset ringkasan yang sudah berisi jumlah per prodi.",
  },
  [`${G}|Tumpuk dengan dataset lain (opsional)`]: {
    teks: "TUMPUK = menaruh baris-baris dataset lain DI BAWAH baris dataset utama, lalu semuanya dihitung sebagai satu tabel panjang (seperti menyalin dua lembar Excel jadi satu lembar). Kolom yang namanya sama dianggap satu kolom. Gunanya: menghitung dari dua sumber sekaligus, terutama dengan “Banyak nilai berbeda” agar orang yang muncul di dua dataset tidak terhitung dua kali. Pilihan ini muncul untuk template Kartu Angka.",
    awas: "Tumpuk menambah BARIS, bukan kolom. Untuk menambah KOLOM dari dataset lain (mencocokkan per baris), pakai Gabungkan.",
    contoh: {
      pengantar: "Pertanyaan: “Berapa mahasiswa yang ikut MBKM ATAU berprestasi?” Datanya ada di dua dataset:",
      tabel: [
        {
          judul: "Dataset utama: Peserta MBKM",
          kolom: ["nim", "kegiatan"],
          baris: [
            ["2101", "Magang"],
            ["2104", "Pertukaran"],
            ["2105", "Magang"],
          ],
        },
        {
          judul: "Ditumpuk: Mahasiswa Berprestasi",
          kolom: ["nim", "prestasi"],
          baris: [
            ["2101", "Juara 1 Hackathon"],
            ["2106", "Medali PON"],
          ],
        },
        {
          judul: "Hasil tumpuk (5 baris)",
          kolom: ["nim", "kegiatan", "prestasi"],
          baris: [
            ["2101", "Magang", ""],
            ["2104", "Pertukaran", ""],
            ["2105", "Magang", ""],
            ["2101", "", "Juara 1 Hackathon"],
            ["2106", "", "Medali PON"],
          ],
          sorot: [0],
        },
      ],
      hasil: ["Banyak baris (COUNT) = 5 → salah, Ani (2101) terhitung dua kali.", "Banyak nilai berbeda dari nim (UNIK) = 4 → benar: 2101, 2104, 2105, 2106."],
    },
  },
  [`${G}|Gabungkan dengan dataset lain (opsional)`]: {
    teks: "GABUNGKAN = melengkapi setiap baris dataset utama dengan KOLOM tambahan dari dataset lain, dengan mencocokkan nilai di satu kolom yang sama (kolom pencocok), persis seperti VLOOKUP di Excel. Jumlah baris tidak bertambah. Cara mengisi: pilih dataset lain → pilih Kolom pencocok (dataset ini) → pilih kolom pasangannya di dataset lain → (opsional) saring baris dataset lain, mis. hanya tahun 2025. Setelah digabung, kolom dataset lain bisa dipakai di Rumus dan di kolom tabel. Pilihan ini muncul untuk template Kartu Angka dan Tabel Rincian.",
    awas: "Baris yang tidak punya pasangan (mis. jenjang D1 tidak ada di dataset referensi) tidak mendapat kolom tambahan; Datains menampilkan peringatan daftar nilai yang tidak berpasangan.",
    contoh: {
      pengantar: "Ingin menghitung capaian AEE dibanding target ideal. Realisasi ada di SIAKAD, target ada di dataset Panduan IKU:",
      tabel: [
        {
          judul: "Dataset utama: AEE per Jenjang",
          kolom: ["jenjang", "aee_realisasi"],
          baris: [
            ["D3", "30"],
            ["S1", "22"],
            ["S2", "40"],
          ],
          sorot: [0],
        },
        {
          judul: "Digabung: Panduan IKU",
          kolom: ["jenjang", "aee_ideal"],
          baris: [
            ["S1", "25"],
            ["D3", "33"],
            ["S2", "50"],
          ],
          sorot: [0],
        },
        {
          judul: "Hasil gabung (tetap 3 baris, kolom bertambah)",
          kolom: ["jenjang", "aee_realisasi", "aee_ideal"],
          baris: [
            ["D3", "30", "33"],
            ["S1", "22", "25"],
            ["S2", "40", "50"],
          ],
          sorot: [2],
        },
      ],
      hasil: [
        "Kolom pencocok = jenjang di kedua dataset (urutan barisnya tidak perlu sama).",
        "Rumus aee_realisasi / aee_ideal * 100 → D3 90,91 · S1 88 · S2 80.",
      ],
    },
  },
  [`${G}|Kategori (sumbu X / irisan)`]: {
    teks: "Kategori menentukan grafik “dikelompokkan per apa”. Datains mengumpulkan baris-baris yang isi kolom kategorinya sama, lalu menghitung satu nilai untuk tiap kelompok. Hasilnya: satu batang / titik garis / irisan donut / baris tabel per nilai kategori. Biasanya dipilih kolom Teks / Kategori seperti prodi, fakultas, tahun, atau status.",
    contoh: {
      pengantar: "Kategori = fakultas → baris dikelompokkan jadi 3 kelompok:",
      tabel: [
        dataMhs([3]),
        {
          judul: "Kelompok yang terbentuk",
          kolom: ["fakultas", "baris di dalamnya"],
          baris: [
            ["Teknik", "Ani, Budi, Fajar (3 baris)"],
            ["Ekonomi", "Citra, Dedi (2 baris)"],
            ["Hukum", "Eka (1 baris)"],
          ],
        },
      ],
    },
  },
  [`${G}|Cara menghitung`]: {
    teks: "Cara menghitung menentukan bagaimana baris-baris dalam satu kelompok diubah menjadi satu angka. Banyak baris (COUNT) = berapa barisnya. Banyak nilai berbeda (UNIK) = berapa macam isi yang berbeda di satu kolom (isi yang sama dihitung sekali). Jumlah total (SUM) = semua angka di kolom dijumlahkan. Rata-rata (AVG) = jumlah dibagi banyaknya angka. Terkecil (MIN) / Terbesar (MAX) = angka paling kecil / paling besar. Rumus sendiri = gabungan bebas dari semuanya.",
    awas: "SUM, AVG, MIN, dan MAX hanya membaca isi berupa angka; sel berisi teks atau kosong dilewati. COUNT pada kolom tertentu hanya menghitung sel yang terisi.",
    contoh: {
      pengantar: "Semua cara menghitung pada Data Mahasiswa yang sama (tanpa kategori = seluruh 6 baris):",
      tabel: [
        dataMhs([0, 2, 5, 6]),
        {
          judul: "Hasil tiap cara menghitung",
          kolom: ["Cara menghitung", "Kolom", "Hasil", "Artinya"],
          baris: [
            ["Banyak baris (COUNT)", "—", "6", "ada 6 baris mahasiswa"],
            ["Banyak nilai berbeda (UNIK)", "prodi", "3", "Informatika, Akuntansi, Hukum"],
            ["Banyak nilai berbeda (UNIK)", "nim", "6", "6 mahasiswa berbeda"],
            ["Jumlah total (SUM)", "sks", "80", "20+18+0+22+20+0"],
            ["Rata-rata (AVG)", "ipk", "3,38", "(3,5+3,1+3,8+2,9+3,6+3,4) ÷ 6"],
            ["Terkecil (MIN)", "ipk", "2,90", "IPK terendah (Dedi)"],
            ["Terbesar (MAX)", "ipk", "3,80", "IPK tertinggi (Citra)"],
          ],
        },
      ],
      hasil: ["Dengan Kategori = prodi, hitungan yang sama dilakukan per prodi, mis. SUM(sks): Informatika 38 · Akuntansi 22 · Hukum 20."],
    },
  },
  [`${G}|Nilai`]: {
    teks: "Nilai = kolom yang dihitung dengan Cara menghitung. Untuk SUM/AVG/MIN/MAX pilih kolom Angka (mis. sks, ipk, jumlah). Untuk Banyak nilai berbeda pilih kolom yang ingin dihitung macamnya (mis. nim agar tiap mahasiswa dihitung sekali, atau prodi untuk menghitung jumlah prodi). Template Batang/Garis/Tabel boleh memilih beberapa nilai sekaligus: tiap nilai menjadi satu seri (warna) sendiri. Tombol cepat: “Semua baris” / “Hitung banyak data” = menghitung baris; “Hitung yang berbeda (mis. jumlah prodi)” = langsung memilih UNIK.",
    contoh: {
      pengantar: "Batang per prodi dengan DUA nilai, sks (SUM) dan nim (COUNT):",
      tabel: [
        {
          judul: "Hasil: 2 seri berdampingan",
          kolom: ["prodi", "Total SKS", "Jumlah mahasiswa"],
          baris: [
            ["Informatika", "38", "3"],
            ["Akuntansi", "22", "2"],
            ["Hukum", "20", "1"],
          ],
        },
      ],
    },
  },
  [`${G}|Rumus sendiri`]: {
    teks: 'Pakai rumus bila hitungannya tidak cukup dengan satu cara menghitung, mis. persentase, selisih, atau hitungan bersyarat. Aturan menulis: (1) Nama kolom saja = jumlah totalnya, mis. lulus / total * 100. (2) Fungsi: SUM(kolom), AVG(kolom), MIN(kolom), MAX(kolom), UNIK(kolom), COUNT() = banyak baris, COUNT(kolom) = banyak baris yang kolomnya terisi. (3) Syarat ditulis di dalam fungsi: COUNT(status = "Aktif"), SUM(sks, status = "Aktif"). Pembanding syarat: =, <> atau != (tidak sama), >, <, >=, <=. Gabungkan syarat dengan DAN / ATAU. (4) Teks ditulis dalam tanda kutip; huruf besar/kecil tidak dibedakan. (5) Nama kolom yang ada spasinya ditulis dalam kurung siku: [Nama Kolom]. (6) Operator hitung: + − * / dan kurung. (7) Angka desimal di rumus ditulis dengan TITIK, mis. ipk >= 3.5. Klik nama kolom atau fungsi di bawah kotak untuk menyisipkannya.',
    awas: "Rumus dihitung per kategori (pada grafik) atau untuk seluruh data (pada Kartu Angka). Pembagian dengan nol menghasilkan 0, bukan error.",
    contoh: {
      tabel: [
        dataMhs([4, 5, 6]),
        {
          judul: "Contoh rumus pada data di atas",
          kolom: ["Rumus", "Hasil", "Penjelasan"],
          baris: [
            ['COUNT(status = "Aktif")', "4", "baris yang statusnya Aktif"],
            ['COUNT(status = "Aktif") / COUNT() * 100', "66,67", "persen mahasiswa aktif"],
            ['AVG(ipk, status = "Aktif")', "3,28", "rata-rata IPK yang aktif saja"],
            ['COUNT(ipk >= 3.5 DAN status = "Aktif")', "2", "aktif dengan IPK ≥ 3,5 (Ani, Eka)"],
            ["sks / COUNT()", "13,33", "rata-rata SKS per mahasiswa (80 ÷ 6)"],
            ["MAX(ipk) - MIN(ipk)", "0,90", "jarak IPK tertinggi-terendah"],
          ],
        },
      ],
    },
  },
  [`${G}|Contoh rumus`]: {
    teks: 'Klik salah satu contoh di bawah kotak rumus untuk langsung memakainya, lalu ganti nama kolomnya sesuai dataset Anda. Persen mahasiswa aktif: COUNT(status = "Aktif") / COUNT() * 100. Rata-rata IPK yang aktif: AVG(ipk, status = "Aktif"). Selisih dua kolom: SUM(lulus) - SUM(tidak_lulus). Bila rumus salah tulis, pesan kesalahannya tampil di bawah kotak (mis. kolom tidak dikenal) dan grafik belum bisa disimpan.',
  },

  // ======================= Editor Grafik: saring, judul, tampilan =======================
  [`${G}|Filter kolom & Nilai filter`]: {
    teks: "Filter membuang baris yang tidak diinginkan SEBELUM dihitung. Pilih kolom (mis. fakultas), lalu pilih satu nilainya (mis. Teknik): hanya baris dengan fakultas = Teknik yang ikut dihitung. Pilih “Tanpa filter” untuk memakai semua baris. Untuk syarat yang lebih rumit (lebih dari satu syarat, atau lebih besar/kecil) gunakan Rumus dengan syarat.",
    contoh: {
      pengantar: "Batang per prodi, filter fakultas = Teknik:",
      tabel: [dataMhs([3]), { judul: "Hasil (hanya baris Teknik)", kolom: ["prodi", "jumlah"], baris: [["Informatika", "3"]] }],
    },
  },
  [`${G}|Urutan`]: {
    teks: "Mengatur urutan kategori di grafik. Sesuai data = urutan kemunculan di dataset (pakai untuk tahun/semester yang sudah urut). Kecil ke besar / Besar ke kecil = diurutkan menurut nilai hasil hitungan, cocok untuk peringkat (mis. prodi dengan mahasiswa terbanyak di atas).",
  },
  [`${G}|Tampilkan maks.`]: {
    teks: "Membatasi berapa kategori yang ditampilkan, mis. isi 10 untuk “10 besar”. Biasanya digabung dengan Urutan Besar ke kecil sehingga yang tampil adalah 10 nilai tertinggi. Kosongkan untuk menampilkan semua kategori.",
  },
  [`${G}|Judul grafik`]: {
    teks: "Wajib diisi. Tulis judul yang menjawab “grafik ini tentang apa, per apa, kapan”, mis. “Mahasiswa Aktif per Prodi 2025/2026”. Judul ini juga dipakai saat mencari grafik di Halaman & Menu dan menjadi label Kartu Angka bila Label kartu dikosongkan.",
  },
  [`${G}|Kartu Angka: Tampilkan sebagai`]: {
    teks: "Mengubah cara angka hasil hitungan ditampilkan di Kartu Angka. Angka apa adanya = hasil hitungan langsung. Persen = (angka kartu ini ÷ angka Grafik pembanding) × 100. Rasio 1 : n = n adalah (angka pembanding ÷ angka kartu ini), mis. rasio dosen : mahasiswa. Rata-rata nilai semua kategori = hitung per kategori dulu (pilih Kategori yang dibandingkan) lalu dirata-rata. Nama kategori dengan nilai tertinggi / terendah = yang tampil adalah NAMA kategorinya, mis. “D3”, bukan angkanya.",
    contoh: {
      tabel: [
        {
          judul: "Contoh: kartu Jumlah Dosen = 50, pembanding Total Mahasiswa = 700",
          kolom: ["Tampilkan sebagai", "Yang tampil di kartu"],
          baris: [
            ["Angka apa adanya", "50"],
            ["Persen", "7,14% (50 ÷ 700 × 100)"],
            ["Rasio 1 : n", "1 : 14 (700 ÷ 50)"],
          ],
        },
        {
          judul: "Contoh: capaian per jenjang (Kategori yang dibandingkan = jenjang)",
          kolom: ["jenjang", "capaian"],
          baris: [
            ["D3", "90,9"],
            ["S1", "88,0"],
            ["S2", "80,0"],
          ],
        },
      ],
      hasil: ["Rata-rata nilai semua kategori → 86,3", "Nama kategori tertinggi → D3 · terendah → S2"],
    },
  },
  [`${G}|Grafik pembanding`]: {
    teks: "Kartu Angka lain yang dijadikan pembanding. Dipakai untuk dua hal: (1) sebagai pembagi pada Tampilkan sebagai Persen/Rasio, mis. kartu Lulusan Tepat Waktu dibanding kartu Total Lulusan; (2) sebagai pembanding periode, mis. kartu yang sama untuk tahun lalu, sehingga {selisih}, {persen}, dan ikon tren Otomatis bisa dihitung.",
  },
  [`${G}|Badge & Keterangan bawah`]: {
    teks: "Badge = label kecil di pojok kartu; Keterangan bawah = kalimat kecil di bawah angka. Keduanya boleh diisi teks biasa atau kode yang otomatis diganti angka: {selisih} = angka kartu − pembanding (bertanda + / −), {persen} = angka kartu ÷ pembanding × 100, {pembanding} = angka pembandingnya, {daftar:kolom} = daftar nilai berbeda di kolom itu (mis. {daftar:jenjang} → “D3 · S1 · S2”).",
    contoh: {
      tabel: [
        {
          judul: "Kartu Mahasiswa Aktif 2025 = 1.250, pembanding (2024) = 1.180",
          kolom: ["Ditulis", "Yang tampil"],
          baris: [
            ["{selisih} dari tahun lalu", "+70 dari tahun lalu"],
            ["{persen}% dari 2024", "105,93% dari 2024"],
            ["Tahun lalu: {pembanding}", "Tahun lalu: 1.180"],
          ],
        },
      ],
    },
  },
  [`${G}|Ikon tren`]: {
    teks: "Panah kecil di kartu. Naik / Turun = selalu menampilkan panah itu. Otomatis = panah naik bila angka kartu lebih besar dari Grafik pembanding, turun bila lebih kecil. Tidak ada = tanpa panah.",
  },
  [`${G}|Angka di belakang koma & Satuan`]: {
    teks: "Angka di belakang koma = jumlah desimal yang ditampilkan (mis. 2 → 3,38; 0 → 3). Satuan = teks kecil setelah angka, mis. “%”, “orang”, “SKS”, “mhs”. Angka selalu ditulis gaya Indonesia: titik untuk ribuan, koma untuk desimal (1.250,5).",
  },
  [`${G}|Daftar Progres: Panjang bar`]: {
    teks: "Menentukan seberapa panjang bar tiap kategori. Persentase dari total = bar menunjukkan porsi kategori dari jumlah semua kategori (semua bar dijumlah = 100%). Nilai sudah berupa persen (0-100) = angka dipakai langsung, mis. capaian 87,7 → bar 87,7%. Dibanding nilai terbesar = kategori terbesar jadi bar penuh, lainnya sebanding. Gaya: Bar per item (satu bar per baris) atau Satu bar bertumpuk (semua kategori dalam satu bar berwarna-warni).",
    contoh: {
      tabel: [
        {
          judul: "Mahasiswa per prodi: Informatika 3, Akuntansi 2, Hukum 1",
          kolom: ["Panjang bar", "Informatika", "Akuntansi", "Hukum"],
          baris: [
            ["Persentase dari total", "50%", "33%", "17%"],
            ["Dibanding nilai terbesar", "100%", "67%", "33%"],
          ],
        },
      ],
    },
  },
  [`${G}|Arah batang & Gaya`]: {
    teks: "Otomatis = batang dibuat mendatar bila nama kategorinya panjang atau jumlahnya banyak, selain itu tegak. Tegak = batang berdiri (cocok untuk tahun). Mendatar = batang tidur (cocok untuk nama prodi yang panjang). Tumpuk batang tiap seri = bila ada beberapa nilai, batangnya ditumpuk menjadi satu batang (total terlihat) alih-alih berdampingan. Tampilkan angka di batang = angka ditulis di ujung tiap batang.",
  },
};
