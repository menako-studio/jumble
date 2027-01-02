# Keadaan proyek

Diperbarui 2 Januari 2027. Keputusan desain ada di [spec](docs/superpowers/specs/2027-01-jumble-redesign-anak.md); berkas ini hanya peta kode dan keadaan sekarang.

## Teknologi

React 19, TypeScript 6, Vite 8, Tailwind 3, React Router 7, Framer Motion, i18next, Lucide, `@dnd-kit/core` (seret di susun kata; ketuk selalu cukup), Supabase (opsional). Suara dari Web Audio dan Web Speech, tanpa berkas audio. Deploy: Vercel, tiap push ke `main` langsung tayang.

## Rute

| Alamat | Isi |
|---|---|
| `/` | Layar awal untuk pengguna baru, selain itu langsung ke peta |
| `/lessons` | Peta kampung. Lembar Profil, hadiah, dan Kalimat hari ini dibuka lewat parameter alamat |
| `/play/:id` | Sesi satu unit |
| `/akun` | Daftar dan masuk; dialihkan bila akun tidak tersedia |
| `/adegan` | Pemeriksaan gambar, hanya saat pengembangan |

## Susunan kode

```
src/
  content/     course.json, units/*.json, schema.ts (bentuk data dan validasi), index.ts
  learn/       aturan murni: progress, session, answer, rewards, scene, resume, storage
  components/
    session/   layar Materi, Latihan, Kuis, Selesai
    map/       peta, dinding warung, panel hari ini
    scene/     gambar orang, benda, dan tempat (SVG dari data)
    learn/     layar awal dan kerangka halaman
    profile/   lembar Profil
    ui/        Modal
  context/     AuthContext.tsx, useAuth.ts
  lib/         akun, suara, penyimpanan lokal, Supabase
  locales/     id, en
tests/         node --test
```

Aturan belajar diletakkan di `learn/` dan `content/` supaya bisa diuji tanpa browser. Gaya dan warna: `tailwind.config.js` dan `src/index.css`. Di HP mendatar (`datar:`), sesi menjadi dua kolom.

## Penyimpanan di perangkat

| Kunci | Isi |
|---|---|
| `jumble_learn_v1` | Tahap selesai, XP, streak, target harian, hadiah, pengaturan |
| `jumble_session_v1` | Sesi yang terputus |
| `jumble_completed_lessons` | Bintang per unit, dikirim ke Supabase kalau akun menyala |
| `jumble_lang`, `jumble_audio_muted`, `jumble_guest_uid` | Bahasa, suara, id tamu |

## Keadaan sekarang

- Enam unit Present dan Past tayang. Future "Segera hadir".
- Di situs tayang Supabase belum disambungkan, jadi akun tersembunyi.
- Kalau akun dinyalakan: kemajuan belum benar-benar tersinkron (`lesson_id` di database bertipe UUID, di kode `present-1`, dan tabelnya merujuk ke baris `users` dan `lessons` yang tidak dibuat aplikasi). Perbaiki sebelum menyalakan.

## Belum dilakukan

- Teks dan kalimat soal belum ditinjau guru (daftarnya di spec bagian 12).
- Belum diuji ke anak, di HP sungguhan, atau dengan pembaca layar.
- Persetujuan orang tua untuk akun anak, serta nasib XP dan streak, menunggu Allan.
- Bundle JS masih satu berkas (±894 kB, ±263 kB sesudah gzip).
