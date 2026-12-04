import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { pick, unitOrder, unitRules, validateCourse } from '../src/content/schema.ts';
import type { Course, Unit, UnitQuestion } from '../src/content/schema.ts';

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
    assert.ok(u.learn.length >= 3 && u.learn.length <= 4, `${u.id}: learn 3-4`);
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
  for (const id of ['past-1', 'past-2']) {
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
