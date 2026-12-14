# Jumble: alur akun (rancangan singkat)

Tanggal: 2026-12-14. Sumber: feedback Allan (CEO) di "Open Jumble.pdf", halaman diagram "Basic User Flow". Pilihan pendekatan: Cara A, disetujui Adib.

## Maksud

Allan ingin kerangka alur tahap 1 yang sederhana supaya mudah ditambah atau dikurangi nanti:

```
Buka Jumble → Punya akun?
  ya    → Dashboard (peta belajar)
  tidak → Buat akun → [Verifikasi: opsional] → Dashboard → pilih unit → belajar
```

Verifikasi ditandai merah: "hanya masukan, bisa perlu bisa tidak". Diagram disebut sugesti; usulan lain boleh ditambahkan.

## Tujuan

- Pengguna bisa buat akun dengan email dan password, atau dengan Google.
- Pengguna yang sudah punya akun bisa masuk dan langsung ke peta.
- Verifikasi email bisa dinyalakan atau dimatikan tanpa mengubah kode.

## Bukan tujuan

- Sinkronisasi progres belajar baru (`jumble_learn_v1`) ke cloud. Hari ini hanya catatan bintang lama yang disinkronkan. Teks di layar tidak boleh menjanjikan "progres tersimpan di semua perangkat".
- Lupa password, ganti email, hapus akun, profil lengkap.
- Mengubah kerangka aplikasi di luar layar pertama dan satu halaman baru.

## Anti-tujuan

- Anak yang hanya ingin mencoba terhalang oleh formulir.
- Meminta data di luar email dan password.

## Pendekatan yang dipertimbangkan

- **A. Tamu tetap bisa, akun opsional (dipilih).** Tiga jalan di layar pertama. Cocok untuk aplikasi anak dan mengikuti diagram Allan.
- B. Akun wajib: setia ke diagram, tapi menghalangi anak yang hanya mencoba.
- C. Hanya ganti layar pertama dan pakai modal Google yang ada: belum ada daftar email maupun verifikasi.

## Rancangan

**Layar pertama (`Onboarding`, langkah 0).** Tombol utama "Buat akun". Tombol kedua "Saya sudah punya akun". Tautan teks "Coba dulu tanpa akun" menjalankan orientasi seperti sekarang (bahasa, target harian, cara belajar).

**Halaman baru `/akun`** satu komponen, tiga keadaan:

1. Buat akun: email, password (minimal 8 karakter), tombol "Buat akun", pemisah, tombol "Lanjut dengan Google", tautan "Sudah punya akun? Masuk".
2. Masuk: email, password, tombol "Masuk", tombol Google, tautan "Belum punya akun? Buat akun".
3. Cek email: "Kami kirim tautan ke {email}", tombol "Kirim ulang", tombol "Lanjut belajar dulu".

Label selalu terlihat, galat tampil di bawah kolom yang bersangkutan, atribut `autocomplete` benar (`email`, `new-password`, `current-password`), target sentuh minimal 44 px, tombol pakai `PrimaryButton` dan `ActionBar` yang sudah ada. Tanpa dependensi baru.

**Tujuan setelah berhasil.**

| Kejadian | Tujuan |
| --- | --- |
| Masuk berhasil | `/lessons` |
| Daftar berhasil dan langsung dapat sesi | `/` pada langkah bahasa (orientasi), lalu `/lessons` |
| Daftar berhasil tapi butuh verifikasi | keadaan "Cek email"; "Lanjut belajar dulu" membuka orientasi sebagai tamu |
| Tautan verifikasi diklik | `/lessons`, sudah masuk |
| Pengguna sudah masuk membuka `/` | langsung `/lessons` |

**Verifikasi opsional tanpa kode tambahan.** `signUp` dari Supabase mengembalikan sesi bila "Confirm email" mati di dashboard Supabase, dan tidak mengembalikan sesi bila hidup. Kode cukup membaca ada atau tidaknya sesi. Allan yang memutuskan nyala atau matinya, di dashboard.

**`AuthContext`.** Tambah `signUpWithEmail`, `signInWithEmail`, `resendVerification`. Galat dilempar dan ditampilkan di halaman, bukan lewat `alert`. Kode `signInWithGoogle` yang ada tidak diubah.

**Mode demo (tanpa env Supabase).** Daftar dan masuk disimulasikan seperti Google yang sudah ada. Email berakhiran `.verify` memicu keadaan "Cek email" supaya layar itu bisa dicoba. Ini keputusan saya, bukan permintaan Allan.

**Validasi.** Fungsi murni `validateCredentials` (format email, panjang password) di `src/lib/`, diuji dengan `node --test`.

**Teks.** Dua bahasa (id dan en) di dua berkas `translation.json`, nada sama dengan layar yang ada. Profil tetap punya tombol Google; tidak diubah.

## Diserahkan ke pelaksana

Susunan visual halaman `/akun` di dalam gaya yang sudah ada (token `duo-*`, `card`, `ChoiceCard`). Pesan galat per kasus Supabase (email sudah terdaftar, password salah, terlalu banyak percobaan).

## Keputusan yang bukan milik saya

- Allan: verifikasi email dinyalakan atau tidak (pengaturan Supabase).
- Allan atau penasihat hukum: persetujuan orang tua untuk anak yang membuat akun.
- Allan: apakah progres belajar disinkronkan ke akun (tahap berikutnya).

## Verifikasi

Di browser dalam mode demo, lebar 375 dan 1280: daftar, masuk, tamu, keadaan Cek email, galat validasi, navigasi papan ketik. Daftar email sungguhan hanya bisa dites bila URL dan anon key Supabase tersedia.
