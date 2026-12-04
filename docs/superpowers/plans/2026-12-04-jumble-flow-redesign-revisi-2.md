# Jumble Flow Redesign Revisi 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menutup empat gap terhadap pola Brilliant/Duolingo: isi unit yang utuh (U5), rangkuman sebelum kuis (U3), suara pemandu dan tombol bantuan (U2), orientasi pertama (U1), dan rincian peta (U4).

**Architecture:** Aturan tetap di modul murni (`src/content/schema.ts`, `src/learn/*.ts`) yang dites dengan `node --test`; komponen di `src/components/learn/` hanya menggambar. Konten tetap JSON di `src/content/units/`. Tidak ada rute baru: orientasi hidup di dalam `/`.

**Tech Stack:** React 19 + TypeScript, Vite, Tailwind, react-i18next, framer-motion, lucide-react, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-04-jumble-flow-redesign-revisi-2.md` (menambah `2026-12-02-jumble-flow-redesign-design.md`; baca bagian 7.5 dan 11 di sana untuk aturan ukuran dan gamifikasi).

## Global Constraints

- Tidak ada dependency baru. Tidak ada rute baru.
- Materi dulu, lalu latihan, lalu kuis. Tidak ada soal tentang konsep yang belum diajarkan; `validateCourse` harus tetap mengembalikan `[]` untuk konten nyata.
- Semua isi grammar adalah placeholder: tiap unit tetap `"placeholder": true`.
- Bar progres tidak diberi gaya baru; pakai `.progress-track` / `.progress-fill` yang ada.
- Modul yang dites murni, mengimpor dengan akhiran `.ts`, tanpa `import.meta` dan tanpa React.
- Semua teks antarmuka lewat `src/locales/id/translation.json` dan `src/locales/en/translation.json`, dua-duanya diisi. Ikon dari `lucide-react`, tanpa emoji, tanpa gradien.
- Tombol utama dan target ketuk minimal 56 px tinggi; jarak antar-target minimal 12 px; layar sesi dan orientasi tidak menggulir pada 375 × 667; tidak ada teks di bawah 14 px.
- Tidak ada: hati, pengurangan XP, pesan menyalahkan, promo, izin notifikasi, permintaan nama/umur/email, tokoh pemandu bergambar (D12), tes penempatan (D13).
- Gerak mengikuti `prefers-reduced-motion`. Benar/salah tidak dibedakan dengan warna saja.
- Tiap tugas ditutup dengan `npm test`, `npm run lint`, `npm run build` hijau, pemeriksaan di browser (375 × 667 dan desktop, bahasa id dan en) lewat server `jumble-dev`, lalu satu commit.

## Review Focus

1. Keadaan tersimpan lama (`jumble_learn_v1` tanpa `goalUnits`) harus tetap terbaca utuh, bukan kembali kosong. Tes di Tugas 4.
2. `goalUnits` rusak di penyimpanan (0, 7, "2", null) jatuh ke 1 tanpa menghapus progress. Tes di Tugas 4.
3. Unit dengan aturan materi kembar atau `en` kosong: rangkuman tidak menampilkan baris ganda atau kosong. Tes di Tugas 2.
4. Pengguna menekan panah kembali/muat ulang di tengah orientasi, atau membuka `/lessons` langsung tanpa orientasi: peta tetap bisa dipakai dan target harian jatuh ke 1 unit. Tes default di Tugas 4, cek browser di Tugas 5.
5. Sesi yang dimulai langsung dari tahap Kuis (`?stage=quiz`) tetap menampilkan rangkuman aturan. Tes di Tugas 2.

---

### Task 1: Isi unit yang utuh (U5)

**Files:**
- Modify: `src/content/schema.ts` (`questionShapeErrors`)
- Modify: `src/content/units/*.json` (sembilan berkas)
- Test: `tests/content.test.ts`

**Interfaces:**
- Produces: `validateCourse` kini juga memeriksa bentuk `spot_the_mistake`. Bentuk unit tidak berubah.

- [ ] **Step 1: Baca bentuk soal.** Buka `Question` di `src/types/index.ts` dan `src/components/game/SpotTheMistakeQuestion.tsx` untuk bidang `spot_the_mistake` (`sentence_words`, `options`, `correctAnswer`).

- [ ] **Step 2: Tulis tes yang gagal** di `tests/content.test.ts`, memakai pemuat konten nyata yang sudah ada di berkas itu:

```ts
test('spot_the_mistake: correctAnswer harus salah satu sentence_words', () => {
  const q = { id: 'x-q1', type: 'spot_the_mistake', prompt: 'p', sentence_words: ['She', 'am', 'happy'],
    correctAnswer: 'are', explanation, concepts: ['a'] } as UnitQuestion;
  const errs = validateCourse(c, { u1: unit('u1', { practice: [q, fib('u1-p')], quiz: [fib('u1-q')] }) });
  assert.ok(errs.some((e) => e.includes('x-q1') && e.includes('sentence_words')));
});

test('konten nyata: tiap unit punya kedalaman revisi 2', () => {
  for (const u of Object.values(realUnits)) {
    assert.ok(u.learn.length >= 3 && u.learn.length <= 4, `${u.id}: learn 3-4`);
    assert.ok(u.practice.length >= 4, `${u.id}: practice >= 4`);
    assert.ok(u.quiz.length >= 6, `${u.id}: quiz >= 6`);
    assert.ok(new Set(u.practice.map((q) => q.type)).size >= 3, `${u.id}: >= 3 jenis soal di latihan`);
    assert.equal(u.placeholder, true, `${u.id}: tetap placeholder`);
  }
  assert.deepEqual(validateCourse(realCourse, realUnits), []);
});
```

`c`, `unit`, `fib`, `explanation` sudah ada di berkas tes. `realCourse` dan `realUnits` belum: angkat pemuatan konten nyata yang sekarang sebaris di tes sekitar baris 217 (`readFileSync('src/content/course.json')` dan `readdirSync('src/content/units')`) menjadi dua konstanta tingkat-berkas dengan nama itu, lalu pakai di tes lama dan baru.

- [ ] **Step 3: Jalankan** `npm test`. Harapan: dua tes baru gagal.

- [ ] **Step 4: Tambah cabang `spot_the_mistake`** di `questionShapeErrors`: galat `question "<id>": spot_the_mistake correctAnswer must be one of sentence_words` bila `sentence_words` kosong/bukan larik atau tidak memuat `correctAnswer`.

- [ ] **Step 5: Perluas kesembilan unit** sampai lolos tes. Aturan penulisan:
  - Materi 3–4 layar; `rule` ≤ 8 kata, `meaning` ≤ 12 kata, satu contoh per layar.
  - Latihan 4 soal memakai minimal 3 jenis; semua punya `hint`; `prompt` dua soal terakhir lebih pendek daripada dua soal pertama (petunjuk menipis).
  - Kuis 6 soal, tanpa `hint`, hanya jenis yang sudah muncul di latihan unit itu atau sebelumnya.
  - Tiap soal: `id` unik berpola `<unit>-p<n>` / `<unit>-q<n>`, `concepts` hanya dari yang sudah diajarkan, `prompt_id`, `explanation.rule`, `detailedReason`, `detailedReason_id`.
  - Kalimat sederhana untuk anak (subjek, kata kerja, satu pelengkap); pilihan ganda 3 opsi.

- [ ] **Step 6: Jalankan** `npm test`. Harapan: semua lulus.

- [ ] **Step 7: Cek browser.** Mainkan `present-1` penuh dan satu unit yang memuat `spot_the_mistake` (belum ada unit yang memakainya hari ini; minimal satu unit harus memakainya setelah langkah 5); tidak ada galat `[content]` di konsol; tidak menggulir di 375 × 667.

- [ ] **Step 8: Commit** `feat(content): deepen placeholder units and validate spot-the-mistake`.

### Task 2: Rangkuman aturan sebelum kuis (U3)

**Files:**
- Modify: `src/content/schema.ts`, `src/components/learn/QuizIntro.tsx`, `src/components/learn/LearnSession.tsx`
- Test: `tests/content.test.ts`

**Interfaces:**
- Produces: `unitRules(unit: Unit, lang: Lang): string[]` di `schema.ts`: `rule` tiap layar materi menurut urutan, lewat `pick`, tanpa baris kosong dan tanpa kembar.
- `QuizIntro` props menjadi `{ count: number; rules: string[] }`.

- [ ] **Step 1: Tes yang gagal:**

```ts
test('unitRules: urut, tanpa kembar, en kosong jatuh ke id', () => {
  const u = unit('u1', { learn: [
    { concept: 'a', rule: { id: 'I → am', en: 'I → am' }, example: { words: ['I', 'am'], highlight: [1] } },
    { concept: 'b', rule: { id: 'she → is' }, example: { words: ['She', 'is'], highlight: [1] } },
    { concept: 'c', rule: { id: 'I → am' }, example: { words: ['I', 'am'], highlight: [1] } },
  ] });
  assert.deepEqual(unitRules(u, 'en'), ['I → am', 'she → is']);
});
```

- [ ] **Step 2: Jalankan** `npm test`; gagal karena `unitRules` belum ada.
- [ ] **Step 3: Implementasi `unitRules`.**
- [ ] **Step 4: `QuizIntro`**: ganti deret ubin angka dengan daftar aturan (`<ul>`, tiap baris kartu putih `border-2 border-surface-border`, teks ≥ 18 px, `lang` sesuai bahasa antarmuka) di bawah judul kecil `learn.quizIntro.recap` ("Ingat ini" / "Remember this"); `title` dan `body` tetap di bawahnya. `LearnSession` mengirim `rules={unitRules(unit, lang)}`.
- [ ] **Step 5: Jalankan** `npm test`, lalu cek browser: buka `/play/present-1?stage=quiz` pada unit yang latihannya sudah selesai, rangkuman tampil; 4 aturan muat tanpa menggulir di 375 × 667.
- [ ] **Step 6: Commit** `feat(session): recap unit rules before the quiz`.

### Task 3: Suara pemandu dan tombol bantuan (U2)

**Files:**
- Modify: `src/learn/session.ts`, `src/components/learn/FeedbackSheet.tsx`, `src/components/learn/LearnSession.tsx`, kedua `translation.json`
- Test: `tests/session.test.ts`

**Interfaces:**
- Produces: `PRAISE_COUNT = 3` dan `praiseIndex(s: Session): number` di `session.ts` = `(s.firstTryCorrect + s.retryCorrect + s.pos) % PRAISE_COUNT`.
- `FeedbackSheet` mendapat prop opsional `secondary?: { label: string; onClick: () => void }`, digambar sebagai tombol garis-luar di kiri tombol utama (tinggi 56 px, jarak 12 px); tidak digambar bila tidak diisi.
- Kunci teks baru: `learn.fb.praise.0|1|2` ("Tepat." / "Bagus." / "Benar!"; en "Spot on." / "Nice." / "Correct!"), `learn.fb.why` ("Kenapa?" / "Why?"), `learn.fb.help` ("Bantu aku" / "Help me").

- [ ] **Step 1: Tes yang gagal:** `praiseIndex` selalu di `0..2`, dan dua jawaban benar berurutan pada kuis menghasilkan indeks berbeda.
- [ ] **Step 2: Jalankan** `npm test`; gagal.
- [ ] **Step 3: Implementasi** `praiseIndex` dan `PRAISE_COUNT`.
- [ ] **Step 4: `LearnSession`:** state `expanded: boolean`, direset saat `stepKey` atau `feedback` berubah.
  - Benar: judul `learn.fb.praise.<praiseIndex>`; tombol sekunder "Kenapa?" selama belum dibuka; setelah ditekan, satu baris alasan (`detailedReason_id`/`detailedReason` menurut bahasa) ditambahkan ke `lines` dan tombolnya hilang.
  - Salah pertama di latihan (`retry`): tetap "Hampir. Coba lagi." + petunjuk; tombol sekunder "Bantu aku" menambah baris alasan yang sama.
  - Salah final: tidak berubah (jawaban dan alasan tampil otomatis), tanpa tombol sekunder.
  - `aria-live` lembar tetap `polite`, sehingga baris yang ditambahkan dibacakan.
- [ ] **Step 5: Jalankan** `npm test`; cek browser ketiga keadaan lembar di ponsel dan desktop, id dan en; tombol sekunder dan utama tidak bertumpuk di 375 px.
- [ ] **Step 6: Commit** `feat(session): add guide lines with why and help actions`.

### Task 4: Target harian dalam unit (U1 bagian data, D16)

**Files:**
- Modify: `src/learn/progress.ts`, `src/learn/config.ts`, `src/components/learn/ProgressCards.tsx`
- Test: `tests/progress.test.ts`

**Interfaces:**
- Produces di `progress.ts`: `LearnState` mendapat `goalUnits?: 1 | 2 | 3`; `GOAL_CHOICES: readonly (1 | 2 | 3)[] = [1, 2, 3]`; `setGoalUnits(s: LearnState, n: number): LearnState` (nilai di luar 1..3 mengembalikan `s`); `dailyGoal(s: LearnState): number` = `(s.goalUnits ?? 1) * STAGES.length`.
- `DAILY_GOAL` dihapus dari `config.ts`.

- [ ] **Step 1: Tes yang gagal:**

```ts
test('parseState: keadaan lama tanpa goalUnits tetap utuh', () => {
  const old = { ...emptyState(), xp: 40, stages: { 'present-1': 3 } };
  const s = parseState(JSON.stringify(old));
  assert.equal(s.xp, 40);
  assert.equal(dailyGoal(s), 3);
});
test('parseState: goalUnits rusak jatuh ke default tanpa menghapus progress', () => {
  for (const bad of [0, 7, '2', null, 1.5]) {
    const s = parseState(JSON.stringify({ ...emptyState(), xp: 40, goalUnits: bad }));
    assert.equal(s.xp, 40);
    assert.equal(dailyGoal(s), 3);
  }
});
test('setGoalUnits: 2 unit berarti 6 langkah; nilai tak sah diabaikan', () => {
  const s = setGoalUnits(emptyState(), 2);
  assert.equal(dailyGoal(s), 6);
  assert.equal(setGoalUnits(s, 9), s);
});
```

- [ ] **Step 2: Jalankan** `npm test`; gagal.
- [ ] **Step 3: Implementasi**; `parseState` hanya menyalin `goalUnits` bila sama dengan 1, 2, atau 3.
- [ ] **Step 4: `ProgressCards`:** `useDailyGoal` memakai `dailyGoal(state)` untuk `total` dan batas `done`; teks `learn.daily.goal` menerima `n` yang sama.
- [ ] **Step 5: Jalankan** `npm test`; cek peta: bar "Hari ini" tetap `0/3` untuk pengguna tanpa pilihan.
- [ ] **Step 6: Commit** `feat(learn): make the daily goal a chosen number of units`.

### Task 5: Orientasi pertama (U1, K6)

**Files:**
- Create: `src/components/learn/Onboarding.tsx`, `src/components/learn/ChoiceCard.tsx`
- Modify: `src/pages/HomePage.tsx`, kedua `translation.json`

**Interfaces:**
- Consumes: `setGoalUnits`, `GOAL_CHOICES` (Tugas 4); `updateLearnState`; pola ganti bahasa di `ProfileModal.tsx:43-44` (`i18n.changeLanguage(code)` + `localStorage.setItem('jumble_lang', code)`).
- Produces: `<Onboarding onDone={() => void} />`; `<ChoiceCard selected onSelect label sub? />` (tombol `role="radio"` di dalam `role="radiogroup"`, tinggi ≥ 96 px, keadaan terpilih memakai garis `border-duo-blue bg-sky-50` plus ikon centang).

Empat langkah, satu hal per layar, bar tiga segmen di atas memakai `.progress-track`/`.progress-fill` (segmen terisi = langkah 2, 3, 4), panah kembali di kiri atas (langkah 1 tidak punya):

| # | Isi | Tombol |
|---|---|---|
| 1 | Layar sambutan yang ada (ubin "I am happy", `learn.start.tagline`) | "Mulai" |
| 2 | `learn.onboard.lang.title` ("Pilih bahasa" / "Choose your language"); dua kartu: Indonesia, English; terpilih = bahasa sekarang; memilih langsung mengganti bahasa | "Lanjut" |
| 3 | `learn.onboard.goal.title` ("Mau belajar berapa banyak tiap hari?" / "How much do you want to learn each day?"); tiga kartu `learn.onboard.goal.option` ("{{count}} unit"); tidak ada yang terpilih di awal | "Lanjut", nonaktif sampai memilih |
| 4 | `learn.onboard.how.title` ("Tiap unit punya tiga langkah" / "Every unit has three steps"); tiga baris ikon+nama dari `learn.stage.*` (BookOpen, Pencil, Trophy) dengan satu kalimat masing-masing: "Lihat aturannya." / "Coba dengan petunjuk." / "Jawab sendiri." (en: "See the rule." / "Try it with hints." / "Answer on your own.") | "Mulai belajar" → `onDone` |

- [ ] **Step 1: Bangun `ChoiceCard` dan `Onboarding`** sesuai tabel. Langkah disimpan di state komponen; pilihan target ditulis dengan `updateLearnState((s) => setGoalUnits(s, n))` saat "Lanjut" di langkah 3. Fokus pindah ke judul layar tiap ganti langkah. Tidak ada input teks.
- [ ] **Step 2: `HomePage`:** tetap `Navigate` ke `/lessons` bila `hasStarted`; selain itu render `<Onboarding onDone={() => navigate('/lessons')} />`. Tombol profil di header tetap ada di langkah 1.
- [ ] **Step 3: Cek browser** dengan penyimpanan kosong: empat layar di 375 × 667 tanpa menggulir; pilih English lalu kembali ke Indonesia; "Lanjut" langkah 3 nonaktif sampai memilih; pilih 2 unit, selesai, bar "Hari ini" menunjukkan `0/6`; muat ulang di langkah 3 mengulang dari langkah 1 tanpa galat; buka `/lessons` langsung dengan penyimpanan kosong, peta tampil dengan `0/3`; navigasi keyboard (Tab, panah di radiogroup, Enter) berfungsi.
- [ ] **Step 4:** `npm test`, `npm run lint`, `npm run build`.
- [ ] **Step 5: Commit** `feat(home): add four-step first-run orientation`.

### Task 6: Rincian peta: lencana Kuis dan toast harian (U4)

**Files:**
- Create: `src/components/learn/DayToast.tsx`
- Modify: `src/components/learn/PathNode.tsx`, `src/components/learn/LearnSession.tsx`, `src/learn/progress.ts`, kedua `translation.json`
- Test: `tests/progress.test.ts`

**Interfaces:**
- Produces: `isFirstStageToday(before: LearnState, today: string): boolean` = `dailyCount(before, today) === 0`.
- `<DayToast />`: teks `learn.toast.day` ("Kerja bagus hari ini!" / "Nice work today!"), `role="status"`, kanan atas di bawah header sesi, hilang sendiri setelah 3 detik, tanpa animasi bila `prefers-reduced-motion`.

Zig-zag jalur sudah ada (`shift` di `LearnPath`); tidak dikerjakan lagi.

- [ ] **Step 1: Tes yang gagal:** `isFirstStageToday(emptyState(), '2026-12-04')` benar; salah setelah `completeStage(..., '2026-12-04')`; benar lagi untuk `'2026-12-05'`.
- [ ] **Step 2: Jalankan** `npm test`; gagal. **Step 3:** implementasi.
- [ ] **Step 4: `LearnSession`:** di efek penyimpan tahap, baca `readLearnState()` sebelum `completeStage`; bila `isFirstStageToday` benar, tampilkan `DayToast` sekali untuk sesi itu.
- [ ] **Step 5: `PathNode`:** untuk `stage === 'quiz'` ganti lingkaran dengan lencana bergerigi: SVG sebaris 76 × 72 (68 × 64 di `lg`), poligon bintang 12 titik, dua lapis (lapis bawah digeser 6 px sebagai "tebal"), warna mengikuti status yang sama dengan lingkaran (terkunci abu, aktif hijau, selesai emas), ikon di tengah tetap. Materi dan Latihan tidak berubah.
- [ ] **Step 6:** `npm test`; cek browser: tiga status lencana di peta; toast muncul setelah tahap pertama hari itu dan tidak muncul pada tahap kedua.
- [ ] **Step 7: Commit** `feat(map): badge-shaped quiz node and first-stage-of-day toast`.

### Task 7: Lembar bawah titik aktif (U4, K7, D14; dikerjakan terakhir, boleh dibatalkan)

**Files:**
- Create: `src/components/learn/NodeSheet.tsx`
- Modify: `src/components/learn/PathNode.tsx`, `src/components/learn/LearnPath.tsx`, kedua `translation.json`

**Interfaces:**
- `PathNode` aktif menjadi `<button aria-expanded>` yang memanggil `onOpen()`; titik selesai tetap `Link` langsung.
- `<NodeSheet unitId stage continuing onClose />`: panel tetap di bawah (di atas bar tab ponsel; di desktop selebar kolom tengah), berisi nama tahap, satu kalimat dari `learn.sheet.<stage>` (sama dengan kalimat langkah 4 orientasi), dan `Link` utama "Mulai"/"Lanjut" ke `/play/<unitId>?stage=<stage>`.

- [ ] **Step 1: Bangun** sesuai antarmuka. Saat terbuka fokus pindah ke tautan utama; Escape dan ketuk di luar menutup dan mengembalikan fokus ke titik; label melayang "Mulai" di atas titik tetap ada.
- [ ] **Step 2: Cek browser:** dua ketukan dari peta ke sesi; keyboard (Enter membuka, Escape menutup); lembar tidak menutupi titik aktif di 375 × 667; pembaca layar mendapat nama tahap.
- [ ] **Step 3:** `npm test`, `npm run lint`, `npm run build`.
- [ ] **Step 4: Commit** `feat(map): open a bottom sheet from the active node`.

---

## Di luar rencana ini

Tokoh pemandu bergambar (D12), tes penempatan (D13), isi grammar final (D15), dan semua yang tercatat di bagian 17 spec pertama.
