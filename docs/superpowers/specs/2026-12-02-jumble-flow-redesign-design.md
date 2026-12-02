# Jumble: rombak flow dan UI/UX (tahap tiga tenses)

Tanggal: 2 Desember 2026
Status: disetujui Adib pada 2 Desember 2026, termasuk revisi 1 dan keputusan D1–D11 sesuai rekomendasi. Rencana: `docs/superpowers/plans/2026-12-02-jumble-flow-redesign.md`.
Revisi 1 (2 Desember 2026, arahan Allan lewat Adib): peta belajar memakai tata letak Duolingo (menu kiri, jalur di tengah, kemajuan di kanan), dan tiap unit tampil sebagai tiga titik berurutan Materi, Latihan, Kuis. Bagian yang berubah: 5, 6, 7.2, 8, 9, 16.
Mockup: https://claude.ai/artifact/WfiWWoCX2D2ut4RSkMt89Q
Riset pendukung: `reports/Pola Duolingo Brilliant UX anak.md` (catatan mentah di `research_notes/`).

## 1. Tujuan

Anak kecil membuka Jumble, langsung tahu harus menekan apa, dan merasa belajarnya seru. Orang dewasa tetap nyaman memakainya.

Kerangka tampilan sekarang sudah bagus. Yang dirombak adalah flow, urutan informasi, dan isi di dalam kerangka itu. CEO (Allan) ingin flow dan gamifikasinya terasa seperti Duolingo atau Brilliant.org; yang ditiru pola dan mekanismenya, bukan aset atau identitas visual mereka.

### Sasaran tahap ini

- Setiap unit berjalan dengan urutan materi, lalu latihan terpandu, lalu kuis.
- Tidak ada soal tentang hal yang belum diajarkan.
- Peta belajar menampilkan tiga tenses: present, past, future. Present bisa dimainkan utuh.
- Paling banyak satu aksi utama per layar.
- XP, streak, dan progress memakai data nyata.
- Konten terpisah dari komponen, sehingga isi bisa diganti tanpa menyentuh UI.

### Bukan sasaran tahap ini

- Tenses atau topik grammar lain.
- Materi grammar final. Semua isi adalah placeholder yang ditandai.
- Liga, papan peringkat, toko, notifikasi.
- Sinkronisasi XP dan streak ke Supabase.
- Desain ulang identitas visual (warna, font, bentuk tombol tetap).

### Yang membuat hasilnya gagal walau "jalan"

- Anak masih harus membaca paragraf untuk tahu tombol mana yang ditekan.
- Ada layar yang membuat anak merasa dihukum (kehabisan hati, "game over", streak hilang dengan pesan menyesal).
- Nada kekanak-kanakan yang membuat anak lebih besar dan orang dewasa merasa ini bukan untuk mereka. Riset NN/g: anak menolak konten yang terasa untuk kelas di bawahnya, dan remaja menjauhi label "Kids".

## 2. Batasan

- Kerangka dipertahankan. Yang saya anggap kerangka:
  - tiga rute: `/` (beranda), `/lessons` (peta belajar), `/play/:id` (sesi belajar);
  - header lengket di atas dan satu kolom isi di tengah;
  - tata letak sesi: bar atas, isi, tombol aksi di bawah, lembar umpan balik dari bawah;
  - token desain di `tailwind.config.js` dan `src/index.css` (warna, Nunito, `.btn`, `.word-block`, `.progress-track`).
- Perubahan kerangka yang saya usulkan ada di bagian 9 dan tidak dikerjakan tanpa persetujuan.
- Tidak ada dependency baru. Tes logika dijalankan dengan `node --test` (Node 26 di mesin ini menjalankan TypeScript langsung), jadi tidak perlu Vitest. Syaratnya: modul yang dites harus murni, mengimpor dengan akhiran `.ts` yang eksplisit, dan tidak mengimpor modul lama yang bergantung pada Vite (`import.meta.env`, impor tanpa akhiran). Tes konten membaca JSON lewat `fs`.
- Progress bar dikerjakan satu per satu dan memakai `.progress-track` / `.progress-fill` yang sudah ada, tanpa gaya baru.

## 3. Temuan audit

Sumber: membaca kode, lalu menjalankan aplikasi pada lebar 375 px dan 1280 px dan memainkan satu pelajaran sampai selesai.

### Flow

| # | Temuan | Bukti |
|---|--------|-------|
| F1 | Kuis muncul tanpa materi. | Dari 184 pelajaran, 5 punya `conceptIntro`. Di tiga tenses: 4 dari 30. |
| F2 | Kebanyakan pelajaran berisi satu soal. | 28 dari 30 pelajaran tenses menampilkan "1/1", lalu "Level Complete!" dan tiga bintang. |
| F3 | Materi yang ada menumpuk di satu layar. | Judul, rumus, penjelasan, tiga contoh, dan pemanasan dalam satu layar gulir; progress menulis "Step 1 of 1". |
| F4 | Materi bisa dilewati tanpa disentuh. | "Start Challenge" aktif sebelum pemanasan dikerjakan. |
| F5 | Tidak ada latihan terpandu. | Jawaban salah pertama langsung mengurangi hati. |
| F6 | Format soal baru muncul tanpa contoh. | "Spot the error" muncul di soal ketiga tanpa pernah diperkenalkan. |
| F7 | Layar selesai mengarahkan ke belakang. | Tombol utamanya "Play again"; lanjut ke pelajaran berikutnya butuh kembali ke daftar dan mencari kartunya. |
| F8 | Beranda adalah halaman pemasaran untuk orang dewasa. | Judul "Master English Grammar Roles with Playful Precision"; sepuluh tautan di lima tempat, semuanya menuju `/lessons`. |

### Peta belajar (`/lessons`)

| # | Temuan | Bukti |
|---|--------|-------|
| P1 | Bagian atas tidak punya fungsi belajar. | Tombol kembali, profil "Guest", hati 5/5 yang tidak bisa ditekan, bahasa, lalu deretan tab A1/A2/B1. |
| P2 | Terlalu banyak cara menyaring. | Tiga lapis filter (level CEFR, 18 kategori, sub-kategori), 23 halaman, dan banner "lompat ke halaman". |
| P3 | Angka progress menakutkan dan berubah-ubah. | "0 of 184 lessons completed"; penyebutnya ikut berubah saat filter diganti. |
| P4 | Kartu pelajaran ramai. | Tiga lencana, tiga bintang kosong, judul berisi jargon ("A1 Present simple forms of 'to be': am/is/are"), deskripsi, strip "1. Concept → 2. Practice" yang statis dan tidak benar untuk 179 pelajaran, tombol. |
| P5 | Kunci bisa dilewati. | Pelajaran pertama di daftar hasil filter selalu terbuka. |
| P6 | Tujuh tombol "Locked" per halaman. | Semuanya bisa ditekan dan hanya memunculkan toast. |

### Sesi belajar (`/play/:id`)

| # | Temuan | Bukti |
|---|--------|-------|
| S1 | Tombol audio membocorkan jawaban. | Di soal susun kata, tombol di samping perintah membacakan kalimat yang benar. |
| S2 | Progress bar maju walau jawaban salah. | Bar mengikuti nomor soal, bukan hasil. |
| S3 | XP tidak nyata. | "0 XP" adalah skor sesi (100 × combo) yang tidak disimpan dan tidak tampil di tempat lain. |
| S4 | Streak belum ada. | Hanya ada sebagai nama kolom di tipe data. |
| S5 | Lembar umpan balik terlalu panjang. | Sampai empat bagian berlabel (ringkasan aturan, alasan, konteks, kesalahan umum) dengan teks 12 px dan dua tombol audio. |
| S6 | Hati menarik perhatian dari soal. | Lencana "+ Refill" berkedip di header; modal isi ulang menampilkan hitung mundur 4 jam. |
| S7 | Ada paywall palsu. | "Upgrade to Pro" langsung memberi hati tak terbatas tanpa bayar. |
| S8 | Tutor AI membuka pengaturan teknis ke anak. | Tombol "Key" untuk API key Groq dan lencana "LLM"; tombolnya bergaya tombol utama, bersaing dengan "Start Challenge". |
| S9 | Header sesi berisi lima hal. | Tutup, judul terpotong, hati, suara, progress, ditambah penghitung "1/3". |

### Tampilan dan kode

| # | Temuan | Bukti |
|---|--------|-------|
| V1 | Empat implementasi progress bar. | Hanya `ProgressBar.tsx` yang memakai `.progress-track`; tiga lainnya ditulis tangan di tempat. |
| V2 | Emoji dipakai sebagai ikon. | 77 emoji di 21 berkas komponen dan 13 lagi di tiap berkas terjemahan, padahal `lucide-react` sudah terpasang. |
| V3 | Gradien, kaca buram, dan bayangan tanpa fungsi. | Teks judul bergradien, latar `bg-jumble` tiga gradien radial, banner bergradien, cincin berputar di belakang modal menang. |
| V4 | Teks belum diterjemahkan. | Beberapa teks beranda ditulis langsung dalam bahasa Inggris. |
| V5 | Belum ada tes otomatis. | Tidak ada test runner di `package.json`. |

## 4. Apa yang dipelajari dari riset

Hanya yang mengubah rancangan. Rincian dan sumber ada di laporan riset.

- **Urutan "materi dulu, baru kuis" bukan cara kerja Duolingo maupun Brilliant.** Duolingo mengajar secara tersirat lewat soal pengenalan; Brilliant bertanya dulu sebelum menjelaskan. Urutan kita dirakit dari pola mereka ditambah bukti "contoh jadi sebelum soal" (efek 0,48, dari matematika sekolah menengah, bukan grammar anak). Artinya flow Jumble akan terasa seperti mereka di peta, umpan balik, dan gamifikasi, tetapi lebih eksplisit di tahap materi.
- **Satu ide per layar, contoh dulu baru aturan.** Prinsip resmi Brilliant: satu ide per bagian, pertanyaan sebelum prosedur, benda konkret sebelum notasi.
- **Ajar, lalu cek.** Brilliant menutup setiap konsep dengan cek keterampilan; salah menambah ulasan, bukan status gagal.
- **Soal yang salah ditanyakan lagi di akhir.** Pola resmi Duolingo.
- **Hati merugikan pemula.** Data Duolingo sendiri: pemula dua kali lebih sering kehabisan hati di tengah pelajaran, dan pada 2025 hati diganti energi. Duolingo for Schools menghapus hati. Belum ada eksperimen tentang hati pada anak SD.
- **Streak bekerja, tapi berisiko untuk anak.** Uji A/B Duolingo menunjukkan streak menaikkan retensi. Pedoman EU DSA Pasal 28 (Juli 2025) menyarankan streak dan notifikasi dimatikan secara default untuk anak; teksnya menyebut streak komunikasi, penerapannya ke streak belajar adalah tafsiran. Kode Anak ICO Inggris meminta pilihan lanjut/berhenti yang netral dan jeda tanpa kehilangan progress.
- **Hadiah bisa menurunkan minat anak.** Meta-analisis Deci dkk.: hadiah karena sekadar ikut serta menurunkan motivasi intrinsik anak lebih besar daripada mahasiswa. Jadi XP diberikan untuk jawaban benar dan unit selesai, bukan untuk sekadar membuka layar.
- **Umpan balik dengan alasan lebih baik daripada benar/salah saja** (efek 0,49 lawan 0,05), tapi alasannya harus langsung dan pendek.
- **Target sentuh anak harus lebih besar dari batas platform.** Anak 7–10 tahun meleset sekitar 30% pada target 6,4 mm. Jarak 10 px antara target dan tepi layar hampir menggandakan salah tekan. Angka piksel di bagian 7 adalah konversi kami, bukan angka dari studi.
- **Seret-lepas sulit.** WCAG 2.2 mewajibkan alternatif satu ketukan; NN/g menemukan menyeret sulit di layar sentuh dan sulit dengan mouse untuk anak di bawah 9 tahun.
- **Anak melewati instruksi panjang dan menghindari menggulir.** Tidak ada angka "kata per layar" yang berbasis riset; batas di bagian 7 adalah aturan kami.
- **Yang tidak terdokumentasi.** Isi bar atas di dalam pelajaran, gaya node terkunci, dan batas percobaan di Duolingo dan Brilliant tidak bisa diverifikasi. Bagian itu di rancangan ini adalah keputusan kami sendiri.

## 5. Pendekatan

Tiga cara menaruh "materi → latihan → kuis" di peta belajar.

**A. Satu kotak, satu unit, satu sesi.** Menekan kotak menjalankan materi, latihan, dan kuis berurutan. Progress disimpan di tiap batas tahap, jadi anak bisa berhenti dan melanjutkan.
- Untung: peta hanya berisi sedikit kotak; urutan dijamin oleh kode, bukan oleh kunci yang harus dijelaskan; sama dengan model "konsep lalu cek" Brilliant.
- Rugi: satu sesi 3–6 menit, agak panjang untuk anak kecil. Diatasi dengan penyimpanan per tahap.

**B. Tiga kotak per unit (Materi, Latihan, Kuis).** Tiap tahap adalah kotak sendiri yang terkunci berurutan.
- Untung: sesi 1–2 menit, progress lebih sering terlihat.
- Rugi: jumlah kotak tiga kali lipat (27 untuk sembilan unit), lebih banyak gembok, dan anak bisa mengulang kuis tanpa melihat materinya lagi.

**C. Pertahankan daftar kartu sekarang, tambahkan materi ke tiap pelajaran.**
- Rugi: tidak memperbaiki P1–P6, dan 28 pelajaran berisi satu soal tetap ada. Tidak memenuhi tujuan.

Awalnya dipilih A. Setelah revisi 1 dipakai gabungan A dan B:

- Tampilan dari B: tiap unit punya tiga titik di jalur (Materi, Latihan, Kuis), seperti jalur Duolingo. Urutan "materi dulu" jadi terlihat di peta, bukan hanya dijamin oleh kode.
- Perilaku dari A: setelah satu tahap selesai, sesi langsung lanjut ke tahap berikutnya tanpa kembali ke peta. Anak yang menekan X kembali ke peta dan titik berikutnya sudah aktif.
- Kerugian B yang diterima: 27 titik untuk sembilan unit. Diringankan dengan banner per unit, sehingga yang terlihat sekaligus hanya satu atau dua unit.
- Titik yang sudah selesai bisa diulang. Kuis baru terbuka setelah Materi dan Latihan unit itu selesai, jadi mengulang kuis tetap tidak melanggar "materi dulu".

## 6. Flow baru

Dari membuka aplikasi sampai selesai satu unit, untuk pengguna baru:

1. **Beranda.** Logo, satu kalimat, satu tombol "Mulai".
2. **Peta belajar.** Jalur berisi unit Present, Past, Future. Tiap unit punya tiga titik: Materi, Latihan, Kuis. Hanya satu titik yang aktif dan berlabel "Mulai": Materi di Present 1. Latihan dan Kuis terkunci sampai tahap sebelumnya selesai.
3. **Materi.** 2–4 layar. Tiap layar satu aturan dan satu contoh. Tombol "Lanjut".
4. **Latihan.** 2–3 soal dengan petunjuk terlihat. Salah boleh dicoba lagi, tidak ada hukuman.
5. **Jeda sebelum kuis.** "Waktunya kuis! 5 soal." Tombol "Mulai kuis". Ini juga titik simpan.
6. **Kuis.** 4–6 soal tanpa petunjuk. Benar memberi XP. Salah ditanyakan lagi sekali di akhir.
7. **Selesai.** Bintang, XP, streak. Tombol "Lanjut" kembali ke peta; titik Materi unit berikutnya sekarang yang aktif.

Pengguna yang kembali: beranda dilewati (usulan K1 di bagian 9), peta terbuka dengan kotak aktif tergulir ke tengah layar, tombolnya bertulis "Lanjut" jika unit sudah dimulai.

Keluar di tengah sesi (tombol X): langsung kembali ke peta tanpa dialog. Tahap yang sudah selesai tersimpan; tahap yang sedang berjalan diulang dari awal.

## 7. Layar

Sketsa pada lebar ponsel. Ikon memakai `lucide-react`, bukan emoji.

### 7.1 Beranda `/`

```
┌──────────────────────────────┐
│ Jumble                 (A)   │
│                              │
│          [logo]              │
│   Belajar grammar bahasa     │
│   Inggris sambil bermain.    │
│                              │
│ [          MULAI           ] │
└──────────────────────────────┘
```

Aksi utama: "Mulai" → `/lessons`.

### 7.2 Peta belajar `/lessons`

Revisi 1: tata letak mengikuti Duolingo atas arahan Allan. Menu di kiri, jalur belajar di tengah, kemajuan di kanan. Di ponsel menu pindah ke bawah dan kemajuan ke atas.

Desktop:

```
┌───────────┬───────────────────────────┬───────────────┐
│ Jumble    │ ┌ PRESENT, UNIT 1 ── ★★☆ ┐│ api 3  XP 120 │
│           │ │ am, is, are            ││               │
│ [BELAJAR] │ └────────────────────────┘│ Hari ini      │
│  PROFIL   │        (✓) Materi         │ ▓▓░░░░   1/3  │
│           │          (✓) Latihan      │               │
│           │        (✓) Kuis           │ Kemajuan      │
│           │ ┌ PRESENT, UNIT 2 ───────┐│ Present  1/3  │
│           │ │ I play, she plays      ││ ▓▓░░░░        │
│           │ └────────────────────────┘│ Past     0/3  │
│           │         [MULAI]           │ ░░░░░░        │
│           │       (buku) Materi       │ Future   0/3  │
│           │   (gembok) Latihan        │ ░░░░░░        │
│           │       (gembok) Kuis       │               │
└───────────┴───────────────────────────┴───────────────┘
```

Ponsel:

```
┌──────────────────────────────┐
│ Jumble         api 3  XP 120 │
│ Hari ini  ▓▓▓░░░░░░  1/3     │
├──────────────────────────────┤
│ ┌ PRESENT, UNIT 2 ─────────┐ │
│ │ I play, she plays        │ │
│ └──────────────────────────┘ │
│           [MULAI]            │
│         (buku) Materi        │
│     (gembok) Latihan         │
│         (gembok) Kuis        │
├──────────────────────────────┤
│  [BELAJAR]          PROFIL   │
└──────────────────────────────┘
```

- Tiap unit adalah satu banner dan tiga titik: Materi, Latihan, Kuis. Titik pertama selalu Materi. Latihan terbuka setelah Materi selesai, Kuis setelah Latihan selesai.
- Tiga status titik: selesai (emas, centang, bisa diketuk untuk mengulang), aktif (hijau, berlabel "Mulai" atau "Lanjut"), terkunci (abu, gembok). Selalu tepat satu titik aktif, kecuali semua unit yang tersedia sudah selesai.
- Tiap titik punya label teks di bawahnya. Duolingo tidak memberi label; untuk anak yang baru belajar membaca, label lebih jelas daripada ikon saja.
- Banner unit yang sudah selesai menampilkan bintangnya. Banner unit yang belum terbuka berwarna abu dengan gembok.
- Menu berisi Belajar dan Profil saja (keputusan D11). Profil membuka modal di 7.4.
- Panel kanan di desktop: streak, XP, kartu "Hari ini", dan kartu "Kemajuan" berisi progress per tense. Di ponsel: streak, XP, dan "Hari ini" ada di bar atas; progress per tense tampil sebagai baris judul di awal tiap tense pada jalur.
- Yang ditiru tata letak dan mekanismenya. Nama, logo, maskot, ilustrasi, dan nama fitur Duolingo tidak dipakai. Tema tetap terang seperti Jumble sekarang.
- Status "segera": unit yang sudah terdaftar di `course.json` tetapi belum punya isi. Bannernya redup bertulis "Segera" dan titiknya tidak tampil. Dipakai selama pembangunan (Past dan Future sebelum direplikasi) dan nanti untuk tense baru.
- Di akhir tahap ini kesembilan unit bisa dimainkan dengan isi placeholder (keputusan D2).
- Titik terkunci bukan tombol dan tidak memunculkan toast. Pembaca layar mendapat teks "Terkunci. Selesaikan tahap sebelumnya."
- Urutan lurus: Present 1 → 2 → 3 → Past 1 → … → Future 3. (Keputusan saya; lihat bagian 11.)
- Jumlah unit datang dari data. Tahap ini: tiga unit per tense, masing-masing tiga titik (keputusan terbuka D2).

### 7.3 Sesi `/play/:unitId`

Bar atas sesi untuk semua tahap: tombol X dan satu progress bar. Tidak ada judul, hati, level, atau penghitung.

**Materi**

```
┌──────────────────────────────┐
│ X   ▓▓░░░░░░░░░░░░           │
│                              │
│        I  →  am              │ ← satu aturan
│                              │
│  ┌───┐ ┌────┐ ┌───────────┐  │
│  │ I │ │ am │ │ a student │  │ ← contoh sebagai ubin kata,
│  └───┘ └────┘ └───────────┘  │   kata kunci diberi warna
│          (dengar)            │
│   Saya seorang murid.        │ ← arti, satu baris
│                              │
│ [          LANJUT          ] │
└──────────────────────────────┘
```

- Visualnya adalah ubin kata milik Jumble sendiri, jadi tidak butuh aset baru. Data menyediakan tempat untuk gambar (`image`) bila konten final memakainya.
- "Dengar" adalah tombol ikon sekunder. Selama audio diputar, seluruh contoh disorot. Sorotan per kata tidak dibuat: audio memakai suara bawaan peramban, yang penanda batas katanya tidak bisa diandalkan.

**Latihan**

```
┌──────────────────────────────┐
│ X   ▓▓▓▓▓░░░░░░░░░           │
│ Ingat:  I → am               │ ← petunjuk tetap terlihat
│                              │
│   I ___ happy.               │
│                              │
│ [    am    ]                 │
│ [    is    ]                 │
│ [    are   ]                 │
│                              │
│ [          PERIKSA         ] │
└──────────────────────────────┘
```

- Salah pertama: lembar bawah "Hampir. Coba lagi." dengan petunjuk; soal yang sama dicoba lagi.
- Salah kedua: jawaban benar disorot dengan satu kalimat alasan, lalu "Lanjut".
- Tidak ada XP, bintang, atau hukuman di latihan.
- Tiap jenis soal yang akan muncul di kuis harus muncul di latihan dulu.

**Jeda sebelum kuis**

Satu kalimat ("Waktunya kuis! 5 soal.") dan satu tombol "Mulai kuis".

**Kuis**

Tata letak sama dengan latihan, tanpa baris "Ingat". Lembar umpan balik:

```
│ ✓  Benar!            +10 XP  │      │ ✕  Belum tepat.              │
│ [          LANJUT          ] │      │ Jawaban: I am happy.         │
                                      │ "I" selalu pakai "am".       │
                                      │ [          LANJUT          ] │
```

- Benar: lembar hijau, bunyi pendek, "+10 XP". Tanpa konfeti.
- Salah: jawaban benar dan satu kalimat alasan. Soal masuk antrean dan ditanyakan lagi sekali di akhir.
- Progress bar hanya maju saat sebuah soal tuntas (benar, atau sudah dicoba dua kali). Sesi selalu berakhir di 100%.

**Selesai**

```
┌──────────────────────────────┐
│        Unit selesai!         │
│          ★ ★ ☆               │
│          +70 XP              │
│      Streak 3 hari           │
│                              │
│ [          LANJUT          ] │
└──────────────────────────────┘
```

Konfeti hanya di layar ini. "Main lagi" tidak ada di sini; mengulang dilakukan dari peta.

### 7.4 Profil (modal yang sudah ada)

Nama, total XP, streak sekarang dan terbaik, bahasa, suara hidup/mati, masuk dengan Google. Pengalih bahasa dan tombol suara pindah ke sini dari header.

### 7.5 Aturan ukuran dan teks

Angka piksel adalah aturan kami, diturunkan dari riset di bagian 4.

- Tombol utama: tinggi minimal 56 px, lebar penuh, selalu terlihat tanpa menggulir.
- Pilihan jawaban dan ubin kata: tinggi minimal 56 px, jarak antar-target minimal 12 px, jarak dari tepi layar minimal 16 px.
- Susun kata: ketuk untuk menaruh adalah cara utama; menyeret tetap bisa tapi tidak diwajibkan.
- Ketukan diabaikan selama 300 ms setelah layar berganti, untuk menahan ketukan "tertinggal".
- Layar sesi tidak menggulir pada 375 × 667 px.
- Layar materi: judul paling banyak 8 kata, satu contoh, satu baris arti atau catatan (paling banyak 12 kata).
- Perintah soal: satu baris. Teks konten minimal 18 px; tidak ada teks di bawah 14 px.
- Pilihan ganda: 2–4 pilihan; unit awal memakai 3.
- Audio tidak pernah membacakan jawaban sebelum soal dijawab.
- Hasil benar/salah tidak hanya dibedakan dengan warna (ikon dan teks ikut).

## 8. Bagian atas peta belajar: tiga opsi

Revisi 1: arahan Allan untuk memakai tata letak Duolingo sudah menjawab keputusan ini. Isi Opsi A dipakai (streak, XP, target harian), tetapi letaknya di panel kanan pada desktop dan di bar atas pada ponsel. Avatar pindah ke menu "Profil". Opsi B dan C tidak dipakai; uraiannya dibiarkan di bawah sebagai catatan.

Yang saya maksud "bagian atas": header lengket dan banner progress di `/lessons`. Koreksi jika yang dimaksud bagian lain.

**Opsi A — Status belajar (rekomendasi)**

```
│ Jumble    api 3   XP 120 (A) │
│ Hari ini  ▓▓▓░░░░░░  1/3     │
```

Streak, total XP, avatar profil, dan progress hari ini (tahap selesai hari ini, target 3 = satu unit).
- Untung: paling dekat dengan rasa Duolingo yang diminta Allan; XP dan streak akhirnya nyata dan terlihat; bar harian memberi alasan menyelesaikan "satu langkah lagi".
- Rugi: pekerjaan paling banyak (logika streak, XP, target harian); tiga angka untuk dipahami anak kecil; streak punya risiko regulasi anak (bagian 4).

**Opsi B — Satu ajakan**

```
│ Jumble                   (A) │
│ Lanjut: Present 2  [LANJUT]  │
```

- Untung: paling jelas "tekan ini".
- Rugi: menggandakan tombol kotak aktif di peta, jadi ada dua tombol utama menuju tempat yang sama; gamifikasi hanya terlihat di layar selesai.

**Opsi C — Dihapus**

```
│ Jumble                   (A) │
```

- Untung: paling bersih dan paling sedikit pekerjaan. XP dan streak tetap ada di layar selesai dan profil.
- Rugi: peta terasa statis; keinginan Allan soal gamifikasi paling lemah terpenuhi.

Rekomendasi: A, dibangun bertahap. Angka streak dan XP dulu, bar "Hari ini" paling akhir sebagai progress bar ketiga. Jika ingin risiko lebih kecil, mulai dari C lalu naik ke A; lapisan datanya sama.

## 9. Perubahan kerangka yang butuh persetujuan

| # | Usulan | Alasan |
|---|--------|--------|
| K1 | Pengguna yang sudah punya progress melewati beranda dan langsung ke `/lessons`. | Beranda tidak memberi apa-apa bagi yang sudah mulai; satu ketukan lebih sedikit setiap hari. |
| K2 | Navigasi beranda (Features, Curriculum, Exam Prep) dan dua bagian pemasaran di bawahnya (fitur, kurikulum) dihapus. | Tautannya menuju isi yang ditulis untuk orang dewasa, dan semuanya berujung ke halaman yang sama (F8). |
| K3 | Header peta kehilangan baris kedua (tab level CEFR) dan tombol kembali. | Dengan tiga tenses tidak ada yang perlu disaring; tombol kembali menuju beranda yang tidak lagi berguna. |
| K4 | Header sesi disederhanakan menjadi X dan progress bar. | Lihat S9. Tata letaknya tetap. |
| K5 | Peta belajar di desktop menjadi tiga kolom: menu kiri (Belajar, Profil), jalur di tengah, panel kemajuan di kanan. Di ponsel menu menjadi bar bawah. | Arahan Allan (revisi 1): tata letak harus seperti Duolingo. Ini mengubah kerangka `/lessons` yang tadinya satu kolom dengan header lengket. Layar sesi dan beranda tidak ikut berubah. |

Rute tidak bertambah. `/play/:id` memuat sesi baru bila `id` adalah unit di konten baru. Untuk `id` lain, pengguna diarahkan ke `/lessons` (bagian dari keputusan D5).

## 10. Yang dihapus dari tiap layar

| Layar | Dihapus | Tetap |
|-------|---------|-------|
| Beranda | Navigasi jangkar, menu ponsel, subjudul panjang, tiga pil fitur, bagian fitur, kisi level, tombol "Explore Full Syllabus", teks footer pemasaran, cahaya latar, maskot melayang, teks bergradien | Logo, satu kalimat, tombol "Mulai", avatar profil |
| Peta | Tombol kembali, tab CEFR, filter kategori dan sub-kategori, banner "Course progress", banner lompat halaman, pagination, lencana nomor/level/kategori, strip "Concept → Practice", label "Active", deskripsi kartu, toast terkunci, lencana "Curriculum theme", penghitung hati | Header, bagian per tense, kotak unit, bintang pada kotak selesai, avatar profil |
| Materi | Rumus monospace, paragraf penjelasan, daftar tiga contoh sekaligus, kartu pemanasan, tombol "Ask Groq AI", tombol "Prev", hati, lencana level, label "Step x of y", cahaya latar | Satu aturan, satu contoh, audio, "Lanjut" |
| Soal | Chip XP, judul pelajaran, lencana level, tombol hati dan "Refill", tombol suara (pindah ke profil), penghitung "1/3", label jenis soal, huruf A/B/C/D, tombol audio yang membacakan jawaban | X, progress bar, perintah, pilihan, "Periksa" |
| Umpan balik | Subjudul, "Rule summary", "Example context", "Common pitfall", tombol audio kedua, emoji | Benar/salah, jawaban benar, satu kalimat alasan, XP, "Lanjut" |
| Selesai | Piala emoji, cincin berputar, kotak "Your score", "Play again" | Bintang, XP, streak, "Lanjut" |
| Modal | Modal kehabisan hati, "Upgrade to Pro", modal game over | Modal profil |

Kolom "Dihapus" berlaku untuk layar di flow baru. Sesi baru dibangun sebagai komponen baru yang memakai ulang bagian murni yang ada (pemeriksa jawaban, penghitung bintang, suara, konfeti, ubin kata). Pemain lama (`JumbleLevel` dan komponen di sekitarnya), 184 pelajaran lama, tutor AI, dan sistem hati tidak diubah dan tidak dihapus dari kode, tetapi tidak lagi bisa dicapai dari layar mana pun (keputusan D3, D4, D5). Kriteria poles (tanpa emoji, tanpa gradien, ukuran teks) berlaku untuk layar yang bisa dicapai, bukan untuk kode lama itu.

## 11. Aturan gamifikasi

Semua angka ada di satu berkas konfigurasi supaya mudah diubah.

**XP**
- Kuis, benar pada percobaan pertama: 10 XP.
- Kuis, benar saat ditanyakan lagi: 5 XP.
- Unit selesai: bonus 20 XP.
- Materi dan latihan: 0 XP.
- Mengulang unit yang sudah selesai: hanya bonus selesai 5 XP.
- Tidak ada pengali combo.
- XP disimpan saat kuis selesai. "+10 XP" di lembar umpan balik adalah hitungan sesi berjalan; keluar di tengah kuis tidak menyimpan apa pun, jadi XP tidak bisa dikumpulkan dengan keluar-masuk.

**Bintang**
- Dari jumlah soal kuis yang salah pada percobaan pertama, memakai `calculateStars` yang ada.
- Menyelesaikan kuis memberi minimal 1 bintang. Ini mengubah perilaku sekarang, yang bisa memberi 0 bintang dan membiarkan unit berikutnya terkunci.

**Kunci**
- Unit berikutnya terbuka saat kuis unit ini selesai. Tidak ada syarat nilai, jadi tidak ada jalan buntu.

**Streak**
- Naik 1 pada tahap pertama yang selesai di hari kalender itu (jam perangkat). Tahap dari unit yang diulang ikut dihitung, untuk streak maupun target harian.
- Lewat satu hari: kembali ke 0 tanpa layar atau pesan kehilangan. Streak terbaik tetap tersimpan.
- Tidak ada pembeku, perbaikan, atau notifikasi.

**Target harian** (hanya jika Opsi A)
- 3 tahap per hari, yaitu satu unit. Bar menunjukkan tahap yang selesai hari ini.

**Perayaan**
- Jawaban benar: lembar hijau, bunyi pendek, "+10 XP".
- Tiga dan lima benar berturut-turut: satu baris teks di lembar ("3 benar berturut-turut!").
- Unit selesai: konfeti dan bunyi menang.
- Semua gerak mengikuti `prefers-reduced-motion`.

**Hati**
- Tidak dipakai di flow baru (keputusan D3).

## 12. Konten dan data

Konten dipisah dari komponen sebagai berkas JSON.

```
src/content/
  course.json            daftar tense dan urutan unitnya
  units/present-1.json   satu unit: learn[], practice[], quiz[]
  units/present-2.json
  ...
  schema.ts              tipe dan validateCourse()
  index.ts               pemuat
```

Bentuk satu unit:

```json
{
  "id": "present-1",
  "tense": "present",
  "placeholder": true,
  "title": { "id": "Present 1", "en": "Present 1" },
  "learn": [
    {
      "concept": "be-i-am",
      "rule": { "id": "I → am", "en": "I → am" },
      "example": { "words": ["I", "am", "a student"], "highlight": [1] },
      "meaning": { "id": "Saya seorang murid." }
    }
  ],
  "practice": [
    { "type": "fill_in_blank", "concepts": ["be-i-am"], "hint": { "id": "I → am" }, "...": "bidang soal yang sudah ada" }
  ],
  "quiz": [
    { "type": "fill_in_blank", "concepts": ["be-i-am"], "...": "bidang soal yang sudah ada" }
  ]
}
```

- Soal memakai bentuk `Question` yang sudah ada, ditambah `concepts` dan, untuk latihan, `hint`. Empat jenis soal yang ada dipakai ulang beserta komponennya.
- Menambah tense: satu entri di `course.json` dan berkas unitnya. UI tidak disentuh.
- `placeholder: true` menampilkan label kecil "Isi contoh" di sesi sampai konten final masuk.
- Isi placeholder Present berangkat dari tiga modul yang sudah ada di repo (`a1-present-be`, `a1-present-simple`, `a1-present-continuous`), tetapi sebagian besar harus ditulis baru: ketiganya hanya berisi 7 soal dan satu layar materi masing-masing. Past punya satu modul dengan materi; Future tidak punya sama sekali.
- Ukuran placeholder per unit: 2 layar materi, 2 soal latihan, 4 soal kuis. Untuk sembilan unit itu sekitar 72 butir dalam dua bahasa, ditulis sebagai kalimat sederhana dan ditandai placeholder. Ini bukan materi final.
- Tiga modul sumber tetap ada sebagai pelajaran lama; tidak dihapus atau dialihkan.

**Aturan yang dijaga oleh tes** (`validateCourse`):
1. Setiap unit punya minimal satu layar materi, satu soal latihan, satu soal kuis.
2. Setiap `concepts` pada soal sudah diperkenalkan oleh layar materi di unit yang sama atau unit sebelumnya.
3. Setiap jenis soal di kuis sudah muncul di latihan unit yang sama atau unit sebelumnya.
4. Semua `id` unik.

Aturan 2 dan 3 adalah jaminan "tidak ada kuis sebelum materinya" dalam bentuk yang bisa diperiksa mesin.

**Penyimpanan** (localStorage; aplikasi berjalan dalam mode demo tanpa Supabase):
- Bintang per unit: kunci yang ada, `jumble_completed_lessons`, dengan `id` unit.
- Tahap yang sudah dicapai per unit: kunci baru.
- XP, streak, dan hitungan harian: kunci baru.
- Progress lama (dengan `id` pelajaran lama) diabaikan: tidak dihitung di profil dan tidak dimigrasikan. "Sudah punya progress" pada K1 berarti punya progress di unit baru. Ini mengandaikan belum ada pengguna nyata (pertanyaan D10).

## 13. Urutan progress bar

Satu per satu; yang berikut baru dimulai setelah yang sebelumnya diverifikasi di browser dengan data nyata. Verifikasi dilakukan pelaksana (tangkapan layar pada lebar ponsel dan desktop, sebelum dan sesudah data berubah) dan dilaporkan; pengerjaan tidak berhenti menunggu persetujuan di tiap bar kecuali Anda memintanya.

1. **Progress sesi** (bar atas di `/play`). Komponen `ProgressBar` yang ada, datanya diganti menjadi langkah tuntas dibagi total langkah unit.
2. **Progress per tense** di peta. Unit selesai dibagi jumlah unit tense itu.
3. **Target harian** di bar atas peta (hanya jika Opsi A).

Tiga progress bar tulisan tangan yang lama (V1) tidak lagi tampil di layar mana pun; kodenya ikut tertinggal bersama pemain lama dan halaman daftar lama.

## 14. Urutan pengerjaan

Rincian langkah ada di rencana (fase berikutnya). Garis besarnya:

1. Lapisan konten dan `validateCourse` dengan tes.
2. Peta belajar tiga tenses dengan kotak placeholder.
3. Flow lengkap Present 1: materi, latihan, kuis, selesai.
4. Progress bar pertama (sesi), lalu kedua (per tense).
5. XP, bintang, streak dengan tes; bar atas sesuai opsi yang dipilih.
6. Present 2 dan 3, lalu Past dan Future dengan pola yang sama.
7. Beranda.
8. Poles visual dan teks; verifikasi akhir.

## 15. Diserahkan ke pelaksana

- Nama komponen, pembagian berkas, dan bentuk reducer sesi.
- Nama kunci localStorage baru.
- Animasi pergantian layar (pendek, mengikuti `prefers-reduced-motion`).
- Ikon lucide mana yang menggantikan tiap emoji.
- Kata-kata persis teks antarmuka (ditinjau dengan humanizer di fase poles).

## 16. Keputusan yang menunggu

Untuk Anda:

| # | Keputusan | Rekomendasi saya |
|---|-----------|------------------|
| D1 | Fungsi bagian atas peta: Opsi A, B, atau C (bagian 8). | Terjawab oleh revisi 1: isi Opsi A, diletakkan di panel kanan (desktop) dan bar atas (ponsel). Tinggal dikonfirmasi. |
| D2 | Jumlah kotak per tense, dan apakah Past dan Future ikut bisa dimainkan di tahap ini. | 3 per tense (9 kotak), semuanya bisa dimainkan dengan placeholder di akhir tahap. Dengan 1 kotak per tense, progress per tense tidak punya arti. Pilihan lebih murah: Present bisa dimainkan, Past dan Future tampil sebagai "Segera". |
| D6 | Bahasa antarmuka default. Sekarang Inggris. | Indonesia, dengan pilihan Inggris di profil. Anak membaca perintah dalam bahasa ibunya; kalimat contoh tetap Inggris. |
| D7 | Perubahan kerangka K1–K5 (bagian 9). K5 datang dari arahan Allan di revisi 1. | Setuju semua |
| D8 | Isi `.progress-fill` sekarang bergradien dan berkilau. Anda minta CSS ini dipakai ulang, tapi fase poles meminta gradien dibuang. | Pakai apa adanya sekarang; ratakan menjadi warna polos di fase poles dengan mengubah aturan yang ada, bukan menulis gaya baru. |

Untuk Anda atau Allan:

| # | Keputusan | Rekomendasi saya |
|---|-----------|------------------|
| D3 | Hati tidak dipakai di flow baru. | Setuju. Hati menghukum pemula menurut data Duolingo sendiri, dan flow tanpa hati tidak punya jalan buntu. Kodenya tetap ada bila ingin dihidupkan lagi. |
| D4 | Tutor AI disembunyikan dari flow baru. | Setuju untuk tahap ini. Tombolnya membuka pengaturan API key ke anak, dan obrolan AI untuk anak perlu dicek terhadap aturan perlindungan anak (PP 17/2025) sebelum ditampilkan lagi. |
| D5 | 184 pelajaran lama tidak tampil di peta dan tidak bisa dibuka, termasuk lewat URL langsung. Data dan kodenya tetap. | Setuju. Ruang lingkup tahap ini hanya tiga tenses, dan pemain lama masih memuat hati, paywall palsu, dan tutor AI. |
| D9 | Streak aktif secara default. | Setuju dengan bentuk yang lunak di bagian 11 (tanpa notifikasi, tanpa pesan kehilangan). Perlu tahu apakah Jumble menargetkan anak di bawah 13 tahun secara resmi, karena itu menentukan seberapa hati-hati mekanisme ini harus dibuat. |
| D10 | Apakah sudah ada pengguna nyata yang punya progress tersimpan? | Saya mengandaikan belum. Jika sudah, perlu aturan migrasi sebelum eksekusi. |
| D11 | Isi menu kiri. Duolingo punya Learn, Leaderboards, Quests, Shop, Profile, More. | Belajar dan Profil saja. Papan peringkat, misi, dan toko butuh akun dan server yang belum ada, dan di luar ruang lingkup tiga tenses. Menu tanpa fungsi melanggar aturan "tiap elemen punya fungsi". Target harian, yang paling dekat dengan Quests, sudah ada di panel kanan. |

### Keputusan yang saya ambil sendiri

Periksa saat membaca; semuanya bisa diubah.

- Urutan unit lurus dari Present 1 sampai Future 3; tidak ada pintu masuk terpisah per tense.
- Menyelesaikan kuis selalu membuka unit berikutnya dan memberi minimal 1 bintang.
- Angka XP di bagian 11, dan XP baru disimpan saat kuis selesai.
- Keluar dari sesi tidak memunculkan dialog konfirmasi.
- Unit yang diulang ikut dihitung untuk streak dan target harian.
- Seluruh contoh disorot saat audio diputar, bukan per kata.
- Pemain lama tidak disentuh; sesi baru dibangun sebagai komponen baru.
- Tes memakai `node --test`, tanpa dependency baru.
- Tiap progress bar saya verifikasi sendiri dengan tangkapan layar, tanpa berhenti menunggu persetujuan.
- Aturan ukuran dan teks di bagian 7.5.

## 17. Masalah di luar ruang lingkup (dicatat, tidak dikerjakan)

- Skema Supabase memakai UUID untuk `lesson_id`, sedangkan `id` pelajaran di kode berupa teks. Sinkronisasi progress ke Supabase tidak akan berjalan tanpa perbaikan skema.
- "Upgrade to Pro" memberi status Pro gratis lewat localStorage.
- API key Groq disimpan di localStorage dan diminta dari pengguna.
- Masuk dengan Google dan pengumpulan data anak di bawah 13 tahun perlu ditinjau terhadap PP 17/2025. Riset kami belum membuka teks aslinya.
- 179 pelajaran lama tidak punya materi pembuka.
