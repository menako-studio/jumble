# Alur akun Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pengguna bisa membuat akun (email atau Google), masuk, dan tetap bisa mencoba sebagai tamu; verifikasi email mengikuti pengaturan Supabase.

**Architecture:** Satu halaman baru `/akun` dengan tiga keadaan (daftar, masuk, cek email). Logika validasi dan pemetaan galat berupa fungsi murni di `src/lib/authForm.ts`. `AuthContext` mendapat tiga fungsi baru yang melempar kode galat; halaman menampilkannya sebagai teks, bukan `alert`.

**Tech Stack:** React 19, react-router-dom, `@supabase/supabase-js`, react-i18next, Tailwind, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-14-jumble-alur-akun-design.md`

## Global Constraints

- Tanpa dependensi baru.
- Password minimal 8 karakter. Hanya email dan password yang diminta.
- Semua teks dua bahasa (id dan en) di `src/locales/{id,en}/translation.json`, di bawah kunci `learn.account`.
- Label kolom selalu terlihat, galat di bawah kolomnya, target sentuh minimal 44 px, `autocomplete` benar.
- `signInWithGoogle` dan `ProfileModal` tidak diubah.
- Teks tidak menjanjikan progres tersimpan di semua perangkat.

## Review Focus

- Email dengan spasi di ujung: dipangkas sebelum divalidasi dan dikirim.
- Daftar dengan email yang sudah terdaftar saat verifikasi hidup: Supabase mengembalikan `identities: []` tanpa galat; harus tampil sebagai "sudah terdaftar".
- Klik ganda tombol kirim: tidak mengirim dua kali (tombol nonaktif saat memproses).
- Jaringan putus: pesan umum, bukan layar kosong.
- Pengguna sudah masuk membuka `/akun`: diarahkan ke `/lessons`.

---

### Task 1: Validasi dan pemetaan galat

**Files:**
- Create: `src/lib/authForm.ts`
- Test: `tests/authForm.test.ts`

**Interfaces:**
- Produces:
  - `export type FieldError = 'required' | 'invalid' | 'short'`
  - `export function validateCredentials(email: string, password: string): { email?: FieldError; password?: FieldError }`
  - `export type AuthFailure = 'exists' | 'wrong' | 'unconfirmed' | 'rate' | 'weak' | 'network' | 'unknown'`
  - `export function authFailure(err: unknown): AuthFailure`

- [ ] **Step 1: Tes gagal.** `validateCredentials('', '')` mengembalikan `{email:'required', password:'required'}`; `'a@b'` → `email:'invalid'`; `' a@b.co '` dengan password `'12345678'` → `{}`; password `'1234567'` → `password:'short'`. `authFailure({code:'user_already_exists'})` → `'exists'`; `{code:'invalid_credentials'}` → `'wrong'`; `{code:'email_not_confirmed'}` → `'unconfirmed'`; `{code:'over_email_send_rate_limit'}` dan `{status:429}` → `'rate'`; `{code:'weak_password'}` → `'weak'`; `new TypeError('Failed to fetch')` → `'network'`; `{}` dan `null` → `'unknown'`.
- [ ] **Step 2: Jalankan** `npm test` — gagal karena modul belum ada.
- [ ] **Step 3: Implementasikan** kedua fungsi di `src/lib/authForm.ts`. Email dipangkas lalu dicek dengan pola `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`. Tanpa impor React.
- [ ] **Step 4: Jalankan** `npm test` — lulus.

### Task 2: Fungsi akun di AuthContext

**Files:**
- Modify: `src/context/AuthContext.tsx`

**Interfaces:**
- Consumes: `authFailure` dari Task 1.
- Produces, ditambahkan ke `AuthContextType`:
  - `signUpWithEmail(email: string, password: string): Promise<{ needsVerification: boolean }>`
  - `signInWithEmail(email: string, password: string): Promise<void>`
  - `resendVerification(email: string): Promise<void>`
  - Semua melempar `new Error(code)` dengan `code: AuthFailure`.

- [ ] **Step 1: Implementasikan** ketiganya. Mode nyata: `supabase.auth.signUp` dengan `options.emailRedirectTo = ${origin}/lessons`; `needsVerification = !data.session`; bila `data.user?.identities?.length === 0` lempar `exists`. `signInWithPassword` untuk masuk. `supabase.auth.resend({ type: 'signup', email })` untuk kirim ulang. Email dipangkas di sini juga.
- [ ] **Step 2: Mode demo (`IS_DEMO`).** Daftar dan masuk memasang `AppUser` demo seperti Google demo (`isGuest: false`, `provider: 'email'`). Email berakhiran `.verify` membuat `signUpWithEmail` mengembalikan `needsVerification: true` tanpa memasang pengguna. Kirim ulang tidak melakukan apa-apa.
- [ ] **Step 3:** `npx tsc -b` bersih.

### Task 3: Halaman /akun dan teks

**Files:**
- Create: `src/pages/AccountPage.tsx`
- Modify: `src/App.tsx`, `src/locales/id/translation.json`, `src/locales/en/translation.json`

**Interfaces:**
- Consumes: `useAuth()` (Task 2), `validateCredentials` dan `authFailure` (Task 1), `PrimaryButton`, `ActionBar` dari `components/learn/PrimaryButton`.
- Produces: rute `/akun` (`<AccountPage />`); membaca `location.state?.mode` bernilai `'signup' | 'signin'`, bawaan `'signup'`.

- [ ] **Step 1: Teks** di `learn.account`: judul daftar dan masuk, label email dan password, bantuan password, tombol daftar, masuk, Google, pemisah, tautan pindah mode, judul dan isi Cek email (`{{email}}`), kirim ulang, "Lanjut belajar dulu", kembali, dan satu pesan per `FieldError` dan `AuthFailure`.
- [ ] **Step 2: Komponen** `AccountPage` dengan keadaan `mode: 'signup' | 'signin' | 'check'`. Tata letak mengikuti `Onboarding` (header dengan tombol kembali bundar, `main` maksimum 560 px, `ActionBar`). Kolom password punya tombol tampilkan/sembunyikan dengan `aria-pressed`. Galat kolom memakai `aria-invalid` dan `aria-describedby`; galat dari server di `role="alert"`. Tombol dinonaktifkan selama memproses.
- [ ] **Step 3: Tujuan.** Masuk berhasil → `navigate('/lessons', {replace:true})`. Daftar berhasil tanpa verifikasi → `navigate('/', {replace:true, state:{orientation:true}})`. Daftar butuh verifikasi → mode `check`; "Lanjut belajar dulu" → `navigate('/', {replace:true, state:{orientation:true}})`. Pengguna yang sudah masuk (`!user.isGuest`) saat halaman dibuka → `<Navigate to="/lessons" replace />`, kecuali sedang di mode `check` untuk sesi yang baru dibuat.
- [ ] **Step 4: Rute** `/akun` di `App.tsx`.
- [ ] **Step 5:** `npx tsc -b` bersih.

### Task 4: Layar pertama dan arah navigasi

**Files:**
- Modify: `src/components/learn/Onboarding.tsx`, `src/pages/HomePage.tsx`, kedua `translation.json`

**Interfaces:**
- Consumes: rute `/akun` dengan `state.mode` (Task 3).
- Produces: `OnboardingProps.startStep?: number` (bawaan 0).

- [ ] **Step 1: Layar pertama.** Di langkah 0, `PrimaryButton` utama menjadi "Buat akun" (ke `/akun`, mode `signup`); di bawahnya tombol "Saya sudah punya akun" (ke `/akun`, mode `signin`) bergaya sekunder dengan tinggi minimal 56 px; tautan teks "Coba dulu tanpa akun" memajukan ke langkah 1. Ikon profil di header dan tombol lama "Sudah pernah main? Masuk" dihapus karena digantikan.
- [ ] **Step 2: `startStep`** dipakai sebagai nilai awal `step`; tombol kembali di langkah awal tetap menuju langkah sebelumnya bila ada, dan tidak tampil di langkah 0.
- [ ] **Step 3: `HomePage`.** `hasStarted(state) || !user.isGuest` → `/lessons`, kecuali `location.state?.orientation` benar; dalam kasus itu `Onboarding` dibuka dengan `startStep={1}`.
- [ ] **Step 4:** `npx tsc -b`, `npx eslint` pada berkas yang disentuh, `npm test`.

### Task 5: Verifikasi di browser (mode demo)

- [ ] Lebar 375 dan 1280: layar pertama; daftar (→ orientasi bahasa → peta); masuk (→ peta); tamu (→ orientasi → peta); email `a@b.verify` (→ Cek email → Lanjut belajar dulu); galat validasi kosong, email salah, password pendek; papan ketik dan fokus; konsol tanpa galat. Bersihkan `localStorage` setelahnya.
