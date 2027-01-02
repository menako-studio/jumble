// Mesin kertas potong: bidang bersudut tajam dengan sisi sedikit melengkung, paling banyak dua nada.
// Cahaya selalu dari kiri, jadi nada tua ada di kanan. Tidak ada garis tepi, gradien, atau bayangan.

export type Point = readonly [number, number];
/** [nada muda, nada tua] */
export type Tones = readonly [string, string];

/** Bidang pandang adegan. Telapak kaki ada di y = 0; gambar tempat meluber ke luar bidang ini. */
export const FRAME = { width: 340, top: -268, bottom: 28 } as const;

/** Pemain yang belum dipanggil kata. Sama dengan token `siluet` di tailwind.config.js. */
export const SILHOUETTE = '#2B6480';
export const INK = '#1A171F';
export const MOUTH = '#5B1E22';
export const SKIN = {
  terang: ['#CB9266', '#B0774D'],
  sedang: ['#B37B51', '#976240'],
  tua: ['#99643F', '#7D4E30'],
} as const satisfies Record<string, Tones>;
export const CLOTH = {
  putih: ['#FFFFFF', '#D5DEEC'],
  merah: ['#C9303E', '#A3232F'],
  kunyit: ['#F2B233', '#D8951C'],
  nila: ['#22346B', '#182650'],
  biru: ['#3E5AA6', '#31498C'],
  daun: ['#2F7D5B', '#22624A'],
} as const satisfies Record<string, Tones>;
export const HAIR: Tones = ['#2D2834', INK];

const round = (v: number) => Math.round(v * 10) / 10;

/** Jalur SVG sebuah guntingan. `bulge`: seberapa jauh tiap sisi melengkung ke luar. */
export function cut(points: readonly Point[], bulge = 0.035): string {
  const next = (i: number) => points[(i + 1) % points.length];
  const area = points.reduce((sum, [x, y], i) => sum + x * next(i)[1] - next(i)[0] * y, 0);
  const b = area > 0 ? bulge : -bulge;
  const sides = points.map(([x, y], i) => {
    const [u, v] = next(i);
    return `Q${round((x + u) / 2 + (v - y) * b)},${round((y + v) / 2 - (u - x) * b)} ${round(u)},${round(v)}`;
  });
  return `M${round(points[0][0])},${round(points[0][1])}${sides.join('')}Z`;
}

/** Selubung cembung: rok selalu menutup kedua kaki. */
export function hull(points: readonly Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const side = (list: Point[]) => {
    const kept: Point[] = [];
    for (const c of list) {
      while (kept.length > 1) {
        const [a, b] = kept.slice(-2);
        if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) break;
        kept.pop();
      }
      kept.push(c);
    }
    return kept.slice(0, -1);
  };
  return [...side(sorted), ...side(sorted.reverse())];
}

/** Satu ruas lengan atau kaki ke arah bawah. Ujungnya melewati sendi, jadi tidak ada celah saat menekuk. */
export function segment(length: number, from: number, to: number): Point[] {
  return [
    [-from / 2, from * 0.1], [-from / 2.5, -from * 0.32], [-from / 7, -from / 2],
    [from / 7, -from / 2], [from / 2.5, -from * 0.32], [from / 2, from * 0.1],
    [to / 2, length], [to / 3.4, length + to / 2], [-to / 3.4, length + to / 2], [-to / 2, length],
  ];
}

export interface Limb {
  start: Point;
  joint: Point;
  end: Point;
  /** Putaran ruas atas dan bawah, dalam derajat. 0 berarti lurus ke bawah. */
  upper: number;
  lower: number;
}

/** Dua ruas menuju satu titik. Titik yang terlalu jauh ditarik ke jangkauan, jadi sendi tidak pernah putus. */
export function bend([x, y]: Point, [u, v]: Point, a: number, b: number, side: number): Limb {
  const reach = Math.min(a + b - 0.3, Math.max(Math.abs(a - b) + 1, Math.hypot(u - x, v - y)));
  const aim = Math.atan2(v - y, u - x);
  const turn = aim + side * Math.acos((a * a + reach * reach - b * b) / (2 * a * reach));
  const joint: Point = [x + a * Math.cos(turn), y + a * Math.sin(turn)];
  const end: Point = [x + reach * Math.cos(aim), y + reach * Math.sin(aim)];
  const degrees = (r: number) => (r * 180) / Math.PI - 90;
  return {
    start: [x, y],
    joint,
    end,
    upper: degrees(turn),
    lower: degrees(Math.atan2(end[1] - joint[1], end[0] - joint[0])),
  };
}

export const lerp = (a: number, b: number, p: number) => a * (1 - p) + b * p;

/** Campuran dua warna #RRGGBB. 0 = `a`, 1 = `b`. */
export function mix(a: string, b: string, p: number): string {
  const channel = (i: number) =>
    Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), p))
      .toString(16)
      .padStart(2, '0');
  return `#${channel(1)}${channel(3)}${channel(5)}`.toUpperCase();
}

/** Ukuran benda pilihan di kampung: kucingnya kecil dan anjingnya besar, seperti di kalimatnya. */
export const REWARD_SIZE: Record<string, number> = { kucing: 0.6, anjing: 0.95 };
