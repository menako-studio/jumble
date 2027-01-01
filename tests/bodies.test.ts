import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BODIES, blend, height, frameTop, placeCast, placeItems, stanceOf } from '../src/components/scene/bodies.ts';
import { FRAME, SILHOUETTE, bend, cut, mix } from '../src/components/scene/paper.ts';
import { sceneItems } from '../src/learn/scene.ts';
import type { SceneMoment } from '../src/learn/scene.ts';
import { PLACES, POSES } from '../src/content/schema.ts';
import type { Unit } from '../src/content/schema.ts';

const unit1: Unit = JSON.parse(readFileSync('src/content/units/present-1.json', 'utf8'));
const examples = unit1.learn.map((screen) => screen.scene!);
const questions = [...unit1.learn.map((screen) => screen.check), ...unit1.practice, ...unit1.quiz];
const scenes = [...examples, ...questions.map((q) => q.scene!)];
const sceneOf = (id: string) => questions.find((q) => q.id === `present-1-${id}`)!.scene!;
const distance = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

test('ruas tidak pernah memanjang, sejauh apa pun tujuannya', () => {
  for (const goal of [[0, 0], [900, 0], [-20, 35], [3, -58]] as const) {
    const limb = bend([0, 0], goal, 30, 28, 1);
    assert.ok(Math.abs(distance(limb.start, limb.joint) - 30) < 0.01, `atas ${goal}`);
    assert.ok(Math.abs(distance(limb.joint, limb.end) - 28) < 0.01, `bawah ${goal}`);
  }
});

test('warna: 0 siluet penuh, 1 warna aslinya', () => {
  assert.equal(mix(SILHOUETTE, '#F2B233', 0), SILHOUETTE);
  assert.equal(mix(SILHOUETTE, '#F2B233', 1), '#F2B233');
});

test('guntingan tertutup dan tanpa angka rusak', () => {
  const d = cut([[0, 0], [10, 0], [10, 10]]);
  assert.match(d, /^M.*Z$/);
  assert.doesNotMatch(d, /NaN/);
});

test('Bayu lebih tinggi dari Sifa dan Rani', () => {
  assert.ok(height('bayu') > height('sifa') * 1.1);
  assert.ok(height('bayu') > height('rani') * 1.1);
});

test('bergandengan: kedua pergelangan bertemu', () => {
  const scene = examples[3];
  const [a, b] = placeCast(scene);
  const left = stanceOf('sifa', 'gandeng', 'kiri').right.at;
  const right = stanceOf('rani', 'gandeng', 'kanan').left.at;
  assert.ok(distance([a + left[0], left[1]], [b + right[0], right[1]]) <= 6);
});

test('menunjuk mengarah ke pemain pertama tanpa menyentuhnya', () => {
  const [sifa, rani] = placeCast(examples[1]);
  const wrist = rani + stanceOf('rani', 'tunjuk', 'kanan').left.at[0];
  const shoulder = rani - BODIES.rani!.size.shoulder;
  assert.ok(wrist < shoulder - 20, 'lengan terulur ke kiri');
  assert.ok(wrist - 27 > sifa + BODIES.sifa!.size.shoulder, 'ujung telunjuk di luar badan Sifa');
});

test('pemain tidak bergeser saat keadaannya berganti, dan tamu tetap di dalam bingkai', () => {
  const moments: SceneMoment[] = ['tunggu', 'terpanggil', 'benar', 'satu', 'orang-lain', 'tetap'];
  for (const scene of examples) {
    for (const moment of moments) {
      const spots = placeItems(scene, sceneItems(scene, moment).length);
      assert.equal(spots.length, sceneItems(scene, moment).length);
      assert.deepEqual(spots.slice(0, scene.cast.length), placeCast(scene), moment);
    }
  }
  const [me, guest] = placeItems(examples[0], 2);
  assert.ok(guest - me >= 80, 'tamu tidak menutupi pemain');
  assert.ok(guest + 50 <= FRAME.width / 2);
});

test('19 adegan: tidak ada rambut atau tangan yang terpotong bingkai', () => {
  assert.equal(scenes.length, 19);
  for (const scene of scenes) {
    placeCast(scene).forEach((x, i) => {
      const { who, pose = 'berdiri' } = scene.cast[i];
      if (!BODIES[who]) return;
      const stance = stanceOf(who, pose, i === 0 ? 'kiri' : 'kanan');
      assert.ok(frameTop(scene) + height(who) + stance.lift + 6 <= 0, `${who} ${pose} terlalu tinggi`);
      for (const arm of [stance.left, stance.right]) {
        assert.ok(Math.abs(x + arm.at[0]) + 20 <= FRAME.width / 2, `tangan ${who} ${pose}`);
      }
    });
  }
});

test('bingkai hanya meninggi untuk pemain jangkung yang melompat', () => {
  assert.equal(frameTop(examples[0]), FRAME.top);
  assert.ok(frameTop(sceneOf('c4')) < FRAME.top);
});

test('melompat: kedua kaki lepas dari tanah, dan tangan dua pelompat tidak bersilang', () => {
  for (const id of ['c4', 'p5']) {
    const scene = sceneOf(id);
    const [a, b] = placeCast(scene);
    const left = stanceOf(scene.cast[0].who, 'lompat', 'kiri');
    const right = stanceOf(scene.cast[1].who, 'lompat', 'kanan');
    assert.ok(left.lift > 0);
    for (const foot of left.feet) assert.ok(foot.y >= 0);
    assert.ok(b + right.left.at[0] - (a + left.right.at[0]) >= 24, id);
  }
  for (const foot of stanceOf('sifa', 'berdiri', 'kiri').feet) assert.equal(foot.y, 0);
});

test('tangan tidak menempel di wajah', () => {
  for (const who of ['rani', 'bayu', 'sifa', 'guru', 'dokter'] as const) {
    const { size } = BODIES[who]!;
    const face = [0, -(size.thigh + size.shin + size.ankle + size.torso + 31 * size.head)];
    for (const pose of POSES) {
      for (const side of ['kiri', 'kanan'] as const) {
        const { left, right } = stanceOf(who, pose, side);
        for (const arm of [left, right]) assert.ok(distance(arm.at, face) > 44 * size.head, `${who} ${pose}`);
      }
    }
  }
});

test('mengajak dan menunjuk mengarah ke kiri, ke pemain pertama', () => {
  for (const pose of ['ajak', 'tunjuk'] as const) {
    const { left, turn } = stanceOf('rani', pose, 'kanan');
    assert.ok(left.at[0] < -BODIES.rani!.size.shoulder - 20, pose);
    assert.ok(turn < 0, pose);
  }
});

test('memegang perut: kedua tangan di bawah dada', () => {
  const { left, right } = stanceOf('rani', 'pegang-perut', 'kiri');
  const chest = stanceOf('rani', 'tunjuk-diri', 'kiri').right.at[1];
  for (const arm of [left, right]) {
    assert.ok(arm.front && arm.at[1] > chest + 8);
    assert.ok(Math.abs(arm.at[0]) < BODIES.rani!.size.shoulder);
  }
});

test('Bu guru dan dokter orang dewasa', () => {
  assert.ok(height('guru') > height('rani') * 1.15);
  assert.ok(height('dokter') > height('rani') * 1.08);
});

test('Bu guru mengajar di kelas, bukan di halaman sekolah', () => {
  assert.ok(PLACES.includes('kelas'));
  const scene = sceneOf('p2');
  assert.equal(scene.place, 'kelas');
  assert.deepEqual(scene.cast[0], { who: 'guru', pose: 'tulis', prop: 'kapur' });
});

test('peralihan pose: mulai dan berakhir tepat di kedua pose', () => {
  const a = stanceOf('rani', 'berdiri', 'kiri');
  const b = stanceOf('rani', 'tunjuk-diri', 'kiri');
  assert.deepEqual(blend(a, b, 0), a);
  assert.deepEqual(blend(a, b, 1), b);
  const half = blend(a, b, 0.5).right.at;
  assert.ok(Math.abs(half[0] - (a.right.at[0] + b.right.at[0]) / 2) < 0.01);
});
