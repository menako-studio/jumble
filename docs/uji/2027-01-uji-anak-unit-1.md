# Skrip uji anak: peta dan Unit 1

15 menit per anak, 3 sampai 5 anak SD, satu per satu. Tujuannya mencari bagian yang tidak dipahami anak. Yang diuji aplikasinya, bukan anaknya.

**Status: dilewati atas keputusan Adib, 2 Januari 2027.** Skrip ini tetap bisa dipakai sesudah desainnya tayang.

## Jangan mulai sebelum

- [ ] Tiap anak punya izin orang tua atau wali (bagian "Izin").

Kalimat dan teks mengajar Unit 1 sudah diputuskan (spec bagian 12), tetapi belum ditinjau guru. Kalau ada guru yang sempat membacanya sebelum uji, lebih baik.

## Data anak

Repo ini publik. Nama, sekolah, usia persis, rekaman, dan lembar izin **disimpan di luar repo**. Di catatan uji, anak disebut A1 sampai A5, dan kelas ditulis sebagai "1-3" atau "4-6". Yang boleh di-commit hanya skrip ini dan ringkasan berupa hitungan di bagian terakhir.

## Izin

Bacakan atau kirim ke orang tua, simpan jawabannya di luar repo:

> Kami sedang mencoba aplikasi belajar bahasa Inggris buatan kami. Anak Anda akan memakainya di HP sekitar 15 menit dan menjawab beberapa pertanyaan. Kami mencatat apa yang ia ketuk dan katakan, tanpa nama, dan tidak merekam wajah atau suara. Ia boleh berhenti kapan saja. Boleh?

Kalau ingin merekam layar atau suara, minta izin tambahan yang menyebutnya.

Ke anak: "Kami mau tahu bagian mana dari aplikasi ini yang membingungkan. Ini bukan ulangan. Tidak ada jawaban yang salah untuk kami. Kalau mau berhenti, bilang saja." Lanjutkan hanya kalau ia mau.

## Menyiapkan HP

Desain baru belum ada di situs utama. Jalankan dari laptop, HP di Wi-Fi yang sama:

```bash
git switch feat/anak-isi-unit-1
```

```bash
npm run build && npm run preview -- --host
```

1. Buka alamat "Network" yang tercetak (contoh `http://192.168.x.x:4173`) di **tab privat**.
2. Pastikan yang muncul layar sambutan dengan tombol "Mulai belajar". Kalau ada tombol "Buat akun", yang terbuka bukan build ini.
3. Kunci putaran layar ke tegak. Tata letak mendatar belum dikerjakan.
4. Nyalakan suara dan coba tombol "Dengar" sekali. Kalau HP tidak punya suara Inggris, catat.
5. Matikan setelan "kurangi gerak" di HP. Kalau menyala, jawaban benar tidak lanjut sendiri.
6. **Antar anak:** tutup semua tab privat, buka tab privat baru, ulangi langkah 1 dan 2.

Pratinjau Vercel dari PR meminta login, jadi jangan dipakai di HP anak, dan jangan mengubah pengaturan perlindungannya demi uji ini.

## Jalannya, 15 menit

| Menit | Isi |
|---|---|
| 0-2 | Izin anak, serahkan HP |
| 2-11 | Tugas bebas |
| 11-15 | Pertanyaan penutup |

**Tugas, satu kalimat saja:** "Coba pakai aplikasi ini sampai kamu dapat sesuatu untuk kampungmu."

Penguji diam. Kalau anak bertanya, jawab "Menurutmu bagaimana?". Bantu hanya kalau macet lebih dari 1 menit, dan catat di layar mana. Enam ketukan pertama (bahasa, target, "Mulai") boleh dibantu dibacakan.

## Yang diamati

Isi satu kolom per anak. Catat apa yang anak lakukan dan katakan, bukan tafsiran.

| Yang diamati | Cara mencatat | A1 | A2 | A3 | A4 | A5 |
|---|---|---|---|---|---|---|
| Menebak acak | Mengetuk jawaban sebelum sempat membaca: berapa kali | | | | | |
| Sengaja salah untuk melihat reaksi | Ya/tidak, dan apa katanya | | | | | |
| Waktu membaca | Materi: membaca dulu, atau langsung "Lanjut" | | | | | |
| "Dengar" | Dipakai berapa kali | | | | | |
| "Petunjuk" | Dipakai berapa kali, dan apakah sesudahnya bisa menjawab | | | | | |
| "Jangan lanjut dulu" | Dipakai atau tidak | | | | | |
| 1,8 detik cukup? | Bilang "tunggu", terlihat bingung, atau mengetuk layar yang sudah berganti | | | | | |
| "Rani = *I*" | Lihat pertanyaan 2 | | | | | |
| *You* = yang diajak bicara | Di "You are happy": siapa yang senang, menurut anak | | | | | |
| "Kata-katanya sudah benar" | Kalau muncul: apakah anak menukar urutan, atau mengganti kata | | | | | |
| Macet | Layar dan berapa lama | | | | | |
| Selesai sampai benda | Ya/tidak, dan menit ke berapa | | | | | |

## Pertanyaan penutup

Tanyakan apa adanya. Jangan beri contoh jawaban. Tulis jawaban anak dengan kata-katanya.

1. Buka peta lalu ketuk bendanya. "Ini dari mana?"
2. Tunjuk Rani. "Ini siapa? Kalau dia bicara tentang dirinya sendiri, dia bilang apa dalam bahasa Inggris?"
3. Buka satu soal di Latihan lewat peta, ketuk satu kata. "Tadi gambarnya berubah. Kenapa?"
4. "Bagian mana yang paling susah?"
5. "Kalau besok dibuka lagi, menurutmu ada apa di sana?"
6. "Mau main lagi sekarang, atau sudah cukup?" Catat pilihannya, dan apakah ia benar-benar lanjut.

## Tanda desain ini gagal

Dari spec bagian 13. Kalau salah satu terjadi, arah ini dihentikan dan dibicarakan lagi sebelum Tahap 5.

| Tanda | Batas untuk 3 anak | 4 anak | 5 anak |
|---|---|---|---|
| Tidak bisa menjelaskan kenapa adegan berubah (pertanyaan 3) | 2 | 3 | 3 |
| Mengetuk acak untuk melihat reaksi salah | 2 | 3 | 3 |

"Bisa menjelaskan" berarti anak menghubungkan perubahan gambar dengan kata yang diketuk, dengan kata-katanya sendiri. "Karena salah" saja belum cukup.

Hal lain yang perlu diperbaiki di PR berikutnya kalau muncul pada 2 anak atau lebih (usul, bukan batas dari spec): macet di layar yang sama, tidak menemukan tombol lanjut, layar berganti sebelum selesai dibaca, atau tidak tahu harus apa di peta.

## Ringkasan (boleh di-commit)

Isi sesudah uji. Hanya hitungan dan pola, tanpa nama, sekolah, usia persis, atau kutipan yang bisa mengenali anak.

| Hal | Hasil |
|---|---|
| Tanggal uji | |
| Jumlah anak, per kelompok kelas (1-3 / 4-6) | |
| Sampai mendapat benda | dari |
| Bisa menjelaskan kenapa adegan berubah | dari |
| Mengetuk acak untuk melihat reaksi salah | dari |
| "Rani = *I*" dipahami | dari |
| Memakai "Jangan lanjut dulu" | dari |
| 1,8 detik terlalu cepat | dari |
| Layar tempat macet | |
| Tanda gagal terpenuhi? | |
| Diperbaiki di PR 13 | |
