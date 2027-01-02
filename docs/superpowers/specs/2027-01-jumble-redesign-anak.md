# Jumble: desain ulang untuk anak SD

Tanggal: 1 Januari 2027
Status: **usulan, menunggu persetujuan Adib.** Belum ada kode yang diubah.
Arah: **A, "Kalimatnya kejadian"**, dipilih Adib pada 1 Januari 2027.
Rencana kerja: [`../plans/2027-01-jumble-redesign-anak.md`](../plans/2027-01-jumble-redesign-anak.md)
Menggantikan bagian tampilan dari spec [2 Desember](2026-12-02-jumble-flow-redesign-design.md), [revisi 2](2026-12-04-jumble-flow-redesign-revisi-2.md), dan [revisi 3](2026-12-04-jumble-revisi-3-produksi.md). Urutan materi, latihan, kuis dan [alur akun 14 Desember](2026-12-14-jumble-alur-akun-design.md) tetap berlaku.

Audit, mockup, dan gambar tokoh yang disebut di sini hanya ada di komputer Adib, tidak ikut repo.

## 1. Maksud

Anak SD belajar bahwa kata bahasa Inggris berbuat sesuatu. Ketika kalimatnya benar, kalimat itu terjadi di layar: *We are happy*, dan anak-anaknya melompat. Gambar membawa arti, jadi bacaan berkurang dan ketukan punya akibat.

**Tujuan**
- Unit 1 selesai dengan paling banyak 43 ketukan (sekarang 62, skenario yang sama) tanpa mengurangi materi atau soal.
- Tiap contoh di Materi punya gambar yang menjelaskan artinya.
- Materi, Latihan, Kuis, dan Selesai bisa dibedakan dari gambar kecil tanpa membaca.
- Ada alasan kembali besok yang tidak memakai rasa takut rugi.

**Bukan tujuan**: unit Future, suara manusia, sinkronisasi akun, tes penempatan, mode gelap.

**Anti-tujuan**: gambar yang cantik tetapi artinya salah; anak menang dengan menebak; anak merasa dihukum karena salah atau absen.

Semua kalimat tentang apa yang disukai atau dipahami anak di dokumen ini adalah **dugaan**. Uji anak di akhir Tahap 4 dilewati atas keputusan Adib (2 Januari 2027), jadi belum ada bukti dari anak.

**Istilah**

| Kata | Arti |
|---|---|
| Tahap 1 sampai 5 | Fase proyek: audit, arah, spec ini, satu unit sampai jadi, semua unit |
| Bagian | Materi, Latihan, atau Kuis. Di layar disebut "langkah", di kode `stage` |
| Coba | Satu soal tepat sesudah tiap contoh Materi |
| Adegan | Gambar kejadian dari satu kalimat |
| Pemain | Orang, hewan, atau benda di dalam adegan |
| Siluet | Pemain yang masih berupa bayangan satu warna |
| Papan | Tempat kalimat ditulis |
| Meja kata, keping | Tempat kata menunggu, dan satu katanya |
| Tirai | Penutup adegan di Kuis, terbuka kalau jawabannya benar |
| Lahan | Kartu modul di peta, dengan gaya baru |
| Panggung | Satu adegan besar yang bergerak. Satu-satunya format di Tahap 4 |
| Guntingan | Gambar kecil yang diam; tiga berjajar berarti kebiasaan |
| Bingkai foto | Adegan di dalam foto, berarti sudah lewat |

## 2. Keputusan

| # | Keputusan | Status |
|---|---|---|
| K1 | Arah A | Diputuskan Adib |
| K2 | Urutan materi, latihan, kuis; tiga tense; Future "Segera hadir"; kartu modul; tiga kolom di desktop; tanpa hati, liga, hitung mundur, paywall | Diputuskan sebelumnya |
| K3 | Hadiah "Kampung hidup" (bagian 8) menggantikan XP, bintang, dan streak di layar | Ikut Arah A. **XP dan streak menunggu Allan**, lewat demo sesudah desain ini tayang (Adib, 2 Januari 2027). Sampai dijawab, keduanya tetap dicatat dan tetap tampil di Profil, tetapi tidak di peta dan Unit 1 |
| K4 | Kelas utama 4 sampai 6: kalimat pendek, teks isi paling kecil 18 px | Anggapan saya, **menunggu Adib** |
| K5 | Tidak ada karakter pemandu. Rani, Bayu, dan Sifa adalah pemain di dalam kalimat; mereka tidak berbicara kepada anak | Anggapan saya, **menunggu Adib dan Allan** |
| K6 | Judul ramah anak di atas, nama topik grammar di bawahnya | **Menunggu Allan.** Sampai dijawab, nama topik tetap jadi judul. Catatan untuk Allan: angka Romawi di "To be form I" sama bentuknya dengan kata *I* yang diajarkan unit itu |
| K7 | "Coba dulu" di atas "Buat akun", tiga pilihan tetap ada begitu akun tersambung (K11) | Saya putuskan atas permintaan Adib (2 Januari 2027) dan diterapkan di PR 19. Ditunjukkan ke Allan lewat demo |
| K8 | Font Atkinson Hyperlegible Next disimpan di repo (lisensi OFL) | **Disetujui Adib** bersama spec, 1 Januari 2027. Berkasnya masuk repo di PR 6 |
| K9 | Latihan memeriksa tanpa tombol "Periksa"; jawaban benar lanjut otomatis | Mengubah aturan tombol "Periksa" di bagian R1 revisi 3. **Menunggu Adib** |
| K10 | Waktu lampau ditandai bingkai foto, bukan warna langit | Berubah dari mockup Arah A. Alasannya di bagian 3. Diterapkan di Unit 4 (PR 16) |
| K11 | Selama layanan akun belum tersambung, layar pertama hanya punya satu tombol, "Mulai belajar" | Menunda tiga pilihan dari Allan. **Menunggu Adib, Allan diberi tahu** |
| K12 | Dihapus dari sesi: kartu pembuka unit, toast "Kerja bagus hari ini!", dan ucapan "3 benar berturut-turut". Rangkuman aturan sebelum kuis tetap ada | Mengubah R1 dan R2 di revisi 3. **Menunggu Adib** |
| K13 | Topik yang masih terkunci tampil dengan nama saja, tanpa 0% | Mengubah panel per topik dari Allan. Ditunjukkan ke Allan lewat demo sesudah desain ini tayang, jadi tidak lagi menahan `main` (Adib, 2 Januari 2027) |
| K14 | "Kalimat hari ini" menempelkan gambar kalimatnya di dinding warung, bukan menambah barang | Berubah dari mockup Arah A. Alasannya di bagian 8. **Menunggu Adib** |
| K15 | Tahap 5 menambah ragam soal: pilih gambar yang cocok, kata salah ketiga untuk soal dua pilihan, dan satu soal dari unit sebelumnya | Disetujui Adib (2 Januari 2027). Bentuk datanya di bagian 9, kalimatnya di bagian 12 |
| K16 | Sebelum email diminta, ada satu layar untuk orang tua ("Saya orang tua atau wali"). Ini ajakan, bukan pemeriksaan umur atau izin hukum, dan tidak ada data baru yang disimpan. Tombol akun di Profil juga lewat layar ini | Saya putuskan, diterapkan di PR 19. **Persetujuan orang tua secara hukum untuk akun anak tetap keputusan Allan** |

## 3. Hasil uji Arah A di atas kertas

Saya memetakan 108 kalimat (contoh, Coba, latihan, kuis di enam unit) ke adegan, lalu meminta penilai kedua membantahnya. Penilaian ini dibuat dari data, belum dari gambar jadi atau anak.

| Unit | Jelas dari gambar | Lemah, butuh terjemahan | Gagal atau menyesatkan |
|---|---|---|---|
| 1. am, is, are | 4 | 11 | 4 |
| 2. I play, she plays | 11 | 6 | 0 |
| 3. I am playing | 13 | 5 | 1 |
| 4. was, were | 4 | 9 | 4 |
| 5. played, went | 4 | 9 | 6 |
| 6. did not, did you? | 0 | 12 | 5 |
| **Jumlah** | **36** | **52** | **20** |

Arah ini kuat untuk kegiatan dan lemah untuk sifat, hubungan, waktu lampau, dan kalimat menyangkal. Masalah yang ditemukan dan jawabannya:

| Masalah | Jawaban di spec ini |
|---|---|
| Tidak jelas siapa "aku". *I am happy* sama dengan *She is happy* | Peran tetap di semua unit: **Rani = aku.** Sifa = temannya (*she*). Bayu = saudara laki-lakinya (*he*). Masing-masing diperkenalkan satu kalimat saat pertama muncul |
| "We is" menyisakan Rani sendirian, jadi mengajarkan *I is*. Ini juga salah di mockup | Yang tersisa selalu Sifa atau Bayu. Dijaga tes otomatis |
| "Are" memunculkan orang banyak, padahal *You are* bisa satu orang | Reaksi "orang banyak" ditunda sampai guru menjawab pertanyaan 3 di bagian 12 |
| Hewan dan benda tidak bisa menjadi subjek | Kucing, anjing, bola, dan buku bisa menjadi pemain |
| Siluet punya dua arti: belum dipanggil kata, dan jawaban belum diketahui | Di dalam sesi, siluet hanya berarti "belum dipanggil kata". Di peta, siluet berarti terkunci |
| Langit sore dipakai untuk "sudah lewat", tetapi terbaca sebagai jam pulang sekolah. *Last night* dan *this morning* bertentangan dengan gambar | Langit kembali berarti jam. Waktu lampau tampil di dalam **bingkai foto** (Unit 4 sampai 6) |
| Kebiasaan (*I drink milk*) dan sedang terjadi (*I am drinking milk*) tampak sama | Kebiasaan = **tiga lembar kalender berjajar** (Senin, Selasa, Rabu), diam. Sedang = satu panggung besar, bergerak |
| Di Unit 6 tidak ada kata salah yang mengubah arti | Unit 6 memakai gambar diam: "tidak" berupa kartu bersilang, tanya berupa balon bertanda tanya. Kesalahan bentuk setelah *did* dijelaskan lewat teks. Tidak ada janji "kata mengubah adegan" |

Tahap 4 hanya memakai panggung. Lembar kalender dibuktikan di Unit 2: tiga dari tiga penebak AI membacanya sebagai "setiap hari". Panggung yang bergerak dibuktikan di Unit 3: dari 25 gambar Unit 2 dan 3 yang dicampur tanpa kalimat, ketiganya selalu benar memilih "setiap hari" atau "sedang terjadi". Bingkai foto dibuktikan di Unit 4: dari 27 gambar Unit 2, 3, dan 4 yang dicampur, ketiganya selalu benar memilih "setiap hari", "sedang terjadi", atau "sudah lewat". Hasil yang sama didapat untuk 27 gambar Unit 2, 3, dan 5. Tanda silang dan balon tanda tanya dibuktikan di Unit 6: dari 22 gambar Unit 5 dan 6 yang dicampur, ketiganya selalu benar memilih "terjadi", "tidak terjadi", atau "ditanyakan". Untuk *Did he/she/they*, Rani bertanya kepada teman lain dan wajah orang yang ditanyakan ada di balon: kalau ditanya langsung, pembaca mengira itu *Did you*. Orang dewasa sungguhan belum mengujinya.

**Aturan kalau gambar tidak bisa jujur.** Tiap adegan dinilai jelas, lemah, atau gagal. Lemah tetap tampil bersama arti bahasa Indonesia. Gagal berarti adegannya diubah, atau kalimatnya masuk daftar guru (bagian 12). Gambar yang mendukung jawaban salah tidak pernah ditampilkan.

## 4. Token desain

| Nama | Nilai | Dipakai untuk |
|---|---|---|
| `siang` | #A8DCEB | Langit, keping kata |
| `sore` | #F2A65A | Lahan modul Past di peta |
| `subuh` | #B7B2E3 | Lahan modul Future di peta |
| `nila` | #22346B | Teks dan tombol utama di atas warna terang; latar layar kuis |
| `kapur` | #FFFFFF | Papan kalimat, meja kata; teks dan tombol utama di atas nila, daun, dan siluet |
| `daun` | #2F7D5B | Pas; layar Selesai |
| `daun-muda` | #8FD3A6 | Pas, di atas nila |
| `kunyit` | #F2B233 | Belum pas |
| `rumput`, `tanah` | #9CCB8A, #EBC48E | Lahan |
| `siluet` | #2B6480 | Yang belum dipanggil kata, yang terkunci |
| `seragam` | #C9303E | Hanya di gambar. Tidak pernah berarti salah |

Kontras terhitung: nila di atas semua warna terang paling rendah 5,86:1 (sore); kapur di atas nila 11,85:1, siluet 6,49:1, dan daun 4,99:1. Nila tidak pernah dipakai di atas daun (2,37:1) atau siluet (1,83:1). Tombol utama di atas warna gelap berlatar kapur dengan teks nila. Siluet digelapkan dari mockup (#37799A) karena di atas rumput hanya 2,59:1; yang baru 3,50:1. Kunyit di atas kapur hanya 1,88:1, jadi "belum pas" selalu ditandai juga dengan teks dan keping yang miring.

**Huruf.** Atkinson Hyperlegible Next, karena huruf I, l, dan angka 1 berbeda jelas dan Unit 1 penuh dengan kata *I*. Kalimat dan judul 800, lainnya 500 sampai 700. Kalimat Inggris 28 px di ponsel, teks isi 18 px, label kecil paling kecil 16 px. Tidak ada huruf besar semua.

**Bentuk.** Kertas potong: tepi lurus yang sedikit meleset (`clip-path`, tiga varian), tanpa garis tepi, bayangan, gradien, atau sudut membulat. Terkunci = siluet, bukan abu-abu.

**Ukuran.** Target sentuh utama paling kecil 56 px, jarak antarkeping 12 px. Kolom sesi 560 px di tengah; adegan mengisi lebar layar. Sesi tidak menggulir di 375x667.

Token `duo-*` tetap ada sampai unit terakhir pindah di Tahap 5.

## 5. Ilustrasi dan gerak

Acuan gambar: `docs/design/2027-01-arah/tokoh.html` (lokal, tidak ikut repo).

**Ilustrasi**
1. Bidang bersudut tajam, paling banyak dua nada per bahan. Cahaya dari kiri, nada tua di kanan. Tanpa garis tepi.
2. Wajah: satu lipatan dari dahi ke dagu yang menjadi hidung; mata hitam bersudut lima; mulut satu bidang tanpa gigi; tanpa pipi merona.
3. Tiap tokoh dikenali dari siluetnya: Rani kerudung runcing, Bayu dua jambul, Sifa dua kuncir tidak sama tinggi, Bu guru sanggul, dokter kerudung pendek dan jas.
4. Pose ditulis sebagai tujuan tangan dan kaki; siku dan lutut dihitung. Tangan tidak menempel di wajah.
5. Setiap gambar harus terbaca di tinggi 96 px. Hiasan yang hilang di ukuran itu dibuang.
6. Gambar hanya ada kalau membantu arti kalimat. Tidak ada awan, bintang, atau daun sebagai pengisi.
7. Semua gambar ditulis sebagai kode SVG di repo, asli, tanpa aset unduhan.

**Gerak**
- Satu kata yang dipasang, satu perubahan, 500 ms. Tirai kuis 700 ms.
- Tidak ada yang bergerak sebelum anak mengetuk, kecuali adegan Materi yang dimainkan sekali saat layar dibuka.
- Tidak ada gerak berulang, dengan satu pengecualian: **yang sedang terjadi** (Unit 3). Di sana geraknya adalah artinya. Sesudah kalimatnya benar, kegiatannya berulang 4 detik lalu berhenti di pose yang sama. Seluruhnya di bawah 5 detik, jadi tidak perlu tombol jeda (WCAG 2.2.2). Lanjut otomatis tidak menunggu kegiatannya selesai. Gambar kecil di dinding warung selalu diam.
- **Yang sudah lewat** (Unit 4 sampai 6) ada di dalam foto cetak yang dijepit di tali, dan fotonya tidak bergerak. Saat kalimatnya benar, orangnya langsung berpose lalu warnanya muncul, seperti foto yang baru dicuci.
- Sifat tidak digambar sebagai perubahan. *The cat is small* berarti kucingnya memang kecil, bukan mengecil.
- Perayaan hanya di Selesai. Tidak ada konfeti di tengah unit.
- `prefers-reduced-motion`: adegan langsung ke keadaan akhir, dan lanjut otomatis mati.

**Suara** (dibuat di `audioEngine.ts`, tanpa berkas): gesekan kertas saat kata dipasang, ketukan kayu lembut saat pas, kertas dibalik saat belum pas. Tombol suara di Profil tetap berlaku.

## 6. Adegan

Adegan ditulis di JSON unit, terpisah dari komponen, supaya guru bisa meninjau dan menggantinya.

**Empat keadaan adegan**

| Keadaan | Kapan | Yang terlihat |
|---|---|---|
| `tunggu` | Subjek belum ada di kalimat | Semua pemain siluet |
| `terpanggil` | Subjek sudah ada, kalimat belum lengkap | Subjek berwarna, berdiri biasa. Pemain lain siluet |
| `benar` | Kalimat benar | Semua berwarna, pose dan raut sesuai kalimat |
| `belum pas` | Kata salah | Reaksi di bawah ini |

**Kalimat sifat** (`hold: true`): *red*, *big*, *small*, *tall*, *new* sudah terlihat begitu pemainnya berwarna. Karena itu pemainnya tetap siluet sampai kalimatnya benar.

**Reaksi kata salah.** Dipilih otomatis, aturan pertama yang cocok. `misses` di JSON bisa menimpanya.

| Urutan | Syarat | Reaksi |
|---|---|---|
| 1 | Subjek *I*, kata *is* | `orang-lain`: Rani jadi siluet, Bayu muncul berwarna |
| 2 | Subjek *we* atau *they*, kata *is* atau kata kerja berakhiran *s* | `satu`: hanya pemain pertama yang berwarna |
| 3 | Lainnya, termasuk urutan kata salah | `tetap`: tanpa reaksi. Adegan tampil seperti `terpanggil`; kalimat sifat tetap siluet |

Pose dan raut dari JSON hanya dipakai di keadaan `benar`, jadi gambar tidak pernah merayakan kalimat yang salah.

Dari 14 kata salah yang bisa dipilih di Coba dan Latihan Unit 1, hanya 4 yang mengubah adegan. Sisanya dijelaskan lewat teks, karena gambar yang jujur untuk *I are* atau *The ball am* tidak ada. Aturan untuk *-ing* dan waktu lampau ditambah saat unitnya dikerjakan di Tahap 5.

**Yang dijaga tes:** *I* selalu Rani sendirian; *you* adalah lawan bicara Rani, keduanya berhadapan, dengan balon ucapan yang ekornya ke Rani; tangan di dada berarti *my* dan hanya dipakai di kalimat yang memuatnya; *we* memuat Rani tetapi tidak di urutan pertama; *they* tanpa Rani; *he* Bayu; *she* Sifa, Bu guru, atau dokter.

**Dua puluh satu adegan Unit 1.** Nilai diambil dari gambar jadi (PR 7; m2, m4, c4, q1, dan q6 ditebak ulang di PR 12b dengan pilihan kalimat): tebakan pertama tiga penebak AI yang hanya melihat gambarnya. "Jelas" berarti tiga dari tiga benar. Ini bukan bukti untuk anak; uji anak dilewati.

| Id | Kalimat | Tempat | Yang terlihat saat benar | Nilai |
|---|---|---|---|---|
| m1 | I am happy | halaman | Rani menunjuk diri, senang | jelas |
| c1 | I am a student | sekolah | Rani bertas di depan papan nama sekolah, menunjuk diri. *is* ditimpa jadi `tetap`, karena Bayu belum diperkenalkan | jelas |
| m2 | She is my friend | halaman | Rani menghadap anak dan menunjuk Sifa yang berdiri di sampingnya | Tebakan tanpa pilihan kalimat (2 Januari 2027): 1 dari 3 saat Sifa melambai (dibaca *You are my friend*), 2 dari 3 sesudah ia berdiri biasa |
| c2 | He is tall | halaman | Bayu dan Sifa di kedua sisi papan pengukur tinggi | jelas |
| m3 | The cat is small | rumah | Kucing kecil di samping kursi besar | jelas |
| c3 | The ball is red | halaman | Bola merah | jelas |
| m4 | You are happy | halaman | Sifa melompat, Rani berbicara kepadanya lewat balon ucapan | jelas |
| c4 | You are a student | sekolah | Sifa bertas, Rani berbicara kepadanya di depan papan nama sekolah | jelas, tebakan kedua *We are at school* |
| m5 | We are friends | halaman | Sifa dan Rani bergandengan | jelas |
| c5 | They are happy | halaman | Bayu dan Sifa melompat | jelas |
| p1 | I am ten years old | rumah | Rani senang, menunjuk diri, di samping kue berlilin angka 10 | jelas |
| p2 | She is my teacher | kelas | Bu guru menulis di papan tulis, Rani menunjuknya | jelas |
| p3 | We are at school | sekolah | Sifa dan Rani bertas dan senang di depan papan nama sekolah | jelas |
| p4 | The dog is big | halaman | Anjing lebih besar dari kandangnya | jelas |
| p5 | We are happy | halaman | Sifa dan Rani melompat | jelas |
| q1 | You are my friend | halaman | Rani dan Sifa berhadapan, balon ucapan dari Rani, tangannya terbuka ke arah Sifa | jelas di tebakan ulang, sebelumnya 0 dari 3 |
| q2 | He is my brother | rumah | Rani menunjuk Bayu, foto keluarga di dinding | jelas |
| q3 | I am hungry | warung | Rani memegang perut dan menatap piring kosong | jelas |
| q4 | The book is new | warung | Buku mulus di samping buku kusam yang berlipat | jelas |
| q5 | She is a doctor | halaman | Dokter berjas dengan stetoskop, melambai | jelas |
| q6 | They are at home | rumah | Bayu dan Sifa berdiri tenang di depan sofa | jelas di tebakan ulang, sebelumnya 2 dari 3 |

**Tujuh belas adegan Unit 2 (PR 14).** Semuanya `habit: true`: adegan yang sama digambar di tiga lembar kalender, dan tiap lembar mulai bergerak 0,2 detik sesudah yang sebelumnya. Warna buku berganti tiap hari. Nilainya dari tiga penebak AI yang hanya melihat gambar tanpa kalimat. Mereka tidak diberi tahu bahwa Rani adalah *I*, jadi *I* yang ditebak *she* dan *we* yang ditebak *they* dihitung benar.

| Id | Kalimat | Tempat | Yang terlihat saat benar | Nilai |
|---|---|---|---|---|
| m1 | I play football | halaman | Rani menendang bola, senang | jelas |
| c1 | We play football | halaman | Sifa dan Rani menendang satu bola | jelas |
| m2 | She plays football | halaman | Sifa menendang bola | jelas |
| c2 | He drinks milk | rumah | Bayu minum dari gelas, kotak susu di meja | jelas |
| m3, p3 | He watches TV | rumah | Bayu bersila di samping TV | jelas |
| c3 | She goes to school | jalan | Sifa bertas berjalan, sekolah di kejauhan | jelas, *walks* sama seringnya dan arahnya bisa terbaca pulang |
| p1 | He reads books | rumah | Bayu membaca, tiap hari buku lain | jelas |
| p2 | They play games | rumah | Bayu dan Sifa bersila memegang gim | jelas |
| p4 | My cat likes fish | rumah | Kucing di samping ikan di piring | **lemah**: ketiganya menebak *eats*. Arti bahasa Indonesia yang memastikannya |
| p5 | He likes milk | rumah | Bayu tertawa sambil mengangkat gelas | jelas |
| q1 | He plays football | halaman | Bayu menendang bola | jelas |
| q2 | I drink milk | rumah | Rani minum dari gelas | jelas |
| q3 | She watches TV | rumah | Sifa bersila di samping TV | jelas |
| q4 | We read books | rumah | Sifa dan Rani membaca | jelas |
| q5 | She reads books | rumah | Sifa membaca | jelas |
| q6 | He goes to school | jalan | Bayu bertas berjalan, sekolah di kejauhan | jelas, catatan sama dengan c3 |

Benda yang dipegang (bola, gelas, buku, gim) baru muncul bersama posenya, jadi gambar tidak membocorkan kata kerjanya sebelum kalimatnya benar. Di dinding warung hanya satu panggung yang tampil, karena tiga lembar tidak terbaca di 72 px.

**Sembilan belas adegan Unit 3 (PR 15).** Semuanya `now: true`: satu panggung besar, dan kegiatannya berjalan sesudah kalimatnya benar. Nilainya dari tiga penebak AI yang melihat empat saat berurutan tanpa kalimat, dicampur dengan enam gambar Unit 2. *I* yang ditebak *she* dihitung benar, sama seperti di Unit 2.

| Id | Kalimat | Tempat | Yang bergerak saat benar | Nilai |
|---|---|---|---|---|
| m1 | I am playing | halaman | Rani memantulkan bola karet | jelas |
| c1 | I am playing now | rumah | Rani bersila memainkan gim | jelas |
| m2 | I am reading | rumah | Rani membalik halaman buku | jelas |
| c2 | I am eating | rumah | Sendok Rani bolak-balik dari mangkuk ke mulut | jelas |
| m3 | She is sleeping | rumah | Sifa di kasur, selimut naik turun | jelas |
| c3 | He is playing | halaman | Bayu memantulkan bola karet | jelas |
| m4 | They are eating | rumah | Bayu dan Sifa makan | jelas |
| c4 | We are reading | rumah | Sifa dan Rani membaca | jelas |
| p1 | She is reading a book | rumah | Sifa membalik halaman buku | jelas |
| p2 | The dog is sleeping | halaman | Anjing berbaring, napasnya naik turun | jelas |
| p3 | They are playing | rumah | Bayu dan Sifa memainkan gim | jelas |
| p4 | I am drinking water | rumah | Gelas Rani naik turun, kendi air di meja | jelas |
| p5 | He is eating | rumah | Bayu makan dari mangkuk | jelas |
| q1 | We are playing | halaman | Bola berpindah dari kaki Sifa ke kaki Rani | jelas |
| q2 | They are watching TV | rumah | Gambar di TV berganti | jelas |
| q3 | She is cooking | rumah | Sifa mengaduk panci | jelas |
| q4 | I am going to school | jalan | Rani berjalan ke arah sekolah | jelas, *walking* lebih sering ditebak |
| q5 | They are playing football | halaman | Bola berpindah dari kaki Sifa ke kaki Bayu | jelas |
| q6 | I am drinking milk | rumah | Gelas Rani naik turun, kotak susu di meja | jelas |

**Tujuh belas adegan Unit 4 (PR 16).** Semuanya `past: true`. Nilainya dari tiga penebak AI yang melihat gambarnya tanpa kalimat, dicampur dengan lima gambar Unit 2 dan lima gambar Unit 3.

| Id | Kalimat | Tempat | Isi foto | Nilai |
|---|---|---|---|---|
| m1 | I was at home yesterday | rumah | Rani menunjuk dirinya di depan sofa | jelas |
| c1 | I was tired yesterday | rumah | Rani terduduk, berkeringat | jelas |
| m2 | She was sick yesterday | rumah | Sifa di kasur, kompres dan termometer | jelas |
| c2 | He was at school yesterday | kelas | Bayu melambai dengan tasnya | jelas |
| m3 | We were at school | sekolah | Sifa dan Rani bergandengan di bawah papan Sekolah | jelas |
| c3 | You were happy yesterday | halaman | Rani bicara kepada Sifa yang melompat | belum ditebak, gambarnya diganti sesudah uji |
| p1 | The cat was hungry | rumah | Kucing di samping mangkuk kosong | jelas |
| p2 | We were late yesterday | sekolah | Gerbang tertutup, jam pukul delapan | jelas |
| p3 | I was sad yesterday | halaman | Rani menangis | jelas |
| p4 | It was cold last night | rumah | Jendela malam, Rani menggigil berselimut sarung | jelas |
| p5 | They were at home | rumah | Bayu dan Sifa di depan sofa | jelas |
| q1 | She was my teacher last year | kelas | Bu guru menulis, Rani menunjuknya | lemah: "dulu guruku" tidak terlihat, hanya guru dan murid |
| q2 | You were sad yesterday | halaman | Rani bicara kepada Sifa yang menangis | jelas |
| q3 | I was at the park yesterday | taman | Rani di antara ayunan dan perosotan | jelas |
| q4 | We were hungry | warung | Sifa dan Rani memegang perut | jelas |
| q5 | He was tired yesterday | halaman | Bayu terduduk, berkeringat | jelas |
| q6 | We were happy | halaman | Sifa dan Rani melompat | jelas |

**Sembilan belas adegan Unit 5 (PR 17).** Semuanya `past: true`. Nilainya dari tiga penebak AI yang melihat gambarnya tanpa kalimat, dicampur dengan empat gambar Unit 2 dan empat gambar Unit 3.

| Id | Kalimat | Tempat | Isi foto | Nilai |
|---|---|---|---|---|
| m1 | I played football yesterday | halaman | Rani menendang bola | jelas |
| c1 | She watched TV last night | rumah | Jendela malam, Sifa duduk di depan TV | jelas |
| m2 | She played football yesterday | halaman | Sifa menendang bola | jelas |
| c2 | He played football yesterday | halaman | Bayu menendang bola | jelas |
| m3 | I went to school | jalan | Rani bertas berjalan ke arah sekolah | jelas |
| c3 | He went to the park yesterday | jalan | Bayu berjalan ke arah ayunan dan perosotan | jelas |
| m4 | She ate rice | rumah | Sifa memegang mangkuk dan sendok | jelas; isi mangkuknya kadang dikira nasi goreng atau mi |
| c4 | I saw a bird yesterday | halaman | Rani menunjuk burung di atas tiang | jelas; kadang dikira hendak menyentuh burungnya |
| p1 | We played games yesterday | rumah | Sifa dan Rani memegang stik game | jelas |
| p2 | She went to school yesterday | jalan | Sifa bertas berjalan ke arah sekolah | jelas |
| p3 | I ate an apple | halaman | Rani menggigit apel | jelas |
| p4 | They watched TV last night | rumah | Jendela malam, Sifa dan Bayu di depan TV | jelas |
| p5 | He walked to school | jalan | Bayu bertas berjalan ke arah sekolah | jelas |
| q1 | I cleaned my room yesterday | rumah | Rani menyapu di samping kasur yang rapi | jelas |
| q2 | They went home yesterday | jalan | Sifa dan Bayu bertas berjalan ke arah rumah | jelas; kadang dikira berangkat, bukan pulang |
| q3 | He saw a big cat yesterday | halaman | Bayu menunjuk kucing besar | jelas; kadang dikira hendak mengelus kucingnya |
| q4 | She played games yesterday | rumah | Sifa memegang stik game | jelas |
| q5 | We went to the park | jalan | Sifa dan Rani berjalan ke arah ayunan dan perosotan | jelas |
| q6 | I ate rice yesterday | rumah | Rani memegang mangkuk dan sendok | jelas; isi mangkuknya kadang dikira nasi goreng atau mi |

**Tujuh belas adegan Unit 6 (PR 18).** Semuanya `past: true` dan `hold: true`: tokohnya tetap siluet sampai kalimatnya benar. Nilainya dari tiga penebak AI yang melihat gambarnya tanpa kalimat, dicampur dengan lima gambar Unit 5.

| Id | Kalimat | Tempat | Isi foto | Nilai |
|---|---|---|---|---|
| m1 | I did not play. | halaman | Rani berdiri, kartu bola bersilang | jelas; ikon bola diganti sesudah tebak buta |
| c1 | She did not watch TV. | rumah | Sifa berdiri, kartu TV bersilang | jelas |
| m2 | He did not go to school. | rumah | Bayu berdiri, kartu sekolah bersilang, tas tergantung | jelas |
| c2 | We did not go to school. | rumah | Sifa dan Rani, kartu sekolah bersilang, tas tergantung | jelas |
| m3 | Did you play? | halaman | Rani bertanya kepada Bayu, balon bola | jelas |
| c3 | Did she go to school? | taman | Rani bertanya kepada Bayu; balon wajah Sifa dan sekolah | jelas |
| p1 | I did not eat. | rumah | Rani berdiri, kartu nasi bersilang | jelas; nasi sempat terbaca roti, sudah diberi butir, belum ditebak ulang |
| p2 | He did not play football. | halaman | Bayu berdiri, kartu bola bersilang | jelas; ikon bola diganti sesudah tebak buta |
| p3 | Did you see the bird? | halaman | Rani bertanya kepada Sifa, balon burung | jelas; kata kerjanya bisa dibaca lain (beri makan) |
| p4 | Did they play yesterday? | halaman | Rani bertanya kepada Bu Guru; balon wajah Bayu dan Sifa serta bola | jelas |
| p5 | She did not go home. | sekolah | Sifa bertas di gerbang sekolah, kartu rumah bersilang | jelas; *home* bisa dibaca "di rumah" |
| q1 | They did not see a bird. | halaman | Bayu dan Sifa, kartu burung bersilang | diganti sesudah tebak buta, belum ditebak |
| q2 | Did you watch TV? | rumah | Rani bertanya kepada Bayu, balon TV | jelas |
| q3 | We did not play. | halaman | Bayu dan Rani, kartu bola bersilang | jelas; ikon bola diganti sesudah tebak buta |
| q4 | She did not go to school. | rumah | Sifa berdiri, kartu sekolah bersilang, tas tergantung | jelas |
| q5 | Did he go home? | taman | Rani bertanya kepada Sifa; balon wajah Bayu dan rumah | jelas; *home* bisa dibaca "di rumah" |
| q6 | I did not eat rice. | rumah | Rani berdiri, kartu nasi bersilang | jelas; sama seperti p1 |

`rumah` selalu tampak dalam dan anak hanya memakai kaus kaki di sana, `warung` selalu punya rak dan meja.

Arti bahasa Indonesia tampil di bawah kalimat. Soal pilih kalimat (p3, q4) belum punya arti di data, jadi ditambah bidang `meaning`. Di antarmuka Inggris arti tidak ditampilkan, seperti sekarang.

**Gambar yang dibutuhkan Unit 1:** 5 tempat, 5 orang, 9 pose, 3 raut, 2 hewan, 2 benda pemain, 12 benda latar atau pegangan.

## 7. Layar dan keadaannya

Kerangka sesi tetap: bar atas, isi, tombol bawah. Empat jenis layar:

| | Materi | Coba dan Latihan | Kuis | Selesai |
|---|---|---|---|---|
| Latar | Adegan penuh | Adegan di atas, meja kata di bawah | Nila, tirai tertutup | Daun, kampung |
| Kalimat | Papan di atas tanah | Papan di atas meja kata | Huruf kapur di atas nila | Satu kalimat ringkasan |
| Tombol bawah | "Lanjut" | Kosong sampai dijawab. Sesudah benar: "Jangan lanjut dulu" atau "Lanjut". Sesudah salah kedua: "Lanjut" | "Periksa", lalu sama | "Ke kampung" |
| Bantuan | "Dengar" | "Petunjuk" | Tidak ada | |

**Lanjut otomatis.** Satu aturan untuk semua soal: jawaban benar lanjut otomatis 1,8 detik sesudah adegan selesai bergerak; jawaban salah menunggu anak.

| Keadaan | Tombol bawah |
|---|---|
| Benar, menunggu lanjut | "Jangan lanjut dulu" |
| Tombol itu diketuk, atau aplikasi sempat ditinggal | "Lanjut", layar diam sampai ditekan |
| Lanjut otomatis dimatikan | "Lanjut" langsung tampil |

Tidak ada angka atau bar yang menghitung mundur. Bisa dimatikan di Profil, dan mati sendiri bila perangkat meminta gerak dikurangi. Karena waktunya pendek, teks di layar yang lanjut otomatis paling banyak empat kata. Angka 1,8 detik adalah dugaan dan belum diukur pada anak.

**Anggaran tinggi di 375x667.** Materi pertama adalah layar terpadat: bar 56, perkenalan dan aturan 104, adegan 215, papan dan arti 112, "Dengar" dan "Lanjut" sebaris 56, sisanya jarak. Kalau tidak muat, adegan yang mengecil, sampai paling kecil 120. Yang sampai sekecil itu hanya susun kata berkata panjang; di gambar kalender nama harinya lalu sekitar 11 px.

### Peta

Satu lahan adalah satu kartu modul. Lahan yang terbuka selalu memuat nama topik, persen selesai, dan tiga langkah.

| Keadaan | Tampilan |
|---|---|
| Kosong (pengguna baru) | Lahan 1 berwarna, 0%, Rani berdiri di sana, kalimat "Hari ini kamu belajar am, is, dan are." Lima lahan lain siluet. Satu tombol: "Mulai" di Materi |
| Sedang berjalan | Lahan aktif berwarna, tombol "Lanjut". Bar di atas: "Hari ini 1 dari 3 langkah" |
| Target hari ini tercapai | Bar penuh, "Langkah hari ini sudah cukup." Tombol "Lanjut" tetap ada |
| Terkunci | Lahan siluet, nama topik terbaca, "Selesaikan Unit 1 dulu." Tidak ada 0% |
| Selesai | 100%, benda pilihan anak berdiri di lahan. Mengetuknya menampilkan dan membacakan kalimatnya. Tiga langkah bisa diulang |
| Selesai, benda belum dipilih | Tempat kosong dan tombol "Pilih satu untuk kampungmu" |
| Selesai, unit tanpa benda | Lahan berwarna, 100%, tanpa tombol pilih. Berlaku untuk unit tanpa benda (sekarang tidak ada) |
| Semua selesai | Tidak ada langkah aktif. "Kalimat hari ini" jadi ajakan utama |
| Semua selesai, kalimat hari ini sudah jadi | "Kamu sudah selesai untuk hari ini. Mau mengulang satu unit?" |
| Future | Lahan `subuh`, "Segera hadir" |
| Desktop, panel kanan | "Hari ini", "Kalimat hari ini", lalu daftar topik. Topik terbuka memakai persen, yang terkunci hanya nama |

### Materi

| Keadaan | Tampilan |
|---|---|
| Masuk | Aturan di atas, adegan `tunggu`, `terpanggil`, lalu `benar`, sekali. Kalimat di papan, arti di bawahnya |
| Pemain baru | Satu kalimat perkenalan di atas aturan, tampil sebelum adegan dimainkan. Teksnya di bagian 9 |
| Selesai dimainkan | Adegan diam. "Dengar" dan "Lanjut". "Lanjut" bisa ditekan sejak awal |
| Suara gagal | "Dengar" kembali aktif sesudah 3 detik |
| Diulang | Sama; berhenti sesudah Coba terakhir |

### Coba dan Latihan

| Keadaan | Tampilan |
|---|---|
| Kosong | Papan dengan tempat kosong, adegan `terpanggil` (atau `tunggu` untuk pilih kalimat dan susun kata), 2 sampai 4 keping |
| Pemain baru (Coba c2) | Satu kalimat perkenalan di atas papan. Tetap tampil sesudah dijawab, jadi terbaca juga saat Bayu sudah berwarna |
| Benar | Kata masuk ke papan, adegan `benar`, "Pas.", lalu lanjut otomatis |
| Belum pas, pertama | Keping kunyit dan miring, reaksi adegan, "Belum pas. Kata **is** dipakai dengan **she**, **he**, satu benda, atau satu hewan." Anak langsung mengetuk kata lain; tidak ada tombol "Coba lagi" |
| Belum pas, soal dua pilihan (Coba) | Sama, tetapi memakai alasan soalnya ("Kalau I, kita selalu pakai am."), supaya layar pertama tidak menyebut *she* dan *he* yang belum diajarkan |
| Belum pas, kedua (Latihan) | Kalimat benar di papan, adegan `benar`, alasan dari data ("Kalau I, kita selalu pakai am."), tombol "Lanjut" |
| Belum pas lagi (Coba) | Sama dengan yang pertama. Boleh diulang tanpa batas |
| Susun: kata benar, urutan salah | "Kata-katanya sudah benar. Coba ubah urutannya." Petunjuk: "Mulai dari **We**." |
| Susun: ada kata salah | Keping itu kunyit. "Belum pas. Ketuk kata yang mau kamu ganti." |

Papan susun kata punya tempat sebanyak jumlah kata jawabannya. Kata yang dilepas meninggalkan tempat kosong di posisinya, dan keping berikutnya mengisi tempat kosong paling kiri. Di Latihan papan diperiksa sendiri begitu penuh, sesudah ketukan atau sesudah keping dilepas, tidak pernah saat masih diseret.

Petunjuk "Ingat" pindah ke balik tombol "Petunjuk".

### Kuis

| Keadaan | Tampilan |
|---|---|
| Masuk | "6 soal, tanpa petunjuk.", rangkuman aturan sebagai teks biasa, "Mulai kuis" |
| Kosong | Tirai tertutup, kalimat kapur, keping, "Periksa" mati dengan tulisan "Pilih jawaban dulu" atau "Susun kalimatnya dulu" |
| Benar | Tirai terbuka ke siang hari, adegan `benar`, "Pas. **I am**", lalu lanjut otomatis |
| Salah | Tirai tetap tertutup. Keping pilihan anak kunyit. **Papan menampilkan kalimat yang benar**, alasan dari data, "Lanjut". Tidak ada merah |
| Diulang di akhir | "Coba lagi soal yang tadi." Soal yang sama. Kalau benar, tirainya terbuka |
| Salah lagi di ulangan | Sama dengan "Salah". Soal itu tidak diulang lagi |

Progres kuis satu ruas per soal.

### Selesai

| Keadaan | Tampilan |
|---|---|
| Kuis, paling sedikit separuh benar | "Sekarang kamu bisa memakai am, is, dan are." "5 dari 6 soal langsung benar." |
| Kuis, kurang dari separuh benar | "Kamu sudah sampai akhir unit." "2 dari 6 soal langsung benar." Tombol kedua: "Ulangi kuis" |
| Benda belum dipilih | Di bawah ringkasan: pilih satu dari tiga benda, benda itu masuk ke lahan. Berlaku juga saat mengulang kuis, dan tidak bergantung pada nilai |
| Benda sudah dipilih | Ringkasan tanpa pilihan |
| Ditutup sebelum memilih | Tidak hilang. Peta menampilkan tombol memilih |
| Mengulang Materi atau Latihan | "Kamu sudah mengulang Materi." Tanpa perayaan |

Unit berikutnya terbuka berapa pun nilainya. "Ke kampung" mengganti layar ini di riwayat browser, jadi tombol kembali tidak membuka sesi yang sudah selesai.

### Kalimat hari ini

Terbuka sebagai lembar di atas peta. Bentuknya sama dengan susun kata di Latihan, tanpa batas percobaan.

| Keadaan | Tampilan |
|---|---|
| Ada kalimat | Papan kosong, arti kalimat (di mode Inggris: "Put the words in order."), keping, adegan `tunggu` |
| Belum pas | Sama dengan Latihan. Sesudah salah kedua, petunjuk "Mulai dari ..." tampil sendiri |
| Jadi | Adegan `benar`, gambarnya ditempel di dinding warung. "Besok ada kalimat baru." hanya kalau memang ada yang belum pernah disusun. Lembar tetap terbuka sampai anak menutupnya |
| Sudah dikerjakan hari ini, atau belum ada unit selesai | Lembar tidak bisa dibuka; alamatnya kembali ke peta |
| Ditutup di tengah | Tidak ada yang tersimpan, kalimatnya tetap menunggu |

### Layar lain

| Layar | Tahap 4 |
|---|---|
| Layar pertama, pertanyaan awal, `/akun` | Tampilan tetap seperti sekarang. Hanya K11 yang berlaku |
| Profil | Tampilan tetap, termasuk XP dan streak sampai Allan menjawab K3. Ditambah "Kamu sudah belajar 4 hari." dan sakelar "Lanjut otomatis kalau jawaban benar" |

Di Tahap 5 (PR 19), layar pertama, pertanyaan awal, dan `/akun` pindah ke gaya kertas potong:

- Layar pertama memakai adegan *I am happy* dari Unit 1. Katanya berubah urutan sekali, lalu Rani melakukan kalimatnya. Katanya teks di atas papan, bukan keping, supaya tidak dikira tombol.
- "Coba dulu tanpa akun" tombol utama, lalu "Buat akun" dan "Saya sudah punya akun" (K7). Tanpa layanan akun hanya "Mulai belajar" (K11).
- Pertanyaan awal tidak ditanyakan lagi sesudah target harian dipilih atau ada bagian yang selesai.
- `/akun` dibuka dengan langkah untuk orang tua (K16). Layar itu tanpa gambar: tidak ada tokoh yang terbaca sebagai orang tua.
- Pesan galat berwarna kunyit, bukan merah. Di 375x667, isian dengan dua galat tidak menggulir.

Di PR 20, Profil pindah ke gaya yang sama:

- Profil menjadi lembar selayar penuh, seperti Kalimat hari ini. Alamatnya `/lessons?profil=1`, jadi tombol kembali di HP menutupnya.
- Tamu ditulis "Tamu" atau "Guest" mengikuti bahasa. Nama bawaan "Guest Learner" dihapus, dan huruf awal di dalam lingkaran dihilangkan.
- Gagal keluar akun ditulis di atas tombolnya, dan penggunanya tetap masuk.
- XP dan streak tetap tampil sampai Allan menjawab K3.

### Sesi yang terputus

Posisi disimpan setiap ganti layar. Masuk lagi ke bagian yang sama melanjutkan dari sana, tanpa dialog. Kalau aplikasi ditutup saat umpan balik tampil, jawabannya dihitung sudah diterima: masuk lagi berarti soal berikutnya, atau percobaan kedua kalau tadi baru salah sekali. Soal terakhir sebuah bagian juga begitu, jadi bagiannya tercatat selesai. Membuka bagian lain memulai sesi baru.

## 8. Hadiah: Kampung hidup

1. **Satu unit, satu benda pilihan.** Setelah kuis, anak memilih satu dari tiga benda. Tiap benda datang dari kalimat unit itu: bola (*The ball is red*), kucing (*The cat is small*), anjing (*The dog is big*). Mengetuk benda di peta menampilkan kalimatnya.
2. **Kalimat hari ini.** Mulai hari sesudah unit pertama selesai, ada satu kalimat susun kata dari unit yang sudah selesai. Kalau kalimatnya jadi, gambar kecil dari adegannya ditempel di dinding warung dan tetap di sana. Mengetuk gambar itu menampilkan dan membacakan kalimatnya lagi. Dindingnya ada di bawah tombol lahan warung, supaya tombolnya tetap terlihat saat gambarnya bertambah. Sekali sehari, 3 sampai 5 ketukan.
3. **Hari belajar.** Angka kumulatif, hanya bertambah. "Kamu sudah belajar 4 hari." Hanya di Profil.

**Kenapa bukan barang warung (K14).** Mockup menjanjikan barang baru setiap hari. Barang seperti kue dan tas tidak ada hubungannya dengan kalimat yang disusun, dan habis dalam lima hari. Gambar kalimat lahir dari yang dipelajari dan memakai adegan yang sudah ada.

**Berapa lama isinya cukup.** Unit 1 punya 7 kalimat, jadi 7 hari dengan gambar baru. Tiap unit yang selesai dan sudah punya adegan menambah kalimatnya. Sesudah semua pernah disusun, kalimat yang paling lama tidak muncul kembali sebagai ulangan, tanpa janji hal baru.

**Aturan yang tidak boleh dilanggar**
- Tidak ada yang berkurang, layu, atau hilang karena salah atau absen. Kalimat yang terlewat tetap menunggu dan tidak menumpuk.
- Jumlah salah tidak mengubah pilihan benda.
- Tidak ada acak, peti, toko, mata uang, atau benda langka.
- "Besok ada kalimat baru" hanya tampil kalau memang ada.
- Tidak ada notifikasi.

| Lama | Nasib |
|---|---|
| XP | Hilang dari peta dan Unit 1, karena tidak membuka apa pun. Tetap dicatat dan tampil di Profil sampai Allan menjawab K3 |
| Bintang | Diganti kalimat "5 dari 6 benar". Catatan lama tetap tersimpan |
| Streak | Sama dengan XP. Usul penggantinya hari belajar |
| Target harian | Tetap |

Kalau Allan ingin XP atau streak tetap tampil, angkanya utuh.

## 9. Perubahan bentuk data

**Konten** (`src/content/schema.ts`, semuanya opsional sampai Tahap 5 selesai)

```ts
interface SceneItem { who: Who; pose?: Pose; mood?: Mood; prop?: Prop; size?: 'kecil' | 'besar'; face?: 'kiri' | 'kanan' }
interface Scene {
  place: Place;
  cast: SceneItem[];
  /** Berapa pemain pertama yang menjadi subjek kalimat. */
  subject: number;
  decor?: Decor[];
  /** Kalimat sifat: pemain tetap siluet sampai kalimatnya benar. */
  hold?: boolean;
  /** Perkenalan pemain yang baru pertama kali muncul. */
  meet?: Text;
  /** Kebiasaan: digambar di tiga lembar kalender. */
  habit?: true;
  /** Sedang terjadi: kegiatannya berjalan di satu panggung besar. */
  now?: true;
  /** Sudah lewat: panggungnya di dalam foto. Hanya satu dari habit, now, past. */
  past?: true;
  misses?: Record<string, Miss>;   // 'satu' | 'orang-lain' | 'tetap'
}
interface Unit {
  /** Ada berarti unit memakai tampilan baru. Dihapus setelah semua unit pindah. */
  look?: 'kampung';
  /** Teks pasangan kata untuk umpan balik. Ditinjau guru. */
  wordNotes?: Record<string, Text>;
  /** Kalimat di layar Selesai. */
  canDo?: Text;
  rewards?: { item: Who; sentence: string }[];
}
// LearnScreenData.scene?, UnitQuestion.scene?, UnitQuestion.meaning? (wajib untuk soal pilih kalimat)
```

`validateCourse` mewajibkan semuanya untuk unit dengan `look: 'kampung'`, kecuali yang bertanda opsional di dalam `Scene`.

**Teks mengajar baru di Unit 1** (perlu ditinjau guru). Kata di antara tanda bintang digambar tebal dan diberi `lang="en"`.

| Tempat | id | en |
|---|---|---|
| `wordNotes.am` | Kata \*am\* dipakai dengan \*I\*. | Use \*am\* with \*I\*. |
| `wordNotes.is` | Kata \*is\* dipakai dengan \*she\*, \*he\*, satu benda, atau satu hewan. | Use \*is\* with \*she\*, \*he\*, one thing or one animal. |
| `wordNotes.are` | Kata \*are\* dipakai dengan \*you\*, \*we\*, dan \*they\*. | Use \*are\* with \*you\*, \*we\* and \*they\*. |
| m1 `meet` | Ini Rani. Saat bicara tentang dirinya, Rani bilang \*I\*. \*I\* artinya aku. | This is Rani. When she talks about herself, she says \*I\*. |
| m2 `meet` | Ini Sifa, teman Rani. \*She\* artinya dia, untuk perempuan. | This is Sifa, Rani's friend. Use \*she\* for a girl or a woman. |
| c2 `meet` | Ini Bayu, saudara laki-laki Rani. \*He\* artinya dia, untuk laki-laki. | This is Bayu, Rani's brother. Use \*he\* for a boy or a man. |
| m4 `meet` | Saat bicara dengan Sifa, Rani bilang \*you\*. \*You\* artinya kamu. | When Rani talks to Sifa, she says \*you\*. |
| m3 `rule` | Untuk satu benda atau satu hewan, pakai is. | For one thing or one animal, use is. |
| m4 `rule` | Kalau you, pakai are. | With you, use are. |
| m5 `rule` | We dan they pakai are. | We and they use are. |
| `intro` | (tetap) | Today you will learn am, is and are. |
| `canDo` | Sekarang kamu bisa memakai \*am\*, \*is\*, dan \*are\*. | Now you can use \*am\*, \*is\* and \*are\*. |
| p3 `meaning` | Kami di sekolah. | |
| q4 `meaning` | Buku itu baru. | |

**Teks mengajar baru di Unit 2** (perlu ditinjau guru)

| Tempat | id | en |
|---|---|---|
| m1 `rule` | I, you, we, dan they: kata kerjanya tetap. | With I, you, we and they, add nothing. |
| m2 `rule` | She, he, dan it: kata kerjanya ditambah s. | She, he and it: the verb takes s. |
| m3 `rule` | Sesudah ch, sh, atau o, s menjadi es. | After ch, sh or o, s becomes es. |
| m1 `meet` | Kalimat seperti ini untuk hal yang sering kamu lakukan. \*Play\* artinya bermain. | Use sentences like this for things you do often. |
| m2 `meet` | \*It\* dipakai untuk satu benda atau satu hewan. | Use \*it\* for one thing or one animal. |
| `wordNotes.play` | Kata \*play\* dipakai dengan \*I\*, \*you\*, \*we\*, dan \*they\*. | Use \*play\* with \*I\*, \*you\*, \*we\* and \*they\*. |
| `wordNotes.plays` | Kata \*plays\* dipakai dengan \*she\*, \*he\*, dan \*it\*. | Use \*plays\* with \*she\*, \*he\* and \*it\*. |
| `wordNotes.drink` | Kata \*drink\* dipakai dengan \*I\*, \*you\*, \*we\*, dan \*they\*. | Use \*drink\* with \*I\*, \*you\*, \*we\* and \*they\*. |
| `wordNotes.drinks` | Kata \*drinks\* dipakai dengan \*she\*, \*he\*, dan \*it\*. | Use \*drinks\* with \*she\*, \*he\* and \*it\*. |
| `wordNotes.read` | Kata \*read\* dipakai dengan \*I\*, \*you\*, \*we\*, dan \*they\*. | Use \*read\* with \*I\*, \*you\*, \*we\* and \*they\*. |
| `wordNotes.reads` | Kata \*reads\* dipakai dengan \*she\*, \*he\*, dan \*it\*. | Use \*reads\* with \*she\*, \*he\* and \*it\*. |
| `wordNotes.like` | Kata \*like\* dipakai dengan \*I\*, \*you\*, \*we\*, dan \*they\*. | Use \*like\* with \*I\*, \*you\*, \*we\* and \*they\*. |
| `wordNotes.likes` | Kata \*likes\* dipakai dengan \*she\*, \*he\*, dan \*it\*. | Use \*likes\* with \*she\*, \*he\* and \*it\*. |
| `wordNotes.watch` | Kata \*watch\* dipakai dengan \*I\*, \*you\*, \*we\*, dan \*they\*. | Use \*watch\* with \*I\*, \*you\*, \*we\* and \*they\*. |
| `wordNotes.watches` | Kata \*watches\* dipakai dengan \*she\*, \*he\*, dan \*it\*. | Use \*watches\* with \*she\*, \*he\* and \*it\*. |
| `wordNotes.go` | Kata \*go\* dipakai dengan \*I\*, \*you\*, \*we\*, dan \*they\*. | Use \*go\* with \*I\*, \*you\*, \*we\* and \*they\*. |
| `wordNotes.goes` | Kata \*goes\* dipakai dengan \*she\*, \*he\*, dan \*it\*. | Use \*goes\* with \*she\*, \*he\* and \*it\*. |
| `wordNotes.watchs` | \*Watch\* berakhiran \*ch\*, jadi tambahannya \*es\*, bukan \*s\*. | \*Watch\* ends in \*ch\*, so add \*es\*, not \*s\*. |
| `canDo` | Sekarang kamu bisa bercerita tentang kebiasaan. | Now you can talk about habits. |
| p4 alasan | \*My cat\* sama dengan \*it\*, jadi kata kerjanya ditambah \*s\*. | \*My cat\* is the same as \*it\*, so we add \*s\* to the verb. |
| p3 `meaning` | Dia menonton TV. |  |
| q4 `meaning` | Kami membaca buku. |  |
| p5 `prompt` | (tetap) Dia suka susu. | Talk about Bayu. His favorite drink: milk. |
| q5 `prompt` | (tetap) Dia membaca buku. | Talk about Sifa. Her hobby: books. |
| q6 `prompt` | (tetap) Dia pergi ke sekolah. | Talk about Bayu. Every morning: to school. |

**Teks mengajar baru di Unit 3** (perlu ditinjau guru)

| Bidang | Indonesia | Inggris |
|---|---|---|
| `intro` | Hari ini kamu belajar bercerita tentang yang sedang terjadi. | Today you will learn to say what is happening now. |
| m1 `rule` | Sedang terjadi? Kata kerjanya ditambah ing. | Happening now: the verb takes ing. |
| m1 `meet.now` | Kalimat seperti ini untuk yang sedang kamu lakukan sekarang. \*Now\* artinya sekarang. | Use sentences like this for things you are doing right now. |
| m2 `rule` | Kalau I, pakai am sebelum kata kerja ing. | With I, use am before an ing verb. |
| m3 `rule` | Kalau she, he, atau it, pakai is. | With she, he or it, use is. |
| m4 `rule` | Kalau you, we, atau they, pakai are. | With you, we or they, use are. |
| `wordNotes.play` | Kata \*play\* belum ditambah \*ing\*. | \*Play\* still needs \*ing\*. |
| `wordNotes.read` | Kata \*read\* belum ditambah \*ing\*. | \*Read\* still needs \*ing\*. |
| `wordNotes.watch` | Kata \*watch\* belum ditambah \*ing\*. | \*Watch\* still needs \*ing\*. |
| `wordNotes.reads` | Kata \*reads\* dipakai untuk kebiasaan, bukan untuk yang sedang terjadi. | Use \*reads\* for habits, not for something happening now. |
| `wordNotes.watches` | Kata \*watches\* dipakai untuk kebiasaan, bukan untuk yang sedang terjadi. | Use \*watches\* for habits, not for something happening now. |
| `wordNotes.am` | Kata \*am\* dipakai dengan \*I\*. | Use \*am\* with \*I\*. |
| `wordNotes.is` | Kata \*is\* dipakai dengan \*she\*, \*he\*, dan \*it\*. | Use \*is\* with \*she\*, \*he\* and \*it\*. |
| `wordNotes.are` | Kata \*are\* dipakai dengan \*you\*, \*we\*, dan \*they\*. | Use \*are\* with \*you\*, \*we\* and \*they\*. |
| `canDo` | Sekarang kamu bisa bercerita tentang yang sedang terjadi. | Now you can talk about what is happening. |
| p3 `meaning` | Mereka sedang bermain. |  |
| p5 `prompt` | (tetap) Dia sedang makan. | Talk about Bayu right now. In his hand: a bowl of rice. |
| q4 `meaning` | Aku sedang pergi ke sekolah. |  |
| q5 `prompt` | (tetap) Mereka sedang bermain bola. | Talk about Bayu and Sifa right now. Their game: football. |
| q6 `prompt` | (tetap) Aku sedang minum susu. | Talk about yourself right now. In your glass: milk. |
| c1, p1, q2 alasan | Untuk yang sedang terjadi, kata kerjanya ditambah \*ing\*. | For something happening now, we add \*ing\* to the verb. |
| c2, p4, q4, q6 alasan | Kalau \*I\*, kita pakai \*am\* sebelum kata kerja \*ing\*. | With \*I\*, we use \*am\* before an \*ing\* verb. |
| c3, p5, q3 alasan | Kalau \*she\*, \*he\*, atau \*it\*, kita pakai \*is\*. | With \*she\*, \*he\* or \*it\*, we use \*is\*. |
| c4, p3, q1, q5 alasan | Kalau \*you\*, \*we\*, atau \*they\*, kita pakai \*are\*. | With \*you\*, \*we\* or \*they\*, we use \*are\*. |
| p2 alasan | \*The dog\* sama dengan \*it\*, jadi kita pakai \*is\*. | \*The dog\* is the same as \*it\*, so we use \*is\*. |

**Teks mengajar baru di Unit 4** (perlu ditinjau guru)

| Bidang | Indonesia | Inggris |
|---|---|---|
| `intro` | Hari ini kamu belajar bercerita tentang yang sudah lewat. | Today you will learn to talk about the past. |
| m1 `rule` | Kalau sudah lewat, am dan is jadi was. | In the past, am and is become was. |
| m1 `meet` | Ini foto kemarin, jadi sudah lewat. \*Yesterday\* artinya kemarin. | This is a photo from yesterday. It shows the past. |
| m2 `rule` | Kalau I, she, he, atau it, pakai was. | With I, she, he or it, use was. |
| m3 `rule` | Kalau you, we, atau they, pakai were. | With you, we or they, use were. |
| `wordNotes.am` | Kata \*am\* untuk sekarang. Yang sudah lewat memakai \*was\*. | Use \*am\* for now. For the past, use \*was\*. |
| `wordNotes.is` | Kata \*is\* untuk sekarang. Yang sudah lewat memakai \*was\*. | Use \*is\* for now. For the past, use \*was\*. |
| `wordNotes.was` | Kata \*was\* dipakai dengan \*I\*, \*she\*, \*he\*, dan \*it\*. | Use \*was\* with \*I\*, \*she\*, \*he\* and \*it\*. |
| `wordNotes.were` | Kata \*were\* dipakai dengan \*you\*, \*we\*, dan \*they\*. | Use \*were\* with \*you\*, \*we\* and \*they\*. |
| `canDo` | Sekarang kamu bisa bercerita tentang yang sudah lewat. | Now you can talk about the past. |
| p3 `meaning` | Kemarin aku sedih. |  |
| q4 `meaning` | Tadi kami lapar. |  |
| p5 `prompt` | Tadi mereka di rumah. | Talk about Bayu and Sifa earlier today. Where? At home. |
| q5 `prompt` | Kemarin dia lelah. | Talk about Bayu yesterday. How did he feel? Tired. |
| q6 `prompt` | Tadi kami senang. | Talk about you and Sifa earlier today. How did you feel? Happy. |
| p1 `prompt_id` | Tadi kucing itu lapar. |  |
| c1, c2, p3, q3 alasan | Untuk yang sudah lewat, \*am\* dan \*is\* berubah jadi \*was\*. | For the past, \*am\* and \*is\* become \*was\*. |
| c3, p2, p5, q2, q4, q6 alasan | Kalau \*you\*, \*we\*, atau \*they\*, kita pakai \*were\*. | With \*you\*, \*we\* or \*they\*, we use \*were\*. |
| p1 alasan | \*The cat\* sama dengan \*it\*, jadi kita pakai \*was\*. | \*The cat\* is the same as \*it\*, so we use \*was\*. |
| p4 alasan | Di sini \*it\* artinya cuaca. Kalau \*it\*, kita pakai \*was\*. | Here \*it\* is the weather. With \*it\*, we use \*was\*. |
| q1, q5 alasan | Kalau \*I\*, \*she\*, \*he\*, atau \*it\*, kita pakai \*was\*. | With \*I\*, \*she\*, \*he\* or \*it\*, we use \*was\*. |
| p4 `hint` | it = cuaca → was | it = the weather → was |
| hadiah `ayunan` |  | I was at the park yesterday. |
| hadiah `mangkuk` |  | The cat was hungry. |
| hadiah `selimut` |  | It was cold last night. |

**Teks mengajar baru di Unit 5** (perlu ditinjau guru)

| Bidang | Indonesia | Inggris |
|---|---|---|
| `intro` | Hari ini kamu belajar kata kerja untuk yang sudah lewat. | Today you will learn verbs for the past. |
| m1 `rule` | Kalau sudah lewat, kata kerjanya ditambah ed. | In the past, the verb takes ed. |
| m1 `meet` | \*Played\* artinya bermain, untuk yang sudah lewat. | This photo is from yesterday. Use \*played\* for the past. |
| m2 `rule` | Kata kerjanya sama untuk semua orang, tanpa s. | Everyone uses the same form, without s. |
| m3 `rule` | Ada yang tidak ditambah ed: go jadi went. | Some verbs change: go becomes went. |
| m3 `meet` | \*Went\* artinya pergi, untuk yang sudah lewat. | \*Went\* is \*go\* for the past. |
| m4 `rule` | Eat jadi ate, dan see jadi saw. | Eat becomes ate, and see becomes saw. |
| m4 `meet` | \*Ate\* artinya makan, dan \*saw\* artinya melihat, untuk yang sudah lewat. | \*Ate\* is \*eat\* for the past. \*Saw\* is \*see\* for the past. |
| `wordNotes.play` | Kata \*play\* untuk kebiasaan. Yang sudah lewat memakai \*played\*. | Use \*play\* for habits. For the past, use \*played\*. |
| `wordNotes.plays` | Kata \*plays\* untuk kebiasaan. Yang sudah lewat memakai \*played\*. | Use \*plays\* for habits. For the past, use \*played\*. |
| `wordNotes.watches` | Kata \*watches\* untuk kebiasaan. Yang sudah lewat memakai \*watched\*. | Use \*watches\* for habits. For the past, use \*watched\*. |
| `wordNotes.walks` | Kata \*walks\* untuk kebiasaan. Yang sudah lewat memakai \*walked\*. | Use \*walks\* for habits. For the past, use \*walked\*. |
| `wordNotes.clean` | Kata \*clean\* untuk kebiasaan. Yang sudah lewat memakai \*cleaned\*. | Use \*clean\* for habits. For the past, use \*cleaned\*. |
| `wordNotes.go` | Kata \*go\* untuk kebiasaan. Yang sudah lewat memakai \*went\*. | Use \*go\* for habits. For the past, use \*went\*. |
| `wordNotes.goes` | Kata \*goes\* untuk kebiasaan. Yang sudah lewat memakai \*went\*. | Use \*goes\* for habits. For the past, use \*went\*. |
| `wordNotes.eat` | Kata \*eat\* untuk kebiasaan. Yang sudah lewat memakai \*ate\*. | Use \*eat\* for habits. For the past, use \*ate\*. |
| `wordNotes.see` | Kata \*see\* untuk kebiasaan. Yang sudah lewat memakai \*saw\*. | Use \*see\* for habits. For the past, use \*saw\*. |
| `wordNotes.sees` | Kata \*sees\* untuk kebiasaan. Yang sudah lewat memakai \*saw\*. | Use \*sees\* for habits. For the past, use \*saw\*. |
| `wordNotes.eated` | Kata \*eat\* tidak ditambah \*ed\*. Yang sudah lewat memakai \*ate\*. | Do not add \*ed\* to \*eat\*. For the past, use \*ate\*. |
| `wordNotes.played` | Kata \*played\* untuk yang sudah lewat. Untuk kebiasaan, kita pakai \*play\*. | Use \*played\* for the past. For habits, use \*play\*. |
| `wordNotes.walked` | Kata \*walked\* untuk yang sudah lewat. Untuk kebiasaan, kita pakai \*walk\*. | Use \*walked\* for the past. For habits, use \*walk\*. |
| `wordNotes.went` | Kata \*went\* untuk yang sudah lewat. Untuk kebiasaan, kita pakai \*go\*. | Use \*went\* for the past. For habits, use \*go\*. |
| `wordNotes.ate` | Kata \*ate\* untuk yang sudah lewat. Untuk kebiasaan, kita pakai \*eat\*. | Use \*ate\* for the past. For habits, use \*eat\*. |
| `canDo` | Sekarang kamu bisa bercerita tentang yang kamu lakukan kemarin. | Now you can say what you did yesterday. |
| p3 `meaning` | Tadi aku makan apel. |  |
| q4 `meaning` | Kemarin dia bermain game. |  |
| c3 `prompt_id` | Kemarin dia pergi ke taman. |  |
| p5 `prompt` | Tadi dia berjalan ke sekolah. | Talk about Bayu earlier today. To school, on foot. |
| q5 `prompt` | Tadi kami pergi ke taman. | Talk about you and Sifa earlier today. Where to? The park. |
| q6 `prompt` | Kemarin aku makan nasi. | Talk about yourself yesterday. In your bowl: rice. |
| c1, p1, p5, q1 alasan | Untuk yang sudah lewat, kata kerjanya ditambah \*ed\*. | For the past, we add \*ed\* to the verb. |
| c2, p4, q4 alasan | Untuk yang sudah lewat, kata kerjanya sama untuk semua orang. Kita tidak menambah \*s\*. | In the past, the verb is the same for everyone. We do not add \*s\*. |
| c3, p2, q2, q5 alasan | \*Go\* tidak ditambah \*ed\*. Untuk yang sudah lewat, kita pakai \*went\*. | \*Go\* does not take \*ed\*. For the past, we use \*went\*. |
| c4, q3 alasan | \*See\* tidak ditambah \*ed\*. Untuk yang sudah lewat, kita pakai \*saw\*. | \*See\* does not take \*ed\*. For the past, we use \*saw\*. |
| p3, q6 alasan | \*Eat\* tidak ditambah \*ed\*. Untuk yang sudah lewat, kita pakai \*ate\*. | \*Eat\* does not take \*ed\*. For the past, we use \*ate\*. |
| c1, p1, p5 `hint` | play → played | play → played |
| c2, p4 `hint` | I played, she played | I played, she played |
| c3, p2 `hint` | go → went | go → went |
| c4 `hint` | see → saw | see → saw |
| p3 `hint` | eat → ate | eat → ate |
| hadiah `burung` |  | I saw a bird yesterday. |
| hadiah `sapu` |  | I cleaned my room yesterday. |
| hadiah `apel` |  | I ate an apple. |

**Teks mengajar baru di Unit 6** (perlu ditinjau guru)

| Bidang | Indonesia | Inggris |
|---|---|---|
| `intro` | Hari ini kamu belajar bilang tidak dan bertanya tentang kemarin. | Today you will learn to say no and ask about yesterday. |
| m1 `rule` | Bilang tidak: did not. | To say no: did not. |
| m1 `meet` | Tanda silang artinya tidak. \*Did not\* untuk yang sudah lewat. | The cross means it did not happen. |
| m2 `rule` | Setelah did, kata kerja tidak berubah. | After did, the verb does not change. |
| m2 `meet` | \*Went\* jadi \*go\* lagi sesudah \*did\*. | \*Went\* goes back to \*go\* after \*did\*. |
| m3 `rule` | Bertanya: Did di depan. | To ask, put Did first. |
| m3 `meet` | Tanda tanya artinya Rani bertanya. \*Did\* di depan. | The question mark means Rani is asking. |
| `wordNotes.was` | Kata \*was\* untuk bercerita tentang keadaan. Untuk kegiatan yang tidak terjadi, pakai \*did not\*. | \*Was\* tells how something was. For an action that did not happen, use \*did not\*. |
| `wordNotes.Was` | \*Was\* untuk bertanya tentang keadaan. Untuk kegiatan, mulai dengan \*Did\*. | \*Was\* asks how something was. For an action, start with \*Did\*. |
| `wordNotes.Were` | \*Were\* untuk bertanya tentang keadaan. Untuk kegiatan, mulai dengan \*Did\*. | \*Were\* asks how something was. For an action, start with \*Did\*. |
| `wordNotes.no` | Kata \*no\* untuk menjawab. Di dalam kalimat, pakai \*did not\*. | \*No\* is an answer. Inside a sentence, use \*did not\*. |
| `wordNotes.went` | Sesudah \*did\*, pakai \*go\*, bukan \*went\*. | After \*did\*, use \*go\*, not \*went\*. |
| `wordNotes.ate` | Sesudah \*did\*, pakai \*eat\*, bukan \*ate\*. | After \*did\*, use \*eat\*, not \*ate\*. |
| `wordNotes.saw` | Sesudah \*did\*, pakai \*see\*, bukan \*saw\*. | After \*did\*, use \*see\*, not \*saw\*. |
| `wordNotes.played` | Sesudah \*did\*, pakai \*play\*, bukan \*played\*. | After \*did\*, use \*play\*, not \*played\*. |
| `wordNotes.plays` | Sesudah \*did\*, pakai \*play\*, tanpa s. | After \*did\*, use \*play\*, without s. |
| `wordNotes.go` | Sesudah \*did\*, kata \*go\* tetap \*go\*. | After \*did\*, \*go\* stays \*go\*. |
| `wordNotes.eat` | Sesudah \*did\*, kata \*eat\* tetap \*eat\*. | After \*did\*, \*eat\* stays \*eat\*. |
| `wordNotes.see` | Sesudah \*did\*, kata \*see\* tetap \*see\*. | After \*did\*, \*see\* stays \*see\*. |
| `wordNotes.play` | Sesudah \*did\*, kata \*play\* tetap \*play\*. | After \*did\*, \*play\* stays \*play\*. |
| `canDo` | Sekarang kamu bisa bilang tidak dan bertanya tentang kemarin. | Now you can say no and ask about yesterday. |
| p3 `meaning` | Apakah tadi kamu melihat burungnya? |  |
| q4 `meaning` | Kemarin dia tidak pergi ke sekolah. |  |
| c1 `prompt` | Kemarin dia tidak menonton TV. | She _____ not watch TV. |
| c2 `prompt` | Kemarin kami tidak pergi ke sekolah. | We did not _____ to school. |
| c3 `prompt` | Apakah kemarin dia pergi ke sekolah? | _____ she go to school? |
| p1 `prompt` | Tadi aku tidak makan. | I did _____ eat. |
| p2 `prompt` | Kemarin dia tidak bermain bola. | He did not _____ football. |
| p5 `prompt` | Kemarin dia tidak pulang. | Look at the photo of Sifa. The cross means no. |
| q1 `prompt` | Kemarin mereka tidak melihat burung. | They did not _____ a bird. |
| q2 `prompt` | Apakah tadi kamu menonton TV? | _____ you watch TV? |
| q3 `prompt` | Kemarin kami tidak bermain. | We _____ not play. |
| q5 `prompt` | Apakah kemarin dia pulang? | Ask about Bayu in the photo. |
| q6 `prompt` | Kemarin aku tidak makan nasi. | Talk about yourself in the photo. The cross means no. |
| c2 `rule` |  | did not play, not did not played |
| p2 `rule` |  | did not go, not did not went |
| p3 `rule` |  | Did you go, not Did you went |
| p5 `rule` |  | did not play, not did not played |
| q5 `rule` |  | Did he go, not Did he went |
| c1 alasan | \*Watch\* itu kegiatan, jadi untuk yang sudah lewat pakai \*did not\*. \*Was\* untuk keadaan. | \*Watch\* is something you do, so in the past use \*did not\*. \*Was\* is for how something was. |
| c2, p2, p3, p5, q1, q4, q5, q6 alasan | Setelah \*did\*, kata kerjanya kembali ke bentuk dasar. | After \*did\*, the verb goes back to its plain form. |
| c3 alasan | \*Go\* itu kegiatan, jadi bertanya yang sudah lewat pakai \*Did\*. \*Was\* untuk keadaan. | \*Go\* is something you do, so ask about the past with \*Did\*. \*Was\* is for how something was. |
| p1 alasan | Untuk yang sudah lewat, pasang \*did not\* sebelum kata kerja. \*No\* tidak dipasang di situ. | For the past, put \*did not\* before a verb. \*No\* does not go there. |
| p4 alasan | \*Play\* itu kegiatan, jadi bertanya yang sudah lewat pakai \*Did\*. \*Were\* untuk keadaan. | \*Play\* is something you do, so ask about the past with \*Did\*. \*Were\* is for how things were. |
| q2 alasan | \*Watch\* itu kegiatan, jadi bertanya yang sudah lewat pakai \*Did\*. \*Was\* untuk keadaan. | \*Watch\* is something you do, so ask about the past with \*Did\*. \*Was\* is for how something was. |
| q3 alasan | \*Play\* itu kegiatan, jadi untuk yang sudah lewat pakai \*did not\*. \*Was\* untuk keadaan. | \*Play\* is something you do, so in the past use \*did not\*. \*Was\* is for how something was. |
| c1, p1 `hint` | did not + verb | did not + verb |
| c2, p5 `hint` | \*did not play\*, bukan \*did not played\* | Say \*did not play\*, never \*did not played\* |
| c3, p4 `hint` | Did + siapa + kata kerja? | Did + who + verb? |
| p2 `hint` | \*did not go\*, bukan \*did not went\* | Say \*did not go\*, never \*did not went\* |
| p3 `hint` | \*Did you go\*, bukan \*Did you went\* | Say \*Did you go\*, never \*Did you went\* |
| hadiah `tas` |  | He did not go to school. |
| hadiah `bakul` |  | I did not eat rice. |
| hadiah `sandal` |  | Did he go home? |

**Progress** (`jumble_learn_v1`, tetap `v: 1`)

```ts
interface LearnState {
  // semua bidang lama tetap
  learnDays: { count: number; last: string | null };
  kampung?: Record<string, string>;            // unitId -> benda pilihan
  warung?: { day: string; done: string[] };    // hari terakhir, id kalimat yang sudah ditempel
  auto?: boolean;                              // lanjut otomatis
}
```

**Ragam soal (PR 21).** `practice` di JSON boleh berisi dua bentuk singkat, dirakit oleh `expandUnits` saat dimuat:

```ts
{ review: 'present-1-p3' }   // soal unit sebelumnya, disalin dengan id `<unit>-r1` dan wordNotes asalnya
{ id: 'present-2-g1', type: 'pick_scene', concepts: ['verb-s'], sentences: ['She plays football.', 'I play football.', 'We play football.'] }
```

Pada `pick_scene` kalimat pertama yang benar. Gambar dan arti tiap kalimat diambil dari layar atau soal yang sudah ada di unit ini atau sebelumnya. Soal ini hanya untuk Latihan.

**Sesi terputus**: kunci baru `jumble_session_v1`, berisi id unit, daftar layar, posisi, dan hitungan benar. Dihapus saat unit selesai. Data rusak atau tidak cocok dengan konten diabaikan dan sesi mulai dari awal bagian itu.

## 10. Nasib progress yang sudah tersimpan

| Data | Yang terjadi |
|---|---|
| Bagian yang selesai, unit yang terbuka | Tetap sama. Tidak ada yang terkunci lagi |
| XP, streak, target harian | Tetap tersimpan dan terbaca |
| Hari belajar | Diisi dari rekor streak. Bisa lebih kecil dari kenyataan, tidak pernah lebih besar |
| Unit yang sudah selesai sebelum desain baru | Anak memilih bendanya dari peta |
| Bidang baru yang rusak | Hanya bidang itu yang dikosongkan. Hari belajar yang rusak diisi ulang dari rekor streak |
| Kembali ke versi lama | Versi lama tetap membaca progress. Benda pilihan dan hari belajar hilang kalau versi lama sempat menulis; bagian yang selesai aman |

Nomor versi tidak dinaikkan karena kode sekarang mengosongkan seluruh progress bila `v` bukan 1.

## 11. Aksesibilitas dan perilaku umum

- Ketuk cukup untuk semuanya; seret hanya tambahan. Geseran pendek di tempat asal dihitung sebagai ketukan.
- Adegan punya satu `role="img"` dengan keterangan: arti kalimat (mode Indonesia) atau kalimat Inggrisnya (mode Inggris) kalau sudah benar, "Adegan menunggu kalimat" kalau belum, supaya jawabannya tidak bocor.
- Umpan balik dibacakan lewat `aria-live`. Fokus pindah ke isi layar setiap ganti layar.
- Benar dan belum pas tidak pernah dibedakan warna saja.
- Kalimat Inggris diberi `lang="en"`.
- Pilihan jawaban diacak sekali per soal dan tidak berubah selama soal itu tampil.
- Aplikasi tetap terbuka bila penyimpanan diblokir.
- Akun hanya ditawarkan di build yang sudah tersambung ke layanan akun.

## 12. Untuk ditinjau guru

**Kalimat Inggris baru di Unit 1 (PR 12b):** *You are happy.* (Kamu senang.) di Materi dan *You are a student.* (Kamu seorang murid.) di Coba. Kalimat lain tidak berubah. Yang juga baru adalah teks mengajar di bagian 9, dan tiga perintah susun kata dalam bahasa Inggris (p5, q5, q6) yang tadinya memuat jawabannya.

Adib menyerahkan keputusan isi Unit 1 pada 2 Januari 2027, jadi pekerjaan ini tidak menunggu tinjauan guru. **Belum ada guru yang meninjau kalimat dan teks ini.** Yang memeriksanya dua peninjau AI.

**Ragam soal (PR 21).** Tidak ada kalimat baru di gambar pilihan: semuanya sudah ada di unit ini atau sebelumnya. Yang baru adalah pilihan salah ketiga (sengaja salah) dan penjelasan katanya. **Belum ditinjau guru.**

| Unit | Pilihan salah yang ditambah | Soal ulangan | Kalimat soal pilih gambar (yang pertama benar) |
|---|---|---|---|
| 1 | tidak ada (sudah tiga) | tidak ada | *They are happy*; *I am happy*; *You are happy* |
| 2 | *reading*, *playing*, *liking*, *playing*, *drinking*, *watchs*, *We reading books* | present-1-p3 | *She plays football*; *He watches TV*; *We play football* |
| 3 | tidak ada (sudah tiga) | present-2-p3 | *She is reading a book*; *She reads books*; *We are reading* |
| 4 | *are*, *are*, *I were sad yesterday*, *is*, *is*, *are*, *were*, *We is hungry* | present-3-p2 | *We were at school*; *We are at school*; *I was at home yesterday* |
| 5 | *plays*, *I eats an apple*, *watch*, *cleans*, *goes*, *She play games yesterday* | past-1-p2 | *She watched TV last night*; *She watches TV*; *They watched TV last night* |
| 6 | *was*, *Did you sees the bird?*, *Was*, *sees*, *Were*, *were*, *She did not goes to school* | past-2-p3 | *He did not play football*; *He played football yesterday*; *Did you play?* |

Penjelasan kata yang baru atau diubah (salah pertama di Latihan):

- Unit 2, *reading, playing, liking, drinking*: Untuk kebiasaan, kata kerja tidak ditambah *ing*.
- Unit 4, *are*: Kata *are* dipakai dengan *you*, *we*, dan *they*, dan hanya untuk sekarang.
- Unit 5, *plays*: Akhiran *s* untuk kebiasaan *she*, *he*, dan *it*. Yang sudah lewat memakai *played*. (diubah)
- Unit 5, *watches*: Akhiran *es* untuk kebiasaan *she*, *he*, dan *it*. Yang sudah lewat memakai *watched*. (diubah)
- Unit 5, *eats*: Yang sudah lewat memakai *ate*, bukan *eats*.
- Unit 5, *cleans*: Yang sudah lewat memakai *cleaned*, bukan *cleans*.
- Unit 5, *watch*: Kata *watch* untuk kebiasaan. Yang sudah lewat memakai *watched*.
- Unit 6, *no*: Kata *no* tidak dipakai di depan kata kerja. Sesudah *did*, pakai *not*. (diubah)
- Unit 6, *sees*: Sesudah *did*, pakai *see*, tanpa s.
- Unit 6, *goes*: Sesudah *did*, pakai *go*, tanpa es.
- Unit 6, *were*: Kata *were* untuk bercerita tentang keadaan. Untuk kegiatan yang tidak terjadi, pakai *did not*.

**Yang diputuskan untuk Unit 1**

| Hal | Keputusan |
|---|---|
| *You are* baru muncul di kuis | Dapat satu layar Materi dan satu Coba sendiri, sebelum *we* dan *they* |
| *The ball are red* dan benda jamak | Tidak dijelaskan di Unit 1, karena benda lebih dari satu belum diajarkan. Coba c3 kini menawarkan *am* dan *is*, bukan *are* yang baru diajarkan sesudahnya |
| Gambar yang sulit ditebak (m2, q1, q6) | Balon ucapan untuk *you*, kepala lebih menoleh, pose tenang untuk *They are at home* |
| Aturan tanpa "dan" ("You, we, they pakai are.") | Hilang karena layarnya dipecah. Unit lain menunggu Tahap 5 |
| "Katanya sudah benar" | "Kata-katanya sudah benar", karena "katanya" terbaca "kata orang" |
| "Today you learn" dan "Satu benda atau hewan: pakai is." | Lihat `intro` dan m3 `rule` di bagian 9 |

**Unit 2 (PR 14).** Satu kalimat berubah: p1 dari *She reads books* menjadi *He reads books*, karena kalimat yang sama muncul lagi di kuis (q5). Teks mengajarnya ada di bagian 9. Aturan grammarnya tetap. Belum ada guru yang meninjaunya.

**Unit 3 (PR 15).** Satu kalimat berubah: q4 dari *I am reading.* menjadi *I am going to school.* (Aku sedang pergi ke sekolah.), karena *I am reading* sudah menjadi contoh Materi. Aturan *am* kini menyebut kata kerja *ing*, supaya tidak bertabrakan dengan *I play* di Unit 2. Teks mengajarnya ada di bagian 9. Aturan grammarnya tetap. Belum ada guru yang meninjaunya.

**Unit 4 (PR 16).** Tiga kalimat berubah: c3 dari *They were happy yesterday.* menjadi *You were happy yesterday.* (Kemarin kamu senang.), karena kalimat *You* tadinya baru muncul di kuis; q2 dari *You were very kind.* menjadi *You were sad yesterday.* (Kemarin kamu sedih.), karena *kind* tidak bisa digambar; q4 dari *We were friends.* menjadi *We were hungry.* (Tadi kami lapar.), karena kalimat lamanya terbaca seolah sudah tidak berteman. Pilihan salah di c2 berubah dari *were* menjadi *is*, karena *were* baru diajarkan di layar berikutnya dan *is* menjadi *was* belum pernah dilatih. Teks mengajarnya ada di bagian 9. Aturan grammarnya tetap. Belum ada guru yang meninjaunya.

**Diputuskan di Unit 4:** *Yesterday he was tired* (past-1-q5) juga diterima, karena sama benarnya. Di Kalimat hari ini kata *yesterday* di ujung contoh tidak ikut disusun, supaya papannya muat di ponsel.

**Unit 5 (PR 17).** Tiga kalimat berubah: c3 dari *We went to the park yesterday.* menjadi *He went to the park yesterday.* (Kemarin dia pergi ke taman.), karena hampir sama dengan q5; q4 dari *She played football yesterday.* menjadi *She played games yesterday.* (Kemarin dia bermain game.), karena kalimat yang sama sudah menjadi contoh Materi; q6 dari *I ate rice this morning.* menjadi *I ate rice yesterday.* (Kemarin aku makan nasi.), karena enam keping tidak muat di ponsel kecil. Pilihan di c3 kini *goes* dan *went*, mengikuti *he*. Teks mengajarnya ada di bagian 9. Aturan grammarnya tetap. Belum ada guru yang meninjaunya.

**Diputuskan di Unit 5:** keping susun kata paling panjang sembilan huruf, sepanjang *yesterday*. Semua tempat di papan selebar keping terpanjang, jadi keping yang lebih panjang membuat papannya empat baris di ponsel selebar 360 px.

**Unit 6 (PR 18).** Enam kalimat berubah: m2 dari *He did not go.* menjadi *He did not go to school.* dan p5 dari *She did not go.* menjadi *She did not go home.*, karena tanpa tujuan tidak bisa digambar; p3 dari *Did you see it?* menjadi *Did you see the bird?*; q4 dari *She did not go home.* menjadi *She did not go to school.*; q1 dari *They did not eat rice.* menjadi *They did not see a bird.*, supaya tidak memberi tahu jawaban q6; q6 dari *I did not watch TV.* menjadi *I did not eat rice.*, karena kalimat susun kata dengan lima tempat hanya muat di ponsel kecil kalau kepingnya paling panjang enam huruf. Teks mengajarnya ada di bagian 9. Aturan grammarnya tetap. Belum ada guru yang meninjaunya.

**Diputuskan di Unit 6:** kalimat susun kata dengan lima tempat atau lebih memakai keping paling panjang enam huruf. Dijaga tes.

**Gambar yang dulu gagal** (semua sudah diselesaikan; kolom Usul adalah jalan yang dipakai)

| Id | Kalimat | Masalah | Usul |
|---|---|---|---|
| past-3-m2, p5 | He / She did not go. | Tanpa tujuan tidak bisa digambar | Tambah tujuan, misalnya *to school* |
| past-3-p3 | Did you see it? | *it* tidak menunjuk apa pun | Ganti dengan benda |
| past-3-c2, c3 | We did not go to school. / Did she go to school? | Terbaca pulang; siluet terbaca "ya" | Tas tergantung di rumah; balon bertanda tanya |

`present-3-p2` dan `past-1-p1` gagal karena hewan belum bisa menjadi subjek. Itu selesai dengan spec ini.

## 13. Syarat selesai dan tanda gagal

Syarat Tahap 4 ditulis sebagai tabel di Tugas 12 rencana. Perkiraan ketukan Unit 1, dari masuk sampai layar Selesai:

| | Sekarang | Baru |
|---|---|---|
| Pembuka | 1 | 0 |
| Materi | 4 | 5 |
| Coba | 12 | 5 |
| Latihan | 17 | 7 |
| Pembuka kuis | 1 | 1 |
| Kuis | 24 | 18 |
| **Semua benar** | **59** | **36** |
| **Satu salah di kuis** | **62** | **39** (turun 37%) |

Sejak PR 21 Latihan Unit 1 bertambah satu soal pilih gambar, satu ketukan lagi: 37 dan 40 (turun 35%).

Kalau lanjut otomatis dimatikan, tiap jawaban benar menambah satu ketukan: 52 dan 55. Target 43 hanya berlaku untuk setelan bawaan.

**Arah ini dihentikan dan dibicarakan lagi kalau:**
- Kurang dari 3 dari 4 gambar contoh Materi Unit 1 lolos. Satu gambar lolos kalau paling sedikit 2 dari 3 orang dewasa yang belum melihat spec menyebut artinya dengan benar, tanpa teks. Ini diperiksa sebelum 15 adegan lain digambar.
- Saat dipakai anak (uji anak dilewati, jadi dilihat sesudah tayang), lebih dari separuh anak tidak bisa menjelaskan kenapa adegan berubah, atau mengetuk acak untuk melihat reaksi salah.

## 14. Risiko yang diterima

- Gambar dan aturan adegan adalah pekerjaan terbesar. Kalimat baru di masa depan butuh adegan.
- Siluet di Latihan membocorkan jumlah orang. Dibiarkan, karena Latihan memang dibantu; Kuis tidak menampilkan adegan sebelum dijawab.
- Tempat kosong di papan susun kata membocorkan jumlah kata, juga di Kuis. Dibiarkan, karena tanpa itu anak tidak bisa menukar kata di tempatnya.
- Sebagian besar kata salah di Unit 1 tidak mengubah adegan (bagian 6). Kalau bagi anak ini terasa datar, pertanyaan guru nomor 3 didahulukan.
- Reaksi salah bisa lebih lucu daripada jawaban benar. Karena itu reaksinya dibuat tenang.
- Uji anak dilewati atas keputusan Adib pada 2 Januari 2027. Kalau ada bagian yang membingungkan anak, kita baru tahu sesudah tayang. Skripnya tetap ada di `docs/uji/` dan bisa dipakai kapan saja.
- Sampai PR tiap unit selesai di Tahap 5, unit yang belum dikerjakan masih bergaya lama dan masih menampilkan XP. Kalau hasil Tahap 4 tayang lebih dulu, anak akan melihat dua gaya.
