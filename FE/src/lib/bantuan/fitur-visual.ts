// Penjelasan fitur menu Pembuat Grafik dan Asisten Datains.

import type { KelompokFitur } from "./fitur-tipe";

export const FITUR_VISUAL: Record<string, KelompokFitur[]> = {
  "/superadmin/grafik": [
    {
      bagian: "Folder",
      daftar: [
        { nama: "Semua grafik / Tanpa folder", teks: "Semua grafik menampilkan seluruh grafik; Tanpa folder hanya yang belum dimasukkan ke folder." },
        {
          nama: "Folder baru",
          teks: "Membuat folder untuk merapikan grafik, mis. Dashboard Utama atau Akademik. Folder hanya merapikan daftar, tidak mengubah tampilan grafik.",
        },
        {
          nama: "Ganti nama folder / Hapus folder",
          teks: "Mengatur folder yang ada.",
          awas: "Menghapus folder tidak menghapus grafiknya; grafik pindah ke Tanpa folder.",
        },
      ],
    },
    {
      bagian: "Daftar grafik",
      daftar: [
        { nama: "Buat Grafik Baru", teks: "Membuka editor grafik (lihat panduan Editor Grafik)." },
        {
          nama: "Kartu grafik",
          teks: "Menampilkan pratinjau, judul, template, folder, dan di halaman mana saja grafik dipakai. Belum dipakai di halaman mana pun berarti grafik belum tampil di situs.",
        },
        { nama: "Edit", teks: "Membuka grafik di editor untuk diubah." },
        { nama: "Hapus", teks: "Menghapus grafik.", awas: "Tidak bisa dibatalkan; blok di halaman yang memakai grafik ini akan kosong." },
      ],
    },
    {
      bagian: "Memilih banyak grafik",
      daftar: [
        { nama: "Pilih semua / Batal pilih", teks: "Memilih semua grafik di folder yang sedang dibuka, atau membatalkan pilihan." },
        { nama: "Pindahkan ke…", teks: "Memindahkan grafik terpilih ke folder lain atau ke Tanpa folder." },
        {
          nama: "Salin / Potong / Tempel",
          teks: "Seperti di File Explorer: salin (Ctrl+C) atau potong (Ctrl+X) grafik terpilih, buka folder tujuan, lalu tempel (Ctrl+V). Salin membuat duplikat grafik.",
        },
        { nama: "Kosongkan papan", teks: "Membatalkan grafik yang sedang disalin/dipotong." },
      ],
    },
  ],
  "/superadmin/grafik/*": [
    {
      bagian: "1. Pilih Template",
      daftar: [
        { nama: "Kartu Angka", teks: "Satu angka utama dengan ikon, warna, dan keterangan, mis. Total Mahasiswa." },
        { nama: "Batang", teks: "Membandingkan nilai antar kategori, mis. mahasiswa per prodi. Bisa sampai 4 nilai sekaligus." },
        { nama: "Garis", teks: "Tren dari waktu ke waktu, mis. lulusan per tahun. Bisa sampai 4 garis." },
        { nama: "Donut", teks: "Komposisi bagian dari total, mis. sebaran jabatan dosen." },
        { nama: "Daftar Progres", teks: "Bar persentase per kategori, mis. capaian target per fakultas." },
        { nama: "Tabel", teks: "Rincian nilai per kategori, sampai 6 kolom nilai." },
        { nama: "Tabel Rincian", teks: "1 baris data = 1 baris tabel; kolom berisi kolom dataset atau teks + isi kolom. Kolomnya diatur di langkah 5." },
        { nama: "Peta Sebaran", teks: "Peta Indonesia; kategori harus berisi nama provinsi." },
      ],
    },
    {
      bagian: "2. Pilih Data",
      daftar: [
        { nama: "Dataset", teks: "Dataset sumber angka grafik. Deskripsi dataset tampil di bawahnya." },
        {
          nama: "Tumpuk dengan dataset lain (opsional)",
          teks: "Menambahkan baris dataset lain di bawah dataset utama, mis. data tahun lalu dan tahun ini dari dataset terpisah.",
        },
        {
          nama: "Gabungkan dengan dataset lain (opsional)",
          teks: "Melengkapi tiap baris dengan data dari dataset lain lewat kolom pencocok yang nilainya sama (mis. kode prodi), seperti VLOOKUP di Excel.",
        },
        { nama: "Kategori (sumbu X / irisan)", teks: "Kolom pengelompokan: batang/titik/irisan dibuat per nilai kolom ini, mis. Prodi." },
        {
          nama: "Cara menghitung",
          teks: "Banyak baris (hitung data), Banyak nilai berbeda (unik), Jumlah total (SUM), Rata-rata (AVG), Terkecil (MIN), Terbesar (MAX), atau Rumus sendiri.",
        },
        {
          nama: "Nilai",
          teks: "Kolom yang dihitung. Untuk SUM/AVG/MIN/MAX hanya isi berupa angka yang dihitung. Tombol cepat: Semua baris, Hitung banyak data, Hitung yang berbeda (mis. jumlah prodi).",
        },
        {
          nama: "Rumus sendiri",
          teks: "Tulis rumus bila perhitungannya khusus. Klik kolom dataset atau fungsi untuk menyisipkannya. Fungsi: SUM, AVG, COUNT, UNIK, MIN, MAX; syarat digabung dengan DAN / ATAU.",
        },
        {
          nama: "Contoh rumus",
          teks: 'Persen mahasiswa aktif: COUNT(status = "Aktif") / COUNT() * 100. Rata-rata IPK yang aktif: AVG(ipk, status = "Aktif"). Selisih dua kolom: SUM(lulus) - SUM(tidak_lulus).',
          awas: "Teks ditulis dalam tanda kutip; huruf besar/kecil tidak dibedakan. Pembagian dengan nol menghasilkan 0.",
        },
      ],
    },
    {
      bagian: "3. Saring & Urutkan (opsional)",
      daftar: [
        { nama: "Filter kolom & Nilai filter", teks: "Hanya menghitung baris dengan nilai tertentu, mis. Fakultas = Teknik. Tanpa filter = semua baris." },
        { nama: "Urutan", teks: "Sesuai data, Kecil ke besar, atau Besar ke kecil." },
        {
          nama: "Tampilkan maks.",
          teks: "Batasi jumlah kategori yang tampil, mis. 10 prodi teratas (gabungkan dengan urutan Besar ke kecil). Kosong = semua.",
        },
      ],
    },
    {
      bagian: "4. Beri Judul",
      daftar: [
        { nama: "Judul grafik", teks: "Wajib. Tulis yang menjelaskan isi, mis. Publikasi Internasional per Tahun." },
        { nama: "Deskripsi (opsional)", teks: "Keterangan singkat untuk pembaca dashboard." },
        { nama: "Simpan di folder", teks: "Folder tempat grafik disimpan di Pembuat Grafik." },
      ],
    },
    {
      bagian: "5. Atur Tampilan",
      daftar: [
        { nama: "Warna utama", teks: "Warna grafik; boleh warna bernama atau kode warna bebas." },
        {
          nama: "Arah batang & Gaya",
          teks: "Batang: Otomatis, Tegak, atau Mendatar; Tumpuk batang tiap seri bila ada beberapa nilai; Tampilkan angka di batang.",
        },
        { nama: "Garis", teks: "Area lembut di bawah garis dan Tampilkan angka terakhir di ujung garis." },
        {
          nama: "Daftar Progres: Panjang bar",
          teks: "Persentase dari total, Nilai sudah berupa persen (0-100), atau Dibanding nilai terbesar; gaya Bar per item atau Satu bar bertumpuk.",
        },
        {
          nama: "Kartu Angka: Label & Ikon",
          teks: "Label kartu (kosongkan untuk memakai judul), Ikon (Bootstrap Icons, mis. people-fill), dan Desain kartu (putih, gelap, berwarna).",
        },
        {
          nama: "Kartu Angka: Tampilkan sebagai",
          teks: "Angka apa adanya; Persen (grafik ini ÷ pembanding × 100); Rasio 1 : n; Rata-rata nilai semua kategori; Nama kategori dengan nilai tertinggi / terendah.",
        },
        {
          nama: "Grafik pembanding",
          teks: "Kartu Angka lain sebagai pembagi persen/rasio, atau sebagai pembanding tahun lalu. Contoh: Jumlah Dosen dibanding Total Mahasiswa → 1:14.",
        },
        { nama: "Angka di belakang koma & Satuan", teks: "Jumlah desimal dan satuan setelah angka, mis. %, orang, atau SKS." },
        {
          nama: "Badge & Keterangan bawah",
          teks: "Teks kecil pada kartu. Boleh memakai {selisih}, {persen}, {pembanding}, dan {daftar:kolom} (mis. {daftar:jenjang} → D3 · S1 · S2).",
        },
        { nama: "Ikon tren", teks: "Tidak ada, Naik, Turun, atau Otomatis (naik/turun dibanding grafik pembanding)." },
        {
          nama: "Tabel Rincian: kolom & baris",
          teks: "Pilih kolom dataset yang tampil, atau teks + isi kolom; Sembunyikan baris yang angkanya 0 di kolom tertentu.",
        },
      ],
    },
    {
      bagian: "Pratinjau & simpan",
      daftar: [
        {
          nama: "Pratinjau",
          teks: "Grafik dihitung langsung dari dataset, jadi angkanya bisa dicek sebelum disimpan. Penjelasan cara angka dihitung tampil di bawahnya.",
        },
        { nama: "Simpan Grafik / Simpan Perubahan", teks: "Menyimpan grafik. Grafik ikut berubah di semua halaman yang memakainya." },
        { nama: "Kembali", teks: "Kembali ke daftar grafik tanpa menyimpan." },
      ],
    },
  ],
  "/superadmin/asisten": [
    {
      bagian: "Bertanya",
      daftar: [
        {
          nama: "Pertanyaan untuk asisten",
          teks: "Tulis kebutuhan dengan bahasa biasa. Sebutkan apa yang dihitung (mahasiswa, dosen, publikasi…), dikelompokkan per apa (per fakultas, per tahun…), dan bila perlu bentuknya (batang, garis, donut).",
        },
        { nama: "Enter / Shift+Enter", teks: "Enter untuk mengirim, Shift+Enter untuk membuat baris baru." },
        { nama: "Contoh pertanyaan", teks: "Klik salah satu contoh untuk langsung menanyakannya." },
        {
          nama: "Mesin",
          teks: "Aturan bawaan (gratis, tanpa internet) atau model AI bila dipasang tim IT lewat AI_URL di backend. Bila AI tidak bisa dihubungi, asisten otomatis memakai aturan bawaan.",
        },
      ],
    },
    {
      bagian: "Jawaban asisten",
      daftar: [
        { nama: "Pratinjau grafik", teks: "Grafik yang disiapkan asisten, dihitung dari data sebenarnya." },
        { nama: "Cara membuatnya sendiri di Pembuat Grafik", teks: "Langkah-langkah yang dilakukan asisten, bisa ditiru sendiri di Pembuat Grafik." },
        {
          nama: "Pemeriksaan data",
          teks: "Hasil cek kualitas dataset: baris kosong, data ganda, atau nilai janggal. Tertulis aman, atau jumlah hal yang perlu dicek.",
        },
        { nama: "Saran SQL", teks: "Query yang bisa dipakai tim IT di sistem sumber, lengkap dengan dialek dan catatannya." },
        { nama: "Uji di <sumber>", teks: "Menjalankan saran SQL di sistem sumber dan menampilkan hasilnya. Khusus Superadmin." },
        { nama: "Saran pertanyaan lanjutan", teks: "Klik untuk menanyakan hal terkait berikutnya." },
      ],
    },
    {
      bagian: "Menyimpan",
      daftar: [
        { nama: "Simpan grafik", teks: "Menyimpan draf sebagai grafik di Pembuat Grafik. Tidak ada yang tersimpan sebelum tombol ini ditekan." },
        {
          nama: "Simpan dataset & grafik",
          teks: "Muncul bila grafik memakai data gabungan beberapa dataset: asisten membuat dataset baru sekaligus grafiknya.",
        },
        { nama: "Buka di Pembuat Grafik", teks: "Membuka draf di Pembuat Grafik untuk disempurnakan sebelum disimpan." },
        { nama: "Lihat dataset", teks: "Membuka dataset yang dipakai untuk memeriksa datanya." },
      ],
    },
  ],
};
