import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BALL_X, BODIES, PANEL, blend, bubbleBox, height, frameTop, hipHeight, nearShift, panelWidth, placeCast, placeItems, shoulderAt, stanceOf } from '../src/components/scene/bodies.ts';
import { LEFT_TAIL, RIGHT_TAIL } from '../src/components/scene/heads.ts';
import { FRAME, SILHOUETTE, bend, cut, mix } from '../src/components/scene/paper.ts';
import { ACT_BEATS, sceneItems } from '../src/learn/scene.ts';
import type { SceneMoment } from '../src/learn/scene.ts';
import { PLACES, POSES } from '../src/content/schema.ts';
import type { Pose, Scene, Unit } from '../src/content/schema.ts';

const unit1: Unit = JSON.parse(readFileSync('src/content/units/present-1.json', 'utf8'));
const examples = unit1.learn.map((screen) => screen.scene!);
const questions = [...unit1.learn.map((screen) => screen.check), ...unit1.practice, ...unit1.quiz];
const scenes = [...examples, ...questions.map((q) => q.scene!)];
const sceneOf = (id: string) => questions.find((q) => q.id === `present-1-${id}`)!.scene!;
const distance = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Ujung tangan yang panjangnya `reach`, searah dengan lengan bawah dan putaran telapaknya. */
function tipOf(who: 'rani' | 'bayu' | 'sifa', pose: Pose, side: -1 | 1, reach: number, player: 'kiri' | 'kanan' = 'kanan') {
  const { size } = BODIES[who]!;
  const stance = stanceOf(who, pose, player);
  const arm = side < 0 ? stance.left : stance.right;
  const limb = bend(shoulderAt(size, stance.lean, side), arm.at, size.upperArm, size.forearm, -side);
  const angle = ((limb.lower + arm.palm) * Math.PI) / 180;
  return [limb.end[0] - Math.sin(angle) * reach, limb.end[1] + Math.cos(angle) * reach] as const;
}

function toSegment([x, y]: readonly [number, number], a: readonly number[], b: readonly number[]) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
}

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
  const scene = examples.find(({ cast }) => cast[0].pose === 'gandeng')!;
  const [a, b] = placeCast(scene);
  const left = stanceOf('sifa', 'gandeng', 'kiri').right.at;
  const right = stanceOf('rani', 'gandeng', 'kanan').left.at;
  assert.ok(distance([a + left[0], left[1]], [b + right[0], right[1]]) <= 6);
});

test('menunjuk: ujung telunjuk tidak menyentuh lengan yang ditunjuk', () => {
  const pointing = scenes.filter((scene) => scene.cast.some((item) => item.pose === 'tunjuk'));
  assert.equal(pointing.length, 3);
  for (const scene of pointing) {
    const [target, rani] = placeCast(scene);
    const { who, pose = 'berdiri' } = scene.cast[0];
    const { size } = BODIES[who]!;
    const stance = stanceOf(who, pose, 'kiri');
    const arm = bend(shoulderAt(size, stance.lean, 1), stance.right.at, size.upperArm, size.forearm, -1);
    const [x, y] = tipOf('rani', 'tunjuk', -1, 27);
    const tip = [rani + x - target, y] as const;
    assert.ok(Math.min(toSegment(tip, arm.start, arm.joint), toSegment(tip, arm.joint, arm.end)) >= 11, who);
  }
});

test('tangan Sifa tidak menutupi kuncirnya saat melambai dan melompat', () => {
  const neck = -(BODIES.sifa!.size.thigh + BODIES.sifa!.size.shin + BODIES.sifa!.size.ankle + BODIES.sifa!.size.torso) - 2;
  for (const [pose, side, tail] of [['lambai', -1, LEFT_TAIL], ['lompat', -1, LEFT_TAIL], ['lompat', 1, RIGHT_TAIL]] as const) {
    for (const player of ['kiri', 'kanan'] as const) {
      const [x, y] = tipOf('sifa', pose, side, 20, player);
      const inside = Math.min(...tail.map((p) => p[0])) < x && x < Math.max(...tail.map((p) => p[0])) && y < neck + Math.max(...tail.map((p) => p[1]));
      assert.ok(!inside, `${pose} ${side} ${player}: ${x} ${y}`);
    }
  }
});

test('setiap adegan berubah saat kalimatnya benar', () => {
  const drawn = (scene: Scene, moment: SceneMoment) =>
    sceneItems(scene, moment).map(({ who, look, face, pose = 'berdiri', mood = 'biasa' }, i) => [
      look,
      ...(BODIES[who] ? [stanceOf(who, pose, i === 0 ? 'kiri' : 'kanan', face), mood] : []),
    ]);
  for (const scene of scenes) {
    assert.notDeepEqual(drawn(scene, 'benar'), drawn(scene, scene.hold ? 'tunggu' : 'terpanggil'), JSON.stringify(scene));
  }
});

test('pemain tidak bergeser saat keadaannya berganti, dan tamu tetap di dalam bingkai', () => {
  const moments: SceneMoment[] = ['tunggu', 'terpanggil', 'benar', 'satu', 'orang-lain', 'tetap'];
  for (const scene of scenes) {
    for (const moment of moments) {
      const spots = placeItems(scene, sceneItems(scene, moment).length);
      assert.equal(spots.length, sceneItems(scene, moment).length);
      assert.deepEqual(spots.slice(0, scene.cast.length), placeCast(scene), moment);
    }
  }
  for (const id of ['p1', 'q3']) {
    const [me, guest] = placeItems(sceneOf(id), 2);
    assert.ok(guest - me >= 80, 'tamu tidak menutupi pemain');
    assert.ok(guest + 50 <= FRAME.width / 2);
  }
});

test('21 adegan: tidak ada rambut atau tangan yang terpotong bingkai', () => {
  assert.equal(scenes.length, 21);
  for (const scene of scenes) {
    placeCast(scene).forEach((x, i) => {
      const { who, pose = 'berdiri' } = scene.cast[i];
      if (!BODIES[who]) return;
      const stance = stanceOf(who, pose, i === 0 ? 'kiri' : 'kanan');
      assert.ok(frameTop(scene) + height(who) + stance.lift + 6 <= 0, `${who} ${pose} terlalu tinggi`);
      for (const arm of [stance.left, stance.right]) {
        assert.ok(Math.abs(x + arm.at[0]) + 20 <= FRAME.width / 2, `tangan ${who} ${pose}`);
        assert.ok(arm.at[1] - 27 - stance.lift >= frameTop(scene), `tangan ${who} ${pose} terlalu tinggi`);
      }
    });
  }
});

test('bingkai meninggi untuk Bayu yang melompat dan untuk papan pengukur', () => {
  assert.equal(frameTop(examples[0]), FRAME.top);
  assert.ok(frameTop(sceneOf('c5')) < FRAME.top);
  assert.ok(frameTop(sceneOf('c2')) < -height('bayu') - 15);
});

test('melompat: kedua kaki lepas dari tanah, dan tangan dua pelompat tidak bersilang', () => {
  for (const id of ['c5', 'p5']) {
    const scene = sceneOf(id);
    const [a, b] = placeCast(scene);
    const left = stanceOf(scene.cast[0].who, 'lompat', 'kiri');
    const right = stanceOf(scene.cast[1].who, 'lompat', 'kanan');
    assert.ok(left.lift > 0);
    for (const foot of left.feet) assert.ok(foot.y >= 0);
    const hands = [[a + left.right.at[0], left.right.at[1]], [b + right.left.at[0], right.left.at[1]]];
    assert.ok(distance(hands[0], hands[1]) >= 26, id);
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

test('siku lengan yang terangkat berada di luar kepala', () => {
  for (const scene of scenes) {
    scene.cast.forEach(({ who, pose = 'berdiri' }, i) => {
      if (!BODIES[who]) return;
      const { size } = BODIES[who]!;
      const stance = stanceOf(who, pose, i === 0 ? 'kiri' : 'kanan');
      for (const [arm, s] of [[stance.left, -1], [stance.right, 1]] as const) {
        const shoulder = shoulderAt(size, stance.lean, s);
        if (arm.at[1] > shoulder[1]) continue;
        const elbow = bend(shoulder, arm.at, size.upperArm, size.forearm, -s).joint;
        assert.ok(Math.abs(elbow[0]) > 42, `${who} ${pose}`);
      }
    });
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
  const b = stanceOf('rani', 'lompat', 'kiri');
  assert.deepEqual(blend(a, b, 0), a);
  assert.deepEqual(blend(a, b, 1), b);
  const half = blend(a, b, 0.5).right.at;
  assert.ok(Math.abs(half[0] - (a.right.at[0] + b.right.at[0]) / 2) < 0.01);
});

/* ---- Unit 2: tiga lembar kalender ---- */

const unit2: Unit = JSON.parse(readFileSync('src/content/units/present-2.json', 'utf8'));
const habits = [
  ...unit2.learn.map((screen) => screen.scene!),
  ...[...unit2.learn.map((screen) => screen.check), ...unit2.practice, ...unit2.quiz].map((q) => q.scene!),
];

test('kalender: kepala, tangan, dan badan tiap pemain utuh di dalam lembarnya', () => {
  assert.equal(habits.length, 17);
  for (const scene of habits) {
    const half = panelWidth(scene) / 2;
    const tall = (PANEL.height * panelWidth(scene)) / PANEL.width;
    placeCast(scene).forEach((x, i) => {
      const { who, pose = 'berdiri', face } = scene.cast[i];
      if (!BODIES[who]) return;
      const head = who === 'sifa' ? -Math.min(...LEFT_TAIL.map(([tail]) => tail)) : 40;
      assert.ok(Math.abs(x) + head <= half, `${who} ${pose}: kepala`);
      for (const p of ['berdiri', pose] as const) {
        const stance = stanceOf(who, p, i === 0 ? 'kiri' : 'kanan', face);
        assert.ok(height(who) + stance.lift + FRAME.bottom <= tall, `${who} ${p}: terlalu tinggi`);
        for (const arm of [stance.left, stance.right]) assert.ok(Math.abs(x + arm.at[0]) + 16 <= half, `${who} ${p}: tangan`);
      }
    });
  }
});

test('duduk bersila: pinggul hampir menyentuh tanah, untuk anak dan untuk Bayu', () => {
  for (const who of ['sifa', 'bayu'] as const) {
    for (const pose of ['tonton', 'main-game'] as const) {
      const stance = stanceOf(who, pose, 'kiri');
      const hip = hipHeight(BODIES[who]!.size) + stance.lift;
      assert.ok(stance.sit && hip > 8 && hip < 24, `${who} ${pose}: ${hip}`);
    }
  }
});

test('benda hanya ada di posenya, dan muncul di paruh kedua gerakan', () => {
  const holds = { tendang: 'bola', minum: 'gelas', 'angkat-gelas': 'gelas', baca: 'buku', 'main-game': 'game', pantul: 'karet', makan: 'mangkuk', 'minum-air': 'air', masak: 'sendok', selimut: 'sarung', sapu: 'sapu', 'makan-apel': 'apel' } as const;
  for (const pose of POSES) assert.equal(stanceOf('rani', pose, 'kiri').holds, (holds as Record<string, string>)[pose], pose);
  const a = stanceOf('rani', 'berdiri', 'kiri');
  const b = stanceOf('rani', 'baca', 'kiri');
  assert.equal(blend(a, b, 0.4).holds, undefined);
  assert.equal(blend(a, b, 0.6).holds, 'buku');
});

test('bermain bola berdua: bolanya satu, dan kaki yang menendang saling berhadapan', () => {
  const [a, b] = [stanceOf('sifa', 'tendang', 'kiri'), stanceOf('rani', 'tendang', 'kanan')];
  const scene = habits.find(({ cast }) => cast.length === 2 && cast[0].pose === 'tendang')!;
  const [left, right] = placeCast(scene);
  // Keduanya menggambar bolanya di tempat yang sama, jadi bolanya tidak tertutup pemain yang digambar belakangan.
  assert.ok(a.holds === 'bola' && b.holds === 'bola');
  assert.equal(left + BALL_X, right - BALL_X);
  assert.ok(a.feet[1].x > 0.4 && b.feet[0].x < -0.4);
});

test('kalender: setiap adegan berubah saat kalimatnya benar', () => {
  for (const scene of habits) {
    const before = sceneItems(scene, scene.hold ? 'tunggu' : 'terpanggil');
    assert.notDeepEqual(sceneItems(scene, 'benar'), before, JSON.stringify(scene));
  }
});

/* ---- Unit 3: satu panggung yang bergerak ---- */

const unit3: Unit = JSON.parse(readFileSync('src/content/units/present-3.json', 'utf8'));
const nowScenes = [
  ...unit3.learn.map((screen) => screen.scene!),
  ...[...unit3.learn.map((screen) => screen.check), ...unit3.practice, ...unit3.quiz].map((q) => q.scene!),
];
const beats = Array.from({ length: ACT_BEATS * 4 + 1 }, (_, i) => i / 4);

test('kegiatan mulai dan berhenti di pose diamnya', () => {
  for (const pose of POSES) {
    for (const side of ['kiri', 'kanan'] as const) {
      const still = stanceOf('sifa', pose, side);
      const start = stanceOf('sifa', pose, side, undefined, 0.001);
      assert.ok(distance(start.left.at, still.left.at) < 0.1 && distance(start.right.at, still.right.at) < 0.1, pose);
      assert.deepEqual(stanceOf('sifa', pose, side, undefined, ACT_BEATS), still, pose);
    }
  }
});

test('Unit 3: semua orang di semua adegan bergerak, dan mengulang kegiatannya', () => {
  assert.equal(nowScenes.length, 19);
  for (const { cast } of nowScenes) {
    cast.forEach(({ who, pose = 'berdiri', face }, i) => {
      if (!BODIES[who]) return;
      const at = (beat: number) => stanceOf(who, pose, i === 0 ? 'kiri' : 'kanan', face, beat);
      assert.notDeepEqual(at(1), at(2), `${who} ${pose}`);
      assert.deepEqual(at(1), at(5), `${who} ${pose}: berulang`);
    });
  }
});

test('orang yang berjalan melangkah bergantian kaki', () => {
  const feet = (beat: number) => stanceOf('rani', 'jalan', 'kiri', undefined, beat).feet;
  assert.ok(feet(0)[1].x > feet(0)[0].x, 'kaki kanan di depan');
  assert.ok(feet(1)[0].y > 0 && feet(1)[1].y === 0, 'kaki kiri yang terangkat');
  assert.ok(feet(2)[0].x > feet(2)[1].x, 'kaki kiri di depan');
  assert.ok(feet(3)[1].y > 0 && feet(3)[0].y === 0, 'kaki kanan yang terangkat');
  assert.deepEqual(feet(4), feet(0));
});

test('Unit 3: badan dan tangan utuh di dalam bingkai sepanjang gerakan, dan tangan tidak menutupi wajah', () => {
  for (const scene of nowScenes) {
    placeCast(scene).forEach((x, i) => {
      const { who, pose = 'berdiri', face } = scene.cast[i];
      if (!BODIES[who]) return;
      const { size } = BODIES[who]!;
      const head = who === 'sifa' ? -Math.min(...LEFT_TAIL.map(([tail]) => tail)) : 40;
      assert.ok(Math.abs(x) + head <= FRAME.width / 2, `${who} ${pose}: kepala`);
      for (const beat of beats) {
        const stance = stanceOf(who, pose, i === 0 ? 'kiri' : 'kanan', face, beat);
        assert.ok(frameTop(scene) + height(who) + stance.lift <= 0, `${who} ${pose}: terlalu tinggi`);
        for (const arm of [stance.left, stance.right]) {
          assert.ok(Math.abs(x + arm.at[0]) + 20 <= FRAME.width / 2, `${who} ${pose}: tangan`);
          assert.ok(distance(arm.at, [0, -(hipHeight(size) + size.torso + 31 * size.head)]) > 44 * size.head, `${who} ${pose}: wajah`);
        }
      }
    });
  }
});

test('Unit 3: bola yang ditendang berdua tetap satu, dan berpindah dari kaki ke kaki', () => {
  const scene = nowScenes.find(({ cast }) => cast.length === 2 && cast[0].pose === 'tendang')!;
  const ball = (side: 'kiri' | 'kanan', beat: number) => stanceOf('sifa', 'tendang', side, undefined, beat).thing;
  for (const beat of beats) assert.deepEqual(ball('kiri', beat), ball('kanan', beat));
  assert.ok(ball('kiri', 1)[0] < -10 && ball('kiri', 2)[0] > 10);
  const [left, right] = placeCast(scene);
  assert.ok(right - left > 100, 'di panggung besar ada ruang untuk bolanya');
});

/* ---- Unit 4 dan 5: di dalam foto ---- */

const unit4: Unit = JSON.parse(readFileSync('src/content/units/past-1.json', 'utf8'));
const unit5: Unit = JSON.parse(readFileSync('src/content/units/past-2.json', 'utf8'));
const unit6: Unit = JSON.parse(readFileSync('src/content/units/past-3.json', 'utf8'));
const photos = [unit4, unit5, unit6].flatMap(({ learn, practice, quiz }) => [
  ...learn.map((screen) => screen.scene!),
  ...[...learn.map((screen) => screen.check), ...practice, ...quiz].map((q) => q.scene!),
]);

test('foto: kepala dan tangan tiap orang utuh di dalam tepinya', () => {
  assert.equal(photos.length, 53);
  for (const scene of photos) {
    assert.ok(scene, 'tiap soal Unit 4 sampai 6 punya adegan');
    placeCast(scene).forEach((x, i) => {
      const { who, pose = 'berdiri', face } = scene.cast[i];
      if (!BODIES[who]) return;
      const head = who === 'sifa' ? -Math.min(...LEFT_TAIL.map(([tail]) => tail)) : 40;
      assert.ok(Math.abs(x) + head <= FRAME.width / 2, `${who} ${pose}: kepala`);
      const stance = stanceOf(who, pose, i === 0 ? 'kiri' : 'kanan', face);
      // Batas atas foto mengikuti pemainnya, jadi lompatannya dijaga dengan angka tetap.
      assert.ok(stance.lift <= 40, `${who} ${pose}: terlalu tinggi`);
      for (const arm of [stance.left, stance.right]) {
        assert.ok(Math.abs(x + arm.at[0]) + 20 <= FRAME.width / 2, `${who} ${pose}: tangan`);
        assert.ok(arm.at[1] - 27 - stance.lift >= frameTop(scene), `${who} ${pose}: tangan terlalu tinggi`);
      }
    });
  }
});

test('foto: setiap adegan berubah saat kalimatnya benar', () => {
  for (const scene of photos) {
    assert.notDeepEqual(sceneItems(scene, 'benar'), sceneItems(scene, scene.hold ? 'tunggu' : 'terpanggil'), JSON.stringify(scene));
  }
});

test('foto: TV yang ditonton berdua tidak tertutup pemainnya', () => {
  for (const scene of photos.filter(({ decor }) => decor?.includes('tv'))) {
    const nearest = Math.max(...placeCast(scene));
    // TV-nya selebar 112 dan digambar di x 62.
    assert.ok(62 + nearShift(scene, 'tv') - 56 - nearest >= 40, JSON.stringify(scene.cast));
  }
});

test('foto: telunjuk tidak menyentuh yang dilihat, dan kucingnya utuh di dalam foto', () => {
  const looking = photos.filter(({ cast }) => cast[0].pose === 'lihat');
  assert.equal(looking.length, 2);
  for (const scene of looking) {
    const [watcher, cat] = placeCast(scene);
    // Ujung telunjuk kira-kira 28 dari pergelangannya.
    const finger = watcher + stanceOf(scene.cast[0].who, 'lihat', 'kiri').right.at[0] + 28;
    // Paruh burung di x 43. Kucing besar: telinganya 55 ke kiri dan ekornya 86 ke kanan dari tengahnya.
    assert.ok(finger < (cat === undefined ? 43 : cat - 55), JSON.stringify(scene.cast));
    if (cat !== undefined) assert.ok(cat + 86 <= 170, 'ekor kucing');
  }
});

test('foto: yang berjalan berdua tidak saling menutupi, dan penyapu tidak di depan kasurnya', () => {
  const walking = photos.filter(({ cast }) => cast.length === 2 && cast.every(({ pose }) => pose === 'jalan'));
  assert.equal(walking.length, 2);
  for (const scene of walking) {
    const [behind, ahead] = placeCast(scene);
    assert.ok(ahead - behind >= 100, JSON.stringify(scene.cast));
  }
  const sweeping = photos.find(({ decor }) => decor?.includes('kamar'))!;
  // Kasurnya mulai di x 0.
  assert.ok(placeCast(sweeping)[0] + 44 <= 0);
});

test('melihat: telunjuknya ke kanan atas, ke yang dilihat', () => {
  for (const who of ['rani', 'bayu'] as const) {
    const { right, turn } = stanceOf(who, 'lihat', 'kiri');
    const shoulder = shoulderAt(BODIES[who]!.size, 0, 1);
    assert.ok(right.at[0] > shoulder[0] + 30 && right.at[1] < shoulder[1], who);
    assert.ok(turn > 0 && right.hand === 'tunjuk', who);
  }
});

test('balon utuh di dalam foto dan tidak menutupi kepala siapa pun', () => {
  const bubbled = photos.filter((scene) => scene?.bubble);
  assert.equal(bubbled.length, 17);
  for (const scene of bubbled) {
    const { x, y, w, h } = bubbleBox(scene);
    // Foto yang jauh lebih tinggi dari biasanya membuat semua orang di dalamnya mengecil.
    assert.ok(Math.abs(x) + w / 2 <= FRAME.width / 2 && y - h / 2 >= -360, `di dalam foto: ${JSON.stringify(scene.cast)}`);
    placeCast(scene).forEach((at, i) => {
      const { who } = scene.cast[i];
      // Kepalanya selebar 80. Ujung kuncir Sifa boleh tertutup tepi balon.
      const crown = -height(who);
      const apart = Math.abs(at - x) >= w / 2 + 40 || y + h / 2 <= crown || y - h / 2 >= crown + 84;
      assert.ok(apart, `${who}: ${JSON.stringify(scene)}`);
    });
  }
});
