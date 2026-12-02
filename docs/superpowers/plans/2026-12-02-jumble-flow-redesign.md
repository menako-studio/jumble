# Jumble Flow Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengganti flow Jumble dengan jalur belajar tiga tenses bergaya Duolingo, di mana tiap unit berjalan Materi → Latihan → Kuis, dan Present bisa dimainkan dari awal sampai akhir.

**Architecture:** Konten hidup sebagai JSON di `src/content/` dan divalidasi oleh fungsi murni. Semua aturan (status titik, streak, XP, alur sesi) ada di modul murni di `src/learn/` yang dites dengan `node --test`. Komponen React baru di `src/components/learn/` hanya membaca modul itu; pemain lama dan halaman daftar lama tidak diubah dan tidak lagi dirutekan.

**Tech Stack:** React 19, TypeScript 6, Vite 8, Tailwind 3, react-router-dom 7, framer-motion, @dnd-kit, i18next, lucide-react, canvas-confetti. Tes: `node --test` bawaan Node 26 (tanpa dependency baru).

**Spec:** `docs/superpowers/specs/2026-12-02-jumble-flow-redesign-design.md` (disetujui 2 Desember 2026, D1–D11). Mockup sumber: `docs/superpowers/specs/2026-12-02-mockups/*.dc.html` (HTML dengan gaya inline; ukuran dan warna di sana adalah acuan).

## Global Constraints

- Tidak ada dependency baru.
- Konten grammar adalah placeholder dan ditandai `"placeholder": true`; sesi menampilkan label "Isi contoh".
- Pemain lama (`src/components/game/JumbleLevel.tsx` dan sekitarnya), `src/pages/LessonsPage.tsx`, 184 pelajaran lama, tutor AI, dan `heartsManager` tidak diubah dan tidak dihapus. Mereka hanya tidak lagi dirutekan.
- Progress bar memakai `ProgressBar` yang ada dan kelas `.progress-track` / `.progress-fill`. Tidak ada gaya progress bar baru. Bar dikerjakan satu per satu; yang berikut baru dimulai setelah yang sebelumnya diperiksa di browser dengan data nyata.
- Satu aksi utama per layar. Tidak ada hati, tidak ada emoji, tidak ada tombol tutor AI di layar yang bisa dicapai.
- Ukuran (spec 7.5): tombol utama tinggi ≥ 56 px dan lebar penuh; pilihan jawaban dan ubin kata tinggi ≥ 56 px; jarak antar-target ≥ 12 px; jarak dari tepi ≥ 16 px; teks konten ≥ 18 px; tidak ada teks < 14 px; layar sesi tidak menggulir pada 375 × 667; ketukan diabaikan 300 ms setelah layar berganti.
- Benar/salah tidak hanya dibedakan dengan warna: selalu ada ikon dan teks.
- Semua gerak mengikuti `prefers-reduced-motion`.
- Bahasa antarmuka default Indonesia; Inggris bisa dipilih di profil. Semua teks baru masuk ke `src/locales/{id,en}/translation.json` di bawah kunci `learn`.
- Modul di `src/learn/` dan `src/content/schema.ts` harus murni: hanya mengimpor modul murni lain dengan akhiran `.ts` eksplisit, dan hanya `import type` untuk tipe. Tanpa `import.meta`, `localStorage`, atau React.
- Cabang kerja: `feat/flow-redesign`, dibuat dari `feat/ui-ux-overhaul`. Satu commit per langkah "Commit".
- Lint: `npm run lint` punya 9 galat bawaan sebelum pekerjaan ini. Berkas baru tidak boleh menambah galat; periksa dengan `npx eslint src/learn src/content src/components/learn src/pages tests`.
- Setelah tiap tugas UI: `npm run build` lolos, lalu periksa di browser pada 375 × 667 dan 1280 × 800.

## Review Focus

1. Nilai rusak atau versi lama di localStorage `jumble_learn_v1` (bukan JSON, bentuk salah, angka negatif): aplikasi mulai dari keadaan kosong, tidak macet. Dites di Tugas 2 (`parseState`).
2. URL langsung ke tahap atau unit yang masih terkunci, unit "segera", atau id pelajaran lama (`/play/past-1?stage=quiz`, `/play/a1-present-be`): diarahkan ke `/lessons`, tidak menampilkan kuis. Dites di Tugas 2 (`resolveEntry`), diperiksa di browser di Tugas 6.
3. Ketukan ganda pada "Periksa" atau "Lanjut": jawaban tidak terhitung dua kali dan layar tidak terlompati. Dites di Tugas 5.
4. Jam perangkat mundur atau hari berganti di tengah sesi: streak tidak turun karena jam mundur, dan tidak naik dua kali dalam satu hari. Dites di Tugas 2.
5. Semua soal kuis dijawab salah: sesi tetap berakhir di 100%, memberi 1 bintang, dan membuka unit berikutnya. Dites di Tugas 5.

---

## File Structure

| Berkas | Tanggung jawab |
|--------|----------------|
| `src/content/schema.ts` (baru) | Tipe konten, `validateCourse`, `unitOrder`, `pick`. Murni. |
| `src/content/course.json` (baru) | Tiga tense dan sembilan unit: id, judul, topik. |
| `src/content/units/<id>.json` (baru, 9 berkas) | Isi satu unit: `learn`, `practice`, `quiz`. |
| `src/content/index.ts` (baru) | Pemuat Vite: `course`, `units`, `playableOrder`, `getUnit`. |
| `src/learn/config.ts` (baru) | Angka gamifikasi. |
| `src/learn/progress.ts` (baru) | Keadaan belajar: status titik, kunci, streak, target harian, XP. Murni. |
| `src/learn/session.ts` (baru) | Reducer sesi dan penilaian. Murni. |
| `src/learn/storage.ts` (baru) | Baca/tulis localStorage dan hook React. |
| `src/learn/useTapGuard.ts` (baru) | Penahan ketukan 300 ms. |
| `src/components/learn/*.tsx` (baru) | `LearnLayout`, `StatsChips`, `LearnPath`, `UnitBanner`, `PathNode`, `ProgressCards`, `SessionHeader`, `LearnScreen`, `ChoiceQuestion`, `JumbleQuestion`, `QuestionView`, `FeedbackSheet`, `QuizIntro`, `DoneScreen`, `LearnSession`. |
| `src/pages/LearnPage.tsx` (baru) | Peta belajar di `/lessons`. |
| `src/pages/PlayPage.tsx` (ubah) | Memuat `LearnSession` untuk id unit; id lain diarahkan ke `/lessons`. |
| `src/pages/HomePage.tsx` (tulis ulang) | Beranda: logo, satu kalimat, tombol "Mulai". |
| `src/App.tsx` (ubah) | `/lessons` → `LearnPage`. |
| `src/components/ui/ProgressBar.tsx` (ubah) | Tambah prop `label?: string`. Gaya tidak berubah. |
| `src/components/profile/ProfileModal.tsx` (ubah) | XP, streak, rekor, bahasa, suara. |
| `src/i18n.ts`, `src/locales/*/translation.json`, `tailwind.config.js`, `src/index.css` (ubah) | Bahasa default, teks baru, dua warna hijau gelap, kontras tombol. |
| `tests/*.test.ts` (baru) | Tes modul murni dan validasi konten. Di luar `src/` supaya tidak ikut `tsc -b`. |

Penyimpangan dari spec bagian 12, keduanya keputusan pelaksana:
- Judul dan topik unit pindah dari berkas unit ke `course.json`, supaya unit "segera" (belum punya berkas isi) tetap bisa tampil di peta.
- Bintang disimpan dengan `saveLocalProgress(unitId, stars)` (lokal saja), bukan `saveProgress`, supaya tidak memicu sinkronisasi Supabase yang skemanya belum cocok (spec bagian 17).

---

### Task 0: Cabang, dokumen, dan penjalan tes

**Files:**
- Modify: `package.json` (scripts)
- Create: `tests/smoke.test.ts`

- [ ] **Step 1:** `git checkout -b feat/flow-redesign`
- [ ] **Step 2:** Tambah skrip `"test": "node --test \"tests/**/*.test.ts\""` di `package.json`.
- [ ] **Step 3:** Tulis `tests/smoke.test.ts` yang mengimpor `calculateStars` dari `../src/lib/starCalculator.ts` dan menegaskan `calculateStars(0, 4).stars === 3`.
- [ ] **Step 4:** Run `npm test`. Expected: 1 tes lolos. Ini membuktikan Node menjalankan TypeScript repo tanpa alat tambahan.
- [ ] **Step 5: Commit** dua kali: `docs: add flow redesign spec, mockups, research and plan` (isi `docs/`, `reports/`, `research_notes/`), lalu `chore: add node test runner script`.

---

### Task 1: Skema konten dan `validateCourse`

**Files:**
- Create: `src/content/schema.ts`, `src/content/course.json`, `src/content/units/present-1.json`
- Test: `tests/content.test.ts`

**Interfaces:**
- Produces:

```ts
export type Lang = 'id' | 'en';
export type Text = { id: string; en?: string };
export interface CourseUnitRef { id: string; title: Text; topic: string }
export interface CourseTense { id: string; label: Text; gloss: Text; units: CourseUnitRef[] }
export interface Course { tenses: CourseTense[] }
export interface LearnScreenData {
  concept: string;
  rule: Text;                                   // judul layar, paling banyak 8 kata
  example: { words: string[]; highlight: number[] };
  meaning?: Text;                               // paling banyak 12 kata
  image?: string;
}
export type UnitQuestion = Question & { concepts: string[]; hint?: Text };   // Question dari src/types/index.ts
export interface Unit {
  id: string; tense: string; placeholder?: boolean;
  learn: LearnScreenData[]; practice: UnitQuestion[]; quiz: UnitQuestion[];
}
export function unitOrder(course: Course): string[];
export function pick(text: Text | undefined, lang: Lang): string;            // jatuh ke `id` bila `en` kosong; '' bila undefined
export function validateCourse(course: Course, units: Record<string, Unit>): string[];   // [] = sah; tiap galat berbentuk "<unitId>: <pesan>"
```

Aturan `validateCourse` (unit di `course` tanpa entri di `units` berarti "segera" dan dilewati):
1. Tiap unit punya ≥ 1 `learn`, ≥ 1 `practice`, ≥ 1 `quiz`.
2. Tiap soal punya ≥ 1 `concepts`, dan tiap konsep sudah diperkenalkan `learn` unit itu atau unit sebelumnya menurut `unitOrder`.
3. Tiap `type` di `quiz` sudah muncul di `practice` unit itu atau unit sebelumnya.
4. Id unit unik di `course`; id soal unik di seluruh unit.
5. Tiap kunci di `units` terdaftar di `course`, dan `unit.tense` sama dengan tense tempatnya terdaftar.
6. Bentuk soal: `fill_in_blank` punya `_____` di `prompt`; `fill_in_blank` dan `multiple_choice` punya 2–4 `options` yang memuat `correctAnswer`; `jumble` punya `correctAnswer` berupa larik dan `jumbledOptions` yang memuat semua katanya.
7. Batas teks: `rule` ≤ 8 kata, `meaning` ≤ 12 kata (keduanya untuk tiap bahasa yang diisi); `highlight` berada dalam rentang `example.words`.

`course.json`: tense `present` (label "Present", gloss id "Sekarang" / en "Now"), `past` ("Past", "Lampau" / "Before"), `future` ("Future", "Nanti" / "Later"). Unit dan topik:

| id | title | topic |
|----|-------|-------|
| present-1 | Present 1 | am, is, are |
| present-2 | Present 2 | I play, she plays |
| present-3 | Present 3 | I am playing |
| past-1 | Past 1 | was, were |
| past-2 | Past 2 | played, went |
| past-3 | Past 3 | did not, did you? |
| future-1 | Future 1 | will |
| future-2 | Future 2 | going to |
| future-3 | Future 3 | will or going to |

`present-1.json` (placeholder): 3 layar materi (konsep `be-i-am`, `be-she-is`, `be-they-are`; judul "Kalau I, pakai am." / "With I, use am." dan seterusnya), 2 soal latihan (`fill_in_blank` dengan `hint` seperti "I → am", lalu `jumble`), 4 soal kuis (`fill_in_blank` ×3, `jumble` ×1). Tiap soal mengisi `prompt`, `prompt_id`, `explanation.rule`, `explanation.detailedReason` dan `explanation.detailedReason_id` (satu kalimat alasan). Untuk `jumble`, `prompt_id` adalah arti kalimatnya dalam bahasa Indonesia dan `prompt` adalah petunjuk Inggris yang tidak memuat jawabannya.

- [ ] **Step 1: Write the failing tests** di `tests/content.test.ts`. Pembantu `course1(units)` membuat kursus satu tense; `unit(over)` membuat unit sah minimal.

```ts
test('unit sah lolos', () => assert.deepEqual(validateCourse(c, { u1 }), []));
test('aturan 1: unit tanpa materi ditolak', () => assert.match(validateCourse(c, { u1: { ...u1, learn: [] } })[0], /^u1: .*learn/));
test('aturan 2: konsep yang belum diajarkan ditolak', () => /* soal kuis u1 memakai konsep "x" */ assert.match(errs[0], /^u1: .*x/));
test('aturan 2: konsep dari unit sebelumnya diterima', () => assert.deepEqual(validateCourse(c2, { u1, u2 }), []));
test('aturan 2: konsep dari unit sesudahnya ditolak', () => assert.equal(validateCourse(c2, { u1: usesConceptOfU2, u2 }).length, 1));
test('aturan 3: jenis soal kuis yang belum ada di latihan ditolak', () => assert.match(errs[0], /jumble/));
test('aturan 4: id soal ganda ditolak', () => assert.match(errs[0], /q1/));
test('aturan 5: unit tak terdaftar ditolak', () => assert.match(validateCourse(c, { u1, ghost })[0], /^ghost: /));
test('aturan 6: fill_in_blank tanpa _____ ditolak', ...);
test('aturan 6: pilihan tanpa jawaban benar ditolak', ...);
test('aturan 7: rule 9 kata ditolak', ...);
test('unit segera dilewati', () => assert.deepEqual(validateCourse(c2, { u1 }), []));
test('konten repo sah', () => {
  const course = JSON.parse(readFileSync('src/content/course.json', 'utf8'));
  const units = Object.fromEntries(readdirSync('src/content/units').map(f => { const u = JSON.parse(readFileSync(`src/content/units/${f}`, 'utf8')); return [u.id, u]; }));
  assert.deepEqual(validateCourse(course, units), []);
  assert.equal(unitOrder(course).length, 9);
});
test('pick jatuh ke id', () => assert.equal(pick({ id: 'a' }, 'en'), 'a'));
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL, modul `schema.ts` belum ada.
- [ ] **Step 3:** Tulis `schema.ts`, `course.json`, `units/present-1.json`.
- [ ] **Step 4:** Run `npm test`. Expected: semua lolos.
- [ ] **Step 5: Commit** `feat(content): add course schema, validation and first placeholder unit`

---

### Task 2: Keadaan belajar (`progress.ts`) dan angka gamifikasi

**Files:**
- Create: `src/learn/config.ts`, `src/learn/progress.ts`
- Test: `tests/progress.test.ts`

**Interfaces:**
- Produces:

```ts
// config.ts
export const XP = { firstTry: 10, retry: 5, unitBonus: 20, replayBonus: 5 } as const;
export const DAILY_GOAL = 3;
export const TAP_GUARD_MS = 300;
export const STREAK_CALLOUTS: readonly number[] = [3, 5];

// progress.ts
export type Stage = 'learn' | 'practice' | 'quiz';
export const STAGES: readonly Stage[];                    // urutan tetap
export type NodeStatus = 'done' | 'active' | 'locked';
export interface LearnState {
  v: 1;
  stages: Record<string, number>;                         // unitId → jumlah tahap selesai, 0..3
  xp: number;
  streak: { current: number; best: number; lastDay: string | null };   // hari lokal 'YYYY-MM-DD'
  daily: { day: string | null; count: number };
}
export function emptyState(): LearnState;
export function parseState(raw: string | null): LearnState;            // apa pun yang tidak sah → emptyState()
export function dayKey(d: Date): string;
export function activeNode(s: LearnState, order: string[]): { unitId: string; stage: Stage } | null;
export function nodeStatus(s: LearnState, order: string[], unitId: string, stage: Stage): NodeStatus;
export function unitStatus(s: LearnState, order: string[], unitId: string): NodeStatus;
export function resolveEntry(s: LearnState, order: string[], unitId: string, requested: Stage | null): Stage | null;
export function completeStage(s: LearnState, order: string[], unitId: string, stage: Stage, today: string): LearnState;
export function addXp(s: LearnState, amount: number): LearnState;
export function currentStreak(s: LearnState, today: string): number;
export function dailyCount(s: LearnState, today: string): number;
export function tenseProgress(s: LearnState, unitIds: string[]): { done: number; total: number };
export function hasStarted(s: LearnState): boolean;
```

`order` selalu daftar unit yang punya isi, dalam urutan kursus. Aturan:
- Unit ke-n terbuka bila unit ke-(n−1) punya 3 tahap selesai. Unit pertama selalu terbuka.
- Titik aktif: tahap pertama yang belum selesai pada unit terbuka pertama yang belum selesai. `null` bila semua selesai.
- `resolveEntry`: `null` bila unit tidak ada di `order` atau masih terkunci, atau bila tahap yang diminta indeksnya lebih besar dari jumlah tahap selesai. Tanpa permintaan: tahap pertama yang belum selesai, atau `'learn'` bila unit sudah selesai.
- `completeStage`: tidak mengubah apa pun bila `resolveEntry` untuk tahap itu `null`. Jumlah tahap selesai tidak pernah turun. Streak dan hitungan harian tetap berjalan untuk tahap yang diulang.
- Streak: hari yang sama → tetap; kemarin → +1; lebih lama atau belum pernah → 1; `today` lebih awal dari `lastDay` (jam mundur) → streak dan `lastDay` tidak berubah. `best` adalah nilai tertinggi yang pernah dicapai.
- `currentStreak`: `current` bila `lastDay` adalah hari ini, kemarin, atau lebih baru dari hari ini; selain itu 0.
- `tenseProgress.done`: unit dengan 3 tahap selesai. `total`: panjang `unitIds`.

- [ ] **Step 1: Write the failing tests** (`const order = ['a', 'b']`):

```ts
test('awal: materi unit pertama aktif, sisanya terkunci', () => {
  const s = emptyState();
  assert.deepEqual(activeNode(s, order), { unitId: 'a', stage: 'learn' });
  assert.equal(nodeStatus(s, order, 'a', 'practice'), 'locked');
  assert.equal(nodeStatus(s, order, 'a', 'quiz'), 'locked');
  assert.equal(unitStatus(s, order, 'b'), 'locked');
});
test('materi selesai membuka latihan, bukan kuis', () => {
  const s = completeStage(emptyState(), order, 'a', 'learn', '2026-12-02');
  assert.equal(nodeStatus(s, order, 'a', 'learn'), 'done');
  assert.equal(nodeStatus(s, order, 'a', 'practice'), 'active');
  assert.equal(nodeStatus(s, order, 'a', 'quiz'), 'locked');
});
test('tahap tidak bisa dilompati', () => assert.deepEqual(completeStage(emptyState(), order, 'a', 'quiz', d).stages, {}));
test('kuis selesai membuka unit berikutnya', ...);            // activeNode → { unitId: 'b', stage: 'learn' }
test('semua selesai: tidak ada titik aktif', ...);            // activeNode === null
test('resolveEntry menolak tahap terkunci, unit terkunci, unit tak dikenal', ...);   // ketiganya null
test('resolveEntry tanpa permintaan memberi tahap berikutnya; learn bila unit selesai', ...);
test('mengulang tahap tidak menurunkan kemajuan', ...);       // stages.a tetap 3
test('streak: hari pertama 1, hari yang sama tetap 1, besok 2, lewat sehari kembali 1, best 2', ...);
test('streak: melintasi akhir bulan dan akhir tahun', ...);   // '2026-12-31' → '2027-01-01' naik 1
test('streak: jam mundur tidak mengubah streak', ...);
test('currentStreak 0 setelah lewat sehari tanpa menulis keadaan', ...);
test('dailyCount naik per tahap, termasuk ulangan, dan 0 di hari baru', ...);
test('tenseProgress menghitung unit yang tuntas', ...);       // { done: 1, total: 2 }
test('parseState: null, "x", "{}", versi lain, stages negatif → emptyState()', ...);
test('parseState: keadaan sah dikembalikan utuh', ...);
test('hasStarted', ...);
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Tulis `config.ts` dan `progress.ts`. Hitung "kemarin" dengan `new Date(y, m - 1, d - 1)` lalu `dayKey`, bukan dengan mengurangi 86.400.000 ms.
- [ ] **Step 4:** Run `npm test`. Expected: semua lolos.
- [ ] **Step 5: Commit** `feat(learn): add progress, streak and daily goal rules`

---

### Task 3: Penyimpanan dan pemuat konten

**Files:**
- Create: `src/learn/storage.ts`, `src/content/index.ts`

**Interfaces:**
- Consumes: `LearnState`, `parseState`, `emptyState` (Tugas 2); `Course`, `Unit`, `unitOrder`, `validateCourse` (Tugas 1); `getLocalProgress` dari `src/hooks/useSupabase.ts`.
- Produces:

```ts
// storage.ts
export const LEARN_KEY = 'jumble_learn_v1';
export function readLearnState(): LearnState;
export function updateLearnState(fn: (s: LearnState) => LearnState): LearnState;   // baca, ubah, tulis, kirim event 'jumble_learn_updated'
export function useLearnState(): LearnState;                    // useSyncExternalStore; juga mendengar event 'storage'
export function useUnitStars(): Record<string, number>;         // dari getLocalProgress(); segar kembali pada 'jumble_progress_updated'
export function today(): string;                                // dayKey(new Date())

// content/index.ts
export const course: Course;
export const units: Record<string, Unit>;                       // import.meta.glob('./units/*.json', { eager: true })
export const playableOrder: string[];                           // unitOrder(course) yang punya isi
export function getUnit(id: string): Unit | undefined;
```

`useLearnState` harus mengembalikan objek yang sama selama string mentahnya sama (simpan pasangan mentah → hasil urai), karena `useSyncExternalStore` meminta snapshot stabil. `content/index.ts` memanggil `validateCourse` saat modul dimuat dan, bila `import.meta.env.DEV`, mencetak galatnya ke `console.error`.

- [ ] **Step 1:** Tulis kedua berkas.
- [ ] **Step 2:** Run `npm run build`. Expected: lolos.
- [ ] **Step 3: Commit** `feat(learn): add local storage layer and content loader`

---

### Task 4: Peta belajar (`/lessons`) dengan tiga tenses

**Files:**
- Create: `src/components/learn/LearnLayout.tsx`, `StatsChips.tsx`, `LearnPath.tsx`, `UnitBanner.tsx`, `PathNode.tsx`, `src/pages/LearnPage.tsx`
- Modify: `src/App.tsx`, `src/i18n.ts`, `src/locales/id/translation.json`, `src/locales/en/translation.json`, `tailwind.config.js`, `src/index.css`

**Interfaces:**
- Consumes: Tugas 1–3.
- Produces: `LearnLayout({ children, aside? })` (menu, bar atas ponsel, slot panel kanan); `StatsChips()`; `LearnPath()`; `LearnPage`.

Acuan visual: `Peta.dc.html` (ponsel) dan `PetaDesktop.dc.html`. Keputusan yang mengikat:
- Titik henti: `lg` (1024 px). Di bawahnya: bar atas (nama app, streak, XP) dan menu bawah tetap di dasar layar. Mulai `lg`: menu kiri 240 px, jalur di tengah (lebar maksimal 560 px), panel kanan 340 px.
- Menu: "Belajar" (`/lessons`, `aria-current="page"`) dan "Profil" (membuka `ProfileModal` yang ada). Tinggi butir ≥ 56 px.
- Tiap unit: `UnitBanner` lalu tiga `PathNode` (Materi, Latihan, Kuis) berselang-seling kiri-kanan, masing-masing dengan label teks di bawahnya.
- `PathNode` aktif adalah `<Link to="/play/<unitId>?stage=<stage>">` berwarna hijau dengan label "Mulai" (atau "Lanjut" bila unit itu sudah punya tahap selesai). Selesai: `<Link>` emas dengan centang. Terkunci: `<div>` abu dengan gembok dan teks pembaca layar `learn.path.locked`. Ukuran lingkaran 76 × 66 px di ponsel, 68 × 60 px mulai `lg`.
- `UnitBanner`: label "PRESENT, UNIT 2", topik sebagai `<h2>`. Selesai: tampilkan bintang dari `useUnitStars()`. Terkunci: abu dengan gembok. "Segera" (unit tanpa isi): abu redup dengan teks "Segera", tanpa titik.
- Di ponsel, tiap tense dibuka baris judul (label dan gloss); bar kemajuannya baru ditambahkan di Tugas 8.
- Saat dibuka, jalur menggulir titik aktif ke tengah layar (`scrollIntoView({ block: 'center' })`).
- Warna baru di `tailwind.config.js`: `duo.green.deep: '#357f00'`, `duo.green.deeper: '#245a00'`, `duo.green.ink: '#2f7000'`. Banner aktif memakai `bg-duo-green-deep` dengan garis bawah `deeper`.
- Kontras tombol (disetujui bersama mockup): di `src/index.css`, `.btn-success` menjadi `bg-duo-green-dark border-duo-green-ink hover:bg-duo-green-deep`. Aturan lain di berkas itu tidak disentuh.
- `src/i18n.ts`: bahasa default menjadi `'id'` bila `jumble_lang` kosong.
- Panel kanan pada tugas ini hanya berisi `StatsChips`. Kartu "Hari ini" dan "Kemajuan" datang di Tugas 8 dan 9.

Teks baru (`learn.*`), id / en:

| Kunci | id | en |
|-------|----|----|
| `nav.label` | Menu utama | Main menu |
| `nav.learn` | Belajar | Learn |
| `nav.profile` | Profil | Profile |
| `stage.learn` / `stage.practice` / `stage.quiz` | Materi / Latihan / Kuis | Lesson / Practice / Quiz |
| `path.unitLabel` | {{tense}}, unit {{n}} | {{tense}}, unit {{n}} |
| `path.start` / `path.continue` | Mulai / Lanjut | Start / Continue |
| `path.done` | {{stage}}, selesai | {{stage}}, done |
| `path.locked` | Terkunci. Selesaikan tahap sebelumnya. | Locked. Finish the step before this one. |
| `path.soon` | Segera | Coming soon |
| `stats.streak` | Streak {{count}} hari | {{count}}-day streak |
| `stats.xp` | {{count}} XP | {{count}} XP |

- [ ] **Step 1:** Tambah warna, ubah `.btn-success`, bahasa default, dan teks.
- [ ] **Step 2:** Tulis komponen dan `LearnPage`; rutekan `/lessons` ke `LearnPage` di `App.tsx` (impor `LessonsPage` dilepas, berkasnya dibiarkan).
- [ ] **Step 3:** Run `npm run build` dan `npx eslint src/components/learn src/pages/LearnPage.tsx`. Expected: lolos, 0 galat.
- [ ] **Step 4: Periksa di browser** (`preview_start` nama `jumble-dev`, buka `/lessons`), dengan localStorage bersih:
  - 375 × 667: terlihat bar atas, banner "PRESENT, UNIT 1" dengan topik "am, is, are", titik Materi berlabel "Mulai", Latihan dan Kuis bergembok, menu bawah dua butir. Tidak ada gulir mendatar (`document.documentElement.scrollWidth === 375`).
  - 1280 × 800: tiga kolom; menu kiri dua butir; panel kanan berisi streak 0 dan 0 XP.
  - Delapan unit lain tampil sebagai banner "Segera".
  - Tepat satu elemen berlabel "Mulai" di halaman.
- [ ] **Step 5: Commit** `feat(map): add learning path with three tenses and placeholder units`

---

### Task 5: Reducer sesi (`session.ts`)

**Files:**
- Create: `src/learn/session.ts`
- Test: `tests/session.test.ts`

**Interfaces:**
- Consumes: `Unit`, `UnitQuestion` (Tugas 1); `Stage`, `STAGES` (Tugas 2); `XP` (Tugas 2); `checkAnswer` dari `src/lib/evaluator.ts`; `calculateStars` dari `src/lib/starCalculator.ts`.
- Produces:

```ts
export type Step =
  | { kind: 'learn'; i: number }
  | { kind: 'practice'; i: number }
  | { kind: 'quizIntro' }
  | { kind: 'quiz'; i: number; retry: boolean }
  | { kind: 'done' };
export interface Feedback { correct: boolean; final: boolean }   // final=false hanya untuk salah pertama di latihan
export interface Session {
  unit: Unit; start: Stage; replay: boolean;
  steps: Step[]; pos: number;
  attempt: 0 | 1; feedback: Feedback | null;
  firstTryCorrect: number; retryCorrect: number; firstTryMistakes: number;
  run: number;                                   // benar berturut-turut di kuis
}
export type SessionEvent = { type: 'next' } | { type: 'answer'; correct: boolean } | { type: 'continue' };
export function createSession(unit: Unit, start: Stage, replay: boolean): Session;
export function sessionReducer(s: Session, e: SessionEvent): Session;
export function currentStep(s: Session): Step;
export function completedStages(s: Session): Stage[];            // tahap yang seluruh langkahnya sudah dilewati dalam sesi ini
export function sessionProgress(s: Session): { done: number; total: number };
export function sessionXp(s: Session): number;                   // hitungan berjalan; nilai akhir saat langkah 'done'
export function sessionStars(s: Session): number;                // max(1, calculateStars(firstTryMistakes, jumlah soal kuis).stars)
export function isCorrect(q: UnitQuestion, answer: string | string[]): boolean;
export function correctText(q: UnitQuestion): string;            // fill_in_blank: kalimat dengan jawaban terisi; jumble: kata digabung spasi; lainnya: correctAnswer
```

Aturan:
- Langkah awal: semua `learn`, semua `practice`, `quizIntro`, semua `quiz` (retry `false`), `done`; dipotong dari tahap `start`.
- `next` hanya berlaku pada langkah `learn` dan `quizIntro`. `answer` hanya berlaku pada `practice`/`quiz` saat `feedback === null`. `continue` hanya berlaku saat `feedback !== null`. Event yang tidak berlaku mengembalikan keadaan yang sama (objek yang sama).
- Latihan: salah pertama → `feedback { correct: false, final: false }`, `continue` kembali ke soal yang sama dengan `attempt: 1`. Salah kedua → `final: true`, `continue` maju. Benar → `final: true`, `continue` maju.
- Kuis putaran pertama: benar → `firstTryCorrect++`, `run++`; salah → `firstTryMistakes++`, `run = 0`, dan langkah `{ kind: 'quiz', i, retry: true }` disisipkan tepat sebelum `done`. Putaran ulang: benar → `retryCorrect++`; salah tidak menambah langkah lagi.
- `sessionProgress.total`: jumlah layar materi + soal latihan + soal kuis unit. `done`: jumlah butir dari tahap sebelum `start`, ditambah butir yang tuntas di sesi ini. Soal kuis yang salah di putaran pertama baru tuntas setelah langkah ulangnya dilewati.
- `sessionXp`: `replay` → 0 sampai langkah `done`, lalu `XP.replayBonus`. Selain itu `firstTryCorrect × 10 + retryCorrect × 5`, ditambah `XP.unitBonus` pada langkah `done`.

- [ ] **Step 1: Write the failing tests** (unit uji: 2 materi, 2 latihan, 3 kuis):

```ts
test('urutan langkah: materi, latihan, jeda, kuis, selesai', ...);
test('mulai dari latihan memotong materi dan progress mulai 2/7', () => assert.deepEqual(sessionProgress(createSession(u, 'practice', false)), { done: 2, total: 7 }));
test('next di materi maju; next di soal diabaikan', ...);
test('latihan: salah pertama mengulang soal yang sama', ...);          // pos tetap, attempt 1
test('latihan: salah kedua menampilkan jawaban lalu maju', ...);
test('ketukan ganda: answer saat feedback tampil mengembalikan objek yang sama', () => assert.equal(sessionReducer(s, { type: 'answer', correct: true }), s));
test('ketukan ganda: continue tanpa feedback mengembalikan objek yang sama', ...);
test('kuis: salah menambah satu langkah ulang sebelum selesai', ...);  // steps.length naik 1
test('kuis: salah di putaran ulang tidak menambah langkah', ...);
test('progress tidak maju untuk soal kuis yang salah sampai diulang', ...);
test('semua kuis salah: berakhir di done, progress 7/7, 1 bintang', ...);
test('completedStages bertambah di tiap batas tahap', ...);           // [] → ['learn'] → ['learn','practice'] → semua
test('xp: 2 benar pertama, 1 benar ulang → 25 berjalan, 45 di done', ...);
test('xp ulangan: 0 berjalan, 5 di done', ...);
test('bintang: 0 salah → 3; 1 salah dari 3 → 2', ...);
test('run kembali 0 setelah salah', ...);
test('isCorrect: fill_in_blank, multiple_choice, jumble (urutan kata)', ...);
test('correctText mengisi _____', () => assert.equal(correctText(fib), 'She plays football.'));
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Tulis `session.ts`.
- [ ] **Step 4:** Run `npm test`. Expected: semua lolos.
- [ ] **Step 5: Commit** `feat(learn): add session reducer and scoring`

---

### Task 6: Sesi Present 1 dari Materi sampai Selesai

**Files:**
- Create: `src/learn/useTapGuard.ts`; `src/components/learn/SessionHeader.tsx`, `LearnScreen.tsx`, `ChoiceQuestion.tsx`, `JumbleQuestion.tsx`, `QuestionView.tsx`, `FeedbackSheet.tsx`, `QuizIntro.tsx`, `DoneScreen.tsx`, `LearnSession.tsx`
- Modify: `src/pages/PlayPage.tsx`, kedua berkas locale

**Interfaces:**
- Consumes: Tugas 1–5.
- Produces:

```ts
export function useTapGuard(key: string | number): boolean;      // false selama TAP_GUARD_MS setelah key berubah
LearnSession({ unit, start, replay }: { unit: Unit; start: Stage; replay: boolean })
QuestionView({ question, disabled, value, onChange }: { question: UnitQuestion; disabled: boolean; value: string | string[] | null; onChange: (v: string | string[]) => void })
FeedbackSheet({ tone, title, lines, xp, actionLabel, onAction }: { tone: 'correct' | 'retry' | 'wrong'; title: string; lines: string[]; xp?: number; actionLabel: string; onAction: () => void })
```

Acuan visual: `Materi`, `Latihan`, `LatihanSalah`, `JedaKuis`, `KuisBenar`, `KuisSalah`, `Selesai` di folder mockup. Keputusan yang mengikat:
- `PlayPage`: baca `:id` dan `?stage=`. `getUnit(id)` kosong, atau `resolveEntry(...)` `null` → `<Navigate to="/lessons" replace />`. Selain itu render `<LearnSession key={id + stage} ...>` dengan `replay = stages[id] === 3`. Impor `JumbleLevel`, `useQuestions`, `useLessons` dilepas.
- Tata letak sesi: `h-dvh flex flex-col`; `SessionHeader` di atas; isi `flex-1 min-h-0`; aksi utama di kaki. `SessionHeader` pada tugas ini hanya berisi tombol X (44 × 44 px, `aria-label` `learn.session.exit`) yang kembali ke `/lessons` tanpa dialog. Progress bar ditambahkan di Tugas 7.
- `LearnScreen`: label "Isi contoh" bila `unit.placeholder`; `rule` sebagai `<h1>`; contoh sebagai ubin kata (ubin pada indeks `highlight` berwarna biru); tombol sekunder "Dengar" yang memanggil `speak(words.join(' '))` dari `src/lib/speech.ts`, tidak tampil bila `isSpeechSupported()` palsu, dan menyorot seluruh contoh selama audio diputar; `meaning` satu baris; tombol utama "Lanjut".
- `ChoiceQuestion` menangani `fill_in_blank` dan `multiple_choice`: perintah satu baris, kalimat (dengan garis kosong untuk `_____`), pilihan sebagai tombol lebar penuh bersusun ke bawah dengan `aria-pressed`. Tanpa huruf A/B/C/D dan tanpa label jenis soal.
- `JumbleQuestion`: memakai `AnswerZone` dan `WordBank` yang ada di dalam `DndContext` dengan sensor dan penanganan seret yang sama seperti `JumbleLevel.tsx:86-140`. Mengetuk ubin memindahkannya; itu cara utama. Kata awal diacak dengan `shuffle` dari `evaluator.ts` sekali saat soal dipasang.
- `QuestionView` memilih komponen menurut `question.type`. `spot_the_mistake` memakai `SpotTheMistakeQuestion` yang ada tanpa perubahan (tidak dipakai konten placeholder; dicatat di laporan akhir).
- Latihan menampilkan baris "Ingat" berisi `hint` di atas soal. Kuis tidak.
- Tombol utama soal: "Periksa", mati sampai ada jawaban. Setelah diperiksa, `FeedbackSheet` menggantikannya:
  - Latihan salah pertama: nada `retry` (kuning), "Hampir. Coba lagi.", baris `hint`, aksi "Coba lagi".
  - Benar: nada `correct` (hijau), ikon centang, "Benar!", dan di kuis "+10 XP" (atau "+5 XP" di putaran ulang). Bila `run` sama dengan salah satu `STREAK_CALLOUTS`, tambah baris "3 benar berturut-turut!".
  - Salah final: nada `wrong` (merah), ikon silang, "Belum tepat.", baris `correctText(q)`, baris alasan (`explanation.detailedReason_id` atau `detailedReason` menurut bahasa), aksi "Lanjut".
  - Lembar memakai `.feedback-drawer--correct` / `--incorrect` yang ada; nada `retry` memakai kelas Tailwind amber (`bg-amber-50 border-amber-200 text-amber-900`). `aria-live="polite"`.
- Bunyi: `playCorrect` / `playMistake` dari `useSound` pada hasil periksa; `playWin` di layar selesai.
- `useTapGuard(pos + ':' + attempt + ':' + (feedback ? 1 : 0))` mematikan tombol utama selama 300 ms pertama.
- Penyimpanan, dijalankan `LearnSession` lewat efek saat `completedStages` bertambah: `updateLearnState(s => completeStage(s, playableOrder, unit.id, stage, today()))`. Saat langkah menjadi `done`: `updateLearnState(s => addXp(s, sessionXp(session)))` dan `saveLocalProgress(unit.id, sessionStars(session))`. Efek dijaga `useRef` supaya tiap tahap disimpan sekali walau StrictMode menjalankan efek dua kali.
- `DoneScreen`: bintang (`StarRating` yang ada, tanpa emoji), "Unit selesai!", judul unit, dua angka (XP sesi, streak hari ini), tombol "Lanjut" ke `/lessons`. Konfeti `fireWin` sekali, dilewati bila `prefers-reduced-motion`.
- Pergantian langkah: `AnimatePresence` dengan geser pendek 150 ms; tanpa gerak bila `useReducedMotion()`.

Teks baru (`learn.*`), id / en:

| Kunci | id | en |
|-------|----|----|
| `session.exit` | Keluar ke peta belajar | Back to the map |
| `session.placeholder` | Isi contoh | Sample content |
| `session.listen` | Dengar | Listen |
| `session.next` / `session.check` / `session.retry` | Lanjut / Periksa / Coba lagi | Continue / Check / Try again |
| `session.remember` | Ingat | Remember |
| `q.fill_in_blank` | Pilih kata yang tepat | Pick the right word |
| `q.multiple_choice` | Pilih jawaban yang tepat | Pick the right answer |
| `q.jumble` | Susun kalimatnya | Put the words in order |
| `q.spot_the_mistake` | Ketuk kata yang salah | Tap the wrong word |
| `fb.almost` | Hampir. Coba lagi. | Almost. Try again. |
| `fb.correct` / `fb.wrong` | Benar! / Belum tepat. | Correct! / Not quite. |
| `fb.run` | {{count}} benar berturut-turut! | {{count}} in a row! |
| `fb.xp` | +{{count}} XP | +{{count}} XP |
| `quizIntro.title` | Waktunya kuis! | Quiz time! |
| `quizIntro.body` | {{count}} soal. Tanpa petunjuk. | {{count}} questions. No hints. |
| `quizIntro.cta` | Mulai kuis | Start quiz |
| `done.title` | Unit selesai! | Unit done! |
| `done.stars` | {{count}} dari 3 bintang | {{count}} of 3 stars |
| `done.days` | {{count}} hari | {{count}} days |

- [ ] **Step 1:** Tulis `useTapGuard`, `SessionHeader`, `LearnScreen`, `QuizIntro`, teks, dan `LearnSession` yang sudah menjalankan langkah `learn` dan `quizIntro`. Ubah `PlayPage`.
- [ ] **Step 2:** Tulis `ChoiceQuestion`, `JumbleQuestion`, `QuestionView`, `FeedbackSheet`; sambungkan langkah `practice` dan `quiz`.
- [ ] **Step 3:** Tulis `DoneScreen` dan efek penyimpanan.
- [ ] **Step 4:** Run `npm test`, `npm run build`, `npx eslint src/learn src/components/learn src/pages/PlayPage.tsx`. Expected: lolos, 0 galat.
- [ ] **Step 5: Periksa di browser** pada 375 × 667 dengan localStorage bersih:
  - `/lessons` → ketuk "Mulai" → layar materi pertama; ketuk "Lanjut" sampai latihan. Layar pertama sesi bukan soal.
  - Latihan: jawab salah → lembar kuning "Hampir. Coba lagi." → soal yang sama; jawab salah lagi → jawaban benar tampil → "Lanjut".
  - Jeda "Waktunya kuis! 4 soal." → kuis: satu salah, sisanya benar → soal yang salah ditanyakan lagi di akhir → layar selesai dengan 2 bintang dan 55 XP (3 × 10 + 5 + 20).
  - "Lanjut" → peta: ketiga titik Present 1 emas, banner menampilkan 2 bintang, streak 1, 55 XP.
  - Di tiap layar sesi: `document.documentElement.scrollHeight <= 667`, dan tepat satu tombol utama.
  - Keluar dengan X di tengah latihan → peta: Materi emas, Latihan aktif berlabel "Lanjut".
  - `/play/past-1?stage=quiz`, `/play/present-1?stage=quiz` (localStorage bersih), dan `/play/a1-present-be` semuanya berakhir di `/lessons`.
  - Ulangi Present 1 dari titik Kuis yang emas → layar selesai menampilkan 5 XP; bintang di peta tidak turun.
  - 1280 × 800: sesi tetap satu kolom di tengah (lebar maksimal 560 px), tidak ada elemen terpotong.
  - `read_console_messages` tanpa galat.
- [ ] **Step 6: Commit** per langkah 1–3: `feat(session): add lesson screens and play routing`, `feat(session): add practice and quiz questions with feedback`, `feat(session): add completion screen and progress saving`

---

### Task 7: Progress bar pertama — sesi

**Files:**
- Modify: `src/components/ui/ProgressBar.tsx`, `src/components/learn/SessionHeader.tsx`, `LearnSession.tsx`, kedua berkas locale

**Interfaces:**
- Produces: `ProgressBar({ current, total, label? })`; `label` menggantikan `aria-label` bawaan bila diisi. Tidak ada perubahan kelas atau gaya.

- [ ] **Step 1:** Tambah prop `label`. Tambah teks `learn.progress.session` ("Kemajuan unit" / "Unit progress").
- [ ] **Step 2:** `SessionHeader` menerima `{ done, total }` dari `sessionProgress(session)` dan merender `ProgressBar` di sebelah tombol X dalam baris `flex` (komponen itu memakai `flex-1`). Layar selesai tidak menampilkan header.
- [ ] **Step 3:** Run `npm run build`. Expected: lolos.
- [ ] **Step 4: Periksa di browser** dengan data nyata (Present 1: 3 materi, 2 latihan, 4 kuis, total 9), pada 375 × 667 lalu 1280 × 800. Baca `aria-valuenow` / `aria-valuemax` lewat `read_page` dan ambil tangkapan layar:
  - Layar materi pertama: 0/9. Setelah "Lanjut": 1/9.
  - Mulai dari titik Latihan: 3/9.
  - Jawaban kuis yang salah lalu "Lanjut": angka tidak naik. Setelah soal itu diulang: naik.
  - Langkah terakhir sebelum layar selesai mencapai 9/9.
  - Elemen bar memakai kelas `progress-track` dan `progress-fill`; tidak ada aturan CSS baru (`git diff --stat src/index.css` kosong untuk tugas ini).
- [ ] **Step 5: Commit** `feat(session): show unit progress bar in session header`. Lanjut ke Tugas 8 hanya bila semua butir Step 4 terpenuhi.

---

### Task 8: Progress bar kedua — kemajuan per tense

**Files:**
- Create: `src/components/learn/ProgressCards.tsx`
- Modify: `LearnPage.tsx`, `LearnPath.tsx`, kedua berkas locale

**Interfaces:**
- Produces: `TenseProgressCard()` untuk panel kanan; `TenseHeading({ tense })` untuk baris judul tense di jalur ponsel.

- [ ] **Step 1:** Teks: `learn.progress.title` ("Kemajuan" / "Progress"), `learn.progress.tense` ("Kemajuan {{tense}}" / "{{tense}} progress").
- [ ] **Step 2:** `TenseProgressCard`: tiga baris (label, gloss, "1/3", `ProgressBar` dengan `label` per tense) dari `tenseProgress(state, idUnitTenseItu)`. Tampil mulai `lg`. `TenseHeading` menampilkan angka dan bar yang sama di awal tiap tense, hanya di bawah `lg`. Penyebut memakai semua unit tense di `course.json`, termasuk yang "segera".
- [ ] **Step 3:** Run `npm run build`. Expected: lolos.
- [ ] **Step 4: Periksa di browser**, 375 × 667 dan 1280 × 800, dengan tangkapan layar sebelum dan sesudah:
  - localStorage bersih: Present 0/3, Past 0/3, Future 0/3.
  - Setelah Present 1 dimainkan sampai selesai: Present 1/3 dan lebar isi bar sepertiga; dua lainnya tetap 0.
  - Menyelesaikan hanya Materi sebuah unit tidak mengubah angka.
  - Mengulang unit yang sudah selesai tidak mengubah angka.
- [ ] **Step 5: Commit** `feat(map): add per-tense progress bars`. Lanjut hanya bila Step 4 terpenuhi.

---

### Task 9: Progress bar ketiga — target harian

**Files:**
- Modify: `ProgressCards.tsx`, `LearnLayout.tsx`, `LearnPage.tsx`, kedua berkas locale

**Interfaces:**
- Produces: `DailyGoalCard()` (panel kanan, mulai `lg`) dan `DailyGoalRow()` (baris kedua bar atas ponsel).

- [ ] **Step 1:** Teks: `learn.daily.title` ("Hari ini" / "Today"), `learn.daily.goal` ("Selesaikan 3 langkah." / "Finish 3 steps."), `learn.daily.label` ("Langkah hari ini" / "Steps today").
- [ ] **Step 2:** Keduanya menampilkan `ProgressBar current={min(dailyCount(state, today()), DAILY_GOAL)} total={DAILY_GOAL}` dan teks "n/3".
- [ ] **Step 3:** Run `npm run build`. Expected: lolos.
- [ ] **Step 4: Periksa di browser**, 375 × 667 dan 1280 × 800, dengan tangkapan layar:
  - localStorage bersih: 0/3.
  - Setelah Materi selesai: 1/3. Setelah satu unit penuh: 3/3 dan bar penuh.
  - Tahap keempat di hari yang sama: tetap 3/3, bar tidak melewati lebarnya.
  - Ubah `daily.day` di localStorage ke tanggal kemarin lalu muat ulang: kembali 0/3, dan streak tetap.
- [ ] **Step 5: Commit** `feat(map): add daily goal progress bar`

---

### Task 10: Isi Present 2–3, lalu Past dan Future

**Files:**
- Create: `src/content/units/present-2.json`, `present-3.json`, `past-1.json`, `past-2.json`, `past-3.json`, `future-1.json`, `future-2.json`, `future-3.json`

Tiap unit: `"placeholder": true`, 2–3 layar materi, 2 soal latihan, 4 soal kuis, dalam dua bahasa, mengikuti bentuk `present-1.json`. Kalimat pendek dengan kosakata sekolah dasar. Jenis soal: `fill_in_blank`, `multiple_choice`, `jumble`. Konsep per unit:

| Unit | Konsep (judul materi id) |
|------|--------------------------|
| present-2 | `verb-base` ("Kalau I, pakai play."), `verb-s` ("Kalau she, tambah s.") |
| present-3 | `ing-am` ("Sedang terjadi? Pakai am dan -ing."), `ing-is` ("Kalau she, pakai is dan -ing.") |
| past-1 | `was` ("Kemarin: I pakai was."), `were` ("Kemarin: they pakai were.") |
| past-2 | `past-ed` ("Sudah lewat? Tambah -ed."), `past-went` ("Go berubah jadi went.") |
| past-3 | `did-not` ("Tidak melakukan: did not."), `did-question` ("Bertanya: mulai dengan Did.") |
| future-1 | `will` ("Nanti: pakai will."), `will-not` ("Tidak akan: will not.") |
| future-2 | `going-to-am` ("Rencana: am going to."), `going-to-is` ("Kalau she: is going to.") |
| future-3 | `will-now` ("Baru memutuskan? Pakai will."), `going-to-plan` ("Sudah direncanakan? Going to.") |

- [ ] **Step 1:** Tulis `present-2.json` dan `present-3.json`. Run `npm test`. Expected: tes "konten repo sah" lolos.
- [ ] **Step 2: Periksa di browser** (375 × 667): mainkan Present 2 dan Present 3 sampai selesai dari peta; kemajuan Present menjadi 3/3; Past 1 masih "Segera". **Commit** `feat(content): add placeholder units for present 2 and 3`
- [ ] **Step 3:** Tulis tiga unit Past. Run `npm test`. Periksa di browser: Past 1 terbuka setelah Present 3; mainkan Past 1 sampai selesai. **Commit** `feat(content): add placeholder units for past`
- [ ] **Step 4:** Tulis tiga unit Future. Run `npm test`. Periksa di browser: dengan `stages` di localStorage diisi 3 untuk enam unit sebelumnya, mainkan Future 1 sampai selesai; lalu isi semua sembilan unit dengan 3 dan pastikan peta tidak punya titik "Mulai" dan tidak macet. **Commit** `feat(content): add placeholder units for future`

---

### Task 11: Beranda

**Files:**
- Modify (tulis ulang): `src/pages/HomePage.tsx`; kedua berkas locale

Acuan visual: `Main.dc.html`. Isi: nama app, tombol profil (membuka `ProfileModal`), tiga ubin kata hiasan (`aria-hidden`), satu `<h1>`, tombol utama "Mulai" ke `/lessons`. Bila `hasStarted(state)`, render `<Navigate to="/lessons" replace />` (K1). Navigasi jangkar, bagian fitur, kisi level, dan teks footer dihapus (K2).

Teks: `learn.start.tagline` ("Belajar grammar bahasa Inggris sambil bermain." / "Learn English grammar by playing."), `learn.start.cta` ("Mulai" / "Start").

- [ ] **Step 1:** Tulis ulang `HomePage.tsx`.
- [ ] **Step 2:** Run `npm run build`. Expected: lolos.
- [ ] **Step 3: Periksa di browser**: localStorage bersih → `/` menampilkan satu tombol utama, tanpa gulir pada 375 × 667; "Mulai" → `/lessons`. Dengan satu tahap selesai → `/` langsung ke `/lessons`. Periksa juga 1280 × 800.
- [ ] **Step 4: Commit** `feat(home): replace landing with single-action start screen`

---

### Task 12: Profil

**Files:**
- Modify: `src/components/profile/ProfileModal.tsx`; kedua berkas locale

Acuan visual: `Profil.dc.html`. Isi: avatar dan nama; tiga angka dari `useLearnState()` — XP, streak (`currentStreak`), rekor streak (`streak.best`); pilihan bahasa dua tombol (`i18n.changeLanguage` dan `localStorage.setItem('jumble_lang', ...)`, sama seperti `LanguageSwitcher`); sakelar suara (`useSound().toggleMute`, `role="switch"`); masuk dengan Google seperti sekarang. Emoji dan gradien avatar dihapus. Prop `totalStars` dan `completedLessonsCount` tetap ada di antarmuka (halaman lama masih mengirimnya) tetapi tidak dipakai.

Teks: `learn.profile.xp` ("XP"), `learn.profile.streak` ("Streak"), `learn.profile.best` ("Rekor streak" / "Best streak"), `learn.profile.language` ("Bahasa" / "Language"), `learn.profile.sound` ("Suara" / "Sound").

- [ ] **Step 1:** Ubah `ProfileModal.tsx`.
- [ ] **Step 2:** Run `npm run build`. Expected: lolos.
- [ ] **Step 3: Periksa di browser** (375 × 667 dan 1280 × 800): buka dari menu "Profil"; angka sama dengan panel kanan; ganti ke English → label menu menjadi "Learn" dan bertahan setelah muat ulang; matikan suara → jawaban benar tidak berbunyi; Escape menutup modal dan fokus kembali ke butir menu.
- [ ] **Step 4: Commit** `feat(profile): show xp and streak, move language and sound settings here`

---

### Task 13: Poles (skill `impeccable` dan `humanizer:humanizer`)

Lingkup: hanya layar yang bisa dicapai (`/`, `/lessons`, `/play/:unitId`, modal profil).

- [ ] **Step 1:** Jalankan skill `impeccable` pada layar-layar itu. Yang dicari dan dibuang: gradien, emoji, bayangan, dan kartu yang tidak punya fungsi. Perbaiki temuan satu per satu.
- [ ] **Step 2:** Ratakan `.progress-fill` (keputusan D8): di `src/index.css`, ganti `background: linear-gradient(...)` dengan `@apply bg-duo-green;` dan hapus aturan `.progress-fill::after`. Ini mengubah aturan yang ada, bukan menambah gaya. Ratakan juga `.feedback-drawer--correct` / `--incorrect` menjadi warna polos `#d7ffb8` / `#ffdfe0`.
- [ ] **Step 3:** Jalankan skill `humanizer:humanizer` pada semua nilai `learn.*` di kedua locale dan pada teks placeholder di `src/content/units/`. Kriteria: pendek, kata yang dipahami anak SD, ramah, tanpa basa-basi. Perintah soal tetap satu baris.
- [ ] **Step 4:** Periksa otomatis:
  - Emoji: jalankan skrip Node satu baris yang membaca `src/components/learn`, `src/pages/HomePage.tsx`, `src/pages/LearnPage.tsx`, `src/pages/PlayPage.tsx`, `src/components/profile/ProfileModal.tsx`, `src/content`, dan nilai `learn.*` di kedua locale, lalu mencocokkan `/\p{Extended_Pictographic}/u` → tanpa hasil. (`grep -P` tidak ada di macOS.)
  - `grep -rn "gradient\|shadow-" src/components/learn src/pages/HomePage.tsx src/pages/LearnPage.tsx` → tanpa hasil.
  - Di browser, untuk tiap layar pada 375 × 667: tidak ada teks dengan `font-size` di bawah 14 px (periksa dengan `javascript_tool` atas semua elemen berteks), dan tiap tombol atau tautan punya tinggi ≥ 44 px, tombol utama ≥ 56 px.
- [ ] **Step 5:** Run `npm test` dan `npm run build`. Ulangi pemeriksaan browser Tugas 6 Step 5 secara ringkas pada kedua lebar, lalu sekali lagi dengan `prefers-reduced-motion` aktif (tanpa konfeti, tanpa geser).
- [ ] **Step 6: Commit** terpisah: `style: flatten progress fill and feedback sheets`, `style: polish reachable screens`, `copy: tighten interface text`

---

### Task 14: Verifikasi akhir (skill `superpowers:verification-before-completion`) dan laporan

- [ ] **Step 1:** Run `npm test`. Expected: semua lolos; catat jumlah tes.
- [ ] **Step 2:** Run `npm run build`. Expected: lolos.
- [ ] **Step 3:** Run `npm run lint`. Expected: tidak lebih dari 9 galat bawaan, tidak satu pun di berkas baru.
- [ ] **Step 4: Jalan penuh di browser** dengan localStorage bersih, 375 × 667 lalu 1280 × 800: `/` → Mulai → Present 1 → Present 2 → Present 3, semuanya dari Materi sampai layar selesai, tanpa jalan buntu. Di tiap layar, catat apa aksi utamanya dan pastikan hanya ada satu. Ambil tangkapan layar peta, materi, latihan, kuis, dan layar selesai pada kedua lebar.
- [ ] **Step 5:** Periksa kriteria selesai dari tugas awal satu per satu dan catat buktinya: tahu harus menekan apa dalam 5 detik; tidak ada kuis sebelum materinya (tes `validateCourse` dan urutan titik); tiga tenses di peta dan Present bisa dimainkan; tiap elemen punya fungsi; tiga progress bar berjalan dengan data nyata memakai CSS yang ada.
- [ ] **Step 6:** Tulis laporan akhir di pesan penutup: apa yang berubah, apa yang sengaja tidak dikerjakan (termasuk `spot_the_mistake` yang belum dipoles dan isi placeholder), masalah di luar ruang lingkup dari spec bagian 17, dan keputusan yang masih menunggu Adib atau Allan (D9 soal target usia, D10 soal pengguna nyata, dan apa pun yang muncul selama pengerjaan).
