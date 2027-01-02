import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { pick, unitOrder, unitRules, validateCourse } from '../src/content/schema.ts';
import type { Course, Scene, SceneItem, Unit, UnitQuestion } from '../src/content/schema.ts';
import { wordsOf } from '../src/learn/scene.ts';
import { correctText } from '../src/learn/session.ts';

const explanation = { rule: 'r', detailedReason: 'd' };

function fib(id: string, concepts: string[] = ['a']): UnitQuestion {
  return {
    id,
    type: 'fill_in_blank',
    prompt: 'I _____ happy.',
    options: ['am', 'is'],
    correctAnswer: 'am',
    explanation,
    concepts,
  };
}

function jumble(id: string, concepts: string[] = ['a']): UnitQuestion {
  return {
    id,
    type: 'jumble',
    prompt: 'Say it.',
    correctAnswer: ['I', 'am'],
    jumbledOptions: ['am', 'I'],
    explanation,
    concepts,
  };
}

/** Unit sah minimal: mengajarkan satu konsep (default 'a'), satu latihan, satu kuis. */
function unit(id: string, over: Partial<Unit> = {}, concept = 'a'): Unit {
  return {
    id,
    tense: 't',
    intro: { id: 'Hari ini: am.' },
    learn: [
      {
        concept,
        rule: { id: 'Kalau I, pakai am.' },
        example: { words: ['I', 'am'], highlight: [1] },
        check: fib(`${id}-c1`, [concept]),
      },
    ],
    practice: [fib(`${id}-p1`, [concept])],
    quiz: [fib(`${id}-q1`, [concept])],
    ...over,
  };
}

/** Kursus dengan satu tense 't' berisi unit-unit ini, sesuai urutan. */
function course1(ids: string[]): Course {
  return {
    tenses: [
      {
        id: 't',
        label: { id: 'T' },
        gloss: { id: 'g' },
        units: ids.map((id) => ({ id, title: { id }, topic: 'x' })),
      },
    ],
  };
}

const c = course1(['u1']);
const c2 = course1(['u1', 'u2']);
const u1 = unit('u1');
const u2 = unit('u2', {}, 'b');

test('unit sah lolos', () => {
  assert.deepEqual(validateCourse(c, { u1 }), []);
});

test('aturan 1: unit tanpa materi ditolak', () => {
  const errs = validateCourse(c, { u1: { ...u1, learn: [], practice: [], quiz: [] } });
  assert.match(errs[0], /^u1: .*learn/);
});

test('aturan 1: unit tanpa latihan atau kuis ditolak', () => {
  assert.match(validateCourse(c, { u1: { ...u1, practice: [] } }).join('\n'), /^u1: .*practice/m);
  assert.match(validateCourse(c, { u1: { ...u1, quiz: [] } }).join('\n'), /^u1: .*quiz/m);
});

test('aturan 2: konsep yang belum diajarkan ditolak', () => {
  const errs = validateCourse(c, { u1: { ...u1, quiz: [fib('u1-q1', ['x'])] } });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: .*"x"/);
});

test('aturan 2: soal tanpa konsep ditolak', () => {
  const errs = validateCourse(c, { u1: { ...u1, quiz: [fib('u1-q1', [])] } });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: .*u1-q1.*concept/);
});

test('aturan 2: konsep dari unit sebelumnya diterima', () => {
  const later = { ...u2, quiz: [fib('u2-q1', ['a', 'b'])] };
  assert.deepEqual(validateCourse(c2, { u1, u2: later }), []);
});

test('aturan 2: konsep dari unit sesudahnya ditolak', () => {
  const usesConceptOfU2 = { ...u1, quiz: [fib('u1-q1', ['b'])] };
  assert.equal(validateCourse(c2, { u1: usesConceptOfU2, u2 }).length, 1);
});

test('aturan 3: jenis soal kuis yang belum ada di latihan ditolak', () => {
  const errs = validateCourse(c, { u1: { ...u1, quiz: [jumble('u1-q1')] } });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: .*jumble/);
});

test('aturan 3: jenis soal dari latihan unit sebelumnya diterima', () => {
  const first = { ...u1, practice: [fib('u1-p1'), jumble('u1-p2')] };
  const later = { ...u2, quiz: [jumble('u2-q1', ['b'])] };
  assert.deepEqual(validateCourse(c2, { u1: first, u2: later }), []);
});

test('aturan 4: id soal ganda ditolak', () => {
  const errs = validateCourse(c, { u1: { ...u1, practice: [fib('q1')], quiz: [fib('q1')] } });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /q1/);
});

test('aturan 4: id soal ganda antar unit ditolak', () => {
  const errs = validateCourse(c2, { u1, u2: { ...u2, quiz: [fib('u1-q1', ['b'])] } });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u2: .*u1-q1/);
});

test('aturan 4: id unit ganda di course ditolak', () => {
  const errs = validateCourse(course1(['u1', 'u1']), { u1 });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: /);
});

test('aturan 5: unit tak terdaftar ditolak', () => {
  const ghost = unit('ghost');
  assert.match(validateCourse(c, { u1, ghost })[0], /^ghost: /);
});

test('aturan 5: tense yang tidak cocok ditolak', () => {
  const errs = validateCourse(c, { u1: { ...u1, tense: 'other' } });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: .*tense/);
});

test('aturan 6: fill_in_blank tanpa _____ ditolak', () => {
  const bad = { ...fib('u1-q1'), prompt: 'I am happy.' };
  const errs = validateCourse(c, { u1: { ...u1, quiz: [bad] } });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: .*u1-q1.*_____/);
});

test('aturan 6: pilihan tanpa jawaban benar ditolak', () => {
  const bad = { ...fib('u1-q1'), options: ['is', 'are'] };
  const errs = validateCourse(c, { u1: { ...u1, quiz: [bad] } });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: .*u1-q1.*correctAnswer/);
});

test('aturan 6: lima pilihan ditolak', () => {
  const bad = { ...fib('u1-q1'), options: ['am', 'is', 'are', 'be', 'been'] };
  const errs = validateCourse(c, { u1: { ...u1, quiz: [bad] } });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: .*u1-q1.*options/);
});

test('aturan 6: jumble yang banknya kurang kata ditolak', () => {
  const bad = { ...jumble('u1-p2'), jumbledOptions: ['I'] };
  const errs = validateCourse(c, { u1: { ...u1, practice: [fib('u1-p1'), bad] } });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: .*u1-p2.*jumbledOptions/);
});

test('aturan 6: jumble dengan kata ganda butuh dua keping', () => {
  const twice = { ...jumble('u1-p2'), correctAnswer: ['I', 'am', 'I'], jumbledOptions: ['I', 'am'] };
  assert.equal(validateCourse(c, { u1: { ...u1, practice: [fib('u1-p1'), twice] } }).length, 1);
});

test('aturan 7: rule 9 kata ditolak', () => {
  const long = { id: 'satu dua tiga empat lima enam tujuh delapan sembilan' };
  const errs = validateCourse(c, { u1: { ...u1, learn: [{ ...u1.learn[0], rule: long }] } });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: .*rule/);
});

test('aturan 7: rule 8 kata diterima', () => {
  const ok = { id: 'satu dua tiga empat lima enam tujuh delapan' };
  assert.deepEqual(validateCourse(c, { u1: { ...u1, learn: [{ ...u1.learn[0], rule: ok }] } }), []);
});

test('aturan 7: meaning 13 kata dalam bahasa Inggris ditolak', () => {
  const meaning = { id: 'pendek', en: 'a b c d e f g h i j k l m' };
  const errs = validateCourse(c, { u1: { ...u1, learn: [{ ...u1.learn[0], meaning }] } });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: .*meaning/);
});

test('aturan 7: highlight di luar rentang ditolak', () => {
  const example = { words: ['I', 'am'], highlight: [2] };
  const errs = validateCourse(c, { u1: { ...u1, learn: [{ ...u1.learn[0], example }] } });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: .*highlight/);
});

test('unit segera dilewati', () => {
  assert.deepEqual(validateCourse(c2, { u1 }), []);
});

test('unitOrder mengikuti urutan tense lalu unit', () => {
  const course: Course = {
    tenses: [
      { ...c.tenses[0], id: 'a', units: [{ id: 'a1', title: { id: 'A1' }, topic: 'x' }] },
      { ...c.tenses[0], id: 'b', units: [{ id: 'b1', title: { id: 'B1' }, topic: 'x' }] },
    ],
  };
  assert.deepEqual(unitOrder(course), ['a1', 'b1']);
});

const realCourse: Course = JSON.parse(readFileSync('src/content/course.json', 'utf8'));
const realUnits: Record<string, Unit> = Object.fromEntries(
  readdirSync('src/content/units').map((f) => {
    const u = JSON.parse(readFileSync(`src/content/units/${f}`, 'utf8'));
    return [u.id, u];
  }),
);

test('konten repo sah', () => {
  assert.deepEqual(validateCourse(realCourse, realUnits), []);
  assert.equal(unitOrder(realCourse).length, 9);
  assert.ok(realUnits['present-1'], 'present-1 harus ada');
});

test('spot_the_mistake: correctAnswer harus salah satu sentence_words', () => {
  const q = {
    id: 'x-q1',
    type: 'spot_the_mistake',
    prompt: 'p',
    sentence_words: ['She', 'am', 'happy'],
    correctAnswer: 'are',
    explanation,
    concepts: ['a'],
  } as UnitQuestion;
  const errs = validateCourse(c, { u1: unit('u1', { practice: [q, fib('u1-p')], quiz: [fib('u1-q')] }) });
  assert.ok(errs.some((e) => e.includes('x-q1') && e.includes('sentence_words')));
});

test('spot_the_mistake: wajib punya correction supaya jawaban benar bisa ditampilkan', () => {
  const q = {
    id: 'x-q2',
    type: 'spot_the_mistake',
    prompt: 'p',
    sentence_words: ['She', 'am', 'happy'],
    correctAnswer: 'am',
    explanation,
    concepts: ['a'],
  } as UnitQuestion;
  const bad = validateCourse(c, { u1: unit('u1', { practice: [q, fib('u1-p')], quiz: [fib('u1-q')] }) });
  assert.ok(bad.some((e) => e.includes('x-q2') && e.includes('correction')));
  const good = validateCourse(c, {
    u1: unit('u1', { practice: [{ ...q, correction: 'is' }, fib('u1-p')], quiz: [fib('u1-q')] }),
  });
  assert.ok(!good.some((e) => e.includes('x-q2')));
});

test('konten nyata: Present dan Past berisi penuh, tanpa tanda contoh', () => {
  assert.deepEqual(Object.keys(realUnits).sort(), ['past-1', 'past-2', 'past-3', 'present-1', 'present-2', 'present-3']);
  for (const u of Object.values(realUnits)) {
    assert.ok(u.learn.length >= 3 && u.learn.length <= 5, `${u.id}: learn 3-5`);
    assert.equal(u.practice.length, 5, `${u.id}: practice 5`);
    assert.equal(u.quiz.length, 6, `${u.id}: quiz 6`);
    assert.ok(new Set(u.practice.map((q) => q.type)).size >= 3, `${u.id}: >= 3 jenis soal di latihan`);
    assert.equal('placeholder' in u, false, `${u.id}: tanpa tanda contoh`);
    assert.ok(u.intro.id && u.intro.en, `${u.id}: intro dua bahasa`);
    for (const screen of u.learn) {
      assert.ok(screen.example.words.length <= 7, `${u.id}: contoh paling banyak 7 kata`);
      assert.ok(screen.rule.en, `${u.id}: aturan dua bahasa`);
    }
    for (const q of [...u.learn.map((l) => l.check), ...u.practice, ...u.quiz]) {
      assert.ok(q.prompt_id, `${q.id}: prompt_id`);
      assert.ok(q.explanation.detailedReason && q.explanation.detailedReason_id, `${q.id}: alasan dua bahasa`);
    }
  }
});

test('konten nyata: tiap unit punya nama sendiri di dua bahasa', () => {
  const titles = realCourse.tenses.flatMap((t) => t.units.map((u) => u.title));
  for (const title of titles) {
    assert.ok(title.id && title.en, 'judul dua bahasa');
    assert.doesNotMatch(title.id, /^(Present|Past|Future) \d$/);
  }
  assert.equal(new Set(titles.map((t) => t.id)).size, titles.length);
});

test('konten nyata: soal susun-kata lampau membawa penanda waktu di terjemahannya', () => {
  // Bahasa Indonesia tidak menandai waktu; tanpa "kemarin" atau "tadi" jawaban bentuk sekarang ikut benar.
  for (const id of ['past-1', 'past-2', 'past-3']) {
    for (const q of [...realUnits[id].practice, ...realUnits[id].quiz]) {
      if (q.type === 'jumble') assert.match(q.prompt_id ?? '', /kemarin|tadi/i, q.id);
    }
  }
});

test('konten nyata: soal yang menjebak bentuk kata kerja setelah did menjelaskan aturan itu', () => {
  const all = [...realUnits['past-3'].practice, ...realUnits['past-3'].quiz];
  for (const id of ['past-3-p3', 'past-3-p5', 'past-3-q5', 'past-3-q6']) {
    const q = all.find((x) => x.id === id);
    assert.deepEqual(q?.concepts, ['did-base'], id);
    assert.match(q?.explanation.detailedReason ?? '', /plain form/, id);
  }
});

test('pick memilih bahasa yang diminta', () => {
  assert.equal(pick({ id: 'a', en: 'b' }, 'en'), 'b');
  assert.equal(pick({ id: 'a', en: 'b' }, 'id'), 'a');
});

test('pick jatuh ke id', () => {
  assert.equal(pick({ id: 'a' }, 'en'), 'a');
  assert.equal(pick(undefined, 'id'), '');
});

test('teks Profil tidak menjanjikan kemajuan tersimpan lewat Google (belum ada sinkronisasi)', () => {
  for (const lang of ['id', 'en']) {
    const locale = JSON.parse(readFileSync(new URL(`../src/locales/${lang}/translation.json`, import.meta.url), 'utf8'));
    assert.equal(locale.learn.profile.googleHint, undefined, lang);
  }
});

test('unitRules: urut, tanpa kembar, en kosong jatuh ke id', () => {
  const u = unit('u1', {
    learn: [
      { concept: 'a', rule: { id: 'I → am', en: 'I → am' }, example: { words: ['I', 'am'], highlight: [1] } },
      { concept: 'b', rule: { id: 'she → is' }, example: { words: ['She', 'is'], highlight: [1] } },
      { concept: 'c', rule: { id: 'I → am' }, example: { words: ['I', 'am'], highlight: [1] } },
      { concept: 'd', rule: { id: '  ' }, example: { words: ['I', 'am'], highlight: [1] } },
    ],
  });
  assert.deepEqual(unitRules(u, 'en'), ['I → am', 'she → is']);
});

test('materi: tiap layar wajib punya check', () => {
  const noCheck = { ...u1, learn: u1.learn.map((screen) => ({ ...screen, check: undefined })) } as unknown as Unit;
  assert.match(validateCourse(c, { u1: noCheck }).join('\n'), /^u1: learn 1: .*check/m);
});

test('materi: check harus pilihan dan hanya menguji konsep layarnya', () => {
  const withCheck = (check: UnitQuestion): Unit => ({ ...u1, learn: [{ ...u1.learn[0], check }] });
  assert.match(validateCourse(c, { u1: withCheck(jumble('u1-c1')) }).join('\n'), /^u1: learn 1: .*check/m);
  const two = unit('u2', {}, 'b');
  const foreign = { ...two, learn: [{ ...two.learn[0], check: fib('u2-c1', ['a']) }] };
  assert.match(validateCourse(c2, { u1, u2: foreign }).join('\n'), /^u2: learn 1: .*concept/m);
});

test('unit wajib punya kalimat pembuka', () => {
  const noIntro = { ...u1, intro: { id: '  ' } };
  assert.match(validateCourse(c, { u1: noIntro }).join('\n'), /^u1: .*intro/m);
});

test('id soal check tidak boleh kembar dengan soal lain', () => {
  const dup = { ...u1, learn: [{ ...u1.learn[0], check: fib('u1-p1') }] };
  assert.match(validateCourse(c, { u1: dup }).join('\n'), /duplicate question id "u1-p1"/);
});

// --- Unit yang memakai adegan (look: 'kampung') ---

const rani: SceneItem = { who: 'rani' };
const sceneI: Scene = { place: 'halaman', cast: [rani], subject: 1 };

/** Unit beradegan yang sah. Semua kalimatnya "I am happy". */
function kampung(over: Partial<Unit> = {}): Unit {
  const withScene = (id: string): UnitQuestion => ({ ...fib(id), scene: sceneI });
  return unit('u1', {
    look: 'kampung',
    learn: [
      {
        concept: 'a',
        rule: { id: 'Kalau I, pakai am.' },
        example: { words: ['I', 'am', 'happy'], highlight: [1] },
        scene: sceneI,
        check: withScene('u1-c1'),
      },
    ],
    practice: [withScene('u1-p1')],
    quiz: [withScene('u1-q1')],
    wordNotes: { is: { id: 'Kata *is* dipakai dengan *she*.' } },
    canDo: { id: 'Sekarang kamu bisa memakai *am*.' },
    rewards: [
      { item: 'bola', sentence: 'I am happy' },
      { item: 'kucing', sentence: 'I am happy.' },
      { item: 'anjing', sentence: 'I am happy' },
    ],
    ...over,
  });
}

const kampungErrs = (over: Partial<Unit> = {}) => validateCourse(c, { u1: kampung(over) });

/** Galat bila contoh Materi berbunyi `sentence` dan digambar dengan `scene`. */
function sceneErrs(sentence: string, scene: Partial<Scene>): string[] {
  const words = sentence.split(' ');
  const [screen] = kampung().learn;
  return kampungErrs({ learn: [{ ...screen, example: { words, highlight: [0] }, scene: { ...sceneI, ...scene } }] });
}

test('kampung: unit beradegan yang lengkap lolos', () => {
  assert.deepEqual(kampungErrs(), []);
});

test('kampung: adegan wajib di contoh, Coba, Latihan, dan Kuis', () => {
  const [screen] = kampung().learn;
  const cases: [Partial<Unit>, RegExp][] = [
    [{ learn: [{ ...screen, scene: undefined }] }, /^u1: learn 1: .*scene/],
    [{ learn: [{ ...screen, check: fib('u1-c1') }] }, /^u1: .*u1-c1.*scene/],
    [{ practice: [fib('u1-p1')] }, /^u1: .*u1-p1.*scene/],
    [{ quiz: [fib('u1-q1')] }, /^u1: .*u1-q1.*scene/],
  ];
  for (const [over, message] of cases) {
    const errs = kampungErrs(over);
    assert.equal(errs.length, 1, errs.join('\n'));
    assert.match(errs[0], message);
  }
});

test('kampung: nilai di luar daftar ditolak', () => {
  const odd = (patch: object) => patch as Partial<Scene>;
  const cases: [Partial<Scene>, string][] = [
    [odd({ place: 'pantai' }), 'pantai'],
    [odd({ decor: ['awan'] }), 'awan'],
    [odd({ misses: { is: 'hilang' } }), 'hilang'],
    [odd({ cast: [{ ...rani, pose: 'terbang' }] }), 'terbang'],
    [odd({ cast: [{ ...rani, mood: 'marah' }] }), 'marah'],
    [odd({ cast: [{ ...rani, prop: 'topi' }] }), 'topi'],
    [odd({ cast: [{ ...rani, size: 'raksasa' }] }), 'raksasa'],
    [odd({ cast: [{ ...rani, face: 'atas' }] }), 'atas'],
    [odd({ cast: [{ who: 'naga' }] }), 'naga'],
  ];
  for (const [scene, value] of cases) {
    assert.ok(sceneErrs('I am happy', scene).some((e) => e.includes(`"${value}"`)), value);
  }
});

test('kampung: tempat dan pemain yang hilang ditolak', () => {
  assert.match(sceneErrs('I am happy', { place: undefined }).join('\n'), /^u1: learn 1: .*place/m);
  const nobody = [{ size: 'kecil' }] as unknown as SceneItem[];
  assert.match(sceneErrs('The cat is happy', { cast: nobody }).join('\n'), /^u1: learn 1: .*who/m);
});

test('kampung: satu adegan hanya punya satu penanda waktu', () => {
  assert.deepEqual(sceneErrs('I am happy', { past: true }), []);
  assert.match(sceneErrs('I am happy', { past: true, now: true }).join('\n'), /^u1: learn 1: .*time/m);
  assert.match(sceneErrs('I am happy', { habit: true, now: true }).join('\n'), /^u1: learn 1: .*time/m);
});

test('kampung: isi yang rusak dilaporkan, bukan membuat pemeriksa berhenti', () => {
  const broken = (patch: object) => patch as never;
  const [p1] = kampung().practice;
  const [a, b, d] = kampung().rewards!;
  const cases: [Partial<Unit>, RegExp][] = [
    [{ practice: [{ ...p1, scene: broken({ place: 'halaman', subject: 1 }) }] }, /u1-p1.*cast/],
    [{ practice: [p1, { ...jumble('u1-p2'), scene: sceneI, correctAnswer: broken([]) }] }, /u1-p2.*correctAnswer/],
    [{ practice: [p1, { ...p1, id: 'u1-p2', correctAnswer: broken({}) }] }, /u1-p2.*correctAnswer/],
    [{ canDo: broken({ en: 'x' }) }, /canDo/],
    [{ rewards: [a, b, broken({ item: d.item })] }, /rewards/],
  ];
  for (const [over, message] of cases) assert.match(kampungErrs(over).join('\n'), message);
});

test('kampung: subject harus 1 sampai jumlah pemain', () => {
  for (const subject of [0, 2, 1.5]) {
    assert.match(sceneErrs('I am happy', { subject }).join('\n'), /^u1: learn 1: .*subject/m, String(subject));
  }
});

test('kampung: pemain harus cocok dengan subjek kalimat', () => {
  const sifa: SceneItem = { who: 'sifa' };
  const bayu: SceneItem = { who: 'bayu' };
  const right = { face: 'kanan' } as const;
  const left = { face: 'kiri' } as const;
  const ok: [string, SceneItem[], number][] = [
    ['You are happy', [{ ...sifa, ...right }, { ...rani, ...left }], 1],
    ['We are happy', [sifa, rani], 2],
    ['They are happy', [bayu, sifa], 2],
    ['He is happy', [bayu, rani], 1],
    ['She is happy', [{ who: 'guru' }, rani], 1],
    ['She is happy', [{ who: 'dokter' }], 1],
    ['The cat is happy', [{ who: 'kucing' }], 1],
  ];
  for (const [sentence, cast, subject] of ok) assert.deepEqual(sceneErrs(sentence, { cast, subject }), [], sentence);

  const bad: [string, SceneItem[], number][] = [
    ['I am happy', [sifa], 1],
    ['I am happy', [rani, sifa], 1],
    ['You are happy', [sifa], 1],
    ['You are happy', [{ ...rani, ...right }, { ...sifa, ...left }], 1],
    ['You are happy', [sifa, rani], 1],
    ['You are happy', [{ ...sifa, ...right }, { ...rani, ...right }], 1],
    ['You are happy', [{ ...sifa, ...left }, { ...rani, ...right }], 1],
    ['We are happy', [sifa, bayu], 2],
    ['We are happy', [rani, sifa], 2],
    ['We are happy', [sifa, rani], 1],
    ['They are happy', [bayu, rani], 2],
    ['They are happy', [bayu, sifa, rani], 2],
    ['They are happy', [bayu], 1],
    ['They are happy', [bayu, sifa], 1],
    ['He is happy', [sifa], 1],
    ['He is happy', [bayu, sifa], 2],
    ['She is happy', [bayu], 1],
    ['She is happy', [rani], 1],
    ['The cat is happy', [{ who: 'kucing' }, { who: 'anjing' }], 2],
  ];
  for (const [sentence, cast, subject] of bad) {
    const label = `${sentence}: ${cast.map((i) => i.who + (i.face ?? '')).join('+')} ${subject}`;
    assert.match(sceneErrs(sentence, { cast, subject }).join('\n'), /^u1: learn 1: .*cast/m, label);
  }
});

test('kampung: tiap kata salah yang bisa dipilih punya penjelasan', () => {
  assert.match(kampungErrs({ wordNotes: {} }).join('\n'), /^u1: .*wordNotes.*"is"/m);
  assert.match(kampungErrs({ wordNotes: { is: { id: ' ' } } }).join('\n'), /^u1: .*wordNotes.*"is"/m);
  const spare: UnitQuestion = { ...jumble('u1-p2'), jumbledOptions: ['am', 'I', 'are'], scene: sceneI };
  const errs = kampungErrs({ practice: [...kampung().practice, spare] });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: .*wordNotes.*"are"/);
  // Keping kembar juga bisa dipasang sebagai kata yang salah.
  const twin = kampungErrs({ practice: [...kampung().practice, { ...spare, jumbledOptions: ['am', 'I', 'am'] }] });
  assert.match(twin.join('\n'), /^u1: .*wordNotes.*"am"/m);
});

test('kampung: canDo wajib ada', () => {
  for (const canDo of [undefined, { id: ' ' }]) assert.match(kampungErrs({ canDo }).join('\n'), /^u1: .*canDo/m);
});

test('kampung: soal pilih kalimat wajib punya arti', () => {
  const mc: UnitQuestion = {
    ...fib('u1-p2'),
    type: 'multiple_choice',
    prompt: 'Which sentence is right?',
    options: ['I am happy.', 'I is happy.'],
    correctAnswer: 'I am happy.',
    scene: sceneI,
  };
  const [first] = kampung().practice;
  const errs = kampungErrs({ practice: [first, mc] });
  assert.equal(errs.length, 1);
  assert.match(errs[0], /^u1: .*u1-p2.*meaning/);
  assert.deepEqual(kampungErrs({ practice: [first, { ...mc, meaning: { id: 'Aku senang.' } }] }), []);
});

test('kampung: tiga benda berbeda, masing-masing dari kalimat benar di unit itu', () => {
  const [a, b, d] = kampung().rewards!;
  for (const rewards of [undefined, [a, b], [a, b, b]]) {
    assert.match(kampungErrs({ rewards }).join('\n'), /^u1: .*rewards/m);
  }
  const wrong = kampungErrs({ rewards: [a, b, { ...d, sentence: 'I is happy.' }] });
  assert.equal(wrong.length, 1);
  assert.match(wrong[0], /^u1: .*I is happy/);
  const odd = { ...d, item: 'naga' } as unknown as typeof d;
  assert.match(kampungErrs({ rewards: [a, b, odd] }).join('\n'), /^u1: .*"naga"/m);
});

test('unit tanpa look tidak butuh bidang baru', () => {
  for (const u of Object.values(realUnits)) {
    assert.equal(u.look, 'kampung', u.id);
  }
});

test('konten nyata: benda dan hewan digambar sesuai kalimatnya', () => {
  const u = realUnits['present-1'];
  const who = (s: Scene | undefined) => s?.cast[0].who;
  assert.equal(who(u.learn[2].scene), 'kucing');
  assert.equal(who(u.learn[2].check.scene), 'bola');
  assert.equal(who(u.practice[3].scene), 'anjing');
  assert.equal(who(u.quiz[3].scene), 'buku');
});

const english = /\b(I|am|is|are|you|we|they|she|he)\b/gi;

test('Unit 1: kata Inggris di alasan ditandai, dan petunjuk Indonesia tidak berbahasa Inggris', () => {
  const unit = JSON.parse(readFileSync(new URL('../src/content/units/present-1.json', import.meta.url), 'utf8')) as Unit;
  for (const q of [...unit.learn.map((screen) => screen.check), ...unit.practice, ...unit.quiz]) {
    for (const reason of [q.explanation.detailedReason, q.explanation.detailedReason_id!]) {
      // Yang tersisa sesudah bagian bertanda dibuang tidak boleh memuat kata yang diajarkan.
      // "we" milik si penjelas ("we use") bukan kata yang diajarkan, jadi tidak ditandai.
      assert.doesNotMatch(reason, /\*we\* (always )?use/i, q.id);
      assert.deepEqual(reason.replace(/\*[^*]+\*/g, '').replace(/\bwe (always )?use\b/gi, '').match(english), null, `${q.id}: ${reason}`);
    }
    if (q.hint) assert.doesNotMatch(pick(q.hint, 'id'), /\b(one|thing)\b/, q.id);
  }
});

test('Unit 1: tiap kata ganti di Latihan dan Kuis sudah punya kalimat sendiri di Materi', () => {
  const u = realUnits['present-1'];
  const subject = (sentence: string) => wordsOf(sentence)[0].toLowerCase();
  const shown = u.learn.flatMap(({ example, check }) => [subject(example.words.join(' ')), subject(correctText(check))]);
  for (const q of [...u.practice, ...u.quiz]) assert.ok(shown.includes(subject(correctText(q))), `${q.id}: ${correctText(q)}`);
});

test('Unit 1 sampai 6: kalimat kuis tidak pernah muncul lebih dulu di Materi atau Latihan', () => {
  for (const id of ['present-1', 'present-2', 'present-3', 'past-1', 'past-2', 'past-3']) {
    const u = realUnits[id];
    const plain = (sentence: string) => wordsOf(sentence).join(' ');
    const seen = [
      ...u.learn.flatMap(({ example, check }) => [example.words.join(' '), plain(correctText(check))]),
      ...u.practice.map((q) => plain(correctText(q))),
    ];
    for (const q of u.quiz) assert.ok(!seen.includes(plain(correctText(q))), q.id);
  }
});

test('Unit 1: kata yang ditawarkan di Coba sudah diajarkan, kecuali di layar pertama', () => {
  const { learn } = realUnits['present-1'];
  const taught = new Set<string>();
  learn.forEach(({ example, check }, i) => {
    for (const word of example.words) taught.add(word);
    if (i === 0) return; // belum ada kata lain yang bisa jadi pilihan salah
    for (const option of check.options!) assert.ok(taught.has(option), `${check.id}: ${option}`);
  });
});

test('Unit 1: petunjuk dan alasan di Coba hanya menyebut kata yang sudah diajarkan', () => {
  const { learn } = realUnits['present-1'];
  let taught = '';
  for (const { rule, scene, check } of learn) {
    taught += ` ${rule.id} ${scene?.meet?.id ?? ''}`.toLowerCase();
    const text = `${check.hint?.id} ${check.explanation.detailedReason_id}`.toLowerCase();
    for (const word of text.match(/\b(you|we|they|she|he|i)\b/g) ?? []) {
      assert.match(taught, new RegExp(`\\b${word}\\b`), `${check.id}: ${word}`);
    }
  }
});

test('Unit 1: she, he, dan you diberi arti saat pertama muncul', () => {
  const { learn } = realUnits['present-1'];
  const meets = learn.flatMap(({ scene, check }) => [scene?.meet, check.scene?.meet]).map((meet) => meet?.id ?? '');
  for (const word of ['I', 'She', 'He', 'You']) assert.ok(meets.some((meet) => meet.includes(`*${word}* artinya`)), word);
});

test('Unit 1: balon ucapan ada di semua kalimat you, dan hanya di sana', () => {
  const u = realUnits['present-1'];
  const drawn: [string, Scene][] = [
    ...u.learn.map(({ example, scene }): [string, Scene] => [example.words.join(' '), scene!]),
    ...[...u.learn.map((screen) => screen.check), ...u.practice, ...u.quiz].map((q): [string, Scene] => [correctText(q), q.scene!]),
  ];
  for (const [sentence, scene] of drawn) {
    assert.equal(scene.decor?.includes('ucapan') ?? false, sentence.startsWith('You '), sentence);
  }
});

test('Unit 1: perintah susun kata tidak memuat jawabannya', () => {
  const { practice, quiz } = realUnits['present-1'];
  for (const q of [...practice, ...quiz]) {
    if (q.type === 'jumble') assert.doesNotMatch(q.prompt, /\b(am|is|are)\b/, q.id);
  }
});

test('Unit 1: tangan Rani di dada berarti "my", jadi hanya dipakai di kalimat dengan my', () => {
  const u = realUnits['present-1'];
  const drawn: [string, Scene][] = [
    ...u.learn.map(({ example, scene }): [string, Scene] => [example.words.join(' '), scene!]),
    ...[...u.learn.map((screen) => screen.check), ...u.practice, ...u.quiz].map((q): [string, Scene] => [correctText(q), q.scene!]),
  ];
  for (const [sentence, scene] of drawn) {
    const onChest = scene.cast.some(({ pose }) => pose === 'tunjuk' || pose === 'ajak');
    assert.equal(onChest, /\bmy\b/.test(sentence), sentence);
  }
});

const unit2Questions = () => {
  const { learn, practice, quiz } = realUnits['present-2'];
  return [...learn.map((screen) => screen.check), ...practice, ...quiz];
};

test('Unit 2: semua adegan berupa tiga lembar kalender, dan hanya di unit ini', () => {
  const scenesOf = (u: Unit) => [...u.learn.map((s) => s.scene), ...[...u.learn.map((s) => s.check), ...u.practice, ...u.quiz].map((q) => q.scene)];
  assert.ok(scenesOf(realUnits['present-2']).every((scene) => scene?.habit === true));
  assert.ok(scenesOf(realUnits['present-1']).every((scene) => scene?.habit === undefined));
});

test('Unit 2: gambarnya sesuai kegiatan di kalimatnya', () => {
  const pose: Record<string, string[]> = {
    football: ['tendang'], milk: ['minum', 'angkat-gelas'], TV: ['tonton'], books: ['baca'], games: ['main-game'], school: ['jalan'],
  };
  const { learn } = realUnits['present-2'];
  const all = [
    ...learn.map(({ example, scene }): [string, Scene] => [example.words.join(' '), scene!]),
    ...unit2Questions().map((q): [string, Scene] => [correctText(q), q.scene!]),
  ];
  for (const [sentence, scene] of all) {
    const last = wordsOf(sentence).at(-1)!;
    if (last === 'fish') {
      assert.equal(scene.cast[0].who, 'kucing');
      assert.ok(scene.decor?.includes('ikan'));
      continue;
    }
    for (const { pose: drawn } of scene.cast) assert.ok(pose[last].includes(drawn!), sentence);
  }
});

test('Unit 2: perintah susun kata dalam bahasa Inggris tidak memuat kata kerjanya', () => {
  for (const q of unit2Questions()) {
    if (q.type !== 'jumble') continue;
    const said = q.prompt.toLowerCase().match(/[a-z]+/g)!;
    for (const word of [(q.correctAnswer as string[])[1], ...q.jumbledOptions!.filter((w) => !q.correctAnswer.includes(w))]) {
      assert.ok(!said.includes(word.toLowerCase()), `${q.id}: ${word}`);
    }
  }
});

test('Unit 2: kata Inggris di alasan ditandai, dan petunjuk punya dua bahasa', () => {
  for (const q of unit2Questions()) {
    const { detailedReason, detailedReason_id } = q.explanation;
    assert.match(detailedReason, /\*[^*]+\*/, q.id);
    assert.doesNotMatch(detailedReason_id!.replace(/\*[^*]+\*/g, ''), /\b(I|you|we|they|she|he|it|ch|sh|es)\b/, q.id);
  }
  for (const { check } of realUnits['present-2'].learn) assert.ok(check.hint?.en, check.id);
  for (const q of realUnits['present-2'].practice) assert.ok(q.hint?.en, q.id);
});

test('Unit 2: it diberi arti sebelum dipakai, dan kucing disebut sama dengan it', () => {
  const { learn, practice } = realUnits['present-2'];
  const s = learn[1];
  assert.match(s.scene?.meet?.id ?? '', /\*It\*/);
  assert.match(s.scene?.meet?.en ?? '', /\*it\*/);
  const cat = practice.find((q) => q.prompt.startsWith('My cat'))!;
  for (const text of [cat.hint?.id, cat.hint?.en, cat.explanation.detailedReason, cat.explanation.detailedReason_id]) {
    assert.match(text ?? '', /my cat.*\bit\b/i);
  }
});

test('Unit 2: aturan es tidak berdiri sendiri: subjeknya ditandai dan petunjuknya menyebut she, he, it', () => {
  const { learn, practice } = realUnits['present-2'];
  assert.deepEqual(learn[2].example.highlight, [0, 1]);
  for (const q of [learn[2].check, ...practice].filter((q) => q.concepts.includes('verb-es'))) {
    assert.match(q.hint?.id ?? '', /she, he, it/, q.id);
  }
});

const unit3Questions = () => {
  const { learn, practice, quiz } = realUnits['present-3'];
  return [...learn.map((screen) => screen.check), ...practice, ...quiz];
};

test('Unit 3: semua adegan satu panggung yang bergerak, dan hanya di unit ini', () => {
  const scenesOf = (u: Unit) => [...u.learn.map((s) => s.scene), ...[...u.learn.map((s) => s.check), ...u.practice, ...u.quiz].map((q) => q.scene)];
  assert.ok(scenesOf(realUnits['present-3']).every((scene) => scene?.now === true && scene.habit === undefined));
  for (const id of ['present-1', 'present-2']) assert.ok(scenesOf(realUnits[id]).every((scene) => scene?.now === undefined), id);
});

test('Unit 3: gambarnya sesuai kegiatan di kalimatnya', () => {
  const drawn: [RegExp, string[], string?][] = [
    [/playing football$/, ['tendang']],
    [/playing( now)?$/, ['pantul', 'main-game', 'tendang']],
    [/reading( a book)?$/, ['baca']],
    [/eating$/, ['makan']],
    [/drinking water$/, ['minum-air'], 'air'],
    [/drinking milk$/, ['minum'], 'susu'],
    [/watching TV$/, ['tonton'], 'tv'],
    [/cooking$/, ['masak'], 'panci'],
    [/going to school$/, ['jalan']],
    [/sleeping$/, ['tidur']],
  ];
  const all = [
    ...realUnits['present-3'].learn.map(({ example, scene }): [string, Scene] => [example.words.join(' '), scene!]),
    ...unit3Questions().map((q): [string, Scene] => [wordsOf(correctText(q)).join(' '), q.scene!]),
  ];
  for (const [sentence, { cast, decor = [] }] of all) {
    const [, poses, thing] = drawn.find(([end]) => end.test(sentence)) ?? assert.fail(sentence);
    for (const { who, pose, mood } of cast) assert.ok(poses.includes(who === 'anjing' ? mood! : pose!), sentence);
    if (thing) assert.ok((decor as string[]).includes(thing), sentence);
  }
});

test('Unit 3: perintah susun kata dalam bahasa Inggris tidak memuat kata kerjanya', () => {
  const jumbles = unit3Questions().filter((q) => q.type === 'jumble');
  assert.equal(jumbles.length, 3);
  for (const q of jumbles) {
    const said = q.prompt.toLowerCase().match(/[a-z]+/g)!;
    for (const word of ['am', 'is', 'are', q.correctAnswer[2]]) assert.ok(!said.includes(word), `${q.id}: ${word}`);
  }
});

test('Unit 3: kata Inggris di alasan ditandai, dan petunjuk punya dua bahasa', () => {
  const plainText = (text: string) => text.replace(/\*[^*]+\*/g, '');
  for (const q of unit3Questions()) {
    const { detailedReason, detailedReason_id } = q.explanation;
    assert.match(detailedReason, /\*[^*]+\*/, q.id);
    assert.doesNotMatch(plainText(detailedReason_id!), /\b(I|you|we|they|she|he|it|am|is|are|ing)\b/, q.id);
  }
  for (const q of unit3Questions().slice(0, 9)) assert.ok(q.hint?.en, q.id);
});

test('Unit 3: "sedang terjadi" dijelaskan di layar pertama, dan kata kebiasaan disebut kebiasaan', () => {
  const { learn, wordNotes } = realUnits['present-3'];
  assert.match(learn[0].scene?.meet?.id ?? '', /sekarang/);
  for (const word of ['reads', 'watches']) assert.match(wordNotes?.[word].id ?? '', /kebiasaan/, word);
});

const unit4Questions = () => {
  const { learn, practice, quiz } = realUnits['past-1'];
  return [...learn.map((screen) => screen.check), ...practice, ...quiz];
};

test('Unit 4 sampai 6: semua adegan ada di dalam foto, dan hanya di sana', () => {
  const scenesOf = (u: Unit) => [...u.learn.map((s) => s.scene), ...[...u.learn.map((s) => s.check), ...u.practice, ...u.quiz].map((q) => q.scene)];
  for (const id of ['past-1', 'past-2', 'past-3']) assert.ok(scenesOf(realUnits[id]).every((scene) => scene?.past === true), id);
  for (const id of ['present-1', 'present-2', 'present-3']) assert.ok(scenesOf(realUnits[id]).every((scene) => scene?.past === undefined), id);
});

test('Unit 4: gambarnya sesuai kalimatnya', () => {
  const drawn: [RegExp, (scene: Scene) => boolean][] = [
    [/at home/, ({ place }) => place === 'rumah'],
    [/at school/, ({ place, decor }) => place === 'kelas' || (place === 'sekolah' && !!decor?.includes('papan-sekolah'))],
    [/at the park/, ({ place }) => place === 'taman'],
    [/tired/, ({ cast }) => cast[0].pose === 'lelah' && cast[0].mood === 'lelah'],
    [/sick/, ({ cast, decor }) => cast[0].mood === 'sakit' && !!decor?.includes('kasur')],
    [/sad/, ({ cast }) => cast[0].mood === 'sedih'],
    [/happy/, ({ cast, subject }) => cast.slice(0, subject).every(({ mood }) => mood === 'senang')],
    [/hungry/, ({ cast, subject }) => cast.slice(0, subject).every(({ mood }) => mood === 'lapar')],
    [/late/, ({ cast, decor }) => cast.every(({ prop }) => prop === 'tas') && !!decor?.includes('pagar-tutup')],
    [/cold last night/, ({ cast, decor }) => cast[0].mood === 'dingin' && !!decor?.includes('malam')],
    [/teacher/, ({ cast }) => cast[0].who === 'guru'],
  ];
  const all = [
    ...realUnits['past-1'].learn.map(({ example, scene }): [string, Scene] => [example.words.join(' '), scene!]),
    ...unit4Questions().map((q): [string, Scene] => [correctText(q), q.scene!]),
  ];
  for (const [sentence, scene] of all) {
    const [, fits] = drawn.find(([part]) => part.test(sentence)) ?? assert.fail(sentence);
    assert.ok(fits(scene), sentence);
  }
});

test('Unit 4: perintah susun kata dalam bahasa Inggris tidak memuat kata kerjanya', () => {
  const jumbles = unit4Questions().filter((q) => q.type === 'jumble');
  assert.equal(jumbles.length, 3);
  for (const q of jumbles) assert.doesNotMatch(q.prompt, /\b(am|is|are|was|were)\b/i, q.id);
});

test('Unit 4: kata Inggris di alasan ditandai, dan petunjuk punya dua bahasa', () => {
  for (const q of unit4Questions()) {
    const { detailedReason, detailedReason_id } = q.explanation;
    assert.match(detailedReason, /\*[^*]+\*/, q.id);
    assert.doesNotMatch(detailedReason_id!.replace(/\*[^*]+\*/g, ''), /\b(I|you|we|they|she|he|it|am|is|are|was|were)\b/, q.id);
  }
  for (const q of unit4Questions().slice(0, 8)) assert.ok(q.hint?.en, q.id);
});

test('Unit 4: foto dan yesterday dijelaskan di layar pertama, dan am disebut untuk sekarang', () => {
  const { learn, practice, wordNotes } = realUnits['past-1'];
  assert.match(learn[0].scene?.meet?.id ?? '', /foto.*\*Yesterday\* artinya kemarin/i);
  assert.match(learn[0].scene?.meet?.en ?? '', /photo/i);
  assert.match(wordNotes?.am.id ?? '', /sekarang/);
  const cat = practice.find((q) => q.prompt.startsWith('The cat'))!;
  for (const text of [cat.hint?.id, cat.hint?.en, cat.explanation.detailedReason, cat.explanation.detailedReason_id]) {
    assert.match(text ?? '', /the cat.*\bit\b/i);
  }
});

test('Unit 4: kata dan orang yang diuji sudah diajarkan lebih dulu', () => {
  const { learn, practice, quiz } = realUnits['past-1'];
  const taught = new Set(['am', 'is', 'are']); // dari Unit 1
  learn.forEach(({ example, check }, i) => {
    for (const word of example.words) taught.add(word);
    for (const option of check.options!) assert.ok(taught.has(option), `${check.id}: ${option}, layar ${i + 1}`);
  });
  const first = (sentence: string) => sentence.split(' ')[0];
  const met = new Set([...learn.map(({ example }) => example.words[0]), ...[...learn.map(({ check }) => check), ...practice].map((q) => first(correctText(q)))]);
  for (const q of quiz) assert.ok(met.has(first(correctText(q))), `${q.id}: ${first(correctText(q))} baru muncul di kuis`);
  assert.ok([...learn.map(({ check }) => check), ...practice].some((q) => q.options?.includes('is')), 'is jadi was juga dilatih');
});

test('Unit 4: perintah Inggris menyebut yesterday hanya kalau kepingnya ada', () => {
  const { practice, quiz } = realUnits['past-1'];
  for (const q of [...practice, ...quiz].filter((q) => q.type === 'jumble')) {
    assert.equal(/yesterday/i.test(q.prompt), q.jumbledOptions!.includes('yesterday'), q.id);
  }
});

test('Unit 4: salah memilih was untuk dua orang selalu terlihat di gambar', () => {
  for (const q of unit4Questions()) if (q.scene!.subject > 1) assert.equal(q.scene!.hold, undefined, q.id);
});

test('Unit 4: it untuk cuaca dijelaskan di soalnya', () => {
  const q = realUnits['past-1'].practice.find(({ prompt }) => prompt.startsWith('It '))!;
  assert.match(q.explanation.detailedReason_id!, /cuaca/);
  assert.match(q.explanation.detailedReason, /weather/);
});

const unit5Questions = () => {
  const { learn, practice, quiz } = realUnits['past-2'];
  return [...learn.map((screen) => screen.check), ...practice, ...quiz];
};
/** Kata kerja lampau dan semua bentuk lainnya yang muncul di Unit 5. */
const VERB = /\b(play|watch|walk|clean|go|see|eat)(s|es|ed|ing)?\b|\b(went|goes|saw|ate)\b/i;

test('Unit 5: gambarnya memperlihatkan kegiatan di kalimatnya', () => {
  const has = (scene: Scene, thing: string) => (scene.decor as string[] | undefined)?.includes(thing) ?? false;
  const doing = ({ cast, subject }: Scene, pose: string) => cast.slice(0, subject).every((item) => item.pose === pose);
  const drawn: [RegExp, (scene: Scene) => boolean][] = [
    [/played football/, (s) => doing(s, 'tendang')],
    [/played games/, (s) => doing(s, 'main-game')],
    [/watched TV last night/, (s) => doing(s, 'tonton') && has(s, 'tv') && has(s, 'malam')],
    [/(went|walked) to school/, (s) => doing(s, 'jalan') && s.place === 'jalan' && !has(s, 'ke-taman') && !has(s, 'ke-rumah')],
    [/went to the park/, (s) => doing(s, 'jalan') && has(s, 'ke-taman')],
    [/went home/, (s) => doing(s, 'jalan') && has(s, 'ke-rumah')],
    [/ate rice/, (s) => doing(s, 'makan')],
    [/ate an apple/, (s) => doing(s, 'makan-apel')],
    [/saw a bird/, (s) => doing(s, 'lihat') && has(s, 'burung')],
    [/saw a big cat/, (s) => doing(s, 'lihat') && s.cast[1].who === 'kucing' && s.cast[1].size === 'besar'],
    [/cleaned my room/, (s) => doing(s, 'sapu') && has(s, 'kamar')],
  ];
  const all = [
    ...realUnits['past-2'].learn.map(({ example, scene }): [string, Scene] => [example.words.join(' '), scene!]),
    ...unit5Questions().map((q): [string, Scene] => [correctText(q), q.scene!]),
  ];
  assert.equal(all.length, 19);
  for (const [sentence, scene] of all) {
    const [, fits] = drawn.find(([part]) => part.test(sentence)) ?? assert.fail(sentence);
    assert.ok(scene && fits(scene), sentence);
  }
});

test('Unit 5: perintah susun kata dalam bahasa Inggris tidak memuat kata kerjanya', () => {
  const jumbles = unit5Questions().filter((q) => q.type === 'jumble');
  assert.equal(jumbles.length, 3);
  for (const q of jumbles) {
    assert.doesNotMatch(q.prompt, VERB, q.id);
    assert.match(q.prompt, /yesterday|earlier today/, `${q.id}: waktunya disebut`);
    assert.equal(/yesterday/i.test(q.prompt), q.jumbledOptions!.includes('yesterday'), q.id);
  }
});

test('Unit 5: kata Inggris di alasan ditandai, dan petunjuk punya dua bahasa', () => {
  for (const q of unit5Questions()) {
    const { detailedReason, detailedReason_id } = q.explanation;
    assert.match(detailedReason, /\*[^*]+\*/, q.id);
    for (const reason of [detailedReason, detailedReason_id!]) assert.doesNotMatch(reason.replace(/\*[^*]+\*/g, ''), VERB, q.id);
    assert.doesNotMatch(detailedReason_id!.replace(/\*[^*]+\*/g, ''), /\b(ed|s)\b/, q.id);
  }
  for (const q of unit5Questions().slice(0, 9)) assert.ok(q.hint?.en, q.id);
});

test('Unit 5: went, ate, dan saw diberi arti, dan bentuk s disebut untuk kebiasaan', () => {
  const { learn, wordNotes } = realUnits['past-2'];
  const meets = learn.map(({ scene }) => scene?.meet?.id ?? '').join(' ');
  for (const word of ['Played', 'Went', 'Ate', 'saw']) assert.match(meets, new RegExp(`\\*${word}\\* artinya`), word);
  for (const word of ['play', 'plays', 'watches', 'goes', 'sees']) assert.match(wordNotes?.[word]?.id ?? '', /kebiasaan/, word);
});

test('Unit 5: kata kerja dengan s untuk dua orang menyisakan satu orang di gambar', () => {
  const q = unit5Questions().find(({ id }) => id === 'past-2-p4')!;
  assert.equal(q.scene?.misses?.watches, 'satu');
});

test('keping susun kata tidak lebih panjang dari "yesterday", supaya papannya dua baris di ponsel 360 px', () => {
  for (const unit of Object.values(realUnits)) {
    for (const q of [...unit.learn.map((screen) => screen.check), ...unit.practice, ...unit.quiz]) {
      for (const tile of q.jumbledOptions ?? []) assert.ok(tile.length <= 'yesterday'.length, `${q.id}: ${tile}`);
    }
  }
});

test('kampung: Did you ditanyakan ke orangnya; Did he, she, they ditanyakan ke teman lain dengan wajahnya di balon', () => {
  const asker: SceneItem = { who: 'rani', face: 'kiri' };
  const sifa: SceneItem = { who: 'sifa', face: 'kanan' };
  const bayu: SceneItem = { who: 'bayu', face: 'kanan' };
  const guru: SceneItem = { who: 'guru', face: 'kanan' };
  const about = (...who: string[]) => ({ about: 'bola', kind: 'tanya', ...(who.length && { who }) }) as Scene['bubble'];
  const errs = (sentence: string, cast: SceneItem[], bubble: Scene['bubble']) => sceneErrs(sentence, { cast, subject: 1, bubble });
  assert.deepEqual(errs('Did you play?', [sifa, asker], about()), []);
  assert.deepEqual(errs('Did she play?', [bayu, asker], about('sifa')), []);
  assert.deepEqual(errs('Did he play?', [sifa, asker], about('bayu')), []);
  assert.deepEqual(errs('Did they play?', [guru, asker], about('bayu', 'sifa')), []);
  const bad: [string, SceneItem[], Scene['bubble']][] = [
    // Rani bicara dengan orangnya sendiri: itu "you".
    ['Did she play?', [sifa, asker], about()],
    ['Did she play?', [sifa, asker], about('sifa')],
    // Wajah di balon tidak cocok dengan subjeknya.
    ['Did she play?', [sifa, asker], about('bayu')],
    ['Did they play?', [guru, asker], about('bayu')],
    // Rani harus bertanya kepada seseorang.
    ['Did she play?', [asker], about('sifa')],
    ['Did she play?', [bayu, rani], about('sifa')],
    // Wajah di balon hanya untuk he, she, they, dan tidak kembar.
    ['Did you play?', [sifa, asker], about('bayu')],
    ['Did they play?', [guru, asker], about('bayu', 'bayu')],
    ['I did not play', [rani], about('bayu')],
  ];
  for (const [sentence, cast, bubble] of bad) {
    assert.match(errs(sentence, cast, bubble).join('\n'), /^u1: learn 1: .*cast/m, `${sentence} ${JSON.stringify(bubble)} ${cast.map((i) => i.who)}`);
  }
});

test('kampung: isi balon di luar daftar atau tidak lengkap ditolak', () => {
  const bad = [
    [{ about: 'naga', kind: 'tidak' }, 'naga'],
    [{ about: 'bola', kind: 'mungkin' }, 'mungkin'],
    [{ about: 'bola', kind: 'tanya', who: ['naga'] }, 'naga'],
    // Hanya orang yang punya wajah.
    [{ about: 'bola', kind: 'tanya', who: ['bola'] }, 'bola'],
    [{ kind: 'tidak' }, ''],
    [{ about: 'bola' }, ''],
  ] as const;
  for (const [bubble, value] of bad) {
    assert.ok(sceneErrs('I am happy', { bubble } as object).some((e) => e.includes(`bubble "${value}"`)), JSON.stringify(bubble));
  }
});

const unit6Questions = () => {
  const { learn, practice, quiz } = realUnits['past-3'];
  return [...learn.map((screen) => screen.check), ...practice, ...quiz];
};
const unit6Pictures = (): [string, Scene][] => [
  ...realUnits['past-3'].learn.map(({ example, scene }): [string, Scene] => [example.words.join(' '), scene!]),
  ...unit6Questions().map((q): [string, Scene] => [correctText(q), q.scene!]),
];

test('Unit 6: silang untuk did not, tanda tanya untuk Did, tentang kegiatan di kalimatnya', () => {
  const about: [RegExp, string][] = [
    [/school/, 'sekolah'], [/home/, 'rumah'], [/TV/, 'tv'], [/rice|eat/, 'mangkuk'], [/bird/, 'burung'], [/play|football/, 'bola'],
  ];
  const all = unit6Pictures();
  assert.equal(all.length, 17);
  for (const [sentence, scene] of all) {
    const asks = sentence.startsWith('Did ');
    const [, thing] = about.find(([part]) => part.test(sentence)) ?? assert.fail(sentence);
    const other = /^Did (he|she|they) /.exec(sentence)?.[1];
    const who = other && { he: ['bayu'], she: ['sifa'], they: ['bayu', 'sifa'] }[other];
    assert.deepEqual(scene?.bubble, { about: thing, kind: asks ? 'tanya' : 'tidak', ...(who && { who }) }, sentence);
    // Tidak ada yang digambar sedang melakukan kegiatan yang disangkal atau ditanyakan.
    for (const { pose = 'berdiri' } of scene.cast) assert.ok(pose === 'berdiri' || (asks && pose === 'ajak'), `${sentence}: ${pose}`);
  }
});

test('Unit 6: tempat dan bendanya tidak membocorkan jawaban', () => {
  for (const [sentence, scene] of unit6Pictures()) {
    const asks = sentence.startsWith('Did ');
    const has = (thing: string) => (scene.decor as string[] | undefined)?.includes(thing) ?? false;
    // Pertanyaan tentang pergi tidak diajukan di tujuannya atau di rumah: keduanya terbaca sebagai jawaban.
    if (asks && /\bgo\b/.test(sentence)) assert.equal(scene.place, 'taman', sentence);
    if (!asks && /go to school/.test(sentence)) assert.ok(scene.place === 'rumah' && has('tas-gantung'), sentence);
    if (!asks && /go home/.test(sentence)) assert.equal(scene.place, 'sekolah', sentence);
  }
});

test('Unit 6: perintah susun kata tidak memuat kata kerjanya, dan terjemahannya menyebut kemarin', () => {
  const jumbles = unit6Questions().filter((q) => q.type === 'jumble');
  assert.equal(jumbles.length, 3);
  for (const q of jumbles) {
    assert.doesNotMatch(q.prompt, /\b(did|not|go|went|watch(ed|es)?|play(ed|s)?|see|saw|eat|ate)\b/i, q.id);
    assert.match(q.prompt, /photo/, q.id);
    assert.equal(/yesterday/i.test(q.prompt), q.jumbledOptions!.includes('yesterday'), q.id);
    assert.match(q.prompt_id ?? '', /kemarin/i, q.id);
  }
});

test('Unit 6: kata Inggris di alasan ditandai, dan petunjuk soal did-base tidak menyebut kata kerjanya', () => {
  for (const q of unit6Questions()) {
    const { detailedReason, detailedReason_id } = q.explanation;
    assert.match(detailedReason, /\*[^*]+\*/, q.id);
    assert.doesNotMatch(detailedReason_id!.replace(/\*[^*]+\*/g, ''), /\b(did|not|go|went|play|eat|see|watch|I|you|we|they|she|he)\b/i, q.id);
  }
  for (const q of unit6Questions().slice(0, 8)) {
    assert.ok(q.hint?.en, q.id);
    const [, afterNot, afterWho] = /\bnot (\w+)|\bDid \w+ (\w+)/.exec(correctText(q))!;
    if (q.concepts[0] !== 'did-base') continue;
    for (const hint of [q.hint!.id, q.hint!.en!]) assert.doesNotMatch(hint, new RegExp(`\\b${afterNot ?? afterWho}\\b`), q.id);
  }
});

test('Unit 6: semua arti bahasa Indonesia menyebut waktunya sudah lewat', () => {
  const texts = [...realUnits['past-3'].learn.map(({ meaning }) => meaning?.id), // Di pilihan ganda prompt_id-nya perintah, bukan arti kalimat.
    ...unit6Questions().map((q) => (q.type === 'multiple_choice' ? q.meaning?.id : q.prompt_id))];
  for (const text of texts.filter(Boolean)) assert.match(text!, /kemarin|tadi/i, text);
});

test('Unit 6: alasan did tetap menyebut bahwa itu untuk yang sudah lewat', () => {
  for (const q of unit6Questions()) {
    const { detailedReason, detailedReason_id } = q.explanation;
    // "Sesudah did, kata kerjanya dasar" sudah tentang did; yang menyuruh memakai did harus menyebut waktunya.
    if (detailedReason.startsWith('After *did*')) continue;
    assert.match(detailedReason, /past|yesterday|did not happen/i, `${q.id}: ${detailedReason}`);
    assert.match(detailedReason_id!, /lewat|kemarin|lampau|tidak terjadi|dulu/i, `${q.id}: ${detailedReason_id}`);
  }
});

test('Unit 6: jawaban satu soal kuis tidak sama dengan jawaban soal kuis lain', () => {
  const predicates = realUnits['past-3'].quiz.map((q) => correctText(q).toLowerCase().replace(/[.?]$/, '').split(' ').slice(-2).join(' '));
  assert.equal(new Set(predicates).size, predicates.length, predicates.join(', '));
});

test('Unit 6: silang dan tanda tanya dijelaskan di Materi, dan bentuk lampau sesudah did diberi tahu', () => {
  const { learn, wordNotes } = realUnits['past-3'];
  assert.match(learn[0].scene?.meet?.id ?? '', /silang.*tidak/i);
  assert.match(learn[2].scene?.meet?.id ?? '', /tanda tanya/i);
  for (const word of ['played', 'went', 'saw', 'ate']) assert.match(wordNotes?.[word]?.id ?? '', /\*did\*/, word);
});

test('hadiah tiap unit berbeda, jadi dinding warung tidak memajang benda kembar', () => {
  const items = Object.values(realUnits).flatMap((u) => (u.rewards ?? []).map(({ item }) => item));
  assert.equal(items.length, 18);
  assert.equal(new Set(items).size, 18);
});

test('keping susun kata paling panjang 6 huruf kalau tempatnya lima atau lebih, supaya tiga tempat muat sebaris di 375 px', () => {
  for (const unit of Object.values(realUnits)) {
    for (const q of [...unit.learn.map((screen) => screen.check), ...unit.practice, ...unit.quiz]) {
      if (!Array.isArray(q.correctAnswer) || q.correctAnswer.length < 5) continue;
      for (const tile of q.jumbledOptions!) assert.ok(tile.length <= 6, `${q.id}: ${tile}`);
    }
  }
});
