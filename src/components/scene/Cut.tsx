import { cut } from './paper.ts';
import type { Point, Tones } from './paper.ts';

interface CutProps {
  at: readonly Point[];
  fill: string;
  bulge?: number;
}

/** Satu guntingan kertas. */
export function Cut({ at, fill, bulge }: CutProps) {
  return <path d={cut(at, bulge)} fill={fill} />;
}

interface FoldProps {
  at: readonly Point[];
  /** Sudut pertama dan terakhir yang masuk sisi tua. */
  from: number;
  to: number;
  /** Garis lipatan, dari sudut `to` kembali ke `from`. */
  crease?: readonly Point[];
  fill: Tones;
  bulge?: number;
}

/** Satu guntingan yang dilipat: sisi kanannya bernada tua. */
export function Fold({ at, from, to, crease = [], fill, bulge }: FoldProps) {
  return (
    <>
      <Cut at={at} fill={fill[0]} bulge={bulge} />
      <Cut at={[...at.slice(from, to + 1), ...crease]} fill={fill[1]} bulge={bulge} />
    </>
  );
}

/** Batang lurus dari `a` ke `b`. */
export function Rod({ a, b, w = 7, fill }: { a: Point; b: Point; w?: number; fill: string }) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [x, y] = [((a[1] - b[1]) / long) * (w / 2), ((b[0] - a[0]) / long) * (w / 2)];
  return <Cut at={[[a[0] + x, a[1] + y], [b[0] + x, b[1] + y], [b[0] - x, b[1] - y], [a[0] - x, a[1] - y]]} fill={fill} bulge={0} />;
}
