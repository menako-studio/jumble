# Jumble revisi 3 (produksi) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Layar materi, latihan, dan kuis terbaca berbeda; tahap Materi menjadi "ajar lalu coba"; Present dan Past berisi materi asli; layar pertama, copy, dan gerak siap QA.

**Architecture:** Aturan sesi tetap di modul murni `src/learn/session.ts` (langkah baru `intro` dan `try`), bentuk konten di `src/content/schema.ts` (tiap layar materi wajib punya `check`). Komponen hanya menggambar langkah saat ini. Isi unit dibuat oleh skrip pembangkit lalu disimpan sebagai JSON.

**Tech Stack:** React 19, TypeScript, Tailwind, framer-motion, react-i18next, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-04-jumble-revisi-3-produksi.md`

## Global Constraints

- Materi dulu, lalu latihan, lalu kuis; tidak menguji konsep yang belum diajarkan (`validateCourse`).
- Bar progres memakai `.progress-track`; tanpa dependency baru; tanpa emoji sebagai ikon.
- Gaya ubin (tepi bawah tebal) hanya untuk elemen yang bisa ditekan.
- Semua gerak mati bila `prefers-reduced-motion`.
- Gerbang lint: tidak ada galat baru di luar 9 galat legacy.
- Teks antarmuka ada di kedua berkas `translation.json` dengan kunci yang sama.
- Tidak ada aset, nama, atau maskot Duolingo/Brilliant.

## Review Focus

1. Sesi yang dibuka dari `?stage=practice` atau `?stage=quiz`: tidak ada langkah `intro`/`try`, bar progres tidak mundur, tahap tersimpan benar.
2. Salah berkali-kali di langkah Coba: tidak pernah menampilkan "jawaban salah" final, tidak mengurangi bintang atau XP, tombol tetap bisa ditekan.
3. Keadaan tersimpan dari revisi 2 yang menunjuk unit Future (sudah dihapus): peta tetap terbuka tanpa galat.
4. Antarmuka Inggris: tidak ada teks Indonesia yang bocor di layar materi, soal, atau umpan balik.
5. `prefers-reduced-motion`: animasi sambutan dan layar selesai langsung ke keadaan akhir; tidak ada isi yang tak pernah muncul.

---

### Task 1: Langkah `intro` dan `try` di sesi, `check` di skema

**Files:** Modify `src/learn/session.ts`, `src/content/schema.ts`; Test `tests/session.test.ts`, `tests/content.test.ts`.

**Interfaces (Produces):**
- `Step` bertambah `{ kind: 'intro' }` dan `{ kind: 'try'; i: number }`.
- `LearnScreenData.check: UnitQuestion`; `Unit.intro: Text`; `Unit.placeholder` dihapus.
- `stepPhase(step: Step): Stage` (`intro|learn|try` → `learn`, `practice` → `practice`, sisanya → `quiz`).
- `quizProgress(s: Session): { done: number; total: number }` (soal kuis tuntas; yang menunggu ulangan belum dihitung).
- `stepQuestion(unit: Unit, step: Step): UnitQuestion | null`.

- [ ] Tes: sesi dari `learn` berurutan `intro, learn0, try0, learn1, try1, …, practice…`; dari `practice`/`quiz` tanpa `intro`/`try`.
- [ ] Tes: `try` salah → `feedback.final === false` berapa kali pun; benar → final; tidak mengubah `firstTryMistakes`, `sessionXp`, `sessionStars`.
- [ ] Tes: `completedStages` memuat `learn` hanya setelah `try` terakhir; `sessionProgress.total` menghitung `try`; `done` tidak pernah turun sepanjang sesi dengan jawaban salah.
- [ ] Tes: `validateCourse` menolak layar tanpa `check`, `check` yang bukan `multiple_choice`/`fill_in_blank`, `check` dengan konsep selain konsep layarnya, dan unit tanpa `intro`.
- [ ] Jalankan (gagal), implementasi, jalankan (lolos). Commit `feat(session): teach-then-try steps and unit intro`.

### Task 2: Tiga wajah layar

**Files:** Modify `SessionHeader.tsx`, `LearnScreen.tsx`, `LearnSession.tsx`, `PrimaryButton.tsx`, `ChoiceQuestion.tsx`, `JumbleQuestion.tsx`; Create `UnitIntro.tsx`; locales.

- [ ] `PrimaryButton` tone `read` (gelap netral). Layar `intro`, `learn`, `quizIntro` memakainya.
- [ ] `SessionHeader({ phase, done, total, quiz })`: label tahap dengan ikon; saat kuis, satu ruas `.progress-track` per soal.
- [ ] `LearnScreen`: kartu putih; aturan; kalimat contoh sebagai teks datar dengan kata kunci berwarna dan bergaris bawah; "Dengar"; arti hanya di antarmuka Indonesia.
- [ ] Langkah `try`: soal dengan label "Coba"; salah → lembar kuning "Coba lagi" dengan petunjuk; benar → pujian.
- [ ] Baris kecil "Pilih jawaban dulu" di bawah "Periksa" saat mati; perintah soal kuis dicetak tebal.
- [ ] Cek browser 375×667 dan desktop. Commit `feat(session): distinct lesson, practice and quiz screens`.

### Task 3: Isi asli Present dan Past

**Files:** `src/content/course.json`, `src/content/units/{present,past}-{1,2,3}.json`, hapus `future-*.json`; Test `tests/content.test.ts`.

- [ ] Tes: enam unit lolos `validateCourse`; tiap unit 3–4 layar dengan `check`, 5 latihan, 6 kuis, ≥ 3 jenis soal di latihan; tiap soal punya `prompt_id`, `explanation.detailedReason` dan `detailedReason_id`; tidak ada kalimat contoh > 7 kata; Future tanpa unit berisi.
- [ ] Tulis isi; nama unit bermakna dalam dua bahasa. Commit `feat(content): real Present and Past units`.

### Task 4: Layar pertama

**Files:** `Onboarding.tsx`; Create `WelcomeHero.tsx`; locales.

- [ ] Hero: kata acak menyusun diri menjadi kalimat, datar tanpa tepi tombol, berulang pelan, diam bila gerak dikurangi; judul, kalimat penjelas, "Mulai", tautan "Sudah pernah main? Masuk" yang membuka Profil.
- [ ] Cek browser. Commit `feat(home): animated welcome`.

### Task 5: Copy

- [ ] Tinjau semua kunci `learn.*` di kedua bahasa dengan skill humanizer; simpan tabel sebelum/sesudah di `reports/Copy revisi 3.md`. Commit `copy: tighten learner-facing text`.

### Task 6: Gerak dan pembersihan

**Files:** `FeedbackSheet.tsx`, `ChoiceQuestion.tsx`, `JumbleQuestion.tsx`, `DoneScreen.tsx`, `LearnSession.tsx`, `index.html`.

- [ ] Lembar umpan balik naik dari bawah; jawaban benar berdenyut; salah bergoyang; ubin berpindah dengan `layout`; bintang muncul berurutan dan XP menghitung naik; semuanya menghormati reduced motion.
- [ ] Hapus label contoh dan sisa teks sampel; periksa judul tab dan keadaan kosong peta.
- [ ] `npm test`, lint, build, cek browser penuh dari layar pertama sampai unit selesai di dua bahasa. Commit `feat(session): motion and production cleanup`.
