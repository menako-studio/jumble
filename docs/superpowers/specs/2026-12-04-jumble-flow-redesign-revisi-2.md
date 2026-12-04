# Jumble: revisi 2 flow dan UI/UX (berdasarkan pengamatan langsung Brilliant)

Tanggal: 4 Desember 2026
Status: **usulan, menunggu persetujuan Adib.** Belum ada kode yang diubah.
Menambah, bukan menggantikan: `2026-12-02-jumble-flow-redesign-design.md` (revisi 1 dan keputusan D1–D11 tetap berlaku).
Bukti: `reports/Pengamatan langsung aplikasi Brilliant.md` (aplikasi Brilliant di macOS, onboarding, satu pelajaran, peta Home) dan pemeriksaan sesi Jumble yang berjalan di `feat/flow-redesign` pada hari yang sama.

## 1. Apa yang berubah dari pemahaman kita

Arahan: terapkan UI/UX dan flow Duolingo dan Brilliant ke Jumble supaya semirip mungkin, untuk anak-anak belajar grammar. Keluhan: flow masih membingungkan dan tiap halaman terasa seperti sampel.

Setelah membandingkan, kerangka sesi Jumble **sudah** sangat dekat dengan Brilliant. Yang belum ada ada di empat tempat:

| Gap | Keadaan Jumble sekarang | Brilliant |
|---|---|---|
| G1. Orientasi pertama | Beranda satu tombol, lalu langsung peta penuh gembok. Tidak ada yang menjelaskan tiga titik Materi/Latihan/Kuis. | 8–10 layar singkat sebelum peta: tujuan harian, level, janji "langkah demi langkah", tes penempatan, rencana belajar. |
| G2. Pemandu | Tidak ada suara pemandu; petunjuk berupa label "Ingat" dan teks perintah. | Satu pemandu bicara satu kalimat tiap soal ("Bingo.", "Not quite..."). |
| G3. Penutup konsep | Materi di awal, lalu latihan; tidak ada rangkuman sebelum kuis selain jeda "Waktunya kuis!". | Kartu "takeaway" merumuskan aturan sesudah mencoba. |
| G4. Isi | 9 unit placeholder: 2 layar materi, 2 soal latihan, 4 soal kuis per unit (pada present-1 baru dua jenis soal di latihan dan kuis). Inilah yang terasa seperti "sampel". | Satu pelajaran berisi belasan interaksi dengan visual yang bereaksi. |

Yang sudah sama dan tidak diubah: Check nonaktif sampai ada jawaban; umpan balik salah berwarna kuning dan tanpa hukuman; satu perintah per layar; bar progres bersegmen; keluar tanpa dialog; slot-dan-ubin untuk susun kata; teks jawaban masuk ke kalimat seketika.

## 2. Sasaran dan bukan-sasaran revisi ini

Sasaran:
- Pengguna baru paham dalam satu menit apa yang akan terjadi dan apa yang harus ditekan.
- Tiap unit terasa seperti pelajaran utuh, bukan sampel, tanpa mengklaim materi final.
- Memakai pola Brilliant dan Duolingo yang terbukti, tanpa aset, maskot, nama fitur, atau identitas mereka.

Bukan sasaran: materi grammar final, tense di luar present/past/future, liga/toko/misi, sinkronisasi server, promo atau penjualan di dalam alur belajar (spanduk diskon Brilliant sengaja tidak ditiru), survei "kenapa keluar".

Aturan Adib yang tetap: materi dulu, lalu latihan, lalu kuis; tidak ada kuis tentang yang belum diajarkan; bar progres satu per satu memakai `.progress-track`; tidak ada dependency baru.

## 3. Usulan

### U1. Orientasi pertama (menjawab G1)

Pengguna yang belum punya progress melihat 4 layar singkat sebelum peta, di dalam rute `/` (tanpa rute baru; lihat K6). Satu hal per layar, satu tombol "Lanjut", bar progres tiga segmen di atas:

1. Sambutan: satu kalimat dan satu tombol (layar Beranda yang ada).
2. Bahasa antarmuka: dua kartu besar, Indonesia dan English.
3. Target harian: kartu "1 unit", "2 unit", "3 unit" per hari. Tersambung ke bar "Hari ini" yang sudah ada. Lanjut aktif setelah memilih.
4. Cara belajar: ilustrasi tiga titik (Materi, Latihan, Kuis) dan satu kalimat. Tombol "Mulai belajar" membuka peta.

Aturan: semua layar boleh dilewati lewat panah kembali; tidak ada pertanyaan benar/salah; tidak meminta nama, umur, email, atau izin notifikasi; hasilnya disimpan lokal dan bisa diubah di Profil. Tes penempatan ala Brilliant tidak dibuat sekarang: alur kita lurus (D keputusan sendiri), dan menempatkan pengguna di tengah jalur butuh aturan kunci baru. Dicatat sebagai pilihan lanjutan (D13).

### U2. Suara pemandu berupa teks (menjawab G2)

Gelembung satu kalimat di atas tombol aksi pada latihan dan kuis, tanpa gambar tokoh:
- Mulai soal: perintah satu baris (sudah ada).
- Benar: "Tepat." / "Bagus." / "Benar!" bergantian (tiga varian per kunci bahasa).
- Salah pertama: "Hampir. Coba lagi." (sudah ada); salah kedua menampilkan jawaban dan alasan.
- Tidak pernah menyalahkan anak; tidak ada pengurangan apa pun.

Tombol sekunder di lembar umpan balik:
- Latihan, salah: "Bantu aku" membuka petunjuk yang lebih jelas (pola Brilliant "Get help").
- Benar, setelah dijawab: "Kenapa?" membuka satu kalimat alasan (spec revisi 1 hanya menampilkan alasan saat salah). Saat salah, alasan tetap tampil otomatis.

Tokoh pemandu bergambar adalah keputusan identitas dan butuh aset: jangan dibuat tanpa persetujuan Allan (D12).

### U3. Kartu rangkuman sebelum kuis (menjawab G3)

Layar "jeda sebelum kuis" bertambah satu fungsi: menampilkan aturan unit sebagai daftar pendek ("I → am, she → is, they → are") dari data `learn[]`, di atas "Waktunya kuis! 5 soal." dan tombol "Mulai kuis". Tidak ada isi baru; semua diambil dari materi yang sudah diajarkan, sehingga aturan "tidak ada kuis tanpa materi" tetap terjaga.

### U4. Peta (rincian kecil, tanpa mengubah kerangka K5)

- Titik Kuis berbentuk lencana bergerigi (pola "Unit Check" Brilliant); Materi dan Latihan tetap bulat.
- Titik aktif membuka lembar bawah kecil (nama tahap, satu kalimat, tombol "Mulai") alih-alih label melayang. Dua ketukan, tetapi cocok dengan pola Duolingo dan Brilliant dan memberi tempat untuk penjelasan. Opsional (D14).
- Zig-zag horizontal ringan pada titik-titik unit.
- Toast "Kerja bagus hari ini!" sekali sehari saat tahap pertama selesai, di pojok kanan atas.

### U5. Konten yang terasa utuh (menjawab G4)

Tanpa mengklaim materi final, naikkan kedalaman placeholder per unit:
- Materi: 3–4 layar (dari 2), tiap layar satu aturan dan satu contoh.
- Latihan: 4 soal (dari 2), memakai keempat jenis soal yang sudah ada secara bergantian; instruksi memendek di soal akhir (pola "scaffolding menipis").
- Kuis: 6 soal (dari 4).
- Sembilan unit tetap memakai tanda "Isi contoh". Aturan `validateCourse` (konsep sudah diajarkan, jenis soal sudah dilatih) tetap berlaku dan diperluas oleh tesnya.
- Siapa yang menulis isi final dan kapan adalah keputusan Allan (D15). Rancangan saya: tulis draf sederhana yang jelas ditandai, untuk ditinjau penulis konten.

## 4. Perubahan kerangka yang butuh persetujuan

| # | Usulan | Alasan |
|---|---|---|
| K6 | Beranda `/` memuat 4 layar orientasi untuk pengguna baru, dengan nol rute baru; pengguna lama tetap melewati beranda (K1). | G1: tanpa orientasi, peta penuh gembok membingungkan. |
| K7 | Peta: ketuk titik aktif membuka lembar bawah (opsional). | U4; sejajar pola kedua produk. |

## 5. Keputusan yang menunggu

| # | Keputusan | Rekomendasi saya |
|---|---|---|
| D12 | Tokoh pemandu bergambar (Allan). | Belum sekarang; pakai gelembung teks. Tokoh butuh ilustrasi sendiri dan identitas yang tidak menyerupai Duolingo/Brilliant. |
| D13 | Tes penempatan dan loncat unit. | Tunda; alur lurus lebih aman untuk anak. |
| D14 | Lembar bawah di peta (K7). | Ya, tetapi dibuat paling akhir; bisa dibuang tanpa menyentuh yang lain. |
| D15 | Penulis isi final grammar dan jadwalnya. | Allan atau penulis konten; draf saya hanya placeholder. |
| D16 | Target harian dihitung dalam unit (1/2/3), bukan menit. | Unit: Jumble tidak punya timer; menit memaksa pelacakan waktu. |
| D17 | Pola Brilliant "aturan sesudah mencoba" dipakai di sini? | Tidak: aturan Adib "materi dulu" tetap menang. U3 menambahkan rangkuman, bukan menggantikan materi. |

## 6. Urutan pengerjaan (setelah disetujui)

1. U5 konten (data saja; tes `validateCourse` dulu, lalu isi).
2. U3 rangkuman sebelum kuis.
3. U2 gelembung pemandu dan tombol "Kenapa?" / "Bantu aku".
4. U1 orientasi pertama.
5. U4 rincian peta (toast, lencana Kuis, zig-zag; lembar bawah terakhir bila D14 ya).

Tiap langkah diverifikasi di browser pada lebar ponsel dan desktop sebelum lanjut, dengan `npm test`, `npm run build`, dan `npm run lint`. Bar progres tidak berubah. Rencana implementasi per tugas ditulis setelah spec ini disetujui.

## 7. Tidak ditiru dari Brilliant dan Duolingo

Spanduk promo dan label Premium; survei "kenapa kamu pergi" saat keluar; maskot, ilustrasi, logo, nama, dan salinan teks mereka. Yang dipakai hanya urutan layar dan mekanismenya.

## 8. Batas bukti

Pengamatan Brilliant: satu pelajaran Math akun baru dalam bahasa Inggris, aplikasi macOS. Layar penutup pelajaran dan tab Courses/Premium/You tidak teramati. Untuk Duolingo kita memakai riset dokumen yang sudah ada (`reports/Pola Duolingo Brilliant UX anak.md`) dan arahan tata letak Allan, bukan pengamatan aplikasinya langsung.
