# Jumble

Webapp belajar grammar bahasa Inggris untuk anak SD Indonesia, buatan Menako Studio. Kebanyakan dipakai di HP, tetap nyaman untuk orang dewasa. Tayang di https://jumble-omega.vercel.app.

Tiap unit berjalan dalam tiga tahap: **Materi** (aturan dan contoh yang digambar), **Latihan** (pilih kata, pilih kalimat, susun kalimat, pilih gambar), lalu **Kuis** tanpa petunjuk. Selesai satu unit, anak memilih satu benda untuk kampungnya di peta. Tidak ada hati, liga, hitung mundur, atau paywall.

Isinya enam unit: Present (to be, simple present, present continuous) dan Past (was/were, simple past, negatif dan tanya). Future tertulis "Segera hadir". Antarmuka tersedia dalam bahasa Indonesia (bawaan) dan Inggris.

## Menjalankan

Butuh Node.js 22.18 atau yang lebih baru (tes menjalankan berkas TypeScript langsung).

```bash
npm install
npm run dev
```

| Perintah | Gunanya |
|---|---|
| `npm test` | Tes aturan belajar dan isi unit |
| `npm run lint` | ESLint, harus nol galat |
| `npm run build` | Periksa tipe lalu build produksi |

Saat `npm run dev`, halaman `/adegan?unit=present-1` menampilkan semua gambar satu unit untuk diperiksa.

## Akun (opsional)

Tanpa pengaturan, build produksi menyembunyikan akun dan kemajuan disimpan di perangkat. Saat `npm run dev`, layar akun tetap tampil dalam mode demo (tidak ada yang dikirim). Untuk menyambungkan akun sungguhan, isi `.env`:

```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

Skema database ada di `supabase/schema.sql`.

## Menambah atau mengubah soal

Isi tiap unit ada di `src/content/units/*.json`, urutan unit di `src/content/course.json`. Aturannya diperiksa oleh `validateCourse` di `src/content/schema.ts`: soal hanya boleh menguji konsep yang sudah diajarkan, tiap kalimat butuh adegan, tiap kata salah butuh penjelasan. Jalankan `npm test` sesudah mengubah isi.

## Dokumen

- `PROJECT_STATE.md`: susunan kode dan keadaan sekarang.
- `docs/superpowers/specs/2027-01-jumble-redesign-anak.md`: keputusan desain.
- `docs/superpowers/plans/2027-01-jumble-redesign-anak.md`: rencana per PR.
