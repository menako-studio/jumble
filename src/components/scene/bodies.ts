// Ukuran badan, pose, dan letak pemain. Modul murni; gambarnya ada di Actor.tsx.
// Pose ditulis sebagai tujuan pergelangan tangan. Siku dihitung, jadi tangan tidak pernah lepas.
import type { Decor, Pose, Scene, Who } from '../../content/schema.ts';
import { ACT_BEATS } from '../../learn/scene.ts';
import { BUN, FRINGE, SCARF, SHORT_HAIR, SHORT_SCARF } from './heads.ts';
import { FRAME, lerp } from './paper.ts';
import type { Point } from './paper.ts';

interface BodySize {
  thigh: number;
  shin: number;
  ankle: number;
  hip: number;
  torso: number;
  shoulder: number;
  upperArm: number;
  forearm: number;
  /** Skala kepala. Kepala orang dewasa lebih kecil dibanding badannya. */
  head: number;
}

export interface Body {
  size: BodySize;
  skin: 'terang' | 'sedang' | 'tua';
  hair: 'kerudung' | 'kerudung-pendek' | 'pendek' | 'kuncir' | 'sanggul';
  shirt: 'putih' | 'kunyit' | 'nila';
  sleeves: 'panjang' | 'pendek';
  bottom: { kind: 'rok' | 'celana' | 'celana-panjang'; color: 'merah' | 'nila' | 'biru'; /** Kelim: bagian betis yang tertutup. */ hem: number };
  tie?: boolean;
  batik?: boolean;
  coat?: boolean;
}

const CHILD: BodySize = { thigh: 33, shin: 32, ankle: 9, hip: 11, torso: 58, shoulder: 24, upperArm: 30, forearm: 28, head: 1 };
// Bayu lebih tinggi di semua adegan, bukan hanya di "He is tall". Kepalanya tetap seukuran anak lain.
const TALL: BodySize = { ...CHILD, thigh: 43, shin: 42, torso: 66, upperArm: 34, forearm: 32 };
const ADULT: BodySize = { thigh: 43, shin: 43, ankle: 9, hip: 12, torso: 68, shoulder: 25, upperArm: 37, forearm: 34, head: 0.92 };

export const BODIES: Partial<Record<Who, Body>> = {
  rani: { size: CHILD, skin: 'terang', hair: 'kerudung', shirt: 'putih', sleeves: 'panjang', bottom: { kind: 'rok', color: 'merah', hem: 0.66 } },
  bayu: { size: TALL, skin: 'tua', hair: 'pendek', shirt: 'putih', sleeves: 'pendek', bottom: { kind: 'celana', color: 'merah', hem: 0 }, tie: true },
  sifa: { size: CHILD, skin: 'sedang', hair: 'kuncir', shirt: 'kunyit', sleeves: 'pendek', bottom: { kind: 'rok', color: 'nila', hem: 0.1 } },
  guru: { size: ADULT, skin: 'sedang', hair: 'sanggul', shirt: 'nila', sleeves: 'panjang', bottom: { kind: 'rok', color: 'biru', hem: 0.62 }, batik: true },
  dokter: { size: ADULT, skin: 'terang', hair: 'kerudung-pendek', shirt: 'putih', sleeves: 'panjang', bottom: { kind: 'celana-panjang', color: 'nila', hem: 1 }, coat: true },
};

const topOf = (...shapes: Point[][]) => Math.max(...shapes.flat().map(([, y]) => -y));
/** Dari leher sampai ujung rambut atau kerudung, ditambah jarak leher ke badan. */
const HEAD: Record<Body['hair'], number> = {
  kerudung: topOf(SCARF) + 2,
  'kerudung-pendek': topOf(SHORT_SCARF) + 2,
  pendek: topOf(SHORT_HAIR) + 2,
  kuncir: topOf(FRINGE) + 2,
  sanggul: topOf(BUN) + 2,
};

const sizeOf = (who: Who) => BODIES[who]?.size ?? CHILD;
const armOf = (size: BodySize) => size.upperArm + size.forearm;
export const hipHeight = (size: BodySize) => size.thigh + size.shin + size.ankle;

export function height(who: Who): number {
  const size = sizeOf(who);
  return hipHeight(size) + size.torso + HEAD[BODIES[who]?.hair ?? 'kuncir'] * size.head;
}

/** Titik badan yang ikut miring bersama badan, diukur dari pinggul. */
export function onBody(size: BodySize, lean: number, [x, y]: Point): Point {
  const r = (lean * Math.PI) / 180;
  return [x * Math.cos(r) - y * Math.sin(r), -hipHeight(size) + x * Math.sin(r) + y * Math.cos(r)];
}

export const shoulderAt = (size: BodySize, lean: number, side: -1 | 1): Point =>
  onBody(size, lean, [side * size.shoulder, -size.torso + 14]);

export interface Arm {
  /** Pergelangan, diukur dari titik di antara kedua telapak kaki. */
  at: Point;
  palm: number;
  hand: 'santai' | 'buka' | 'genggam' | 'tunjuk';
  thumb: 1 | -1;
  /** Digambar di depan kepala dan kerudung. */
  front: boolean;
}

export interface Foot {
  /** [ke kanan, ke atas] dari titik di antara kedua kaki, dalam satuan panjang kaki. */
  x: number;
  y: number;
  toe: number;
}

/** Benda yang baru ada bersama posenya. */
export type Held = 'bola' | 'gelas' | 'buku' | 'game' | 'karet' | 'air' | 'mangkuk' | 'sendok' | 'sarung' | 'sapu' | 'apel';

export interface Stance {
  /** Seberapa tinggi seluruh badan terangkat dari tanah. */
  lift: number;
  feet: readonly [Foot, Foot];
  lean: number;
  head: number;
  /** Ke mana wajah menoleh: negatif ke kiri, positif ke kanan. */
  turn: number;
  left: Arm;
  right: Arm;
  /** Duduk bersila. */
  sit: boolean;
  /** Kedua kaki menghadap ke kanan. */
  walk: boolean;
  /** Berbaring di kasur, di bawah selimut. */
  lie: boolean;
  holds: Held | undefined;
  /** Seberapa jauh bolanya dari tempat diamnya. */
  thing: Point;
}

export type Side = 'kiri' | 'kanan';

interface ArmGoal extends Partial<Omit<Arm, 'at'>> {
  /** [ke luar, turun] dari bahu, dalam satuan panjang lengan. */
  out?: Point;
  /** Atau titik di badan, diukur dari tengah dada. */
  chest?: Point;
}

interface PoseGoal {
  lift?: number;
  feet?: readonly [Foot, Foot];
  lean?: number;
  head?: number;
  turn?: number;
  left: ArmGoal;
  right: ArmGoal;
  sit?: true;
  walk?: true;
  lie?: true;
  holds?: Held;
  thing?: Point;
  /** Sikap yang bergantian selama kegiatannya berjalan. Kalau hanya satu, bergantian dengan pose diamnya. */
  moves?: readonly Partial<PoseGoal>[];
}

const HOLD: Point = [0.64, 0.72];
const HANG: ArmGoal = { out: [0.2, 0.95] };
const STAND: readonly [Foot, Foot] = [{ x: -0.2, y: 0, toe: 0 }, { x: 0.25, y: 0, toe: 0 }];
/** Turunnya badan anak yang berbaring: kepalanya sampai di bantal. */
const LIE = -32;

/** Gelasnya turun di antara dua teguk. */
const SIP: Partial<PoseGoal> = { right: { chest: [24, 12], hand: 'genggam', palm: 10, front: true }, head: 2 };

// `tunjuk` dan `ajak` mengarah ke pemain pertama, yang selalu ada di kiri.
const POSES: Record<Pose, (side: Side) => PoseGoal> = {
  berdiri: () => ({ lean: 1, left: HANG, right: { out: [0.32, 0.9] } }),
  'tunjuk-diri': () => ({ left: HANG, right: { chest: [13, -2], hand: 'buka', palm: 22, front: true } }),
  // Tangan di dada berarti "-ku": my friend, my teacher, my brother.
  tunjuk: () => ({
    turn: -4,
    head: -3,
    left: { out: [0.62, 0.06], hand: 'tunjuk', palm: 42, front: true },
    right: { chest: [13, -2], hand: 'buka', palm: 22, front: true },
  }),
  lambai: () => ({ head: -3, left: { out: [0.8, -0.34], hand: 'buka', palm: 75, thumb: -1, front: true }, right: HANG }),
  // shortcut: tinggi genggaman dihitung dari ukuran sendiri, jadi hanya bertemu untuk dua pemain seukuran.
  gandeng: (side) =>
    side === 'kiri'
      ? { left: HANG, right: { out: HOLD, hand: 'genggam', palm: 30 } }
      : { left: { out: HOLD, hand: 'genggam', palm: -30 }, right: HANG },
  ajak: () => ({
    turn: -16,
    left: { out: [0.82, 0.16], hand: 'buka', palm: 14, thumb: -1, front: true },
    right: { chest: [13, -2], hand: 'buka', palm: 22, front: true },
  }),
  // Tangan luar terangkat, tangan dalam terbuka ke bawah, jadi tangan dua pelompat tidak bertabrakan.
  lompat: (side) => {
    const up: ArmGoal = { out: [0.84, -0.3], hand: 'buka', palm: side === 'kiri' ? 60 : -60, thumb: -1, front: true };
    const low: ArmGoal = { out: [0.45, 0.55], hand: 'buka' };
    return {
      lift: 22,
      feet: [{ x: -0.52, y: 0.16, toe: 35 }, { x: 0.5, y: 0.28, toe: -30 }],
      head: -4,
      left: side === 'kiri' ? up : low,
      right: side === 'kiri' ? low : up,
    };
  },
  'pegang-perut': () => ({
    lean: 3,
    head: 7,
    turn: 10,
    left: { chest: [-7, 15], palm: -10, front: true },
    right: { chest: [10, 18], palm: 10, front: true },
  }),
  tulis: () => ({ left: HANG, right: { out: [0.72, -0.6], hand: 'genggam', palm: -20, front: true } }),
  // Dua pemain berhadapan dan menendang satu bola di tengah.
  tendang: (side) => {
    const wide: ArmGoal = { out: [0.34, 0.7], hand: 'buka' };
    const near: Point = [-34, 0];
    const far: Point = [34, 0];
    if (side === 'kiri') {
      const kick: readonly [Foot, Foot] = [{ x: -0.1, y: 0, toe: 0 }, { x: 0.6, y: 0.24, toe: -25 }];
      return { lean: -5, turn: 12, feet: kick, left: wide, right: wide, holds: 'bola', moves: [{ thing: near }, { thing: far, feet: STAND, lean: 2 }] };
    }
    const kick: readonly [Foot, Foot] = [{ x: -0.6, y: 0.24, toe: 25 }, { x: 0.1, y: 0, toe: 0 }];
    return { lean: 5, turn: -12, feet: kick, left: wide, right: wide, holds: 'bola', moves: [{ thing: near, feet: STAND, lean: -2 }, { thing: far }] };
  },
  minum: () => ({ left: HANG, right: { chest: [14, -11], hand: 'genggam', palm: 20, front: true }, holds: 'gelas', moves: [SIP] }),
  'minum-air': () => ({ left: HANG, right: { chest: [14, -11], hand: 'genggam', palm: 20, front: true }, holds: 'air', moves: [SIP] }),
  'angkat-gelas': () => ({ left: HANG, right: { out: [0.5, 0.1], hand: 'genggam', palm: -20, front: true }, holds: 'gelas' }),
  baca: () => ({
    left: { chest: [-22, 8], palm: -20, front: true },
    right: { chest: [22, 8], palm: 20, front: true },
    holds: 'buku',
    moves: [{ turn: -7, head: -2 }, { turn: 7, head: 3 }],
  }),
  'main-game': () => ({
    sit: true,
    left: { chest: [-27, 3], palm: -20, front: true },
    right: { chest: [27, 3], palm: 20, front: true },
    holds: 'game',
    moves: [
      { lean: -5, head: -3, left: { chest: [-27, 7], palm: -20, front: true }, right: { chest: [27, -2], palm: 20, front: true } },
      { lean: 5, head: 3, left: { chest: [-27, -2], palm: -20, front: true }, right: { chest: [27, 7], palm: 20, front: true } },
    ],
  }),
  tonton: () => ({ sit: true, left: { out: [0.28, 0.7] }, right: { out: [0.28, 0.7] }, moves: [{ lean: -3, head: -3 }, { lean: 3, head: 4 }] }),
  jalan: () => ({
    walk: true,
    lean: 4,
    feet: [{ x: -0.44, y: 0.08, toe: 28 }, { x: 0.44, y: 0, toe: -12 }],
    left: { out: [0.3, 0.84] },
    right: { out: [0.5, 0.6], palm: -15 },
    // Kaki kiri lewat, kaki kiri di depan, kaki kanan lewat, lalu kembali ke pose diamnya.
    moves: [
      { lift: 3, feet: [{ x: -0.05, y: 0.16, toe: 20 }, { x: 0.05, y: 0, toe: 0 }], left: { out: [0.34, 0.8] }, right: { out: [0.34, 0.8] } },
      { feet: [{ x: 0.44, y: 0, toe: -12 }, { x: -0.44, y: 0.08, toe: 28 }], left: { out: [0.5, 0.6], palm: 15 }, right: { out: [0.3, 0.84] } },
      { lift: 3, feet: [{ x: 0.05, y: 0, toe: 0 }, { x: -0.05, y: 0.16, toe: 20 }], left: { out: [0.34, 0.8] }, right: { out: [0.34, 0.8] } },
      {},
    ],
  }),
  // Bola karet di bawah telapak tangan, lalu di tanah.
  pantul: () => ({
    lean: 3,
    head: 4,
    left: { out: [0.34, 0.72], hand: 'buka' },
    right: { out: [0.52, 0.5], hand: 'buka', palm: 20, front: true },
    holds: 'karet',
    moves: [{ right: { out: [0.52, 0.66], hand: 'buka', palm: 0, front: true }, thing: [0, 1] }],
  }),
  tidur: () => ({ lie: true, lift: LIE, head: 9, left: HANG, right: HANG, moves: [{ lift: LIE + 5 }] }),
  // Mangkuk di tangan kiri; sendoknya bolak-balik ke mulut.
  makan: () => ({
    left: { chest: [-13, 14], hand: 'genggam', palm: -60, front: true },
    right: { chest: [18, -9], hand: 'genggam', palm: 20, front: true },
    holds: 'mangkuk',
    moves: [{ right: { chest: [15, 7], hand: 'genggam', palm: 20, front: true }, head: 4 }],
  }),
  masak: () => ({
    left: { chest: [-22, 24], palm: -10 },
    right: { out: [0.72, -0.18], hand: 'genggam', palm: -10, front: true },
    holds: 'sendok',
    moves: [
      { right: { out: [0.58, -0.1], hand: 'genggam', palm: -10, front: true }, lean: -2 },
      { right: { out: [0.92, -0.14], hand: 'genggam', palm: -10, front: true }, lean: 3 },
    ],
  }),
  // Duduk merosot, bertumpu pada satu tangan.
  lelah: () => ({ sit: true, lean: -7, head: -13, turn: -5, left: { out: [0.46, 0.9], hand: 'buka' }, right: { out: [0.2, 0.8] } }),
  // Kedua tangan menutup sarung di depan dada.
  selimut: () => ({
    head: 3,
    left: { chest: [-9, 4], hand: 'genggam', palm: -40, front: true },
    right: { chest: [9, 9], hand: 'genggam', palm: 40, front: true },
    holds: 'sarung',
  }),
  // Yang dilihat ada di kanan.
  lihat: () => ({ turn: 14, head: 3, left: HANG, right: { out: [0.72, -0.16], hand: 'tunjuk', palm: -42, front: true } }),
  sapu: () => ({
    lean: 4,
    head: 5,
    turn: 8,
    left: { chest: [3, -6], hand: 'genggam', palm: -50, front: true },
    right: { out: [0.06, 0.7], hand: 'genggam', palm: -10, front: true },
    holds: 'sapu',
  }),
  'makan-apel': () => ({ left: HANG, right: { chest: [18, -9], hand: 'genggam', palm: 20, front: true }, holds: 'apel' }),
};

/** Kaki terangkat selama badan turun, jadi tidak menembus lantai di tengah gerakan. */
const SIT_FEET: readonly [Foot, Foot] = [{ x: -0.3, y: 0.84, toe: 0 }, { x: 0.3, y: 0.84, toe: 0 }];
/** Tinggi pinggul anak yang bersila. */
const SIT_HIP = 15;

const TURN = { kiri: -16, kanan: 16 } as const;

function stand(who: Who, goal: PoseGoal, face?: Side): Stance {
  const size = sizeOf(who);
  const lean = goal.lean ?? 0;
  const arm = (a: ArmGoal, s: -1 | 1): Arm => {
    const shoulder = shoulderAt(size, lean, s);
    const at: Point = a.chest
      ? onBody(size, lean, [a.chest[0], -size.torso * 0.52 + a.chest[1]])
      : [shoulder[0] + s * a.out![0] * armOf(size), shoulder[1] + a.out![1] * armOf(size)];
    return { at, palm: a.palm ?? 0, hand: a.hand ?? 'santai', thumb: a.thumb ?? 1, front: a.front ?? false };
  };
  return {
    lift: goal.sit ? SIT_HIP - hipHeight(size) : (goal.lift ?? 0),
    feet: goal.feet ?? (goal.sit ? SIT_FEET : STAND),
    lean,
    head: goal.head ?? 0,
    turn: goal.turn ?? (face ? TURN[face] : 0),
    left: arm(goal.left, -1),
    right: arm(goal.right, 1),
    sit: goal.sit ?? false,
    walk: goal.walk ?? false,
    lie: goal.lie ?? false,
    holds: goal.holds,
    thing: goal.thing ?? [0, 0],
  };
}

/** Sikap di antara dua pose. Bentuk tangan, cara duduk, dan benda yang dipegang berganti di tengah jalan. */
export function blend(a: Stance, b: Stance, p: number): Stance {
  const { sit, walk, lie, holds } = p < 0.5 ? a : b;
  const arm = (x: Arm, y: Arm): Arm => ({
    ...(p < 0.5 ? x : y),
    at: [lerp(x.at[0], y.at[0], p), lerp(x.at[1], y.at[1], p)],
    palm: lerp(x.palm, y.palm, p),
  });
  const foot = (x: Foot, y: Foot): Foot => ({ x: lerp(x.x, y.x, p), y: lerp(x.y, y.y, p), toe: lerp(x.toe, y.toe, p) });
  return {
    lift: lerp(a.lift, b.lift, p),
    feet: [foot(a.feet[0], b.feet[0]), foot(a.feet[1], b.feet[1])],
    lean: lerp(a.lean, b.lean, p),
    head: lerp(a.head, b.head, p),
    turn: lerp(a.turn, b.turn, p),
    left: arm(a.left, b.left),
    right: arm(a.right, b.right),
    sit,
    walk,
    lie,
    holds,
    thing: [lerp(a.thing[0], b.thing[0], p), lerp(a.thing[1], b.thing[1], p)],
  };
}

/** `beat`: sudah sampai mana kegiatannya. 0 dan `ACT_BEATS` adalah pose diamnya. */
export function stanceOf(who: Who, pose: Pose, side: Side, face?: Side, beat = 0): Stance {
  const goal = POSES[pose](side);
  const { moves } = goal;
  const frame = (k: number): Stance => {
    if (!moves || k <= 0 || k >= ACT_BEATS) return stand(who, goal, face);
    const cycle = moves.length > 1 ? moves : [moves[0], goal];
    return stand(who, { ...goal, ...cycle[(k - 1) % cycle.length] }, face);
  };
  const k = Math.floor(beat);
  return k === beat ? frame(k) : blend(frame(k), frame(k + 1), (1 - Math.cos(Math.PI * (beat - k))) / 2);
}

/** Papan pengukur lebih tinggi dari Bayu. */
const MEASURE_TOP = -284;

/** Batas atas bidang gambar: sama di semua keadaan satu adegan, dan meninggi kalau isinya lebih tinggi. */
export function frameTop(scene: Scene): number {
  const { cast, decor, bubble } = scene;
  const tops = cast.map(({ who, pose = 'berdiri' }) => height(who) + stanceOf(who, pose, 'kiri').lift + 7);
  const box = bubble && bubbleBox(scene);
  return Math.min(decor?.includes('pengukur') ? MEASURE_TOP : FRAME.top, box ? box.y - box.h / 2 - 10 : 0, ...tops.map((top) => -top));
}

/** Jarak antara dua pemain yang berdiri bersebelahan. */
const GAP = 144;
const JUMP_GAP = 140;
/** Berjalan berdua: yang di belakang tetap utuh, dan tujuannya masih terlihat di kanan. */
const WALK_GAP = 100;
/** Kucing besar di samping yang melihatnya. */
const LOOK_GAP = 168;
/** Berdua di lembar kalender yang sempit. Kuncir Sifa masih utuh. */
const CLOSE_GAP = 100;
/** Jarak bola dari penendangnya: bola dua pemain yang berhadapan jatuh di titik yang sama. */
export const BALL_X = CLOSE_GAP / 2;
const CLOSE: readonly Pose[] = ['tendang', 'baca', 'main-game'];
/** Benda besar di kanan. Pemainnya bergeser ke kiri supaya keduanya terlihat utuh. */
const BESIDE: readonly Decor[] = ['kursi', 'kandang', 'kue', 'piring', 'buku-kusam', 'malam', 'kamar', 'burung'];

/** Benda kecil di kanan, cukup dekat untuk muat di lembar kalender. */
const NEAR: readonly Decor[] = ['susu', 'tv', 'ikan', 'air', 'mangkuk-kosong'];
/** Di panggung besar, dan di foto berdua, benda itu bergeser sejauh ini ke kanan, karena tempatnya lebih lebar. */
export function nearShift({ now, past, cast }: Scene, decor: Decor): number {
  // Tasnya di kanan orang yang sendirian, dan di tengah kalau mereka berdua.
  if (decor === 'tas-gantung') return cast.length > 1 ? -84 : 0;
  return (now || (past && cast.length > 1)) && NEAR.includes(decor) ? 46 : 0;
}
const hasNear = (decor: readonly Decor[]) => decor.some((d) => NEAR.includes(d));

/** Gambar di satu lembar kalender, dalam satuan tiga lembar berjajar. */
export const PANEL = { width: 154, height: 245 } as const;
/** Lebar panggung yang terlihat di satu lembar. */
export const panelWidth = ({ cast, decor = [] }: Scene) => (cast.length > 1 || hasNear(decor) || cast[0].pose === 'jalan' ? 242 : 188);

/** Dua orang dengan balon di antara kepala mereka. */
const BUBBLE_GAP = 176;

/** Kotak balon di koordinat adegan: (x, y) = tengahnya. */
export function bubbleBox({ cast, bubble }: Scene): { x: number; y: number; w: number; h: number } {
  const above = (h: number) => -Math.max(...cast.map(({ who }) => height(who))) - h / 2 - 8;
  // Wajah, benda, dan tanda tanya berjajar di atas kepala keduanya.
  if (bubble?.who) return { x: 0, y: above(88), w: 112 + 76 * bubble.who.length, h: 88 };
  // Sendirian: besar, di samping orangnya. Berdua: di antara dua kepala. Bertiga: tidak ada celah, jadi di atas mereka.
  if (cast.length === 1) return { x: 70, y: -148, w: 112, h: 108 };
  if (cast.length === 2) return bubble?.kind === 'tanya' ? { x: 0, y: -170, w: 72, h: 108 } : { x: 0, y: -180, w: 88, h: 92 };
  return { x: 40, y: -Math.max(...cast.map(({ who }) => height(who))) - 54, w: 124, h: 84 };
}

/** Letak mendatar tiap pemain. Dihitung dari adegannya, bukan keadaannya, jadi pemain tidak bergeser. */
export function placeCast({ cast, decor = [], now, past, bubble }: Scene): number[] {
  const spread = (gap: number, middle: number) => cast.map((_, i) => middle + (i - (cast.length - 1) / 2) * gap);
  if (bubble) return cast.length === 1 ? spread(0, -66) : spread(cast.length === 2 ? BUBBLE_GAP : CLOSE_GAP, 0);
  const together = (pose: Pose) => cast.length === 2 && cast.every((item) => item.pose === pose);
  const halves = cast.map(({ who }) => sizeOf(who).shoulder + armOf(sizeOf(who)) * HOLD[0]);
  const gap = together('gandeng') ? halves[0] + halves[1] - 4 : together('lompat') ? JUMP_GAP : together('jalan') ? WALK_GAP : cast[0].pose === 'lihat' ? LOOK_GAP : (now || past) && hasNear(decor) ? 96 : !now && CLOSE.some(together) ? CLOSE_GAP : GAP;
  const middle = cast.length === 1 && decor.some((d) => BESIDE.includes(d)) ? -66 : decor.includes('panci') ? -50 : hasNear(decor) || cast[0].pose === 'jalan' ? -50 : cast.length === 1 && cast[0].pose === 'tendang' ? -20 : 0;
  return spread(gap, middle);
}

/** Letak semua yang tampil. Yang datang di luar daftar pemain (`orang-lain`) berdiri di kanan. */
export function placeItems(scene: Scene, count: number): number[] {
  const spots = placeCast(scene);
  return Array.from({ length: count }, (_, i) => spots[i] ?? spots[spots.length - 1] + GAP * 0.67);
}
