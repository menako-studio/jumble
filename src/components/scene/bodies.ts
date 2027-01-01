// Ukuran badan, pose, dan letak pemain. Modul murni; gambarnya ada di Actor.tsx.
// Pose ditulis sebagai tujuan pergelangan tangan. Siku dihitung, jadi tangan tidak pernah lepas.
import type { Decor, Mood, Place, Pose, Scene, SceneItem, Who } from '../../content/schema.ts';
import { lerp } from './paper.ts';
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
}

export interface Body {
  size: BodySize;
  skin: 'terang' | 'sedang' | 'tua';
  hair: 'kerudung' | 'pendek' | 'kuncir';
  shirt: 'putih' | 'kunyit';
  sleeves: 'panjang' | 'pendek';
  bottom: { kind: 'rok' | 'celana'; color: 'merah' | 'nila'; /** Kelim: bagian betis yang tertutup. */ hem: number };
  tie?: boolean;
}

const CHILD: BodySize = { thigh: 33, shin: 32, ankle: 9, hip: 11, torso: 58, shoulder: 24, upperArm: 30, forearm: 28 };
// Bayu lebih tinggi di semua adegan, bukan hanya di "He is tall". Kepalanya tetap seukuran anak lain.
const TALL: BodySize = { ...CHILD, thigh: 43, shin: 42, torso: 66, upperArm: 34, forearm: 32 };

export const BODIES: Partial<Record<Who, Body>> = {
  rani: { size: CHILD, skin: 'terang', hair: 'kerudung', shirt: 'putih', sleeves: 'panjang', bottom: { kind: 'rok', color: 'merah', hem: 0.66 } },
  bayu: { size: TALL, skin: 'tua', hair: 'pendek', shirt: 'putih', sleeves: 'pendek', bottom: { kind: 'celana', color: 'merah', hem: 0 }, tie: true },
  sifa: { size: CHILD, skin: 'sedang', hair: 'kuncir', shirt: 'kunyit', sleeves: 'pendek', bottom: { kind: 'rok', color: 'nila', hem: 0.1 } },
};

/** Dari leher sampai ujung rambut atau kerudung. */
const HEAD: Record<Body['hair'], number> = { kerudung: 83, pendek: 99, kuncir: 85 };

const sizeOf = (who: Who) => BODIES[who]?.size ?? CHILD;
const armOf = (size: BodySize) => size.upperArm + size.forearm;
export const hipHeight = (size: BodySize) => size.thigh + size.shin + size.ankle;

export function height(who: Who): number {
  const size = sizeOf(who);
  return hipHeight(size) + size.torso + HEAD[BODIES[who]?.hair ?? 'kuncir'];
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

export interface Stance {
  lean: number;
  head: number;
  /** Ke mana wajah menoleh: negatif ke kiri, positif ke kanan. */
  turn: number;
  left: Arm;
  right: Arm;
}

export type Side = 'kiri' | 'kanan';

interface ArmGoal extends Partial<Omit<Arm, 'at'>> {
  /** [ke luar, turun] dari bahu, dalam satuan panjang lengan. */
  out?: Point;
  /** Atau titik di badan, diukur dari tengah dada. */
  chest?: Point;
}

interface PoseGoal {
  lean?: number;
  head?: number;
  turn?: number;
  left: ArmGoal;
  right: ArmGoal;
}

const HOLD: Point = [0.64, 0.72];
const HANG: ArmGoal = { out: [0.2, 0.95] };

// `tunjuk` dan `ajak` mengarah ke pemain pertama, yang selalu ada di kiri.
const POSES: Partial<Record<Pose, (side: Side) => PoseGoal>> = {
  berdiri: () => ({ lean: 1, left: HANG, right: { out: [0.32, 0.9] } }),
  'tunjuk-diri': () => ({ left: HANG, right: { chest: [13, -2], hand: 'buka', palm: 22, front: true } }),
  // Tangan di dada berarti "-ku": my friend, my teacher, my brother.
  tunjuk: () => ({
    turn: -4,
    head: -3,
    left: { out: [0.84, 0.06], hand: 'tunjuk', palm: 24, front: true },
    right: { chest: [13, -2], hand: 'buka', palm: 22, front: true },
  }),
  lambai: () => ({ head: -3, left: { out: [0.7, -0.62], hand: 'buka', palm: 30, thumb: -1, front: true }, right: HANG }),
  // shortcut: tinggi genggaman dihitung dari ukuran sendiri, jadi hanya bertemu untuk dua pemain seukuran.
  gandeng: (side) =>
    side === 'kiri'
      ? { left: HANG, right: { out: HOLD, hand: 'genggam', palm: 30 } }
      : { left: { out: HOLD, hand: 'genggam', palm: -30 }, right: HANG },
};

const TURN = { kiri: -6, kanan: 6 } as const;

export function stanceOf(who: Who, pose: Pose, side: Side, face?: Side): Stance {
  const size = sizeOf(who);
  const goal = (POSES[pose] ?? POSES.berdiri!)(side);
  const lean = goal.lean ?? 0;
  const arm = (a: ArmGoal, s: -1 | 1): Arm => {
    const shoulder = shoulderAt(size, lean, s);
    const at: Point = a.chest
      ? onBody(size, lean, [a.chest[0], -size.torso * 0.52 + a.chest[1]])
      : [shoulder[0] + s * a.out![0] * armOf(size), shoulder[1] + a.out![1] * armOf(size)];
    return { at, palm: a.palm ?? 0, hand: a.hand ?? 'santai', thumb: a.thumb ?? 1, front: a.front ?? false };
  };
  return {
    lean,
    head: goal.head ?? 0,
    turn: goal.turn ?? (face ? TURN[face] : 0),
    left: arm(goal.left, -1),
    right: arm(goal.right, 1),
  };
}

/** Sikap di antara dua pose. Bentuk tangan berganti di tengah jalan. */
export function blend(a: Stance, b: Stance, p: number): Stance {
  const arm = (x: Arm, y: Arm): Arm => ({
    ...(p < 0.5 ? x : y),
    at: [lerp(x.at[0], y.at[0], p), lerp(x.at[1], y.at[1], p)],
    palm: lerp(x.palm, y.palm, p),
  });
  return {
    lean: lerp(a.lean, b.lean, p),
    head: lerp(a.head, b.head, p),
    turn: lerp(a.turn, b.turn, p),
    left: arm(a.left, b.left),
    right: arm(a.right, b.right),
  };
}

/** Jarak antara dua pemain yang berdiri bersebelahan. */
export const GAP = 144;

/** Letak mendatar tiap pemain. Dihitung dari adegannya, bukan keadaannya, jadi pemain tidak bergeser. */
export function placeCast({ cast, decor }: Scene): number[] {
  const holding = cast.length === 2 && cast.every((item) => item.pose === 'gandeng');
  const halves = cast.map(({ who }) => sizeOf(who).shoulder + armOf(sizeOf(who)) * HOLD[0]);
  const gap = holding ? halves[0] + halves[1] - 4 : GAP;
  const middle = decor?.includes('kursi') ? -66 : 0;
  return cast.map((_, i) => middle + (i - (cast.length - 1) / 2) * gap);
}

/** Letak semua yang tampil. Yang datang di luar daftar pemain (`orang-lain`) berdiri di kanan. */
export function placeItems(scene: Scene, count: number): number[] {
  const spots = placeCast(scene);
  return Array.from({ length: count }, (_, i) => spots[i] ?? spots[spots.length - 1] + GAP * 0.8);
}

// Yang sudah ada gambarnya. Sisanya ditambah bersama gambarnya.
const PLACES_DRAWN: readonly Place[] = ['halaman', 'rumah'];
const MOODS_DRAWN: readonly Mood[] = ['biasa', 'senang'];
const DECOR_DRAWN: readonly Decor[] = ['kursi'];
const isDrawn = ({ who }: SceneItem) => who in BODIES || who === 'kucing';

/** Bagian adegan yang belum digambar. */
export function undrawn({ place, cast, decor = [] }: Scene): string[] {
  return [
    ...(PLACES_DRAWN.includes(place) ? [] : [place]),
    ...cast.flatMap((item) => [
      ...(isDrawn(item) ? [] : [item.who]),
      ...(!item.pose || item.pose in POSES ? [] : [item.pose]),
      ...(!item.mood || MOODS_DRAWN.includes(item.mood) ? [] : [item.mood]),
      ...(item.prop ? [item.prop] : []),
    ]),
    ...decor.filter((d) => !DECOR_DRAWN.includes(d)),
  ];
}
