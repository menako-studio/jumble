import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BODIES, blend, height, placeCast, placeItems, stanceOf, undrawn } from '../src/components/scene/bodies.ts';
import { FRAME, SILHOUETTE, bend, cut, mix } from '../src/components/scene/paper.ts';
import { sceneItems } from '../src/learn/scene.ts';
import type { SceneMoment } from '../src/learn/scene.ts';
import type { Scene, Unit } from '../src/content/schema.ts';

const unit1: Unit = JSON.parse(readFileSync('src/content/units/present-1.json', 'utf8'));
const examples = unit1.learn.map((screen) => screen.scene!);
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

test('tidak ada rambut atau tangan yang terpotong bingkai', () => {
  const questions = [...unit1.learn.map((screen) => screen.check), ...unit1.practice, ...unit1.quiz];
  const scenes = [...examples, ...questions.map((q) => q.scene!)].filter((scene) => undrawn(scene).length === 0);
  assert.ok(scenes.length >= 6);
  for (const scene of scenes) {
    placeCast(scene).forEach((x, i) => {
      const { who, pose = 'berdiri' } = scene.cast[i];
      if (!BODIES[who]) return;
      assert.ok(FRAME.top + height(who) + 6 <= 0, `${who} terlalu tinggi`);
      const stance = stanceOf(who, pose, i === 0 ? 'kiri' : 'kanan');
      for (const arm of [stance.left, stance.right]) {
        assert.ok(Math.abs(x + arm.at[0]) + 20 <= FRAME.width / 2, `tangan ${who} ${pose}`);
      }
    });
  }
});

test('peralihan pose: mulai dan berakhir tepat di kedua pose', () => {
  const a = stanceOf('rani', 'berdiri', 'kiri');
  const b = stanceOf('rani', 'tunjuk-diri', 'kiri');
  assert.deepEqual(blend(a, b, 0), a);
  assert.deepEqual(blend(a, b, 1), b);
  const half = blend(a, b, 0.5).right.at;
  assert.ok(Math.abs(half[0] - (a.right.at[0] + b.right.at[0]) / 2) < 0.01);
});

test('empat contoh Materi sudah bisa digambar, yang belum disebut namanya', () => {
  for (const scene of examples) assert.deepEqual(undrawn(scene), []);
  const later: Scene = { place: 'warung', cast: [{ who: 'rani', pose: 'pegang-perut', mood: 'lapar' }], subject: 1, decor: ['piring'] };
  assert.deepEqual(undrawn(later), ['warung', 'pegang-perut', 'lapar', 'piring']);
});
