# PRAKARSA Pancasila — PBL & PjBL Terpadu

Website laboratorium pembelajaran **Problem-Based Learning (PBL)** dan **Project-Based Learning (PjBL)** terpadu untuk mata kuliah/praktik Pendidikan Pancasila SD. Pengguna: **mahasiswa PGSD** (calon guru SD) dan **dosen** pada mata kuliah Pembelajaran Pendidikan Pancasila SD. Mahasiswa mengalami setiap sintaks dari sudut pandang siswa sambil mempelajari peran guru, lalu memakai LKPD untuk praktik mengajar.

| Model | Cocok untuk | Contoh materi di website |
|---|---|---|
| PBL | Melatih berpikir kritis dan pemecahan masalah | 4 kasus konflik kecil di kelas (piket, ejekan logat, rebutan lapangan, toleransi beragama) |
| PjBL | Penguatan karakter dan Profil Pelajar Pancasila | 4 proyek gotong royong (kebersihan kelas, taman sekolah, bank sampah, pojok kebinekaan) |

Alur terpadu: **masalah nyata → penyelidikan & solusi (PBL) → proyek aksi (PjBL) → refleksi**.

## Fitur

- **Materi**: konsep, sintaks PBL (5 tahap) dan PjBL (6 tahap), pemetaan integrasi, alokasi waktu, asesmen, sila & CP.
- **Studi kasus PBL**: 5 tahap berurutan yang terkunci; jawaban awal permanen; umpan balik pilihan sila dan alternatif solusi; argumen Klaim–Bukti–Penalaran; revisi beralasan dengan *diff* kata per kata.
- **Proyek PjBL**: pertanyaan mendasar (dapat berangkat dari kasus PBL), desain & pembagian peran, jadwal, checklist + jurnal kegiatan, uji hasil berindikator, evaluasi.
- **Kuis evaluasi**: 15 soal acak dengan pembahasan dan KKM 75.
- **Pretest–posttest + N-gain**: masing-masing sekali; pembahasan pretest disembunyikan; posttest terbuka setelah 1 kasus PBL dan 1 proyek PjBL tuntas; N-gain Hake beserta kategori dan tafsiran efektivitas.
- **Penyusun modul ajar**: isi otomatis dari kasus & proyek, kelengkapan 10 komponen, unduh `.doc`/cetak lengkap dengan lampiran rubrik proyek, LKPD PBL, dan LKPD PjBL.
- **Observasi microteaching**: skor 0–4 per aspek sintaks (PBL, PjBL, atau terpadu), persentase keterlaksanaan dan kategori, cetak/unduh `.doc`; terhubung ke portofolio praktikan lewat NIM.
- **Refleksi & penilaian sikap**: 8 pertanyaan refleksi, penilaian diri 6 dimensi Profil Pelajar Pancasila (skala 1–4, predikat), penilaian antarteman.
- **LKPD**: PBL/PjBL, versi kosong atau terisi; cetak/simpan PDF dan unduh `.doc` (Word).
- **Portofolio**: ringkasan, rincian, ekspor `.json` untuk dosen, pemulihan cadangan, impor umpan balik dosen.
- **Mode dosen**: impor banyak portofolio, rubrik analitik 0–4 berbobot (PBL & PjBL), nilai akhir (40% PBL + 40% PjBL + 20% kuis terbaik), catatan, ekspor umpan balik `.json` dan rekap `.csv` (termasuk pretest, posttest, N-gain, kelengkapan modul, observasi).
- **Analitik kelas (dosen)**: distribusi nilai huruf, rata-rata per kriteria rubrik, keterlaksanaan proses, N-gain kelas, dan analisis butir kuis (indeks kesukaran) yang dapat diekspor ke CSV.
- **Mode offline (PWA)**: dapat dipasang seperti aplikasi dan tetap jalan tanpa internet setelah dibuka sekali.
- **Aksesibilitas**: ukuran teks, kontras tinggi, kurangi animasi, tombol "Bacakan" (Web Speech API browser, tanpa server).

Semua data tersimpan di **localStorage** browser. Tidak ada server, akun, atau API berbayar.

> Mode dosen tidak memakai login; data dosen hanya tersimpan di perangkat yang dipakai. Gunakan perangkat pribadi.

### Gagasan yang diadaptasi

- **PT-AI / PINTARA**: rubrik analitik 0–4 berbobot dengan normalisasi, tahap berurutan terkunci, jawaban awal permanen + revisi beralasan dengan diff kata, struktur argumen CER, refleksi terstruktur, catatan keterlaksanaan sintaks.
- **AI-TPACK Adaptif**: pengaturan aksesibilitas (skala teks, kontras tinggi, kurangi gerak), fitur bacakan berbasis browser, kejujuran status data.

Gagasan ditulis ulang dalam JavaScript murni; tidak ada kode framework yang disalin.

## Desain

- **Tata letak:** sidebar berkelompok dengan penghitung progres; beranda asimetris (panel "Lanjutkan", angka, peta perjalanan belajar); halaman kasus berbentuk meja kerja (kasus menempel di kiri, isian di kanan); kuis dengan navigator soal; panel nilai dosen yang menempel saat menilai.
- **Tipografi:** Plus Jakarta Sans (teks) dan Fraunces (judul), keduanya SIL Open Font License 1.1 (`assets/fonts/`), disimpan lokal agar tetap tampil saat offline.
- **Nuansa batik:** motif garis buatan sendiri yang terinspirasi kawung, parang, dan truntum (`assets/batik/`), dipakai tipis sebagai tekstur dan pembatas.
- **Animasi:** transisi masuk halaman, kemunculan saat digulir, angka menghitung naik, garis perjalanan tergambar, penanda menu meluncur. Seluruhnya nonaktif bila pengguna memilih "Kurangi animasi" atau `prefers-reduced-motion`.
- Mode kontras tinggi menghilangkan dekorasi dan memperkuat garis.

## Menjalankan

Tanpa build. Buka `index.html` langsung di browser, atau jalankan server statis:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Saat menambah/mengganti nama berkas, perbarui daftar `ASSETS` dan naikkan `VERSION` di `sw.js`.

Deploy: unggah seluruh folder ke hosting statis (Vercel, Netlify, GitHub Pages).

## Struktur

```
index.html
css/style.css
assets/logo.svg
js/core.js          logika murni (diff, rubrik, kuis, sikap, validasi, CSV)
js/data.js          konten (sila, sintaks, kasus, proyek, kuis, rubrik, refleksi)
js/app/base.js      state, penyimpanan, helper UI, TTS
js/app/home.js      beranda, materi, pengaturan
js/app/pbl.js       studi kasus PBL
js/app/pjbl.js      proyek PjBL
js/app/evaluasi.js  kuis, refleksi, penilaian sikap
js/app/lkpd.js      generator LKPD
js/app/portofolio.js portofolio & tampilan rincian
js/app/modul.js     penyusun modul ajar
js/app/observasi.js observasi microteaching
js/app/analitik.js  analitik kelas & tampilan pre–post/modul
sw.js, manifest.webmanifest  mode offline (PWA)
js/app/dosen.js     mode dosen
js/app/main.js      router & delegasi event
tests/test_app.py   uji Playwright (logika inti + alur E2E)
```

## Pengujian

Memerlukan Python dengan paket `playwright` dan Chromium:

```bash
python3 tests/test_app.py

# Emulasi HP (Android memakai Chromium, iPhone/iPad memakai WebKit = mesin Safari)
PRAKARSA_DEVICE="Pixel 7" python3 tests/test_app.py
PRAKARSA_DEVICE="Galaxy S9+" python3 tests/test_app.py          # layar 320px
PRAKARSA_ENGINE=webkit PRAKARSA_DEVICE="iPhone 14" python3 tests/test_app.py
PRAKARSA_ENGINE=webkit PRAKARSA_DEVICE="iPhone SE" python3 tests/test_app.py
PRAKARSA_ENGINE=webkit PRAKARSA_DEVICE="iPad Mini" python3 tests/test_app.py
```

Catatan perangkat:

- Tampilan diuji sampai lebar 320px; tabel jadwal berubah menjadi tumpukan kartu di layar sempit.
- Kolom isian memakai huruf 16px agar Safari iOS tidak memperbesar layar saat mengetik.
- Di iPhone/iPad, fitur **Cetak** tidak tersedia bila website dibuka sebagai aplikasi layar utama (batasan Safari); gunakan **Unduh .doc** atau buka lewat Safari.

## Catatan konten

Ringkasan CP disusun untuk keperluan perkuliahan; rujuk dokumen CP resmi terbaru dari Kemendikdasmen sebelum menyusun modul ajar.
