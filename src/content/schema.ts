// Bentuk konten kursus dan aturan yang menjaganya.
// Modul murni: tanpa React, tanpa import.meta, tanpa localStorage, supaya bisa diuji dengan `node --test`.
import type { Question } from '../types/index.ts';
import { correctText } from '../learn/session.ts';
import { ended, subjectOf, wordsOf, wrongWord } from '../learn/scene.ts';

export type Lang = 'id' | 'en';

/** Teks dua bahasa. `id` wajib; `en` boleh kosong dan jatuh ke `id`. */
export type Text = { id: string; en?: string };

export interface CourseUnitRef {
  id: string;
  title: Text;
  topic: string;
}

export interface CourseTense {
  id: string;
  label: Text;
  gloss: Text;
  units: CourseUnitRef[];
}

export interface Course {
  tenses: CourseTense[];
}

// Yang bisa digambar. Nilai baru ditambahkan di sini bersama gambarnya.
export const WHO = ['rani', 'bayu', 'sifa', 'guru', 'dokter', 'kucing', 'anjing', 'bola', 'buku', 'susu', 'tv', 'ikan', 'air', 'panci', 'ayunan', 'mangkuk', 'selimut', 'burung', 'sapu', 'apel', 'tas', 'bakul', 'sandal'] as const;
/** Yang punya wajah. */
const PEOPLE = ['rani', 'bayu', 'sifa', 'guru', 'dokter'] as const;
export const PLACES = ['halaman', 'sekolah', 'kelas', 'rumah', 'warung', 'jalan', 'taman'] as const;
export const POSES = [
  'berdiri', 'tunjuk-diri', 'tunjuk', 'ajak', 'lambai', 'gandeng', 'lompat', 'pegang-perut', 'tulis',
  'tendang', 'minum', 'angkat-gelas', 'baca', 'main-game', 'tonton', 'jalan',
  'pantul', 'tidur', 'makan', 'masak', 'minum-air', 'lelah', 'selimut',
  'lihat', 'sapu', 'makan-apel',
] as const;
export const MOODS = ['biasa', 'senang', 'lapar', 'tidur', 'sedih', 'lelah', 'sakit', 'dingin', 'cemas'] as const;
export const PROPS = ['tas', 'kapur', 'stetoskop'] as const;
export const DECOR = ['papan-sekolah', 'kursi', 'kandang', 'kue', 'piring', 'foto', 'buku-kusam', 'sofa', 'pengukur', 'ucapan', 'susu', 'tv', 'ikan', 'air', 'panci', 'kasur', 'malam', 'mangkuk-kosong', 'pagar-tutup', 'burung', 'kamar', 'ke-taman', 'ke-rumah', 'tas-gantung'] as const;
/** Yang disangkal atau ditanyakan, digambar di dalam balon. */
export const ABOUT = ['bola', 'tv', 'mangkuk', 'burung', 'sekolah', 'rumah'] as const;
/** `tidak`: disilang. `tanya`: diberi tanda tanya, dan Rani yang mengucapkannya. */
export const BUBBLE_KINDS = ['tidak', 'tanya'] as const;
/** Reaksi adegan saat kata salah: satu pemain tersisa, orang lain muncul, atau tidak berubah. */
export const MISSES = ['satu', 'orang-lain', 'tetap'] as const;
const SIZES = ['kecil', 'besar'] as const;
const FACES = ['kiri', 'kanan'] as const;

export type Who = (typeof WHO)[number];
export type Place = (typeof PLACES)[number];
export type Pose = (typeof POSES)[number];
export type Mood = (typeof MOODS)[number];
export type Prop = (typeof PROPS)[number];
export type Decor = (typeof DECOR)[number];
export type Miss = (typeof MISSES)[number];
export interface Bubble {
  /** Wajah orang yang ditanyakan, kalau Rani bertanya kepada orang lain tentang dia (he, she, they). */
  who?: readonly Who[];
  about: (typeof ABOUT)[number];
  kind: (typeof BUBBLE_KINDS)[number];
}

export interface SceneItem {
  /** Tinggi tokoh tetap di semua adegan: Bayu selalu lebih tinggi dari Sifa. */
  who: Who;
  /** Hanya digambar saat kalimatnya benar. `tunjuk` dan `ajak` mengarah ke pemain pertama. */
  pose?: Pose;
  /** Hanya digambar saat kalimatnya benar. */
  mood?: Mood;
  prop?: Prop;
  size?: (typeof SIZES)[number];
  face?: (typeof FACES)[number];
}

export interface Scene {
  place: Place;
  /** Digambar dari kiri ke kanan. */
  cast: SceneItem[];
  /** Berapa pemain pertama yang menjadi subjek kalimat. */
  subject: number;
  decor?: Decor[];
  /** Kalimat "did not" dan kalimat tanya. */
  bubble?: Bubble;
  /** Kebiasaan: kegiatan yang sama di tiga lembar kalender, bukan satu panggung besar. */
  habit?: true;
  /** Sedang terjadi: kegiatannya berjalan di panggungnya sesudah kalimatnya benar. */
  now?: true;
  /** Sudah lewat: panggungnya ada di dalam foto, dan fotonya tidak bergerak. */
  past?: true;
  /** Kalimat sifat: pemain tetap siluet sampai kalimatnya benar. */
  hold?: boolean;
  /** Perkenalan pemain baru, atau arti kata ganti yang baru. */
  meet?: Text;
  /** Kata salah → reaksi, untuk menimpa aturan umum. */
  misses?: Record<string, Miss>;
}

export interface LearnScreenData {
  concept: string;
  /** Judul layar, paling banyak 8 kata. */
  rule: Text;
  example: { words: string[]; highlight: number[] };
  /** Arti contoh, paling banyak 12 kata. */
  meaning?: Text;
  image?: string;
  scene?: Scene;
  /** Satu soal "Coba" tepat setelah layar ini: tanpa nilai, hanya menguji konsep layar ini. */
  check: UnitQuestion;
}

export type UnitQuestion = Question & {
  concepts: string[];
  hint?: Text;
  scene?: Scene;
  /** Arti kalimat yang benar, untuk soal yang `prompt_id`-nya bukan arti kalimat. */
  meaning?: Text;
  /** Soal ulangan membawa penjelasan kata dari unit asalnya. */
  wordNotes?: Record<string, Text>;
  /** Soal pilih gambar: gambar tiap kalimat di `options`. */
  pictures?: Record<string, Picture>;
};

export interface Picture {
  scene: Scene;
  meaning?: Text;
}

export interface Unit {
  id: string;
  tense: string;
  /** Satu kalimat di kartu pembuka unit: apa yang dipelajari hari ini. */
  intro: Text;
  learn: LearnScreenData[];
  practice: UnitQuestion[];
  quiz: UnitQuestion[];
  /** Ada berarti unit memakai tampilan baru, dan semua bidang di bawah ini wajib. */
  look?: 'kampung';
  /** Penjelasan tiap kata salah untuk umpan balik. Kata di antara tanda bintang digambar tebal. */
  wordNotes?: Record<string, Text>;
  /** Kalimat di layar selesai. */
  canDo?: Text;
  /** Benda yang bisa dipilih sesudah unit selesai, masing-masing dengan kalimat asalnya. */
  rewards?: { item: Who; sentence: string }[];
}

/** Isi `practice` di berkas JSON: soal biasa, ulangan dari unit sebelumnya, atau pilih gambar dari kalimat yang sudah ada. */
export type RawEntry =
  | UnitQuestion
  | { review: string }
  | { id: string; type: 'pick_scene'; concepts: string[]; sentences: string[] };

export type RawUnit = Omit<Unit, 'practice'> & { practice: RawEntry[] };

const RULE_MAX_WORDS = 8;
const MEANING_MAX_WORDS = 12;
const BLANK = '_____';

/** Semua id unit menurut urutan kursus: tense demi tense, unit demi unit. */
export function unitOrder(course: Course): string[] {
  return course.tenses.flatMap((tense) => tense.units.map((u) => u.id));
}

export function pick(text: Text | undefined, lang: Lang): string {
  if (!text) return '';
  return (lang === 'en' ? text.en : text.id) || text.id;
}

/** Aturan unit menurut urutan materi, untuk rangkuman sebelum kuis. Tanpa baris kosong atau kembar. */
export function unitRules(unit: Unit, lang: Lang): string[] {
  const rules = unit.learn.map((screen) => pick(screen.rule, lang).trim()).filter(Boolean);
  return [...new Set(rules)];
}

function wordCount(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

function tooLong(text: Text | undefined, max: number): boolean {
  if (!text) return false;
  return [text.id, text.en].some((s) => typeof s === 'string' && wordCount(s) > max);
}

/** Apakah `bank` memuat semua kata `needed`, dengan menghitung kata ganda. */
function containsAll(bank: string[], needed: string[]): boolean {
  const left = new Map<string, number>();
  for (const w of bank) left.set(w, (left.get(w) ?? 0) + 1);
  for (const w of needed) {
    const n = left.get(w) ?? 0;
    if (n === 0) return false;
    left.set(w, n - 1);
  }
  return true;
}

function questionShapeErrors(q: UnitQuestion): string[] {
  const errs: string[] = [];
  if (q.type === 'pick_scene') {
    const options = q.options ?? [];
    if (new Set(options).size !== 3 || options.some((option) => !q.pictures?.[option])) {
      errs.push(`question "${q.id}": pick_scene needs 3 pictures`);
    } else if (typeof q.correctAnswer !== 'string' || !options.includes(q.correctAnswer)) {
      errs.push(`question "${q.id}": options do not contain correctAnswer`);
    }
  }
  if (q.type === 'fill_in_blank' && !q.prompt.includes(BLANK)) {
    errs.push(`question "${q.id}": fill_in_blank prompt needs a ${BLANK} blank`);
  }
  if (q.type === 'fill_in_blank' || q.type === 'multiple_choice') {
    const options = q.options ?? [];
    if (options.length < 2 || options.length > 4) {
      errs.push(`question "${q.id}": needs 2 to 4 options, has ${options.length}`);
    } else if (typeof q.correctAnswer !== 'string' || !options.includes(q.correctAnswer)) {
      errs.push(`question "${q.id}": options do not contain correctAnswer`);
    }
  }
  if (q.type === 'jumble') {
    if (!Array.isArray(q.correctAnswer) || q.correctAnswer.length === 0) {
      errs.push(`question "${q.id}": jumble correctAnswer must be a list of words`);
    } else if (!containsAll(q.jumbledOptions ?? [], q.correctAnswer)) {
      errs.push(`question "${q.id}": jumbledOptions is missing words of the answer`);
    }
  }
  if (q.type === 'spot_the_mistake') {
    const words = q.sentence_words ?? [];
    if (typeof q.correctAnswer !== 'string' || !words.includes(q.correctAnswer)) {
      errs.push(`question "${q.id}": spot_the_mistake correctAnswer must be one of sentence_words`);
    }
    if (typeof q.correction !== 'string' || q.correction.trim() === '') {
      errs.push(`question "${q.id}": spot_the_mistake needs a correction to show as the right answer`);
    }
  }
  return errs;
}

function isBlank(text: Text | undefined): boolean {
  return !text?.id?.trim();
}

/** Siapa yang boleh menjadi pemain untuk subjek kalimatnya. Rani selalu "aku". */
function castFits(scene: Scene, sentence: string): boolean {
  const { cast, subject } = scene;
  const words = wordsOf(sentence);
  // Wajah di balon hanya untuk "Did he, she, they", satu wajah per orang.
  const faces = scene.bubble?.who;
  if (faces && (words[0].toLowerCase() !== 'did' || subjectOf(sentence) === 'you' || new Set(faces).size !== faces.length)) return false;
  // "Did you" ditanyakan ke orangnya, sama seperti kalimat "you" lain. Untuk he, she, they Rani bertanya
  // kepada teman lain, dan wajah yang ditanyakan ada di balon: kalau ditanya langsung, itu "you".
  if (words[0].toLowerCase() === 'did' && subjectOf(sentence) !== 'you') {
    const [listener, asker] = cast;
    const about = scene.bubble?.who ?? [];
    return (
      cast.length === 2 && asker.who === 'rani' && asker.face === 'kiri' && listener.face === 'kanan' &&
      !about.includes(listener.who) &&
      castFits({ ...scene, bubble: undefined, cast: about.map((who) => ({ who })), subject: about.length }, words.slice(1).join(' '))
    );
  }
  const who = cast.map((item) => item.who);
  const withRani = who.includes('rani');
  switch (subjectOf(sentence)) {
    case 'i':
      return withRani && cast.length === 1;
    case 'you':
      // Lawan bicara Rani di kiri, keduanya berhadapan.
      return (
        withRani && cast.length === 2 && subject === 1 && who[0] !== 'rani' &&
        cast[0].face === 'kanan' && cast[1].face === 'kiri'
      );
    case 'we':
      return subject >= 2 && who[0] !== 'rani' && who.slice(0, subject).includes('rani');
    case 'they':
      return subject >= 2 && !withRani;
    case 'one': {
      const first = wordsOf(sentence)[0].toLowerCase();
      if (subject !== 1) return false;
      if (first === 'he') return who[0] === 'bayu';
      if (first === 'she') return who[0] === 'sifa' || who[0] === 'guru' || who[0] === 'dokter';
      return true;
    }
  }
}

function sceneErrors(scene: Scene | undefined, sentence: string): string[] {
  if (!scene) return ['needs a scene'];
  if (!Array.isArray(scene.cast)) return ['scene needs a cast'];
  const errs: string[] = [];
  const check = (field: string, value: string | undefined, allowed: readonly string[]) => {
    if (value !== undefined && !allowed.includes(value)) errs.push(`scene ${field} "${value}" is not in the list`);
  };
  check('place', scene.place ?? '', PLACES);
  for (const item of scene.cast) {
    check('who', item.who ?? '', WHO);
    check('pose', item.pose, POSES);
    check('mood', item.mood, MOODS);
    check('prop', item.prop, PROPS);
    check('size', item.size, SIZES);
    check('face', item.face, FACES);
  }
  for (const decor of scene.decor ?? []) check('decor', decor, DECOR);
  for (const miss of Object.values(scene.misses ?? {})) check('misses', miss, MISSES);
  if (scene.bubble) {
    check('bubble', scene.bubble.about ?? '', ABOUT);
    check('bubble', scene.bubble.kind ?? '', BUBBLE_KINDS);
    for (const who of scene.bubble.who ?? []) check('bubble', who, PEOPLE);
  }
  if ([scene.habit, scene.now, scene.past].filter(Boolean).length > 1) errs.push('scene has more than one time');
  if (!Number.isInteger(scene.subject) || scene.subject < 1 || scene.subject > scene.cast.length) {
    errs.push(`scene subject ${scene.subject} must be 1 to ${scene.cast.length}`);
  } else if (!castFits(scene, sentence)) {
    errs.push(`scene cast does not fit the subject of "${sentence}"`);
  }
  return errs;
}

/** Kata salah yang bisa dipilih anak di sebuah soal. */
function wrongWords(q: UnitQuestion): string[] {
  if (Array.isArray(q.correctAnswer)) {
    const left = [...q.correctAnswer];
    return (q.jumbledOptions ?? []).filter((word) => {
      const i = left.indexOf(word);
      if (i >= 0) left.splice(i, 1);
      return i < 0;
    });
  }
  return (q.options ?? []).map((option) => wrongWord(q, option)).filter((word) => word !== null);
}

/** Syarat tambahan untuk unit dengan tampilan baru. */
function kampungErrors(unit: Unit): string[] {
  const errs: string[] = [];
  const sentences = new Set<string>();
  const addSentence = (sentence: string) => sentences.add(wordsOf(sentence).join(' '));

  unit.learn.forEach(({ example, scene }, i) => {
    const sentence = example.words.join(' ');
    addSentence(sentence);
    for (const message of sceneErrors(scene, sentence)) errs.push(`learn ${i + 1}: ${message}`);
  });

  const missing = new Set<string>();
  const checks = unit.learn.flatMap((screen) => screen.check ?? []);
  for (const q of [...checks, ...unit.practice, ...unit.quiz]) {
    if (questionShapeErrors(q).length > 0) continue; // sudah dilaporkan, dan kalimatnya tidak bisa dibaca
    const sentence = correctText(q);
    addSentence(sentence);
    for (const message of sceneErrors(q.scene, sentence)) errs.push(`question "${q.id}": ${message}`);
    if (q.type === 'multiple_choice' && isBlank(q.meaning)) errs.push(`question "${q.id}": needs a meaning`);
    if (q.type === 'pick_scene') {
      for (const option of q.options!) {
        for (const message of sceneErrors(q.pictures![option].scene, option)) errs.push(`question "${q.id}": ${message}`);
      }
      continue; // pilihannya kalimat utuh, jadi tidak ada kata salah yang perlu dijelaskan
    }
    for (const word of wrongWords(q)) if (isBlank((q.wordNotes ?? unit.wordNotes)?.[word])) missing.add(word);
  }
  for (const word of missing) errs.push(`wordNotes has no note for "${word}"`);

  if (isBlank(unit.canDo)) errs.push('needs a canDo sentence');
  const rewards = unit.rewards ?? [];
  if (rewards.length !== 3 || new Set(rewards.map((reward) => reward.item)).size !== 3) {
    errs.push('rewards must be three different items');
  }
  for (const { item, sentence } of rewards) {
    if (!WHO.includes(item)) errs.push(`rewards item "${item}" is not in the list`);
    if (!sentences.has(wordsOf(sentence ?? '').join(' '))) {
      errs.push(`rewards sentence "${sentence}" is not a right sentence in this unit`);
    }
  }
  return errs;
}

/**
 * Merakit rujukan di `practice` menjadi soal utuh, menurut urutan kursus.
 * Rujukan yang salah dilempar: isinya ada di repo, jadi tes yang menangkapnya.
 */
export function expandUnits(course: Course, raw: Record<string, RawUnit>): Record<string, Unit> {
  const units: Record<string, Unit> = {};
  /** Soal unit sebelumnya, untuk diulang. */
  const earlier = new Map<string, { q: UnitQuestion; wordNotes: Unit['wordNotes'] }>();
  /** Kalimat yang sudah ada gambarnya, untuk soal pilih gambar. */
  const drawn = new Map<string, Picture>();
  const key = (sentence: string) => wordsOf(sentence).join(' ');
  const draw = (sentence: string, scene: Scene | undefined, meaning: Text | undefined) => {
    if (scene && !drawn.has(key(sentence))) drawn.set(key(sentence), { scene, meaning });
  };

  const order = unitOrder(course).filter((id) => id in raw);
  // Yang tidak terdaftar tetap dibawa, supaya `validateCourse` melaporkannya.
  for (const id of [...order, ...Object.keys(raw).filter((id) => !order.includes(id))]) {
    const unit = raw[id];
    const plain = [...unit.learn.flatMap((screen) => screen.check ?? []), ...unit.practice, ...unit.quiz].filter(
      (entry): entry is UnitQuestion => 'correctAnswer' in entry,
    );
    for (const { example, scene, meaning } of unit.learn) draw(example.words.join(' '), scene, meaning);
    for (const q of plain) {
      // Di soal pilih kalimat, `prompt_id` berisi pertanyaannya, bukan arti kalimat.
      const meaning = q.meaning ?? (q.type !== 'multiple_choice' && q.prompt_id ? { id: q.prompt_id } : undefined);
      if (q.scene) draw(correctText(q), q.scene, meaning);
    }

    const practice = unit.practice.map((entry): UnitQuestion => {
      if ('review' in entry) {
        const source = earlier.get(entry.review);
        if (!source) throw new Error(`${id}: review "${entry.review}" is not a question of an earlier unit`);
        return { ...source.q, id: `${id}-r1`, wordNotes: source.wordNotes };
      }
      if (!('sentences' in entry)) return entry;
      const { sentences, ...rest } = entry;
      const pictures: Record<string, Picture> = {};
      const options = sentences.map((sentence) => {
        const picture = drawn.get(key(sentence));
        if (!picture) throw new Error(`${id}: "${sentence}" has no picture yet`);
        pictures[ended(sentence)] = picture;
        return ended(sentence);
      });
      const { scene, meaning } = pictures[options[0]];
      return {
        ...rest,
        prompt: options[0],
        options,
        correctAnswer: options[0],
        pictures,
        scene,
        meaning,
        hint: meaning,
        explanation: { rule: '', detailedReason: '', detailedReason_id: '' },
      };
    });

    for (const q of plain) earlier.set(q.id, { q, wordNotes: unit.wordNotes });
    units[id] = { ...unit, practice };
  }
  return units;
}

/**
 * Memeriksa kursus dan isi unitnya. Mengembalikan daftar galat, kosong bila sah.
 * Unit yang terdaftar di `course` tetapi belum punya isi berarti "segera" dan dilewati.
 */
export function validateCourse(course: Course, units: Record<string, Unit>): string[] {
  const errs: string[] = [];
  const tenseOf = new Map<string, string>();

  for (const tense of course.tenses) {
    for (const ref of tense.units) {
      if (tenseOf.has(ref.id)) errs.push(`${ref.id}: duplicate unit id in course`);
      else tenseOf.set(ref.id, tense.id);
    }
  }

  for (const key of Object.keys(units)) {
    if (!tenseOf.has(key)) errs.push(`${key}: unit is not listed in course`);
  }

  const taught = new Set<string>();
  const practised = new Set<string>();
  const questionIds = new Set<string>();

  for (const unitId of tenseOf.keys()) {
    const unit = units[unitId];
    if (!unit) continue;
    const fail = (message: string) => errs.push(`${unitId}: ${message}`);

    if (unit.id !== unitId) fail(`unit id "${unit.id}" does not match its key`);
    if (unit.tense !== tenseOf.get(unitId)) {
      fail(`tense "${unit.tense}" does not match course tense "${tenseOf.get(unitId)}"`);
    }
    if (!unit.intro || unit.intro.id.trim() === '') fail('needs an intro sentence');
    if (unit.learn.length === 0) fail('needs at least one learn screen');
    if (unit.practice.length === 0) fail('needs at least one practice question');
    if (unit.quiz.length === 0) fail('needs at least one quiz question');

    unit.learn.forEach((screen, i) => {
      if (tooLong(screen.rule, RULE_MAX_WORDS)) {
        fail(`learn ${i + 1}: rule is longer than ${RULE_MAX_WORDS} words`);
      }
      if (tooLong(screen.meaning, MEANING_MAX_WORDS)) {
        fail(`learn ${i + 1}: meaning is longer than ${MEANING_MAX_WORDS} words`);
      }
      const inRange = (n: number) => Number.isInteger(n) && n >= 0 && n < screen.example.words.length;
      if (!screen.example.highlight.every(inRange)) {
        fail(`learn ${i + 1}: highlight points outside the example words`);
      }
      taught.add(screen.concept);

      const check = screen.check;
      if (!check) {
        fail(`learn ${i + 1}: needs a check question`);
        return;
      }
      if (check.type !== 'multiple_choice' && check.type !== 'fill_in_blank') {
        fail(`learn ${i + 1}: check must be multiple_choice or fill_in_blank`);
      }
      if (check.concepts.length !== 1 || check.concepts[0] !== screen.concept) {
        fail(`learn ${i + 1}: check must test only this screen's concept "${screen.concept}"`);
      }
      if (questionIds.has(check.id)) fail(`duplicate question id "${check.id}"`);
      questionIds.add(check.id);
      for (const message of questionShapeErrors(check)) fail(message);
    });

    for (const q of unit.practice) practised.add(q.type);

    for (const q of [...unit.practice, ...unit.quiz]) {
      if (questionIds.has(q.id)) fail(`duplicate question id "${q.id}"`);
      questionIds.add(q.id);
      if (q.concepts.length === 0) fail(`question "${q.id}": needs at least one concept`);
      for (const concept of q.concepts) {
        if (!taught.has(concept)) {
          fail(`question "${q.id}": concept "${concept}" has not been taught yet`);
        }
      }
      for (const message of questionShapeErrors(q)) fail(message);
    }

    for (const q of unit.quiz) {
      if (q.type === 'pick_scene') fail(`question "${q.id}": pick_scene belongs in practice only`);
      if (!practised.has(q.type)) {
        fail(`question "${q.id}": type ${q.type} never appears in practice before this quiz`);
      }
    }

    if (unit.look === 'kampung') for (const message of kampungErrors(unit)) fail(message);
  }

  return errs;
}
