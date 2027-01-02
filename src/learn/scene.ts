// Dari jawaban anak ke keadaan adegan.
// Modul murni. Gambar tidak pernah merayakan kalimat yang salah: pose dan raut hanya ada saat benar.
import type { Miss, Scene, SceneItem, UnitQuestion } from '../content/schema.ts';
import { correctText, isCorrect } from './session.ts';

export type Subject = 'i' | 'you' | 'we' | 'they' | 'one';
export type SceneMoment = 'tunggu' | 'terpanggil' | 'benar' | Miss;

/** Lamanya satu panggung bergerak. */
export const MOVE_MS = 500;
/** Kebiasaan: Senin, Selasa, lalu Rabu, supaya kegiatannya terlihat berulang. */
export const DAY_MS = 200;
/** Sedang terjadi: kegiatannya berulang selama ini, lalu berhenti. Gerak otomatis di atas 5 detik butuh tombol jeda. */
export const ACT_MS = 4000;
/** Jumlah langkah kegiatan. Langkah 0 dan langkah terakhir sama dengan pose diamnya. */
export const ACT_BEATS = 8;

/** Lamanya adegan sampai ke keadaan barunya. Kegiatan yang sedang terjadi tidak ditunggu selesai. */
export const moveMsOf = (scene: Scene) => MOVE_MS + (scene.habit ? 2 * DAY_MS : 0);

/** Kata-kata sebuah kalimat, tanpa tanda baca penutup: keping "home?" tetap kata "home" di mana pun diletakkan. */
export function wordsOf(sentence: string): string[] {
  return sentence.trim().split(/\s+/).map((word) => word.replace(/[.?!]$/, ''));
}

export function subjectOf(sentence: string): Subject {
  const [a, b = ''] = wordsOf(sentence).map((word) => word.toLowerCase());
  // "Did you play?": subjeknya kata sesudah Did.
  const first = a === 'did' ? b : a;
  return first === 'i' || first === 'you' || first === 'we' || first === 'they' ? first : 'one';
}

/** Titik hanya ditambahkan kalau kalimatnya belum ditutup tanda apa pun. */
export const ended = (sentence: string) => (/[.?!]$/.test(sentence) ? sentence : `${sentence}.`);

/** Kata pertama di `words` yang tidak ada di `right`, dengan menghitung kata ganda. */
function firstExtra(words: string[], right: string[]): string | null {
  const left = [...right];
  for (const word of words) {
    const i = left.indexOf(word);
    if (i < 0) return word;
    left.splice(i, 1);
  }
  return null;
}

/** Kata yang membuat jawaban salah. `null`: jawabannya benar, atau hanya urutannya yang salah. */
export function wrongWord(q: UnitQuestion, answer: string | string[]): string | null {
  const sentence = Array.isArray(answer)
    ? answer.join(' ')
    : q.type === 'fill_in_blank'
      ? q.prompt.replace('_____', answer)
      : answer;
  return firstExtra(wordsOf(sentence), wordsOf(correctText(q)));
}

/** Reaksi adegan untuk jawaban yang salah. `misses` di konten menimpa aturan umum. */
export function missFor(q: UnitQuestion, answer: string | string[]): Miss {
  const word = wrongWord(q, answer);
  if (word === null) return 'tetap';
  const chosen = q.scene?.misses?.[word];
  if (chosen) return chosen;
  const subject = subjectOf(correctText(q));
  if (word === 'is' && subject === 'i') return 'orang-lain';
  const forOne = word === 'is' || word === 'was' || wordsOf(correctText(q)).some((right) => word === `${right}s` || word === `${right}es`);
  if (forOne && (subject === 'we' || subject === 'they')) return 'satu';
  return 'tetap';
}

/** Apakah subjek kalimat sudah terbaca. "The ball" baru lengkap sesudah kata bendanya ada. */
function subjectPlaced(q: UnitQuestion, answer: string | string[] | null): boolean {
  if (q.type === 'fill_in_blank') return true;
  if (!Array.isArray(answer)) return false;
  const words = wordsOf(correctText(q));
  const subject = words.slice(0, words[0].toLowerCase() === 'the' ? 2 : 1);
  return firstExtra(subject, answer) === null;
}

/** Susunan kata baru dinilai saat papannya penuh. */
export function momentFor(q: UnitQuestion, answer: string | string[] | null): SceneMoment {
  const full = Array.isArray(answer) ? answer.length >= q.correctAnswer.length : answer !== null;
  if (answer !== null && full) return isCorrect(q, answer) ? 'benar' : missFor(q, answer);
  return subjectPlaced(q, answer) && !q.scene?.hold ? 'terpanggil' : 'tunggu';
}

/** Pemain yang digambar pada sebuah keadaan. Ukuran, arah, dan barang bawaan tidak pernah berubah. */
export function sceneItems(scene: Scene, moment: SceneMoment): (SceneItem & { look: 'warna' | 'siluet' })[] {
  if (moment === 'benar') return scene.cast.map((item) => ({ ...item, look: 'warna' }));
  const lit =
    scene.hold || moment === 'tunggu' || moment === 'orang-lain' ? 0 : moment === 'satu' ? 1 : scene.subject;
  const items = scene.cast.map(({ who, prop, size, face }, i) => ({
    who,
    ...(prop && { prop }),
    ...(size && { size }),
    ...(face && { face }),
    look: i < lit ? ('warna' as const) : ('siluet' as const),
  }));
  return moment === 'orang-lain' ? [...items, { who: 'bayu', look: 'warna' }] : items;
}
