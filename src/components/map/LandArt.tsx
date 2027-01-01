import type { CSSProperties, ReactNode } from 'react';
import { Actor } from '../scene/Actor.tsx';
import { stanceOf } from '../scene/bodies.ts';
import { Cut } from '../scene/Cut.tsx';
import { CLOTH, FRAME } from '../scene/paper.ts';
import type { Point } from '../scene/paper.ts';
import { House, PlaceArt, SchoolHouse } from '../scene/Places.tsx';
import type { LandLook } from './landLook.ts';

const EDGE = 1600;
const WOOD = ['#8A5230', '#6E3F22'] as const;
/** Bagian dalam yang gelap. Hilang di siluet, supaya bentuk luarnya yang terbaca. */
const INSIDE = 'dalam';
/** Satu warna. Jendela dan pintu berlubang, supaya rumah tetap terbaca sebagai rumah. */
const SHADOW = '[&_.dalam]:hidden [&_path]:fill-siluet [&_[fill="#8FC3D4"]]:fill-[var(--langit)]';

/** Batang lurus dari `a` ke `b`. */
function Rod({ a, b, w = 7, fill }: { a: Point; b: Point; w?: number; fill: string }) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [x, y] = [((a[1] - b[1]) / long) * (w / 2), ((b[0] - a[0]) / long) * (w / 2)];
  return <Cut at={[[a[0] + x, a[1] + y], [b[0] + x, b[1] + y], [b[0] - x, b[1] - y], [a[0] - x, a[1] - y]]} fill={fill} bulge={0} />;
}

/** Warung di tepi jalan, dilihat dari luar. */
function StallFront() {
  return (
    <>
      <g className={INSIDE}>
        <Cut at={[[-84, -150], [84, -150], [84, -60], [-84, -60]]} fill="#5A3A26" bulge={0} />
      </g>
      {['#F2B233', '#8FD3A6', '#C9303E'].map((fill, i) => (
        <g key={fill} transform={`translate(${i * 40 - 40} -66)`}>
          <Cut at={[[-14, -38], [14, -38], [15, 0], [-15, 0]]} fill={fill} bulge={0} />
          <Cut at={[[-15, -46], [15, -46], [14, -37], [-14, -37]]} fill="#FFFFFF" bulge={0} />
        </g>
      ))}
      <Rod a={[-88, -160]} b={[-88, 0]} w={10} fill={WOOD[0]} />
      <Rod a={[88, -160]} b={[88, 0]} w={10} fill={WOOD[1]} />
      <Cut at={[[-96, -66], [60, -66], [60, 0], [-96, 0]]} fill={WOOD[0]} bulge={0} />
      <Cut at={[[60, -66], [96, -66], [96, 0], [60, 0]]} fill={WOOD[1]} bulge={0} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const [top, low] = [-90 + i * 30, -114 + i * 38];
        return (
          <Cut key={i} at={[[top, -186], [top + 30, -186], [low + 38, -142], [low + 29, -128], [low + 9, -128], [low, -142]]} fill={i % 2 ? '#F7FBF4' : CLOTH.daun[0]} bulge={0} />
        );
      })}
    </>
  );
}

function SchoolYard() {
  return (
    <>
      <SchoolHouse />
      <g transform="translate(-196 0)">
        <Rod a={[-66, -184]} b={[-66, 0]} w={7} fill="#F7FBF4" />
        <Cut at={[[-62, -182], [2, -178], [0, -158], [-62, -160]]} fill={CLOTH.merah[0]} bulge={0} />
        <Cut at={[[-62, -160], [0, -158], [-2, -138], [-62, -139]]} fill="#FFFFFF" bulge={0} />
      </g>
    </>
  );
}

/** Roda: cincin bersudut. */
function Wheel({ x }: { x: number }) {
  const ring = (r: number) =>
    `M${Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      return `${(x + r * Math.cos(a)).toFixed(1)},${(-46 + r * Math.sin(a)).toFixed(1)}`;
    }).join('L')}Z`;
  return <path fillRule="evenodd" d={ring(46) + ring(37)} fill={CLOTH.nila[0]} />;
}

function Bicycle() {
  const red = CLOTH.merah;
  return (
    <>
      <Wheel x={-74} />
      <Wheel x={74} />
      <Rod a={[-74, -46]} b={[-4, -46]} fill={red[1]} />
      <Rod a={[-74, -46]} b={[-30, -106]} fill={red[0]} />
      <Rod a={[-4, -46]} b={[-36, -122]} fill={red[0]} />
      <Rod a={[-32, -106]} b={[50, -112]} fill={red[0]} />
      <Rod a={[-4, -46]} b={[52, -106]} fill={red[1]} />
      <Rod a={[74, -46]} b={[44, -134]} fill={red[1]} />
      <Rod a={[30, -142]} b={[58, -132]} fill={CLOTH.nila[0]} />
      <Cut at={[[-58, -132], [-18, -130], [-22, -120], [-54, -120]]} fill={CLOTH.nila[0]} bulge={0} />
    </>
  );
}

/** Pohon dengan ayunan. */
function SwingTree() {
  return (
    <>
      <Cut at={[[-58, -120], [-36, -120], [-32, 0], [-66, 0]]} fill={WOOD[0]} bulge={0} />
      <Cut at={[[-44, -120], [-36, -120], [-32, 0], [-46, 0]]} fill={WOOD[1]} bulge={0} />
      <Rod a={[-46, -128]} b={[104, -136]} w={13} fill={WOOD[0]} />
      <Cut at={[[-136, -150], [-112, -212], [-40, -236], [34, -218], [56, -172], [20, -132], [-90, -118]]} fill="#5E9A4E" />
      <Cut at={[[-10, -232], [34, -218], [56, -172], [20, -132], [-30, -126], [0, -176]]} fill="#477C3C" />
      <Rod a={[58, -134]} b={[56, -36]} w={4} fill={WOOD[1]} />
      <Rod a={[94, -136]} b={[92, -36]} w={4} fill={WOOD[1]} />
      <Cut at={[[46, -40], [102, -41], [102, -30], [46, -30]]} fill={CLOTH.merah[0]} bulge={0} />
    </>
  );
}

function Hamlet() {
  return [-210, 0, 200].map((x, i) => (
    <g key={x} transform={`translate(${x} 0) scale(${[0.95, 1.25, 0.85][i]})`}>
      <House />
    </g>
  ));
}

const LANDMARK: Record<Exclude<LandLook['place'], 'halaman'>, ReactNode> = {
  warung: <StallFront />,
  sekolah: <SchoolYard />,
  rumah: (
    <g transform="scale(1.45)">
      <House />
    </g>
  ),
  sepeda: (
    <g transform="scale(1.2)">
      <Bicycle />
    </g>
  ),
  ayunan: <SwingTree />,
  desa: <Hamlet />,
};

interface LandArtProps {
  look: LandLook;
  ground: string;
  /** Siluet: lahannya belum terbuka. */
  locked?: boolean;
  /** Yang berdiri di lahan ini, dari kiri. */
  people?: readonly ('rani' | 'sifa' | 'bayu')[];
}

/** Gambar sebuah lahan. Hiasan: nama dan keadaannya selalu tertulis di bawahnya. */
export function LandArt({ look, ground, locked, people = [] }: LandArtProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`${-FRAME.width / 2} ${FRAME.top} ${FRAME.width} ${FRAME.bottom - FRAME.top}`}
      preserveAspectRatio="xMidYMax meet"
      className="absolute inset-0 h-full w-full overflow-visible"
    >
      {look.place === 'halaman' ? (
        <PlaceArt place="halaman" decor={[]} />
      ) : (
        <>
          <rect x={-EDGE} y={-EDGE} width={EDGE * 2} height={EDGE * 2} fill={look.sky} />
          <Cut at={[[-EDGE, -18], [-120, -24], [90, -19], [EDGE, -25], [EDGE, EDGE], [-EDGE, EDGE]]} fill={ground} bulge={0} />
          <g transform="translate(60 -16)" className={locked ? SHADOW : ''} style={{ '--langit': look.sky } as CSSProperties}>
            {LANDMARK[look.place]}
          </g>
        </>
      )}
      {people.map((who, i) => (
        <g key={who} transform={`translate(${i * 84 - 84} 2)`}>
          <Actor who={who} stance={stanceOf(who, i ? 'berdiri' : 'lambai', i ? 'kanan' : 'kiri')} mood="biasa" shoes ink={(color) => color} />
        </g>
      ))}
    </svg>
  );
}
