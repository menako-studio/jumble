# Jumble: revisi 3, dari sampel ke aplikasi siap QA

Tanggal: 4 Desember 2026
Status: **usulan, menunggu persetujuan Adib.** Belum ada kode yang diubah untuk revisi ini.
Menambah: revisi 1 (`2026-12-02-jumble-flow-redesign-design.md`) dan revisi 2 (`2026-12-04-jumble-flow-redesign-revisi-2.md`).
Bukti: `reports/Pengamatan langsung aplikasi Brilliant.md` bagian 7, tiga tangkapan layar dari Adib, dan kode di `feat/flow-redesign`.

## 1. Masalah yang dilaporkan

Adib: di layar sambutan dan di awal pelajaran, "tombolnya tidak bisa dipencet"; tidak jelas apakah layar itu materi atau kuis; seluruh aplikasi masih terasa sampel. Allan akan memeriksa tiap detail saat QA.

Penyebab yang saya temukan di kode:

| # | Temuan | Tempat |
|---|---|---|
| T1 | Kotak kata "I / am / happy" memakai gaya yang sama dengan ubin jawaban kuis (tepi bawah tebal), padahal hanya teks. Terlihat seperti tombol rusak. | `Onboarding.tsx` layar sambutan, `LearnScreen.tsx` |
| T2 | Layar materi dan layar soal memakai tata letak, header, dan tombol hijau yang sama. Tidak ada tanda "ini untuk dibaca". | `LearnSession.tsx` |
| T3 | Tahap Materi adalah 3–4 layar baca berturut-turut. Anak tidak melakukan apa pun sampai Latihan. | `session.ts` |
| T4 | Label "Isi contoh / Sample content" tampil di tiap layar materi; judul unit "Present 1"; arti kalimat hanya ada dalam bahasa Indonesia walau antarmuka Inggris. | `units/*.json`, `course.json` |
| T5 | Layar sambutan hanya tiga kotak diam dan satu kalimat. | `Onboarding.tsx` |

Brilliant menyelesaikan hal yang sama begini (teramati): paling banyak satu kartu baca lalu langsung mencoba; layar baca memakai tombol gelap, alur menjawab memakai hijau; isi yang hanya dibaca digambar datar; kuis punya wajah sendiri (titik, tanpa pemandu).

## 2. Perubahan aturan kerja

Aturan lama "tidak menulis isi grammar final" **dicabut oleh Adib** untuk revisi ini: yang dibangun adalah isi asli. Aturan lain tetap: materi dulu, lalu latihan, lalu kuis; tidak menguji yang belum diajarkan; bar progres memakai `.progress-track`; tanpa dependency baru; hanya pola, bukan aset atau identitas Duolingo/Brilliant.

## 3. Pendekatan untuk tahap Materi

| Pilihan | Isi | Untung | Rugi |
|---|---|---|---|
| A. Rias ulang saja | Tetap 3–4 layar baca, hanya gayanya dibedakan | Paling murah | Anak tetap pasif; masih terasa slide |
| **B. Ajar lalu coba (pilihan saya)** | Tiap aturan = satu kartu baca, langsung disusul satu "Coba" tanpa nilai | Mengikuti Brilliant tanpa melanggar "materi dulu"; tiap layar jelas fungsinya | Menambah satu jenis langkah di sesi dan isi yang lebih banyak |
| C. Coba dulu, aturan belakangan | Persis Brilliant | Paling mirip | Melanggar aturan Adib "materi dulu" |

Saya memilih B.

## 4. Rancangan

### R1. Tiga wajah layar yang berbeda

| | Materi (baca) | Coba dan Latihan (dibimbing) | Kuis (sendiri) |
|---|---|---|---|
| Label di header | "Materi" dengan ikon buku | "Latihan" dengan ikon pensil | "Kuis" dengan ikon piala |
| Progres | bar | bar | satu ruas per soal (tetap `.progress-track`) |
| Isi | kartu putih: aturan, contoh datar, arti | soal + baris "Ingat" | soal saja, perintah tebal |
| Tombol utama | gelap netral "Lanjut" | hijau "Periksa" | hijau "Periksa" |
| Bantuan | "Dengar" | "Bantu aku", "Kenapa?" | tidak ada |

Kalimat contoh di layar baca ditulis sebagai teks biasa berukuran besar; kata kuncinya diberi warna dan garis bawah, bukan kotak bertepi. Gaya ubin hanya dipakai untuk benda yang memang bisa ditekan. Ini berlaku juga di layar sambutan.

Saat "Periksa" masih mati, di bawahnya ada satu baris kecil "Pilih jawaban dulu" supaya tombol mati tidak terbaca sebagai rusak.

### R2. Tahap Materi: ajar lalu coba

Urutan satu unit:

1. **Kartu pembuka unit**: judul unit, satu kalimat tujuan ("Hari ini: am, is, are."), tombol gelap "Mulai".
2. Untuk tiap aturan (3–4 per unit): **kartu baca**, lalu **satu Coba** (pilih kata yang tepat). Coba tidak memberi XP, tidak mengurangi bintang, boleh diulang sampai benar.
3. **Latihan**: 5 soal dengan petunjuk.
4. **Rangkuman + kuis**: seperti revisi 2, 6 soal.
5. **Selesai**.

Di data, tiap layar materi mendapat satu soal `check`. `validateCourse` mewajibkannya dan memastikan `check` hanya menguji konsep layar itu.

### R3. Layar pertama

- Sambutan: animasi singkat kata-kata acak yang menyusun diri menjadi "I am happy" (datar, tanpa tepi tombol, diam bila pengguna meminta gerak dikurangi), judul, satu kalimat penjelas, tombol "Mulai", dan tautan kecil "Sudah pernah main? Masuk".
- Tiga layar orientasi tetap, dengan copy yang dirapikan.

### R4. Isi asli untuk dua course

- **Present** (3 unit): am/is/are; kata kerja biasa dan akhiran -s; sedang berlangsung (am/is/are + -ing).
- **Past** (3 unit): was/were; kata kerja lampau beraturan dan tak beraturan yang umum; kalimat tanya dan menyangkal dengan did.
- **Future** tetap tampil di peta sebagai "Segera hadir", tanpa isi contoh.
- Tiap unit: 3–4 aturan dengan Coba, 5 latihan, 6 kuis; arti dan penjelasan dalam dua bahasa; nama unit yang bermakna (misalnya "Aku, kamu, dia"), bukan "Present 1".
- Label "Isi contoh" dan tanda `placeholder` dihapus dari enam unit ini.
- Kosakata dibatasi pada kata sehari-hari anak SD (keluarga, sekolah, hewan, makanan, bermain); tiap kalimat contoh paling panjang tujuh kata.

Batas jujur: saya yang menulis isinya dan memeriksanya dengan tes otomatis (kunci jawaban, konsep sudah diajarkan, jenis soal sudah dilatih). Itu bukan pengganti tinjauan guru bahasa Inggris. Saya sarankan satu orang yang paham mengajar anak membaca enam unit ini sebelum rilis.

### R5. Copy

Semua teks antarmuka di kedua bahasa ditinjau ulang dengan skill humanizer: kalimat pendek, kata kerja dulu, tanpa istilah teknis, tanpa seruan berlebihan, konsisten "kamu". Daftar sebelum/sesudah saya lampirkan di laporan akhir supaya Allan bisa menilai.

### R6. Gerak

Memakai framer-motion yang sudah ada, semuanya mati bila `prefers-reduced-motion`:
- pindah layar: geser dan pudar 180 ms;
- ubin kata pindah dari bank ke slot;
- jawaban benar: denyut singkat pada jawaban dan lembar umpan balik naik dari bawah;
- jawaban salah: goyang kecil, warna kuning, tanpa merah;
- bar progres mengisi halus;
- layar selesai: bintang muncul satu per satu dan angka XP menghitung naik.

### R7. Membuang sisa "sampel"

Hapus label contoh, judul generik, teks campur bahasa, dan berkas unit Future contoh dari peta. Periksa judul tab, ikon, dan keadaan kosong.

## 5. Di luar revisi ini

Tokoh pemandu bergambar, tes penempatan, isi Future, suara rekaman manusia, sinkronisasi server, dan halaman lama di luar alur belajar. Soal jenis "cari kesalahan" tetap tidak dipakai sampai komponennya dibuat ulang.

## 6. Keputusan yang saya minta

| # | Keputusan | Rekomendasi |
|---|---|---|
| D18 | Pendekatan Materi | B, ajar lalu coba |
| D19 | Dua course pertama | Present dan Past |
| D20 | Tombol gelap untuk layar baca | Ya |
| D21 | Siapa meninjau isi sebelum rilis | Seorang guru atau Allan |

## 7. Urutan kerja setelah disetujui

1. Model sesi dan validasi untuk langkah Coba (tes dulu).
2. Tiga wajah layar (R1) dan layar materi baru.
3. Isi Present, lalu Past.
4. Layar pertama dan orientasi.
5. Copy.
6. Gerak.
7. Pembersihan sisa sampel, uji browser ponsel dan desktop, tinjauan independen.
