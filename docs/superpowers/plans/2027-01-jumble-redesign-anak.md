# Jumble Desain Ulang Anak: Rencana Kerja

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (ditetapkan di brief) dan superpowers:test-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Peta dan Unit 1 tampil dan terasa seperti "Kalimatnya kejadian" di kualitas akhir, sesudah perbaikan mendesak keluar lebih dulu.

**Architecture:** Aturan tetap di modul murni `src/learn/*.ts` yang diuji dengan `node --test`; komponen hanya menggambar. Adegan adalah data di JSON unit, digambar oleh `src/components/scene/`. Unit dengan `look: "kampung"` memakai sesi baru `src/components/session/`; unit lain tetap memakai `LearnSession` lama sampai Tahap 5.

**Tech Stack:** React 19, TypeScript 6, Vite 8, Tailwind 3, framer-motion, dnd-kit, i18next. Tanpa dependency baru.

**Spec:** [`../specs/2027-01-jumble-redesign-anak.md`](../specs/2027-01-jumble-redesign-anak.md). Istilah (bagian, adegan, papan, keping, lahan) dijelaskan di sana.

## Global Constraints

- Jangan merge, deploy, atau mengubah Supabase. Tiap tugas berhenti di PR. Adib yang menggabungkan.
- Tanpa dependency baru. Tanpa aset unduhan, kecuali berkas font kalau K8 disetujui.
- Repo ini publik. `docs/audit/` dan `docs/design/` tidak di-commit. Selalu `git add` per berkas, tidak pernah `git add .` atau `git add docs`.
- Jangan mengubah aturan grammar atau kalimat Inggris Unit 1.
- Urutan materi, latihan, kuis tetap. Rute tetap: `/`, `/akun`, `/lessons`, `/play/:id`.
- Tampilan dan perilaku Unit 2 sampai 6 tidak berubah di Tahap 4.
- Target sentuh utama paling kecil 56 px, jarak antarkeping 12 px. Sesi tidak menggulir di 375x667.
- "Belum pas" berwarna kunyit #F2B233, tidak pernah merah. Tampilan baru tanpa gradien, bayangan, garis tepi, emoji, atau huruf besar semua.
- Teks antarmuka ada di `src/locales/{id,en}/translation.json`, dalam dua bahasa. Teks mengajar ada di JSON unit.
- Data lama di `jumble_learn_v1` tidak pernah dikosongkan. `v` tetap 1.
- Modul murni saling mengimpor dengan akhiran `.ts`.
- Di Tugas 4, 5, dan 8 sampai 11, tes yang gagal di-commit lebih dulu sebagai `test(...)`, baru implementasinya. Keduanya masuk PR yang sama.
- Spec dan rencana ini baru di-commit sesudah PR 1 digabung **dan** terpasang. Sebelum itu `git status --short` tetap menampilkan keduanya sebagai `??`.
- Selesai tiap tugas: `npm test` dan `npm run build` lolos, `npx eslint src` tidak lebih dari 9 error lama.

## Review Focus

| # | Kejadian | Yang wajar diharapkan | Tes di |
|---|---|---|---|
| 1 | Anak mengetuk dua kali cepat, atau mengetuk lagi sesudah jawabannya benar | Satu jawaban tercatat, soal berikutnya tidak ikut terjawab | Tugas 8 |
| 2 | Aplikasi ditutup saat umpan balik soal terakhir tampil | Bagian itu tercatat selesai, dan hanya sekali walau aplikasi dibuka berulang | Tugas 4 |
| 3 | Konten diperbarui saat ada sesi tersimpan | Sesi lama diabaikan tanpa layar rusak, bagian yang selesai aman | Tugas 4 |
| 4 | Anak menukar satu kata di tengah kalimat susun | Kata baru masuk ke tempat yang sama, bukan ke ujung | Tugas 8 |
| 5 | Jam perangkat mundur sesudah "Kalimat hari ini" | Tidak ada kalimat kedua, tidak ada yang hilang | Tugas 11 |

## Urutan dan branch

| PR | Isi | Branch | Dasar | Menunggu |
|---|---|---|---|---|
| 1 | Kapan akun ditawarkan (**Kritis**) | `fix/layar-pertama` | `main` | K11 |
| 2 | Acak pilihan, kontras langkah aktif (**Tinggi**) | `fix/acak-pilihan` | `main` | |
| 3 | Penyimpanan, ukuran unduhan, status sinkron | `fix/penyimpanan` | PR 1 | |
| 4 | Aturan: progress, hadiah, sesi terputus, ulangan | `feat/anak-aturan` | `feat/redesign-anak` | PR 1, 2, 3 ada di `main`; ok Tahap 4 |
| 5 | Data dan aturan adegan | `feat/anak-adegan-data` | PR 4 | |
| 6 | Gambar empat contoh Materi, lalu gerbang | `feat/anak-adegan-materi` | PR 5 | K4, K5 |
| 7 | Lima belas adegan lain | `feat/anak-adegan-lain` | PR 6 | Gerbang lolos |
| 8 | Sesi: Materi, Coba, Latihan | `feat/anak-latihan` | PR 7 | K9, K12 |
| 9 | Sesi: Kuis, Selesai, pilih benda | `feat/anak-kuis` | PR 8 | |
| 10 | Peta | `feat/anak-peta` | PR 9 | |
| 11 | Kalimat hari ini | `feat/anak-kalimat-harian` | PR 10 | K14 |
| 12 | Bukti Tahap 4 dan skrip uji anak | `feat/anak-bukti` | PR 11 | |
| 12b | Keputusan isi Unit 1: *you* punya layar sendiri, balon ucapan, teks yang membingungkan | `feat/anak-isi-unit-1` | PR 12 | |

K3, K6, K8, dan K13 tidak menahan pengerjaan: sampai dijawab, yang dipakai adalah pilihan bawaan di spec. K3 dan K13 tidak lagi menahan `main`: Adib menunjukkannya ke Allan lewat demo sesudah desain ini tayang (2 Januari 2027). K7, K10, dan K15 menahan PR di Tahap 5.

PR 1 sampai 3 memperbaiki aplikasi yang sekarang dan tidak bergantung pada desain baru. PR 4 dimulai dengan `git merge origin/main` ke `feat/redesign-anak`, karena PR 4 dan 8 memakai kode dari PR 2 dan 3. Kalau Adib belum menggabungkan PR 1 sampai 3, gabungkan branch-nya ke `feat/redesign-anak`. PR 4 sampai 12b ditumpuk dan masuk `main` lewat satu PR dari branch terakhir. Syarat uji anak dicabut Adib pada 2 Januari 2027.

Spec dan rencana ini ikut PR pertama yang dibuka sesudah PR 1 terpasang, paling cepat PR 4.

## Berkas

| Berkas | Tugas |
|---|---|
| `src/lib/accounts.ts` (baru) | Kapan akun boleh ditawarkan |
| `src/lib/localProgress.ts` (baru) | Catatan bintang lama, dilepas dari `useSupabase.ts` |
| `src/lib/safeStorage.ts` (baru) | Baca, tulis, hapus localStorage tanpa pernah melempar |
| `src/learn/progress.ts` | Ditambah hari belajar, benda, lanjut otomatis, ulangan per bagian |
| `src/learn/rewards.ts` (baru) | Benda yang belum dipilih, kalimat hari ini |
| `src/learn/resume.ts` (baru) | Simpan dan pulihkan posisi sesi |
| `src/learn/session.ts` | Ditambah lingkup ulangan, pencatatan saat umpan balik, urutan pilihan |
| `src/learn/scene.ts` (baru) | Dari jawaban ke keadaan adegan |
| `src/learn/answer.ts` (baru) | Dari jawaban ke umpan balik, tempat kata di papan |
| `src/content/schema.ts` | Tipe adegan dan pemeriksaannya |
| `src/components/scene/` (baru) | `paper.ts` bentuk, `Actor.tsx`, `Things.tsx`, `Places.tsx`, `Scene.tsx` |
| `src/components/session/` (baru) | `KampungSession.tsx`, `SentenceBoard.tsx`, `WordTable.tsx`, `EnText.tsx`, `useAutoNext.ts`, `QuizStage.tsx`, `DoneStage.tsx`, `RewardPicker.tsx` |
| `src/components/map/` (baru) | `KampungMap.tsx`, `ModuleLand.tsx`, `TodayPanel.tsx`, `DailySentence.tsx` |

---

### Tugas 1: Kapan akun ditawarkan (PR 1)

**Files:** Create `src/lib/accounts.ts`; Modify `src/components/learn/Onboarding.tsx`, `src/components/profile/ProfileModal.tsx`, `src/pages/AccountPage.tsx`, kedua locale; Test `tests/accounts.test.ts`

**Interfaces:**
- Produces: `accountsAvailable(env: { configured: boolean; dev: boolean }): boolean`, `ACCOUNTS_ON: boolean`

- [ ] **Langkah 1:** Tambahkan `docs/audit/` dan `docs/design/` ke `.git/info/exclude`. `git status --short` tidak lagi menampilkan keduanya.
- [ ] **Langkah 2: Tes yang gagal**

```ts
test('akun hanya ditawarkan bila layanan tersambung atau saat pengembangan', () => {
  assert.equal(accountsAvailable({ configured: true, dev: false }), true);
  assert.equal(accountsAvailable({ configured: false, dev: true }), true);
  assert.equal(accountsAvailable({ configured: false, dev: false }), false);
});
```

- [ ] **Langkah 3:** `node --test tests/accounts.test.ts`, gagal karena modul belum ada.
- [ ] **Langkah 4:** Tulis `accounts.ts`. `ACCOUNTS_ON` memakai `import.meta.env?.` supaya modul tetap bisa dimuat di `node --test`.
- [ ] **Langkah 5:** Kalau `!ACCOUNTS_ON`: layar pertama hanya menampilkan tombol utama dengan kunci baru `learn.start.begin` ("Mulai belajar" / "Start learning"); tombol Google di Profil tidak ditampilkan; `/akun` mengalihkan ke `/` dengan `replace`.
- [ ] **Langkah 6:** `npm test && npm run build`, lolos.
- [ ] **Langkah 7:** Di browser dengan `npm run preview` tanpa env: satu tombol di `/`, tidak ada tombol akun di Profil, `/akun` kembali ke `/`. Dengan `npm run dev`: tiga pilihan masih ada.
- [ ] **Langkah 8:** Commit `fix(start): sesuaikan pilihan di layar pertama`, buka PR. Isi PR hanya menyebut perubahan tampilan dan cara mengujinya.

### Tugas 2: Acak pilihan dan kontras langkah aktif (PR 2)

Jawaban benar ada di tombol kedua pada 36 dari 48 soal pilihan di latihan dan kuis, dan teks putih di kotak hijau aktif hanya 3,23:1.

**Files:** Modify `src/learn/session.ts`, `src/components/learn/{LearnSession,QuestionView,ChoiceQuestion,UnitCard}.tsx`; Test `tests/session.test.ts`

**Interfaces:**
- Consumes: `shuffle<T>(arr: T[]): T[]` dari `src/lib/evaluator.ts`
- Produces: `choiceOrders(unit: Unit, mix?: (a: string[]) => string[]): Record<string, string[]>`, dari id soal ke urutan pilihan. `ChoiceQuestion` dan `QuestionView` menerima prop `options: string[]`

- [ ] **Langkah 1: Tes yang gagal** (`u`, `fib`, `mc`, `jumble` sudah ada di berkas tes)

```ts
test('choiceOrders mengacak tiap soal pilihan tanpa menambah atau menghilangkan pilihan', () => {
  const mixed: Unit = { ...u, practice: [fib, mc, jumble] };
  const orders = choiceOrders(mixed, (a) => [...a].reverse());
  assert.deepEqual(orders[fib.id], [...fib.options!].reverse());
  assert.equal(jumble.id in orders, false);
  for (const q of [...mixed.learn.map((l) => l.check), ...mixed.practice, ...mixed.quiz]) {
    if (q.options) assert.deepEqual([...orders[q.id]].sort(), [...q.options].sort());
  }
});
```

- [ ] **Langkah 2:** Jalankan, gagal. **Langkah 3:** Implementasi.
- [ ] **Langkah 4:** `LearnSession` membuat urutan sekali lewat `useState(() => choiceOrders(unit))`, jadi urutannya sama saat soal dicoba lagi.
- [ ] **Langkah 5:** Di `UnitCard`, langkah aktif dan lencana 100% memakai `bg-duo-green-deep` (5,02:1).
- [ ] **Langkah 6:** `npm test && npm run build`. Di browser, buka kuis Unit 1 tiga kali: letak jawaban benar berbeda-beda.
- [ ] **Langkah 7:** Commit `fix(learn): acak pilihan dan perjelas langkah aktif`, buka PR.

### Tugas 3: Penyimpanan, ukuran unduhan, status sinkron (PR 3)

**Files:** Create `src/lib/safeStorage.ts`, `src/lib/localProgress.ts`; Modify `src/i18n.ts`, `src/context/AuthContext.tsx`, `src/hooks/useSupabase.ts`, `src/learn/storage.ts`, `src/components/learn/Onboarding.tsx`, `src/components/profile/ProfileModal.tsx`, `src/lib/audioEngine.ts` bila masih membaca penyimpanan tanpa penjaga; Test `tests/storage.test.ts`

**Interfaces:**
- Produces: `readItem(key: string): string | null`, `writeItem(key: string, value: string): boolean`, `removeItem(key: string): void`. `IS_DEMO`, `getLocalProgress`, `saveLocalProgress`, `syncPendingProgress` pindah ke `localProgress.ts` dengan tanda tangan sama, diekspor ulang dari `useSupabase.ts` untuk halaman lama

- [ ] **Langkah 1: Tes yang gagal**

```ts
test('penyimpanan yang diblokir tidak menjatuhkan aplikasi', () => {
  const blocked = () => { throw new Error('blocked'); };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: blocked, setItem: blocked, removeItem: blocked } });
  assert.equal(readItem('x'), null);
  assert.equal(writeItem('x', '1'), false);
  assert.doesNotThrow(() => removeItem('x'));
});
```

- [ ] **Langkah 2:** Jalankan, gagal. **Langkah 3:** Implementasi, lalu ganti semua `localStorage` langsung di berkas yang didaftar.
- [ ] **Langkah 4:** `AuthContext.tsx` dan `learn/storage.ts` mengimpor dari `localProgress.ts`. Berkas pelajaran lama tidak dihapus, hanya tidak lagi ikut diunduh.
- [ ] **Langkah 5:** Isi `migrateGuestProgress` diganti pemanggilan `syncPendingProgress`, yang sudah memeriksa error. Statusnya `synced` hanya kalau tidak ada catatan dengan `synced: false` yang tersisa, selain itu `offline`.
- [ ] **Langkah 6:** `npm run build`: berkas JS utama turun dari sekitar 1.053 kB ke sekitar 830 kB, dan `grep -c "Exam Prep" dist/assets/*.js` turun dari 1 ke 0.
- [ ] **Langkah 7:** Di browser dengan penyimpanan diblokir, `/` terbuka dan satu soal bisa dijawab. Commit `fix: tahan penyimpanan diblokir dan ringankan unduhan`, buka PR.

Menyimpan progress ke akun tetap di luar rencana ini. Itu butuh perubahan Supabase dan keputusan Allan.

---

## Tahap 4

### Tugas 4: Aturan progress, hadiah, dan sesi terputus (PR 4)

**Files:** Modify `src/learn/{progress,session,config}.ts`, `src/content/schema.ts` (hanya `Unit.rewards`); Create `src/learn/rewards.ts`, `src/learn/resume.ts`; Test `tests/progress.test.ts`, `tests/session.test.ts`, `tests/rewards.test.ts`

**Interfaces:**
- Produces, `progress.ts`: `LearnState` ditambah `learnDays: { count: number; last: string | null }`, `kampung?: Record<string, string>`, `warung?: { day: string; done: string[] }`, `auto?: boolean`; `touchDay(s, today: string): LearnState`; `setAuto(s, on: boolean): LearnState`; `autoAdvance(s, reducedMotion: boolean): boolean`; `isReplay(s, unitId: string, start: Stage): boolean`
- Produces, `rewards.ts`: `owedReward(s: LearnState, units: Record<string, Unit>, order: string[]): string | null`; `chooseReward(s, unit: Unit, item: string): LearnState`
- Produces, `session.ts`: `createSession(unit, start, replay, scope?: 'unit' | 'stage')`, bawaan `'unit'`; `Session.scope: 'unit' | 'stage'`; `settle(s: Session): Session`; `stagesToSave(s: Session, saved: Stage[]): Stage[]`
- Produces, `resume.ts`: `SESSION_KEY = 'jumble_session_v1'`; `packSession(s: Session): string | null`; `unpackSession(raw: string | null, unit: Unit, stage: Stage): Session | null`
- Produces, `config.ts`: `AUTO_ADVANCE_MS = 1800`
- Produces, `schema.ts`: `Unit.rewards?: { item: string; sentence: string }[]` (`item` dipersempit ke `Who` di Tugas 5)

- [ ] **Langkah 1: Tes progress yang gagal** (`finishUnit` dan harinya, `d`, sudah ada di `tests/progress.test.ts`)

```ts
test('progress lama: hari belajar diambil dari rekor streak, yang lain tidak berubah', () => {
  const old = { v: 1, stages: { a: 3, b: 1 }, xp: 120, streak: { current: 2, best: 5, lastDay: '2026-12-20' }, daily: { day: null, count: 0 } };
  const s = parseState(JSON.stringify(old));
  assert.deepEqual(s.learnDays, { count: 5, last: '2026-12-20' });
  assert.deepEqual(s.stages, { a: 3, b: 1 });
  assert.equal(s.xp, 120);
});
test('bidang baru yang rusak dikosongkan sendiri tanpa menghapus bagian yang selesai', () => {
  const s = parseState(JSON.stringify({ ...finishUnit(emptyState(), 'a'), kampung: [1], warung: 'x', auto: 'ya', learnDays: -1 }));
  assert.equal(s.stages.a, 3);
  assert.deepEqual([s.kampung, s.warung, s.auto], [undefined, undefined, undefined]);
  assert.deepEqual(s.learnDays, { count: 1, last: d }); // rusak berarti diisi ulang dari rekor streak
});
test('hari belajar naik sekali sehari dan tidak pernah turun', () => {
  const s = ['2027-01-02', '2027-01-02', '2027-01-09', '2027-01-03'].reduce(touchDay, emptyState());
  assert.deepEqual(s.learnDays, { count: 2, last: '2027-01-09' });
});
test('lanjut otomatis mati bila gerak dikurangi, kecuali dipilih', () => {
  assert.equal(autoAdvance(emptyState(), false), true);
  assert.equal(autoAdvance(emptyState(), true), false);
  assert.equal(autoAdvance(setAuto(emptyState(), true), true), true);
});
test('ulangan berarti bagian itu sudah selesai, walau unitnya belum', () => {
  const s = completeStage(emptyState(), ['a'], 'a', 'learn', '2027-01-02');
  assert.equal(isReplay(s, 'a', 'learn'), true);
  assert.equal(isReplay(s, 'a', 'practice'), false);
});
```

- [ ] **Langkah 2: Tes hadiah yang gagal.** Di `tests/rewards.test.ts`, salin `finishUnit`; `order = ['a', 'b']`; `unitA` adalah unit tiruan ber-id `a` dengan `rewards` bola, kucing, anjing; `units = { a: unitA }`.

```ts
test('unit selesai tanpa benda menunggu dipilih, juga untuk pengguna lama', () => {
  const s = finishUnit(emptyState(), 'a');
  assert.equal(owedReward(emptyState(), units, order), null);
  assert.equal(owedReward(s, units, order), 'a');
  const chosen = chooseReward(s, unitA, 'kucing');
  assert.equal(chosen.kampung?.a, 'kucing');
  assert.equal(owedReward(chosen, units, order), null);
});
test('benda tidak bisa dipilih dua kali, sebelum selesai, atau di luar daftar', () => {
  const done = finishUnit(emptyState(), 'a');
  const s = chooseReward(done, unitA, 'bola');
  assert.equal(chooseReward(s, unitA, 'kucing'), s);
  assert.deepEqual(chooseReward(emptyState(), unitA, 'bola'), emptyState());
  assert.equal(chooseReward(done, unitA, 'naga'), done);
});
```

- [ ] **Langkah 3: Tes sesi yang gagal**, semuanya di `tests/session.test.ts` (`u` sudah ada di sana)

```ts
const at = (start: Stage, pos: number, feedback: Session['feedback'] = null): Session =>
  ({ ...createSession(u, start, false), pos, feedback });
const pas = { correct: true, final: true };

test('mengulang satu bagian berhenti sesudah bagian itu, dan bar-nya penuh', () => {
  const s = createSession(u, 'practice', true, 'stage');
  assert.deepEqual(s.steps.map((x) => x.kind), ['practice', 'practice', 'done']);
  assert.deepEqual(sessionProgress(s), { done: 0, total: 2 });
  assert.deepEqual(sessionProgress({ ...s, pos: 2 }), { done: 2, total: 2 });
  assert.deepEqual(completedStages({ ...s, pos: 2 }), ['practice']);
});
test('bagian tercatat begitu soal terakhirnya final, walau "Lanjut" belum ditekan', () => {
  assert.deepEqual(stagesToSave(at('learn', 4, pas), []), ['learn']);
  assert.deepEqual(stagesToSave(at('practice', 1, pas), []), ['practice']);
  assert.deepEqual(stagesToSave(at('quiz', 3, pas), []), ['quiz']);
  assert.deepEqual(stagesToSave(at('practice', 1, { correct: false, final: false }), []), []);
});
test('sesi yang ditutup saat umpan balik dilanjutkan dari langkah sesudahnya', () => {
  const back = (s: Session, stage: Stage) => unpackSession(packSession(s), u, stage);
  assert.equal(back(at('practice', 0, pas), 'practice')?.pos, 1);
  assert.equal(back(at('practice', 0, { correct: false, final: false }), 'practice')?.attempt, 1);
  assert.equal(back(at('learn', 4, pas), 'practice')?.pos, 5);
  assert.equal(packSession(at('quiz', 3, pas)), null);
});
test('salah final di kuis: sesudah dipulihkan soalnya tetap diulang tepat sekali', () => {
  const wrong = sessionReducer(at('quiz', 1), { type: 'answer', correct: false });
  const s = unpackSession(packSession(wrong), u, 'quiz')!;
  assert.equal(s.pos, 2);
  assert.equal(s.firstTryMistakes, 1);
  assert.equal(s.steps.filter((x) => x.kind === 'quiz' && x.retry).length, 1);
});
test('sesi yang dipulihkan tidak mencatat ulang bagian yang sudah selesai', () => {
  const s = unpackSession(packSession(at('learn', 6)), u, 'practice')!;
  assert.deepEqual(completedStages(s), ['learn']);
  assert.deepEqual(stagesToSave(s, completedStages(s)), []);
});
test('sesi tersimpan yang tidak cocok diabaikan', () => {
  const raw = packSession(at('practice', 1));
  assert.equal(unpackSession('x', u, 'practice'), null);
  assert.equal(unpackSession(raw, { ...u, id: 'lain' }, 'practice'), null);
  assert.equal(unpackSession(raw, { ...u, practice: u.practice.slice(0, 1) }, 'practice'), null);
  assert.equal(unpackSession(raw, u, 'quiz'), null);
});
```

- [ ] **Langkah 4:** `npm test`: tes baru gagal, tes lama lolos.
- [ ] **Langkah 5:** Implementasi. Yang tidak terlihat dari tes:
  - `completeStage` memanggil `touchDay`. `emptyState` berisi `learnDays: { count: 0, last: null }`.
  - `settle` mengembalikan hasil `continue` bila `feedback` ada, selain itu sesi yang sama. `stagesToSave` adalah `completedStages(settle(s))` dikurangi `saved`. `packSession` menyimpan `settle(s)`, atau `null` bila langkahnya `done`.
  - `completedStages` hanya mengembalikan bagian yang punya langkah di sesi itu.
  - `sessionProgress` untuk `scope: 'stage'` hanya menghitung layar bagian itu, mulai dari 0.
  - `packSession` tidak menyimpan `unit`, hanya id dan id semua soalnya, untuk mengenali konten yang berubah. `stage` dicocokkan dengan `stepPhase` langkah yang tersimpan.
- [ ] **Langkah 6:** `npm test && npm run build`. Di browser, muat `jumble_learn_v1` buatan versi lama: peta tampil sama seperti sebelumnya.
- [ ] **Langkah 7:** Commit `feat(learn): hari belajar, benda kampung, dan sesi yang bisa dilanjutkan`, buka PR.

### Tugas 5: Data dan aturan adegan (PR 5)

**Files:** Modify `src/content/schema.ts`, `src/content/units/present-1.json`; Create `src/learn/scene.ts`; Test `tests/scene.test.ts`, `tests/content.test.ts`

**Interfaces:**
- Produces, `schema.ts`, daftar nilai yang diekspor beserta tipenya (`Who`, `Place`, `Pose`, `Mood`, `Prop`, `Decor`, `Miss`):

```ts
export const WHO = ['rani', 'bayu', 'sifa', 'guru', 'dokter', 'kucing', 'anjing', 'bola', 'buku'] as const;
export const PLACES = ['halaman', 'sekolah', 'rumah', 'warung'] as const;
export const POSES = ['berdiri', 'tunjuk-diri', 'tunjuk', 'ajak', 'lambai', 'gandeng', 'lompat', 'pegang-perut'] as const;
export const MOODS = ['biasa', 'senang', 'lapar'] as const;
export const PROPS = ['tas', 'kapur', 'stetoskop'] as const;
export const DECOR = ['papan-sekolah', 'kursi', 'kandang', 'kue', 'piring', 'foto', 'buku-kusam'] as const;
export const MISSES = ['satu', 'orang-lain', 'tetap'] as const;
```

  Juga `SceneItem`, `Scene`, dan bidang baru `Unit`, `LearnScreenData`, `UnitQuestion` persis seperti spec bagian 9. `Unit.rewards[].item` menjadi `Who`.
- Produces, `scene.ts`:

```ts
type Subject = 'i' | 'you' | 'we' | 'they' | 'one';
type SceneMoment = 'tunggu' | 'terpanggil' | 'benar' | Miss;
subjectOf(sentence: string): Subject
wrongWord(q: UnitQuestion, answer: string | string[]): string | null   // null: benar, atau hanya urutannya salah
missFor(q: UnitQuestion, answer: string | string[]): Miss
momentFor(q: UnitQuestion, answer: string | string[] | null): SceneMoment
sceneItems(scene: Scene, moment: SceneMoment): (SceneItem & { look: 'warna' | 'siluet' })[]
```

- [ ] **Langkah 1: Tes adegan yang gagal.** `q(id)` mengambil soal dari `present-1.json`.

```ts
test('kata salah dikenali di ketiga jenis soal', () => {
  assert.equal(wrongWord(q('present-1-p1'), 'is'), 'is');
  assert.equal(wrongWord(q('present-1-p3'), 'We am at school.'), 'am');
  assert.equal(wrongWord(q('present-1-p5'), ['We', 'is', 'happy']), 'is');
  assert.equal(wrongWord(q('present-1-p5'), ['are', 'We', 'happy']), null);
  assert.equal(wrongWord(q('present-1-p1'), 'am'), null);
});
test('reaksi kata salah mengikuti tabel spec', () => {
  const cases: [string, string | string[], string][] = [
    ['present-1-p1', 'is', 'orang-lain'],
    ['present-1-p1', 'are', 'tetap'],
    ['present-1-c1', 'is', 'tetap'], // ditimpa misses
    ['present-1-c4', 'is', 'satu'],
    ['present-1-p3', 'We is at school.', 'satu'],
    ['present-1-p3', 'We am at school.', 'tetap'],
    ['present-1-p5', ['We', 'is', 'happy'], 'satu'],
    ['present-1-p5', ['are', 'We', 'happy'], 'tetap'],
    ['present-1-c3', 'are', 'tetap'],
    ['present-1-q1', 'is', 'tetap'],
  ];
  for (const [id, answer, miss] of cases) assert.equal(missFor(q(id), answer), miss, `${id} ${answer}`);
});
test('adegan: menunggu subjek, lalu terpanggil, lalu benar', () => {
  assert.equal(momentFor(q('present-1-p5'), []), 'tunggu');
  assert.equal(momentFor(q('present-1-p5'), ['We']), 'terpanggil');
  assert.equal(momentFor(q('present-1-p5'), ['We', 'are', 'happy']), 'benar');
  assert.equal(momentFor(q('present-1-p1'), null), 'terpanggil');
  assert.equal(momentFor(q('present-1-p3'), null), 'tunggu');
});
test('kalimat sifat: bola tetap siluet sampai kalimatnya benar', () => {
  assert.equal(momentFor(q('present-1-c3'), null), 'tunggu');
  assert.equal(sceneItems(q('present-1-c3').scene!, 'tetap')[0].look, 'siluet');
  assert.equal(sceneItems(q('present-1-c3').scene!, 'benar')[0].look, 'warna');
});
test('pose dan raut hanya tampil saat kalimatnya benar', () => {
  const scene = q('present-1-p5').scene!;
  for (const m of ['tunggu', 'terpanggil', 'satu', 'tetap'] as const) {
    assert.ok(sceneItems(scene, m).every((i) => !i.pose && !i.mood), m);
  }
  assert.ok(sceneItems(scene, 'benar').every((i) => i.pose === 'lompat'));
});
test('"We is" tidak pernah menyisakan Rani', () => {
  const lit = sceneItems(q('present-1-p3').scene!, 'satu').filter((i) => i.look === 'warna');
  assert.deepEqual(lit.map((i) => i.who), ['sifa']);
});
test('"I is" memadamkan Rani dan memunculkan orang lain', () => {
  const items = sceneItems(q('present-1-p1').scene!, 'orang-lain');
  assert.deepEqual(items.map((i) => [i.who, i.look]), [['rani', 'siluet'], ['bayu', 'warna']]);
});
```

- [ ] **Langkah 2: Tes konten yang gagal.** Satu tes per aturan dengan unit tiruan, ditambah satu tes bahwa konten nyata menghasilkan `[]` dan Unit 2 sampai 6 tidak butuh bidang baru. Untuk unit `look: 'kampung'`, `validateCourse` melaporkan:
  - adegan hilang di contoh, Coba, Latihan, atau Kuis; nilai di luar daftar; `subject` di luar 1 sampai jumlah pemain;
  - peran salah: *I* selain Rani sendirian; *you* tanpa Rani atau `face` keduanya tidak berlawanan; *we* tanpa Rani atau Rani di urutan pertama; *they* dengan Rani atau kurang dari dua; *he* selain Bayu; *she* selain Sifa, guru, dokter;
  - kata salah tanpa `wordNotes`; `canDo` kosong; soal pilih kalimat tanpa `meaning`;
  - `rewards` bukan tiga, atau kalimatnya bukan kalimat benar di unit itu. Titik di akhir diabaikan saat membandingkan.
- [ ] **Langkah 3:** Jalankan, gagal. **Langkah 4:** Implementasi. `subjectOf` membaca kata pertama; *he*, *she*, *it*, dan *the* menjadi `one`. `pose` dan `mood` hanya ada di hasil `benar`; `size`, `face`, dan `prop` selalu tetap.
- [ ] **Langkah 5:** Isi 19 adegan, `wordNotes`, `meet`, `meaning`, `canDo`, dan `rewards` Unit 1 dari spec bagian 6, 8, dan 9. `hold: true` untuk c2, m3, c3, p4, q4.
- [ ] **Langkah 6:** `npm test && npm run build`. Tampilan belum berubah di mana pun. Commit `feat(konten): Unit 1 punya data adegan`, buka PR.

### Tugas 6: Gambar empat contoh Materi, lalu gerbang (PR 6)

**Files:** Modify `tailwind.config.js`, `src/index.css`, `src/App.tsx`; Create `src/components/scene/{paper.ts,Actor.tsx,Things.tsx,Places.tsx,Scene.tsx}`, `src/pages/ScenesPage.tsx`

**Interfaces:**
- Consumes: `sceneItems`, `SceneMoment`, tipe adegan
- Produces: `<Scene scene={Scene} moment={SceneMoment} label={string} />`; warna Tailwind `siang sore subuh nila kapur daun daun-muda kunyit rumput tanah siluet seragam`; kelas `.guntingan-1/2/3`

- [ ] **Langkah 1:** Token warna spec bagian 4 masuk `tailwind.config.js` tanpa awalan `duo`. Font sesuai K8.
- [ ] **Langkah 2:** Pindahkan dari gambar acuan lokal (`docs/design/2027-01-arah/tokoh.html`): mesin guntingan, Rani, Sifa, Bayu, raut biasa dan senang, pose berdiri, tunjuk diri, tunjuk, bergandengan; dan dari `a-adegan.html`: kucing, kursi.
- [ ] **Langkah 3:** Gambar baru: pose melambai, tempat `halaman` dan `rumah`.
  Keputusan dari tinjauan PR 5: `tunjuk` dan `ajak` selalu mengarah ke pemain pertama (acuan `tokoh.html` menunjuk ke kanan, jadi lengannya dicerminkan). Bayu digambar lebih tinggi dari Sifa di semua adegan, bukan hanya di *He is tall*.
- [ ] **Langkah 4:** Pindah keadaan memakai framer-motion 500 ms, dan langsung bila `useReducedMotion()`.
- [ ] **Langkah 5:** `ScenesPage` di `/adegan`, hanya terdaftar saat `import.meta.env.DEV`: tiap adegan dalam keadaan `tunggu`, `terpanggil`, `benar`, dan reaksinya, dengan kalimat dan arti. Ada pilihan menyembunyikan teks. Adegan yang gambarnya belum ada diberi tulisan "belum digambar".
- [ ] **Langkah 6:** Di 390 px: tidak ada tangan lepas, tidak ada pemain terpotong, semua terbaca di tinggi 96 px. `npm run build`, lalu `grep -c "belum digambar" dist/assets/*.js` menghasilkan 0.
- [ ] **Langkah 7:** Commit `feat(adegan): empat contoh Materi`, buka PR.
- [ ] **Langkah 8: Gerbang.** Serahkan empat gambar m1 sampai m4 tanpa teks ke Adib, untuk ditebak 3 orang dewasa yang belum melihat spec. Satu gambar lolos kalau paling sedikit 2 dari 3 menyebut artinya; untuk m2, "teman" atau "temannya" cukup. Kalau kurang dari 3 gambar lolos, **berhenti** dan bicarakan arah. Kalau tepat 3 yang lolos, Tugas 7 boleh mulai dan gambar keempat diperbaiki di sana.

### Tugas 7: Lima belas adegan lain (PR 7)

**Files:** Modify `src/components/scene/{Actor,Things,Places}.tsx`, `src/content/units/present-1.json` bila adegannya perlu disesuaikan

- [ ] **Langkah 1:** Pindahkan dari acuan lokal: Bu guru, dokter, raut lapar, pose melompat, anjing, bola.
- [ ] **Langkah 2:** Gambar baru: pose mengajak dan memegang perut; tempat `sekolah` dan `warung`; buku; semua `PROPS`; `DECOR` selain kursi.
- [ ] **Langkah 3:** Gambar yang tidak lolos di gerbang digambar ulang dan ditebak lagi oleh 3 orang dewasa lain, sampai lolos.
- [ ] **Langkah 4:** Di `/adegan`, ke-19 adegan tampil dalam semua keadaannya tanpa "belum digambar". Ulangi pemeriksaan Tugas 6 langkah 6.
- [ ] **Langkah 5:** Nilai ulang tiap adegan dari gambar jadi, lalu perbarui kolom Nilai di spec bagian 6.
- [ ] **Langkah 6:** Foto `/adegan` untuk ditinjau guru bersama teks mengajar di spec bagian 9, lampirkan di PR. Commit `feat(adegan): semua kalimat Unit 1`, buka PR.

### Tugas 8: Materi, Coba, dan Latihan (PR 8)

**Files:** Create `src/learn/answer.ts`, `src/components/session/{KampungSession.tsx,SentenceBoard.tsx,WordTable.tsx,EnText.tsx,useAutoNext.ts}`; Modify `src/pages/PlayPage.tsx`, `src/lib/audioEngine.ts`, `src/hooks/useSound.ts`, kedua locale; Test `tests/answer.test.ts`, `tests/locales.test.ts`

**Interfaces:**
- Consumes: `momentFor`, `wrongWord`, `Scene`, `choiceOrders`, `isReplay`, `stagesToSave`, `packSession`, `unpackSession`, `autoAdvance`, `AUTO_ADVANCE_MS`, `readItem`, `writeItem`, `removeItem`
- Produces, `answer.ts`:

```ts
type Verdict = { kind: 'pas' } | { kind: 'urutan'; first: string } | { kind: 'kata'; word: string; note: Text };
type Slots = (number | null)[];   // indeks keping di meja kata, atau kosong
verdictOf(unit: Unit, q: UnitQuestion, answer: string | string[]): Verdict
pairText(unit: Unit, q: UnitQuestion): string                     // "I am", "The dog is"
tapEvents(s: Session, correct: boolean): SessionEvent[]           // satu jawaban anak menjadi event sesi
placeTile(slots: Slots, tile: number): Slots                      // mengisi tempat kosong paling kiri
clearSlot(slots: Slots, index: number): Slots
```

- Produces: `useAutoNext(active: boolean, key: string, moveMs: number, next: () => void): { held: boolean; hold: () => void }`; `<EnText text={string} />` yang menggambar `*kata*` sebagai `<b lang="en">`; suara `playPaper()`, `playWood()`, `playFlip()`

- [ ] **Langkah 1: Tes yang gagal**

```ts
const unit1: Unit = JSON.parse(readFileSync('src/content/units/present-1.json', 'utf8'));
const q = (id: string) => [...unit1.learn.map((l) => l.check), ...unit1.practice, ...unit1.quiz].find((x) => x.id === id)!;

test('umpan balik membedakan kata salah dan urutan salah', () => {
  assert.deepEqual(verdictOf(unit1, q('present-1-p1'), 'is'), { kind: 'kata', word: 'is', note: unit1.wordNotes!.is });
  assert.deepEqual(verdictOf(unit1, q('present-1-p5'), ['are', 'We', 'happy']), { kind: 'urutan', first: 'We' });
  assert.deepEqual(verdictOf(unit1, q('present-1-p5'), ['We', 'are', 'happy']), { kind: 'pas' });
});
test('pasangan kata untuk ketiga jenis soal', () => {
  const pairs = ['q3', 'p4', 'q4', 'q5', 'q6'].map((id) => pairText(unit1, q(`present-1-${id}`)));
  assert.deepEqual(pairs, ['I am', 'The dog is', 'The book is', 'She is', 'They are']);
});
test('satu jawaban hanya berlaku untuk soal yang sedang tampil', () => {
  const s = createSession(unit1, 'practice', false);
  assert.deepEqual(tapEvents(s, true), [{ type: 'answer', correct: true }]);
  const wrong = { ...s, feedback: { correct: false, final: false } };
  assert.deepEqual(tapEvents(wrong, true), [{ type: 'continue' }, { type: 'answer', correct: true }]);
  assert.deepEqual(tapEvents({ ...s, feedback: { correct: true, final: true } }, true), []);
});
test('menukar kata di tengah: kata baru masuk ke tempat yang sama', () => {
  const bank = ['We', 'is', 'happy', 'are'];
  const swapped = placeTile(clearSlot([0, 1, 2], 1), 3);
  assert.deepEqual(swapped.map((i) => bank[i!]), ['We', 'are', 'happy']);
  assert.deepEqual(placeTile([0, 1, 2], 3), [0, 1, 2]);
});
```

`tests/locales.test.ts`: kunci `id` dan `en` di bawah `learn` sama, sesudah akhiran `_one` dan `_other` dibuang. Ini penjaga: sudah lolos sebelum kode baru dan harus tetap lolos.

- [ ] **Langkah 2:** Jalankan: `answer.test.ts` gagal, `locales.test.ts` lolos. **Langkah 3:** Implementasi `answer.ts`. `pairText` mencari kata pertama di kalimat benar yang ada di `unit.wordNotes`, lalu mengambil kalimat sampai kata itu.
- [ ] **Langkah 4: Masuk ke sesi.** `PlayPage` memilih `KampungSession` bila `unit.look === 'kampung'`. Urutannya di dalam initializer `useReducer`, bukan di efek, karena StrictMode menjalankan efek dua kali: sesi tersimpan lewat `unpackSession`; kalau tidak ada, `createSession(unit, start, replay, replay ? 'stage' : 'unit')` dengan `replay = isReplay(...)`, lalu langkah `intro` dilewati dengan `next`. Initializer hanya membaca, tidak menghapus.
- [ ] **Langkah 5: Menyimpan.** Satu efek: catat `stagesToSave(session, saved)` ke `jumble_learn_v1` lebih dulu, baru tulis `packSession` ke `SESSION_KEY`, atau hapus kuncinya bila `null`. `saved` diawali `completedStages(session)` untuk sesi yang dipulihkan, selain itu kosong. XP dan `saveUnitStars` dicatat sekali saat `settle(session)` sampai di `done`, hanya bila sesi memuat langkah kuis.
- [ ] **Langkah 6:** Materi sesuai spec bagian 7, termasuk `meet` dan batas 3 detik untuk "Dengar".
- [ ] **Langkah 7:** Coba dan Latihan sesuai tabel keadaan, termasuk `meet` di c2. Semua jawaban lewat `tapEvents`, ditambah `useTapGuard`. Keping yang sudah salah tidak bisa dipilih lagi pada soal pilihan. Melepas kata sesudah "belum pas" mengirim `continue`.
- [ ] **Langkah 8:** `WordTable` memakai `Slots` dan dnd-kit yang ada. Seret mulai dari 12 px, di bawah itu dihitung ketukan. Papan diperiksa sesudah ketukan atau `onDragEnd`, tidak pernah di `onDragOver`. Bunyi hanya kalau susunan berubah. Fokus keyboard pindah ke keping berikutnya. `accessibility.screenReaderInstructions.draggable` memakai kunci `dragHelp`, dan `announcements` bawaan dnd-kit dikosongkan karena umpan balik sudah dibacakan di langkah 10.
- [ ] **Langkah 9:** `useAutoNext` menunggu `moveMs + AUTO_ADVANCE_MS`; `moveMs` 500 di Coba dan Latihan, 700 di Kuis. Tab yang disembunyikan sama dengan `hold()`.
- [ ] **Langkah 10:** Umpan balik dibacakan lewat satu elemen `role="status"` yang selalu ada. Cincin fokus nila 3 px di atas warna terang, kapur di atas warna gelap.
- [ ] **Langkah 11:** Layar akhir untuk ulangan Materi dan Latihan: satu kalimat dan "Ke kampung". `DoneScreen` lama hanya dipakai sesudah kuis sampai PR 9. Kuis Unit 1 juga masih bergaya lama sampai PR 9.
- [ ] **Langkah 12:** Teks baru di dua bahasa:

| Kunci (`learn.kampung.`) | id | en |
|---|---|---|
| `right` | Pas. | Yes. |
| `notYet` | Belum pas. {{note}} | Not yet. {{note}} |
| `swap` | Belum pas. Ketuk kata yang mau kamu ganti. | Not yet. Tap the word you want to change. |
| `order` | Kata-katanya sudah benar. Coba ubah urutannya. | The words are right. Try another order. |
| `startWith` | Mulai dari *{{word}}*. | Start with *{{word}}*. |
| `hint` | Petunjuk | Hint |
| `hold` | Jangan lanjut dulu | Stay here |
| `waiting` | Adegan menunggu kalimat | The scene is waiting for the sentence |
| `learnAgain` | Kamu sudah mengulang Materi. | You went over the lesson again. |
| `practiceAgain` | Kamu sudah mengulang Latihan. | You went over the practice again. |
| `toMap` | Ke kampung | To the village |
| `dragHelp` | Tekan Enter untuk memasang atau melepas kata. | Press Enter to place or remove a word. |

- [ ] **Langkah 13:** Di browser, 375x667 dan 390x844, dua bahasa: semua benar; satu salah; salah dua kali; menukar kata di tengah; menutup lalu melanjutkan, termasuk di soal terakhir; mengulang Materi saat unit belum selesai; gerak dikurangi; keyboard saja; teks browser 200%. XP di `jumble_learn_v1` naik 80 saat Unit 1 selesai semua benar (6 x 10 + 20), tidak naik lagi saat dimuat ulang, dan tidak naik karena mengulang Materi. Tidak ada gulir, target paling kecil 56 px. Unit 2 sama seperti sebelumnya.
- [ ] **Langkah 14:** Commit `feat(sesi): Materi dan Latihan Unit 1 memakai adegan`, buka PR.

### Tugas 9: Kuis, Selesai, dan pilih benda (PR 9)

**Files:** Create `src/components/session/{QuizStage.tsx,DoneStage.tsx,RewardPicker.tsx}`; Modify `src/learn/session.ts`, `src/pages/PlayPage.tsx`, `KampungSession.tsx`, kedua locale; Test `tests/session.test.ts`

**Interfaces:**
- Consumes: `chooseReward`, `quizProgress`, `pairText`, `Scene`
- Produces: `RewardPicker({ unit: Unit, onChosen: (item: string) => void })`, dipakai lagi di peta; `firstTryScore(s: Session): { right: number; total: number; low: boolean } | null`

- [ ] **Langkah 1: Tes yang gagal**

```ts
test('nilai dihitung dari percobaan pertama, ulangan tidak menaikkannya', () => {
  const quiz = (wrong: number) => ({ ...createSession(u, 'quiz', false), firstTryMistakes: wrong, firstTryCorrect: 3 - wrong, retryCorrect: wrong });
  assert.deepEqual(firstTryScore(quiz(0)), { right: 3, total: 3, low: false });
  assert.deepEqual(firstTryScore(quiz(1)), { right: 2, total: 3, low: false });
  assert.deepEqual(firstTryScore(quiz(2)), { right: 1, total: 3, low: true });
  assert.equal(firstTryScore(createSession(u, 'practice', true, 'stage')), null);
});
```

- [ ] **Langkah 2:** Jalankan, gagal. **Langkah 3:** Implementasi. `low` berarti kurang dari separuh.
- [ ] **Langkah 4:** Kuis sesuai spec: rangkuman aturan di layar masuk sebagai teks biasa, tirai tertutup sampai benar, "Periksa" tetap ada, salah menampilkan kalimat benar dan alasan dari `explanation`. "Periksa" yang mati memakai kunci lama `learn.session.pickFirst` dan `buildFirst`.
- [ ] **Langkah 5:** Selesai sesuai spec. Pilihan benda tampil bila `unit.rewards` ada dan `kampung[unit.id]` kosong, tanpa melihat `replay` atau nilai. XP dan bintang tetap dicatat (Tugas 8 langkah 5), tidak ditampilkan. "Ulangi kuis" membuka `/play/<unitId>?stage=quiz` dengan `replace`; `key` di `PlayPage` memuat `useLocation().key`, supaya sesi baru dimulai walau alamatnya sama.
- [ ] **Langkah 6:** Perayaan satu kali: kampung terbuka dan para pemain melompat. Tanpa `canvas-confetti`. "Ke kampung" memakai `replace`.
- [ ] **Langkah 7:** Teks baru:

| Kunci (`learn.kampung.`) | id | en |
|---|---|---|
| `quizIntro` | {{count}} soal, tanpa petunjuk. | {{count}} questions, no hints. |
| `rightPair` | Pas. *{{pair}}* | Yes. *{{pair}}* |
| `again` | Coba lagi soal yang tadi. | Let's try that one again. |
| `score` | {{right}} dari {{total}} soal langsung benar. | {{right}} of {{total}} right on the first try. |
| `reachedEnd` | Kamu sudah sampai akhir unit. | You reached the end of the unit. |
| `retakeQuiz` | Ulangi kuis | Retake the quiz |
| `choose` | Pilih satu untuk kampungmu. | Pick one for your village. |

- [ ] **Langkah 8:** Di browser: semua benar; satu salah; salah lagi di ulangan; semua salah; menutup sebelum memilih; mengulang kuis dengan dan tanpa benda; masuk langsung ke Kuis dari peta, nilai di bawah separuh, lalu "Ulangi kuis". Hitung ketukan dari masuk sampai Selesai: paling banyak 43 dengan satu salah di kuis, perkiraan 37.
- [ ] **Langkah 9:** Commit `feat(sesi): kuis di balik tirai dan benda pilihan`, buka PR.

### Tugas 10: Peta (PR 10)

**Files:** Create `src/components/map/{KampungMap.tsx,ModuleLand.tsx,TodayPanel.tsx}`; Modify `src/pages/LearnPage.tsx`, `src/components/learn/LearnLayout.tsx`, `src/components/profile/ProfileModal.tsx`, kedua locale; Test `tests/rewards.test.ts`

**Interfaces:**
- Consumes: `owedReward`, `RewardPicker`, `Actor`, `Things`, `unitStatus`, `unitPercent`, `dailyCount`, `dailyGoal`
- Produces, `rewards.ts`: `landState(s: LearnState, order: string[], unit: Unit): 'terkunci' | 'terbuka' | 'selesai' | 'pilih'`

- [ ] **Langkah 1: Tes yang gagal** (`plain` adalah `unitA` tanpa `rewards`)

```ts
test('keadaan lahan', () => {
  const done = finishUnit(emptyState(), 'a');
  assert.equal(landState(emptyState(), order, unitA), 'terbuka');
  assert.equal(landState(emptyState(), order, { ...unitA, id: 'b' }), 'terkunci');
  assert.equal(landState(done, order, unitA), 'pilih');
  assert.equal(landState(done, order, plain), 'selesai');
  assert.equal(landState(chooseReward(done, unitA, 'bola'), order, unitA), 'selesai');
});
```

- [ ] **Langkah 2:** Jalankan, gagal. **Langkah 3:** Implementasi.
- [ ] **Langkah 4:** Peta sesuai tabel keadaan. Satu lahan memuat nama topik, persen, dan tiga langkah. Judul memakai `title`; kalau K6 disetujui, `CourseUnitRef.kidTitle?: Text` tampil di atas dan `title` jadi subjudul. Lahan `selesai` tanpa benda tidak menampilkan tempat kosong. Benda di lahan adalah tombol paling kecil 56 px: mengetuknya menampilkan `rewards[].sentence` dengan `lang="en"` dan membacakannya.
- [ ] **Langkah 5:** `RewardPicker` terbuka lewat `/lessons?pilih=<unitId>`. Tombol kembali menutupnya. Alamat untuk unit yang tidak menunggu benda kembali ke `/lessons`.
- [ ] **Langkah 6:** Bar atas dan panel kanan menampilkan "Hari ini". `StatsChips` tidak dipakai lagi di peta. Topik terkunci hanya nama (K13).
- [ ] **Langkah 7:** Profil: kalimat hari belajar dan sakelar lanjut otomatis.
- [ ] **Langkah 8:** Teks baru:

| Kunci (`learn.kampung.`) | id | en |
|---|---|---|
| `today` | Hari ini {{done}} dari {{total}} langkah | {{done}} of {{total}} steps today |
| `todayDone` | Langkah hari ini sudah cukup. | That's enough steps for today. |
| `lockedBy` | Selesaikan Unit {{n}} dulu. | Finish Unit {{n}} first. |
| `days_one` | Kamu sudah belajar {{count}} hari. | You have studied on {{count}} day so far. |
| `days_other` | Kamu sudah belajar {{count}} hari. | You have studied on {{count}} days so far. |
| `auto` | Lanjut otomatis kalau jawaban benar | Continue automatically after a right answer |

- [ ] **Langkah 9:** Di 390 dan 1280 px, dua bahasa: pengguna baru, sedang berjalan, target tercapai, benda menunggu, Unit 1 selesai, semua selesai, progress dari versi lama. Tidak ada teks meluber di teks browser 200%.
- [ ] **Langkah 10:** Commit `feat(peta): kampung yang terisi dari unit selesai`, buka PR.

### Tugas 11: Kalimat hari ini (PR 11)

**Files:** Modify `src/learn/rewards.ts`, `src/learn/progress.ts`, `src/components/map/{KampungMap.tsx,TodayPanel.tsx}`, `src/pages/LearnPage.tsx`, kedua locale; Create `src/components/map/DailySentence.tsx`; Test `tests/rewards.test.ts`

**Interfaces:**
- Consumes: `touchDay`, `verdictOf`, `momentFor`, `placeTile`, `clearSlot`, `SentenceBoard`, `WordTable`, `Scene`
- Produces, `rewards.ts`:

```ts
interface DailyItem { id: string; unitId: string; question: UnitQuestion; scene: Scene }
dailyPool(s: LearnState, units: Record<string, Unit>, order: string[]): DailyItem[]
dailyItem(s: LearnState, units: Record<string, Unit>, order: string[], today: string): DailyItem | null
completeDaily(s: LearnState, id: string, today: string): LearnState
newTomorrow(s: LearnState, units: Record<string, Unit>, order: string[]): boolean
```

- [ ] **Langkah 1: Tes yang gagal.** `unitA` mendapat dua contoh Materi beradegan dengan kata berbeda (yang pertama *I am happy*) dan satu soal susun beradegan, jadi `dailyPool` berisi 3.

```ts
const D2 = '2027-01-02', D3 = '2027-01-03', D5 = '2027-01-05';
const fresh = () => finishUnit(emptyState(), 'a', D2);

test('keping contoh Materi urut abjad dan tidak pernah sudah tersusun', () => {
  const items = dailyPool(fresh(), units, order);
  assert.equal(items.length, 3);
  assert.deepEqual(items[0].question.jumbledOptions, ['am', 'happy', 'I']);
  for (const { question: k } of items) assert.notDeepEqual(k.jumbledOptions, k.correctAnswer);
});

test('kalimat pertama datang sehari sesudah unit pertama selesai', () => {
  assert.equal(dailyItem(emptyState(), units, order, D2), null);
  assert.equal(dailyItem(fresh(), units, order, D2), null);
  assert.notEqual(dailyItem(fresh(), units, order, D3), null);
});
test('pengguna lama mendapat kalimat hari ini juga, dan tidak kehilangannya karena mengulang kuis', () => {
  const old = { ...fresh(), warung: undefined };
  const first = dailyItem(old, units, order, D3)!;
  assert.notEqual(first, null);
  assert.equal(dailyItem(completeStage(old, order, 'a', 'quiz', D3), units, order, D3)?.id, first.id);
  assert.deepEqual(completeDaily(old, first.id, D3).warung, { day: D3, done: [first.id] });
});
test('sekali sehari, berganti, menghitung hari belajar, dan yang terlewat tidak menumpuk', () => {
  const first = dailyItem(fresh(), units, order, D3)!;
  const s = completeDaily(fresh(), first.id, D3);
  assert.equal(dailyItem(s, units, order, D3), null);
  assert.notEqual(dailyItem(s, units, order, '2027-01-20')!.id, first.id);
  assert.equal(s.learnDays.count, 2);
});
test('sesudah semua pernah disusun, yang paling lama kembali dan tidak ada janji baru', () => {
  let s = fresh();
  const seen: string[] = [];
  for (const day of [D3, '2027-01-04', D5]) {
    const item = dailyItem(s, units, order, day)!;
    seen.push(item.id);
    s = completeDaily(s, item.id, day);
  }
  assert.equal(new Set(seen).size, 3);
  assert.equal(newTomorrow(s, units, order), false);
  const again = dailyItem(s, units, order, '2027-01-06')!;
  assert.equal(again.id, seen[0]);
  assert.equal(completeDaily(s, again.id, '2027-01-06').warung!.done.length, 3);
});
test('jam perangkat mundur tidak memberi kalimat kedua dan tidak mengurangi', () => {
  const s = completeDaily(fresh(), dailyItem(fresh(), units, order, D5)!.id, D5);
  assert.equal(dailyItem(s, units, order, D3), null);
  assert.equal(completeDaily(s, 'apa-saja', D3), s);
});
```

- [ ] **Langkah 2:** Jalankan, gagal. **Langkah 3:** Implementasi.
  - `completeStage` mengisi `warung = { day: today, done: [] }` hanya saat unit pertama menjadi selesai, yaitu sebelumnya tidak ada unit dengan tiga bagian selesai. Tidak pernah menimpa yang sudah ada.
  - `dailyPool` berisi contoh Materi dan soal susun dari unit selesai yang punya adegan. Di Unit 1: 4 + 3 = 7. Contoh Materi diubah menjadi soal `jumble` dengan id `<unitId>-m<n>`, `prompt_id` dari `meaning.id`, `prompt` "Put the words in order.", penjelasan dari `check`, dan keping diurutkan dengan `localeCompare(b, 'en')`, dibalik kalau kebetulan sama dengan jawabannya.
  - `dailyItem` memilih kalimat pertama yang belum ada di `done`, kalau habis `done[0]`. `completeDaily` memindahkan id ke akhir `done` dan memanggil `touchDay`.
- [ ] **Langkah 4:** `DailySentence` sesuai tabel spec, dibuka lewat `/lessons?hari-ini=1`. Kalimatnya diambil sekali saat lembar dibuka (`useState(() => dailyItem(...))`), dan pengalihan ke `/lessons` hanya diputuskan dari nilai awal itu, supaya lembar tidak tertutup begitu kalimatnya jadi. Tombol kembali menutupnya.
- [ ] **Langkah 5:** Ajakan `daily` dan `dailyBody` tampil di bar atas peta dan panel kanan selama `dailyItem` tidak `null`. Kalau semua unit selesai, ajakan ini jadi tombol utama; sesudah kalimatnya jadi, yang tampil `allDone`. Dinding warung di peta menampilkan gambar kecil semua id di `done`. Mengetuknya membuka kalimat itu untuk dilihat dan didengar. Id yang tidak dikenal dilewati.
- [ ] **Langkah 6:** Teks baru:

| Kunci (`learn.kampung.`) | id | en |
|---|---|---|
| `daily` | Kalimat hari ini | Today's sentence |
| `dailyBody` | Susun satu kalimat. Gambarnya ditempel di dinding warung. | Build one sentence. Its picture goes up on the shop wall. |
| `tomorrow` | Besok ada kalimat baru. | A new sentence comes tomorrow. |
| `allDone` | Kamu sudah selesai untuk hari ini. Mau mengulang satu unit? | You're done for today. Want to go over a unit again? |

- [ ] **Langkah 7:** Di 390 dan 1280 px, dua bahasa: ada kalimat, belum pas, jadi, sudah dikerjakan, hari berikutnya, semua unit selesai.
- [ ] **Langkah 8:** Commit `feat(peta): kalimat hari ini`, buka PR.

### Tugas 12: Bukti Tahap 4 dan skrip uji anak (PR 12)

**Files:** Create `docs/uji/2027-01-uji-anak-unit-1.md`; Modify hanya berkas yang diperbaiki dari temuan

- [ ] **Langkah 1:** Jalankan unslop-ui (pengganti unslop-ai) dan impeccable pada peta dan Unit 1, humanizer pada teks dua bahasa. Perbaiki atau jelaskan tiap temuan.
- [ ] **Langkah 2:** Foto sebelum dan sesudah di 390 dan 1280 px, dua bahasa: peta, Materi, Coba, Latihan benar dan belum pas, Kuis, Selesai. Lampirkan di PR, jangan di repo.
- [ ] **Langkah 3:** Kecilkan foto Materi, Latihan, Kuis, dan Selesai ke lebar 49 px, lalu hitung selisih piksel antarbagian. Paling sedikit 50% untuk tiap pasangan (aplikasi sekarang: Latihan dan Kuis hanya 9,8%).
- [x] **Langkah 4:** Keputusan isi Unit 1 dicatat di spec bagian 12 (PR 12b). Adib menyerahkannya pada 2 Januari 2027. Belum ditinjau guru.
- [ ] **Langkah 5:** Tulis skrip uji 15 menit untuk 3 sampai 5 anak: izin orang tua; tugas bebas di Unit 1; yang diamati (tebakan acak, waktu membaca, apakah "Jangan lanjut dulu" dipakai, apakah 1,8 detik cukup, apakah anak bisa menjelaskan kenapa adegan berubah, apakah "Rani = *I*" dipahami); pertanyaan penutup; dan tanda gagal dari spec bagian 13. Nama, sekolah, usia persis, rekaman, dan lembar izin disimpan di luar repo; yang boleh di-commit hanya skrip dan ringkasan tanpa data anak.
- [ ] **Langkah 6:** Isi kolom Bukti. ~~Berhenti sampai Adib membawa hasil uji.~~ Uji anak dilewati atas keputusan Adib, 2 Januari 2027.

| # | Syarat Tahap 4 | Cara mengukur | Dibuktikan di | Bukti |
|---|---|---|---|---|
| 1 | Unit 1 bisa dimainkan penuh: semua benar, ada yang salah, keluar lalu lanjut, mengulang | Empat kali main di browser | 8, 9 | Terpenuhi di browser (390x844 dan 375x667): semua benar (6 dari 6), semua salah lalu ulangi kuis (0 lalu 6 dari 6), keluar di tengah kuis lalu lanjut di soal 4, muat ulang. Belum di HP sungguhan |
| 2 | Ketukan turun paling sedikit 30% dari 62, skenario sama, tanpa mengurangi yang dipelajari | Hitung ketukan: paling banyak 43. Jumlah contoh dan soal tidak berkurang dari 4, 4, 5, 6 | 9 | Terpenuhi: 39 ketukan dengan satu jawaban salah, 36 kalau semua benar. Contoh dan soal kini 5, 5, 5, 6 (PR 12b) |
| 3 | Tiap contoh di Materi punya gambar yang menjelaskan artinya | Gerbang Tugas 6 dan tebakan ulang di Tugas 7: 4 dari 4 lolos | 6, 7 | Sebagian: gerbang Tugas 6 terpenuhi (laporan Adib: "3 atau 4 lolos"). Jumlah persis dan tebakan ulang gambar yang gagal belum dicatat |
| 4 | Sesi tidak menggulir di 375x667, target sentuh utama paling kecil 56 px | Ukur tiap layar dan keadaan, dua bahasa | 8, 9 | Terpenuhi: Materi, Coba, Latihan, Kuis, Selesai tanpa gulir, target paling kecil 56 px, dua bahasa. HP mendatar dan teks 200% masih perlu digulir (PR 22) |
| 5 | Logic baru ditulis dengan test lebih dulu | Riwayat commit: tes sebelum kode | 4, 5, 8 sampai 11 | Terpenuhi untuk logic: commit tes mendahului kode di tiap PR. Perbaikan tampilan dan navigasi di PR 12 dibuktikan di browser, tanpa tes otomatis |
| 6 | `npm test` dan `npm run build` lolos, tidak ada error lint baru | Keluaran perintah | semua | Terpenuhi: 224 tes lolos, build lolos, lint tetap 9 error lama |
| 7 | Foto sebelum dan sesudah di 390 dan 1280 px, dua bahasa | Langkah 2 | 12 | Terpenuhi: foto di `docs/audit/pr12/` (lokal). Beda piksel antarbagian pada lebar 49 px paling kecil 52,1% (Materi dan Latihan); aplikasi lama 8,1% sampai 9,3% untuk Latihan dan Kuis |
| 8 | unslop-ai dan impeccable dijalankan, temuannya diperbaiki atau dijelaskan | Langkah 1 | 12 | Terpenuhi: unslop-ui (pengganti unslop-ai), impeccable, humanizer, dan satu jalur uji anak, 26 temuan, ditambah 2 dari tinjauan ulang atas perbaikannya (keduanya diperbaiki). Tidak diperbaiki: papan susun kata bergeser 72 px, label "Sekarang" pada teks 200%, tata letak HP mendatar, perintah Kalimat hari ini mode Inggris, dan empat teks yang ditetapkan spec atau menunggu guru |

---

## Tahap 5: satu PR per baris

Uji anak dilewati, jadi rencana rinci tiap unit ditulis tepat sebelum unitnya dikerjakan. "Syarat Tahap 4" berarti tabel di Tugas 12.

| PR | Isi | Selesai kalau | Menunggu |
|---|---|---|---|
| 13 | Dilewati: perbaikan dari uji anak | Dibuka lagi kalau ada temuan dari anak sesudah tayang | |
| 14 | Unit 2, format tiga guntingan | Syarat Tahap 4 berlaku di Unit 2 | |
| 15 | Unit 3, panggung bergerak, pembeda dengan Unit 2 | Sama, dan 2 dari 3 orang dewasa bisa membedakan kebiasaan dari yang sedang terjadi | |
| 16 | Unit 4, bingkai foto | Sama dengan PR 14 | K10, Guru |
| 17 | Unit 5 | Sama | Guru |
| 18 | Unit 6, gambar diam dan penjelasan *did* | Sama | Guru |
| 19 | Layar pertama, pertanyaan awal, akun | Urutan pilihan sesuai K7; tamu yang berhenti di Materi pertama tidak mengulang pertanyaan awal; ada langkah orang tua sebelum email anak diminta | K7, Allan |
| 20 | Profil | "Tamu" tanpa "Guest Learner" di mode Indonesia; tombol kembali menutup Profil; gagal keluar diberi tahu | |
| 21 | Ragam soal: pilih gambar yang cocok, kata salah ketiga untuk soal dua pilihan, satu soal dari unit sebelumnya | Tiap unit punya paling sedikit 4 cara menjawab | K15, Guru |
| 22 | Hapus `duo-*`, gaya lama, `LearnSession` lama, `look`; 9 error lint; periksa HP mendatar dan zoom 400%; `PROJECT_STATE.md` dan README | `npx eslint .` nol error, tidak ada `duo-` di `src`, Syarat Tahap 4 berlaku di enam unit | |
| 23 | Hapus pemain lama dan 184 pelajaran lama | | **Izin Adib** |

### Tugas 14: Unit 2, tiga lembar kalender (PR 14)

**Hasil:** Unit 2 memakai tampilan kampung. Kebiasaan digambar sebagai tiga lembar kalender berjajar (Senin, Selasa, Rabu) dengan kegiatan yang sama, diam. Panggung besar yang bergerak disimpan untuk Unit 3, bingkai foto untuk Unit 4 sampai 6.

**Berkas:** `src/content/schema.ts`, `src/content/units/present-2.json`, `src/learn/scene.ts`, `src/components/scene/{Scene,Actor,Things,Places}.tsx`, `src/components/scene/bodies.ts`, `src/components/map/ShopWall.tsx`, `src/pages/ScenesPage.tsx`, tes yang sejalan.

**Antarmuka**
- `Scene.habit?: true`: adegan digambar tiga kali di lembar kalender. Isi tiap lembar sama dengan panggung biasa, hanya bingkainya lebih sempit (`panelWidth(scene)` di `bodies.ts`).
- Pose baru: `tendang`, `minum`, `angkat-gelas`, `baca`, `main-game`, `tonton`, `jalan`. Benda yang dipegang muncul bersama posenya (`Stance.holds`), jadi tidak tampil sebelum kalimatnya benar.
- Tempat baru: `jalan`. Benda baru: `susu`, `tv`, `ikan`, yang juga menjadi tiga benda pilihan unit ini.
- `missFor`: kata kerja berakhiran *s* atau *es* untuk subjek *we* dan *they* memberi reaksi `satu`, sama dengan *is*.

**Langkah**
- [x] **1. Tes yang gagal, di-commit dulu:** reaksi kata kerja di `tests/scene.test.ts`; semua pemain dan tangan di dalam lembarnya, duduk menempel tanah, benda hanya ada di posenya, di `tests/bodies.test.ts`; Unit 2 memakai `look: 'kampung'`, semua adegannya `habit`, kalimat kuis tidak bocor, perintah susun kata Inggris tanpa jawaban, istilah di petunjuk bertanda, di `tests/content.test.ts`.
- [x] **2. Data dan gambar** sampai semua tes lolos.
- [x] **3. Periksa di `/adegan?unit=present-2`**, lalu main penuh di 375x667 dua bahasa: semua benar, satu salah, keluar lalu lanjut, mengulang.
- [x] **4. Tebak buta:** tiga penebak AI melihat gambar tanpa teks. Gambar contoh Materi harus lolos 2 dari 3, dan "sering" harus terbaca dari formatnya.
- [x] **5. Buka PR, berhenti.**

**Hasil (2 Januari 2027):** 16 dari 17 gambar ditebak benar oleh tiga penebak AI, dan ketiganya membaca "setiap hari" dari lembar kalender. *My cat likes fish* ditebak *eats*. Unit 2 selesai dalam 35 ketukan bila semua benar dan paling banyak 43 dengan satu jawaban salah. Tidak ada layar yang menggulir di 375x667. Di layar 320 px nama hari mengecil sampai sekitar 11 px di soal kuis susun kata. Belum diuji ke anak dan belum ditinjau guru.

**Kalimat yang berubah:** hanya p1, dari *She reads books* menjadi *He reads books*, karena kalimat yang sama muncul lagi di kuis (q5).

### Tugas 15: Unit 3, panggung yang bergerak (PR 15)

**Hasil:** Unit 3 memakai tampilan kampung. Yang sedang terjadi digambar di satu panggung besar, dan kegiatannya benar-benar berjalan sesudah kalimatnya benar: bola memantul, sendok naik turun, halaman buku dibalik. Kebiasaan di Unit 2 tetap tiga lembar yang diam.

**Berkas:** `src/content/schema.ts`, `src/content/units/present-3.json`, `src/learn/scene.ts`, `src/components/scene/{Scene,Actor,Things}.tsx`, `src/components/scene/bodies.ts`, `src/components/map/ShopWall.tsx`, tes yang sejalan.

**Antarmuka**
- `Scene.now?: true`: sesudah pose benarnya tercapai, kegiatannya berulang selama `ACT_MS` (4 detik), lalu berhenti di pose yang sama. Gerak total di bawah 5 detik, jadi tidak perlu tombol jeda. Gerak dikurangi: langsung diam di pose itu.
- `stanceOf(who, pose, side, face?, beat = 0)`: `beat` dari 0 sampai `ACT_BEATS`. 0 dan `ACT_BEATS` sama dengan pose diam, jadi Unit 1 dan 2 tidak berubah.
- Pose baru: `pantul`, `tidur`, `makan`, `masak`, `minum-air`. Raut baru: `tidur`. Benda baru: `air`, `panci` (juga benda pilihan), `kasur`.
- `<Scene still>`: satu panggung tanpa kalender dan tanpa kegiatan, untuk dinding warung.

**Langkah**
- [x] **1. Tes yang gagal, di-commit dulu.** `tests/bodies.test.ts`: pose diam di awal dan akhir kegiatan, tiap adegan Unit 3 benar-benar bergerak, badan dan tangan di dalam bingkai sepanjang gerakan. `tests/scene.test.ts`: lama gerak. `tests/content.test.ts`: `now` hanya di Unit 3, gambar sesuai kalimat, kalimat kuis tidak bocor, perintah Inggris tanpa jawaban, kata Inggris bertanda, petunjuk dua bahasa.
- [x] **2. Data dan gambar** sampai semua tes lolos.
- [x] **3. Periksa di `/adegan?unit=present-3`**, lalu main penuh di 375x667 dua bahasa: semua benar, satu salah, keluar lalu lanjut, mengulang.
- [x] **4. Tebak buta:** tiga penebak AI melihat gambar tanpa teks dari Unit 2 dan Unit 3, lalu memilih "setiap hari" atau "sedang terjadi". Lolos kalau 2 dari 3 benar. Orang dewasa sungguhan belum menguji ini.
- [x] **5. Buka PR, berhenti.**

**Hasil (2 Januari 2027):** tiga penebak AI membedakan "setiap hari" dan "sedang terjadi" di semua 25 gambar, dan menebak kegiatan di ke-19 gambar Unit 3. Unit 3 selesai dalam 39 ketukan bila semua benar dan 41 dengan dua jawaban salah di Coba dan Latihan. Tidak ada layar yang menggulir di 375x667. Dengan prosesor yang dilambatkan enam kali di Chrome, geraknya sekitar 26 gambar per detik. Belum diuji ke orang dewasa sungguhan atau anak, dan belum ditinjau guru.

**Diperbaiki sesudah tinjauan:** kaki kini bergantian saat berjalan, halaman buku hilang di akhir kegiatan, sendok tidak lagi sewarna tangan, umpan balik soal isian menyebut kata yang diisi (*They are watching*), dan aturan *am* menyebut kata kerja *ing*.

**Kalimat yang berubah:** hanya q4, dari *I am reading.* menjadi *I am going to school.*, karena *I am reading* sudah menjadi contoh Materi.

### Tugas 16: Unit 4, bingkai foto (PR 16)

**Hasil:** Unit 4 memakai tampilan kampung. Yang sudah lewat digambar di dalam foto cetak yang dijepit di tali. Fotonya tidak bergerak: saat kalimatnya benar, warnanya muncul seperti foto yang baru dicuci. Langit di dalam foto hanya berarti jam.

**Berkas:** `src/content/schema.ts`, `src/content/units/past-1.json`, `src/learn/scene.ts`, `src/components/scene/{Scene,Actor,Things,Places}.tsx`, `src/components/scene/bodies.ts`, tes yang sejalan.

**Antarmuka**
- `Scene.past?: true`: panggungnya ada di dalam foto. Satu adegan hanya boleh punya satu dari `habit`, `now`, `past`.
- Foto juga tampil di dinding warung (`<Scene still>`), karena foto memang diam.
- `missFor`: *was* dengan *we* atau *they* menyisakan satu orang, sama seperti *is*. *Were* untuk satu orang dan *am* untuk kemarin tidak mengubah adegan.
- `isCorrect`: *yesterday* boleh di depan atau di belakang. `exampleQuestion` membuang *yesterday* di ujung contoh, khusus Kalimat hari ini.
- `Rod` pindah dari `LandArt.tsx` ke `Cut.tsx`, karena kini dipakai peta dan adegan.
- Pose baru: `lelah`, `selimut`. Raut baru: `sedih`, `lelah`, `sakit`, `dingin`, `cemas`. Tempat baru: `taman`. Hiasan baru: `malam`, `mangkuk-kosong`, `pagar-tutup`. Benda pilihan baru: `ayunan`, `mangkuk`, `selimut`.

**Langkah**
- [x] **1. Tes yang gagal, di-commit dulu.** `tests/content.test.ts`: `past` hanya di Unit 4, gambar sesuai kalimat, kalimat kuis tidak bocor, perintah Inggris tanpa jawaban, kata Inggris bertanda, petunjuk dua bahasa. `tests/scene.test.ts`: reaksi *was* dan *were*. `tests/bodies.test.ts`: badan dan tangan utuh di dalam foto.
- [x] **2. Data dan gambar** sampai semua tes lolos.
- [x] **3. Periksa di `/adegan?unit=past-1`**, lalu main penuh di 375x667 dua bahasa: semua benar, ada yang salah, keluar lalu lanjut, mengulang.
- [x] **4. Tebak buta:** tiga penebak AI melihat gambar tanpa teks dari Unit 2, 3, dan 4, lalu memilih "setiap hari", "sedang terjadi", atau "sudah lewat". Lolos kalau 2 dari 3 benar.
- [x] **5. Buka PR, berhenti.**

**Hasil (2 Januari 2027):** tiga penebak AI membedakan "setiap hari", "sedang terjadi", dan "sudah lewat" di semua 27 gambar, dan menangkap keadaan di gambar Unit 4. Yang lemah q1: terlihat guru dan murid, bukan "dulu guruku". Gambar c3 diganti sesudah uji itu, jadi belum ditebak. Dihitung bersama tombol Mulai, Unit 4 selesai dalam 33 ketukan bila semua benar dan 35 dengan dua jawaban salah. Tidak ada layar yang menggulir di 375x667. Di 320x568 soal susun kata masih menggulir 71 px. Belum diuji ke orang dewasa sungguhan atau anak, dan belum ditinjau guru.

**Diperbaiki sesudah tinjauan:** *were* tidak lagi ditawarkan sebelum diajarkan, *is* menjadi *was* kini dilatih, kalimat *You* muncul sebelum kuis, *it* untuk cuaca dijelaskan, perintah Inggris tidak menyebut *yesterday* kalau kepingnya tidak ada, dan salah memilih *was* untuk dua orang selalu terlihat di gambar.

**Kalimat yang berubah:** c3, q2, dan q4. Alasannya di bagian 12 spec.

### Tugas 17: Unit 5, foto untuk kata kerja lampau (PR 17)

**Hasil:** Unit 5 (*played*, *went*) memakai tampilan kampung dengan bingkai foto dari Unit 4. Tiap gambar memperlihatkan kegiatannya, bukan hanya tempatnya. Perjalanan (*went*, *walked*) selalu digambar menuju tujuannya.

**Berkas:** `src/content/schema.ts`, `src/content/units/past-2.json`, `src/components/scene/{Actor,Things,Places,Scene}.tsx`, `src/components/scene/bodies.ts`, tes yang sejalan.

**Antarmuka**
- Pose baru: `lihat` (menunjuk ke kanan atas), `sapu`, `makan-apel`. Hiasan baru: `burung`, `kamar`, dan tujuan di ujung jalan: `ke-taman`, `ke-rumah`. Tanpa hiasan tujuan, `jalan` tetap menuju sekolah.
- Benda pilihan baru: `burung`, `sapu`, `apel`.

**Langkah**
- [x] **1. Tes yang gagal, di-commit dulu.** `tests/content.test.ts`: foto hanya di Unit 4 dan 5, gambar sesuai kegiatan di kalimat, kalimat kuis tidak bocor, perintah Inggris tanpa kata kerjanya, kata Inggris bertanda, petunjuk dua bahasa. `tests/bodies.test.ts`: badan dan tangan utuh di dalam foto.
- [x] **2. Data dan gambar** sampai semua tes lolos.
- [x] **3. Periksa di `/adegan?unit=past-2`**, lalu main penuh di 375x667 dua bahasa: semua benar, ada yang salah, keluar lalu lanjut, mengulang.
- [x] **4. Tebak buta:** tiga penebak AI melihat gambar tanpa teks dari Unit 2, 3, dan 5, lalu memilih waktunya dan menyebut kegiatannya. Lolos kalau 2 dari 3 benar.
- [x] **5. Buka PR, berhenti.**

**Hasil (2 Januari 2027):** tiga penebak AI membedakan "setiap hari", "sedang terjadi", dan "sudah lewat" di semua 27 gambar, dan menyebut kegiatan yang benar di semua 19 gambar Unit 5. Yang masih ragu: isi mangkuk (nasi atau mi) dan arah jalan di q2 (pulang atau berangkat). Dihitung bersama tombol Mulai, Unit 5 selesai dalam 37 ketukan bila semua benar dan 39 dengan dua jawaban salah. Tidak ada layar yang menggulir di 375x667. Gambar Unit 1 sampai 4 dibandingkan sebelum dan sesudahnya: tidak ada yang berubah. Belum diuji ke orang dewasa sungguhan atau anak, dan belum ditinjau guru.

**Diperbaiki sesudah main dan tinjauan:** keping *this morning* diganti *yesterday* karena papannya menggulir; kata kerja di jawaban benar selalu disebut dan digarisbawahi; aturan m2 menyebut "kata kerjanya"; petunjuk c1 dan p5 kembali memakai pola *play → played*, tidak menyebut jawabannya; letak burung, kucing, kasur, dan dua orang yang berjalan kini dijaga tes.

**Kalimat yang berubah:** c3, q4, dan q6. Alasannya di bagian 12 spec.

### Tugas 18: Unit 6, silang untuk *did not* dan tanda tanya untuk *Did* (PR 18)

**Hasil:** Unit 6 memakai tampilan kampung dengan bingkai foto. Kalimat "tidak" digambar dengan orang yang berdiri saja di samping kartu bersilang berisi kegiatannya. Kalimat tanya digambar dengan Rani di kanan yang bertanya lewat balon berisi kegiatannya dan tanda tanya. Gambarnya tidak membocorkan jawaban: pertanyaan tentang pergi diajukan di taman, dan *did not go to school* digambar di rumah dengan tas tergantung. Tidak ada unit yang tersisa dengan tampilan lama.

**Berkas:** `src/content/schema.ts`, `src/content/units/past-3.json`, `src/learn/{scene,answer}.ts`, `src/components/scene/{Things,Places,Scene}.tsx`, `src/components/scene/bodies.ts`, tempat-tempat yang menambahkan titik sesudah kalimat, tes yang sejalan.

**Antarmuka**
- `Scene.bubble?: { about: 'bola' | 'tv' | 'mangkuk' | 'burung' | 'sekolah' | 'rumah'; kind: 'tidak' | 'tanya' }`, kotaknya dari `bubbleBox(scene)`.
- Hiasan baru `tas-gantung`. Benda hadiah baru: `tas`, `bakul`, `sandal`.
- `subjectOf` membaca kata sesudah *Did*. `ended(sentence)` menambahkan titik hanya kalau belum ada tanda di ujungnya.

**Langkah**
- [x] **1. Tes yang gagal, di-commit dulu.**
- [x] **2. Data dan gambar** sampai semua tes lolos.
- [x] **3. Periksa di `/adegan?unit=past-3`**, lalu main penuh di 375x667 dua bahasa: semua benar, ada yang salah, keluar lalu lanjut, mengulang.
- [x] **4. Tebak buta:** tiga penebak AI melihat gambar tanpa teks, lalu memilih "terjadi", "tidak terjadi", atau "ditanyakan" dan menyebut kegiatannya. Lolos kalau 2 dari 3 benar.
- [x] **5. Buka PR, berhenti.**

**Hasil (2 Januari 2027):** di putaran pertama, tiga penebak AI memilih jenisnya dengan benar di semua 22 gambar (17 Unit 6, 5 Unit 5) dan menyebut kegiatan yang benar di semua 17 gambar Unit 6. Sesudah foto *Did he/she/they* diubah, tiga penebak baru menebak siapa yang ditanyakan dari enam foto pertanyaan, dan semuanya benar. Dihitung bersama tombol Mulai, Unit 6 selesai dalam 36 ketukan bila semua benar. Tidak ada layar yang menggulir di 375x667, dan target terkecil 56 px. Keluar lalu lanjut dan mengulang diperiksa sebelum perbaikan tinjauan; kode bagian itu tidak berubah. 634 gambar Unit 1 sampai 5 sama persis dengan sebelumnya. Belum diuji ke orang dewasa sungguhan atau anak, dan belum ditinjau guru.

**Diperbaiki sesudah main dan tinjauan:** kalimat susun kata yang menggulir di ponsel kecil diganti, dan dijaga tes; nasi terlihat di kartu putih; foto *Did he/she/they* terbaca sebagai *Did you*, jadi Rani kini bertanya kepada teman lain dengan wajah orang yang ditanyakan di balon; ikon bola merah terbaca seperti tanda dilarang, diganti bola sepak; semua arti bahasa Indonesia menyebut waktunya; soal dua pilihan menjelaskan bedanya dengan *was/were* dan *no*; q1 tidak lagi membocorkan jawaban q6; keping bertanda tanya yang salah tempat dihitung salah urutan; data balon yang tidak lengkap ditolak.

**Dibiarkan:** soal kuis masih mirip latihan (q4 dengan Materi 2, q5 dengan p5, q6 dengan p1), karena hanya enam kegiatan yang punya gambar.

**Kalimat yang berubah:** m2, p3, p5, q1, q4, dan q6. Alasannya di bagian 12 spec.

### Tugas 19: Layar pertama, pertanyaan awal, akun (PR 19)

**Hasil:** tamu melihat "Coba dulu tanpa akun" lebih dulu (K7), tidak mengulang pertanyaan awal, dan ada langkah untuk orang tua sebelum email diminta (K16). Ketiga layar memakai gaya kertas potong.

**Berkas:** `src/pages/HomePage.tsx`, `src/pages/AccountPage.tsx`, `src/components/learn/{Onboarding,WelcomeHero,ChoiceCard}.tsx`, `src/components/profile/ProfileModal.tsx`, baru `src/components/session/{PaperPage.tsx,usePlay.ts}`, `src/learn/progress.ts`, `src/locales/{id,en}/translation.json`.

**Antarmuka:** `answeredIntro(state: LearnState): boolean` di `progress.ts`, benar kalau `goalUnits` sudah ada atau `hasStarted`. Bentuk data tersimpan tidak berubah.

**Langkah:**

- [x] **1. Tes gagal** untuk `answeredIntro` di `tests/progress.test.ts`, di-commit lebih dulu.
- [x] **2. Bangun** layar dan teksnya.
- [x] **3. Periksa** di 375x667, 390 dan 1280 px, kedua bahasa.
- [x] **4. Tinjau** alur, aksesibilitas, dan teks, lalu bantah temuannya.
- [x] **5. PR** dengan base `feat/anak-unit-6`.

**Hasil (2 Januari 2027):** 293 tes lolos, `tsc` dan build lolos, lint tetap 9 error lama. Di 375x667 tidak ada luapan ke samping atau ke bawah, dan semua tombol serta isian paling kecil 56 px.

**Diperbaiki sesudah tinjauan:**

- Satu ketukan pada "Saya orang tua atau wali" ikut mengirim formulir, karena React memakai ulang tombolnya. Dibuktikan dengan klik sungguhan di peramban (klik dari skrip tidak memunculkannya), diperbaiki dengan `key` yang berbeda. Tidak ada tes otomatisnya: proyek ini belum punya alat uji komponen.
- Dari Profil ke akun lalu kembali menggandakan peta di riwayat. Sekarang mundur satu langkah.

**Teks yang berubah** (tidak ada kalimat atau aturan grammar yang berubah):

- Baru: "Minta bantuan orang tua", "Akun memakai email. Minta orang tua atau wali yang mengisinya.", "Saya orang tua atau wali", "Belajar dulu tanpa akun", dan padanan Inggrisnya.
- Profil: "Masuk dengan Google" menjadi "Buat akun atau masuk".

### Tugas 20: Profil (PR 20)

**Hasil:** tamu tidak lagi bernama "Guest Learner", tombol kembali di HP menutup Profil, dan gagal keluar akun diberi tahu. Profil memakai gaya kertas potong.

**Berkas:** `src/components/profile/ProfileModal.tsx`, `src/components/learn/LearnLayout.tsx`, `src/components/map/{openOnce.ts,KampungMap.tsx}`, `src/context/AuthContext.tsx`, `src/lib/authForm.ts`, `src/locales/{id,en}/translation.json`.

**Antarmuka:** `assertSignedOut({ error }): void` di `authForm.ts`, melempar kode `AuthFailure` kalau `error` ada. `useSheetClose(opened)` di `openOnce.ts`, dipakai Profil dan kedua lembar di peta.

**Langkah:**

- [x] **1. Tes gagal** untuk `assertSignedOut`, di-commit lebih dulu. Gagal keluar dan tombol kembali juga dibuktikan dulu di peramban pada kode lama.
- [x] **2. Bangun** layarnya.
- [x] **3. Periksa** di 375x667, 390 dan 1280 px, kedua bahasa.
- [x] **4. Tinjau** riwayat, keluar akun, aksesibilitas dan teks, lalu bantah temuannya.
- [x] **5. PR** dengan base `feat/anak-layar-awal`.

**Hasil (2 Januari 2027):** 295 tes lolos, `tsc` dan build bersih, lint tetap 9 galat lama. Di 375x667 Profil tamu tidak menggulir dan semua tombol minimal 56 px. Profil akun menggulir 31 px.

**Diperbaiki sesudah tinjauan:**

- Keluar akun yang lambat, lalu tombol kembali ditekan, dulu memundurkan aplikasi sekali lagi. `useSheetClose` sekarang hanya mundur kalau lembarnya masih ada di alamat.
- Alamat dengan parameter lain, misalnya `?fbclid=`, membuat tombol Profil tidak bereaksi. `openOnce` sekarang hanya menahan ketukan kalau sebuah lembar terbuka (`hasSheet`).

**Teks yang berubah:** nama bawaan "Guest Learner" dihapus. Satu kalimat baru, `learn.profile.signOutFail`: "Kamu belum keluar. Cek internet, lalu coba lagi." / "You are still signed in. Check your connection and try again." Tidak ada kalimat pelajaran yang berubah.

### Tugas 21: Ragam soal (PR 21)

**Hasil:** tiap unit punya empat cara menjawab (pilih kata, pilih kalimat, susun kata, pilih gambar), tiap soal pilihan di Latihan dan Kuis punya tiga pilihan, dan Latihan Unit 2 sampai 6 mengulang satu soal unit sebelumnya.

**Berkas:** `src/content/{schema.ts,index.ts,units/*.json}`, `src/learn/answer.ts`, `src/components/session/{PictureChoices,TaskStage,StageFrame}.tsx`, `src/components/session/useQuestionText.ts`, `src/types/index.ts`, `src/locales/{id,en}/translation.json`.

**Antarmuka:** `expandUnits(course, raw): Record<string, Unit>` di `schema.ts`, dipakai pemuat konten dan tes. `UnitQuestion` punya `wordNotes?` (soal ulangan) dan `pictures?` (pilih gambar).

**Langkah:**

- [x] **1. Bantah rancangannya** sebelum dibangun: tata bahasa, ambiguitas gambar, kecocokan teknis.
- [x] **2. Tes gagal** di `tests/variety.test.ts`.
- [x] **3. Bangun** perakitan soal, layar pilih gambar, dan isinya.
- [x] **4. Periksa** di 320x568, 375x667, dan 1280 px.
- [x] **5. Tinjau** kode dan teks yang dibaca anak.
- [x] **6. PR** dengan base `feat/anak-profil`.

**Yang berubah dari usulan awal sesudah dibantah:**

- Catatan kata yang muncul karena pilihan ketiga dulu membenarkan kalimat salah ("Kata *plays* untuk kebiasaan" untuk *We plays*). Catatannya ditulis ulang.
- Di Unit 4 dan 5 gambar yang benar adalah satu-satunya foto, jadi bisa ditebak tanpa membaca. Sekarang selalu ada paling sedikit dua foto.
- *don't* dan *Do* belum diajarkan, diganti *was* dan *Was*.
- Ulangan Unit 6 diganti dari soal *goes/went/go* ke *I ate an apple*, karena catatan "*go* untuk kebiasaan" bertentangan dengan *did not go*.

**Hasil (2 Januari 2027):** 308 tes lolos, `tsc` dan build bersih, lint tetap 9 galat lama. Soal pilih gambar tidak menggulir di 375x667 dan 320x568. Soal kuis tiga kalimat menggulir di 320x568. Belum diuji ke orang dewasa sungguhan atau anak, dan belum ditinjau guru.

**Diperbaiki sesudah tinjauan:**

- Di Unit 2, gambar *I play football* (Rani) juga cocok dengan *She plays football*. Diganti *He watches TV*, dan tes baru menolak gambar salah yang hanya beda orang.
- Pembaca layar tidak tahu gambar mana yang benar sesudah dua kali salah. Label gambarnya sekarang menyebutnya.
- Catatan *plays* dan *watches* di Unit 5 sekarang menyebut *she*, *he*, dan *it*.

**Ketukan:** Latihan bertambah satu soal di Unit 1 dan dua di Unit 2 sampai 6. Unit 1 menjadi 37 bila semua benar dan 40 dengan satu salah di kuis (batas 43).

**Teks yang berubah:** daftar pilihan salah baru, kalimat gambar, dan penjelasan kata ada di spec bagian 12. Tidak ada aturan grammar yang berubah. Teks antarmuka baru: `learn.q.pick_scene`, `learn.q.picture`, `learn.q.rightPicture`, `learn.kampung.pictureSays`, `learn.kampung.pictureShown`.

## Cakupan brief

| Masalah di brief | Tugas atau PR |
|---|---|
| 1. Tanpa ilustrasi | 5, 6, 7 |
| 2. Identitas pinjaman | 6 sampai 11, lalu 22 |
| 3. Satu resep untuk semua layar | 8, 9, 10 |
| 4. XP dan bintang tanpa fungsi | 4, 9, 10 |
| 5. Peta pengguna baru dan panel kanan | 10 |
| 6. 62 ketukan | 8, 9 |
| 7. Dua pilihan mudah ditebak | 2 (diacak), 21 (pilihan ketiga) |
| 8. Merah untuk salah | 8, 9; unit lain 14 sampai 18 |
| 9. Toast menutupi petunjuk | 8; unit lain 14 sampai 18 |
| 10. "Guest Learner" | 20 |
| 11. Status sinkron | 3; menyimpan progress ke akun menunggu Allan |
| 12. Lint dan ukuran unduhan | 3, 22, 23 |

---

## Pemeriksaan ulang Syarat Tahap 4 di enam unit (2 Januari 2027)

Dijalankan sesudah PR 23, pada build produksi di Chrome tanpa jendela. Belum di HP sungguhan dan belum diuji ke anak.

| # | Hasil |
|---|---|
| 1 | 60 permainan selesai (enam unit, dua bahasa: semua benar, satu salah, semua salah lalu ulangi kuis, keluar lalu lanjut, mengulang), tanpa galat konsol |
| 2 | Satu jawaban salah: 37 sampai 42 ketukan. Dengan "kurangi gerak" tombol Lanjut tidak otomatis, dan jalur semua benar menjadi 50 sampai 56 ketukan |
| 3 | Semua layar contoh bergambar. Gambar Unit 1 ditebak tiga penebak AI tanpa pilihan kalimat: arti kalimatnya terbaca, kata gantinya *she* dan *you* sering tertukar. Unit 2 sampai 6 memakai hasil PR 14 sampai 18, tidak ditebak ulang |
| 4 | Di 375x667 tidak ada sesi yang menggulir atau meluap ke samping; target sentuh paling kecil 56 px; dua bahasa |
| 5 | Tidak diperiksa ulang |
| 6 | 305 tes lolos, build dan typecheck lolos, lint nol error |
| 7 | Foto sebelum (`a030869`) dan sesudah di 390 dan 1280 px, dua bahasa (lokal, tidak di-commit). Di lebar 49 px, Materi, Latihan, Kuis, dan Selesai berbeda paling sedikit 59,7% (aplikasi lama: Latihan dan Kuis 9,3%) |
| 8 | Detektor impeccable pada `src` bersih. Temuan kontras pada halaman jadi dicek per teks dan ternyata palsu (warna tombol digambar di `::before`). Semua teks HTML (di luar teks dalam gambar dan tombol nonaktif) paling kecil 14 px dan lolos kontras AA. Aturan unslop-ui ditinjau lewat foto, tanpa temuan baru; humanizer tidak dijalankan ulang |

