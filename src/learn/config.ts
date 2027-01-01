// Angka gamifikasi. Ubah di sini saja; tidak ada angka ini di komponen.

export const XP = { firstTry: 10, retry: 5, unitBonus: 20, replayBonus: 5 } as const;

/** Ketukan diabaikan selama ini setelah layar berganti, supaya ketukan ganda tidak melompati layar. */
export const TAP_GUARD_MS = 300;

/** Jeda sebelum jawaban benar lanjut sendiri. Angka dugaan, diukur di uji anak. */
export const AUTO_ADVANCE_MS = 1800;

/** Jawaban benar berturut-turut yang diberi ucapan singkat. */
export const STREAK_CALLOUTS: readonly number[] = [3, 5];
