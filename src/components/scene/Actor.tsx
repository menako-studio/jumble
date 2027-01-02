import { useContext } from 'react';
import type { ReactNode } from 'react';
import type { Mood, Prop, Who } from '../../content/schema.ts';
import { BALL_X, BODIES, hipHeight, onBody, shoulderAt } from './bodies.ts';
import type { Arm, Body, Held, Stance } from './bodies.ts';
import { Beat } from './beat.ts';
import { Cut, Fold } from './Cut.tsx';
import { BUN, BUN_BACK, BUN_FRINGE, FRINGE, LEFT_TAIL, RIGHT_TAIL, SCARF, SHORT_HAIR, SHORT_SCARF } from './heads.ts';
import { Football } from './Football.tsx';
import { Apple, Broom, Rubber, Snore } from './Things.tsx';
import { CLOTH, HAIR, INK, MOUTH, SKIN, bend, hull, lerp, segment } from './paper.ts';
import type { Limb, Point, Tones } from './paper.ts';

/** Mengubah warna asli menjadi warna yang tampil: penuh, siluet, atau di antaranya. */
export type Ink = (color: string) => string;

const both = (ink: Ink, [young, old]: Tones): Tones => [ink(young), ink(old)];

function At({ x = 0, y = 0, turn = 0, flip, children }: { x?: number; y?: number; turn?: number; flip?: boolean; children: ReactNode }) {
  const f = (v: number) => v.toFixed(1);
  return <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(turn)})${flip ? ' scale(-1 1)' : ''}`}>{children}</g>;
}

/* ---- Kepala. (0, 0) = leher, y negatif ke atas ---- */

// Tiap tokoh punya guntingan muka sendiri. Lipatannya menonjol ke sisi terang dan menjadi hidung.
const FACE: Record<Body['hair'], Point[]> = {
  kerudung: [[-16, -62], [12, -65], [26, -52], [30, -30], [22, -9], [6, 2], [-9, 1], [-24, -11], [-29, -32], [-27, -50]],
  pendek: [[-23, -70], [14, -73], [33, -60], [34, -26], [26, -5], [8, 2], [-13, 2], [-30, -9], [-34, -30], [-33, -58]],
  'kerudung-pendek': [[-15, -62], [12, -65], [25, -53], [27, -30], [20, -8], [7, 3], [-8, 2], [-21, -10], [-27, -32], [-25, -51]],
  sanggul: [[-18, -70], [11, -73], [28, -58], [31, -32], [22, -7], [8, 4], [-8, 4], [-23, -9], [-31, -34], [-29, -56]],
  kuncir: [[-20, -70], [12, -73], [31, -58], [36, -33], [25, -12], [7, 2], [-6, 1], [-27, -14], [-36, -35], [-32, -56]],
};
const NOSE: Point[] = [[8, -8], [7.4, -17.4], [-2, -19], [4.6, -33]];
const EYE = {
  biasa: [[-4.4, -5.8], [3.2, -7], [5, 2], [1, 7], [-4.6, 4.2]],
  senang: [[-8.4, 3.8], [-0.8, -6.6], [8.4, 3.2], [5.8, 5.8], [-0.2, -0.2], [-5.6, 6.2]],
  tidur: [[-8.4, -1.4], [-0.4, 3.6], [8.2, -1.8], [6.4, 3], [-0.2, 7.2], [-6.6, 3.2]],
  // Kelopaknya setengah turun.
  lelah: [[-8, -1.6], [8, -2], [7, 1.2], [3.6, 5.6], [-3.4, 5.6], [-7, 1.4]],
} satisfies Record<string, Point[]>;
const BROW: Point[] = [[-5.6, -1.4], [5, -2], [5.6, 1.2], [-5, 1.8]];
const SMILE = {
  biasa: [[-7, -13.4], [-0.6, -9.8], [7, -9.8], [13.6, -14], [12, -9.4], [7.4, -6.6], [-0.6, -6.4], [-5.4, -9]],
  senang: [[-9, -15.4], [3, -13.4], [16, -16], [12.4, -6], [4, -1.6], [-4.6, -5.4]],
} satisfies Record<string, Point[]>;
const BROW_TILT = { biasa: [-7, 6], senang: [-11, 11], lapar: [-20, 20], tidur: [-4, 4], sedih: [-22, 22], lelah: [-12, 12], sakit: [-18, 18], dingin: [-18, 18], cemas: [-20, 20] };
/** Ujung mulutnya turun. */
const FROWN: Point[] = [[-7, -5], [-1, -11.4], [7.4, -11.6], [14, -5.6], [11.6, -3.4], [6.6, -7.2], [-0.4, -7], [-5, -2.8]];
/** Terbuka kecil. */
const OPEN: Point[] = [[-4, -12], [3, -14.6], [10, -12.6], [11, -6], [4, -3.4], [-3, -5.6]];
const MOUTH_SHAPE = {
  ...SMILE,
  tidur: SMILE.biasa,
  sedih: FROWN,
  sakit: FROWN,
  lelah: [[-3, -11], [3, -13], [10, -11.4], [9, -4.6], [3, -2.8], [-2, -5]] satisfies Point[],
  dingin: [[-9, -14], [15, -14.6], [14.4, -4], [-8.4, -3.4]] satisfies Point[],
  lapar: OPEN,
  cemas: OPEN,
};
const DROP: Point[] = [[0, -9], [5, 0], [3.4, 5.6], [-3.4, 5.6], [-5, 0]];
const WATER = '#6FB0C6';

/** Menoleh: sisi yang dituju menyempit dan sisi lainnya melebar, jadi mata tidak keluar dari muka. */
const turned = (x: number, turn: number) => x + turn * (x * turn > 0 ? 0.4 : 1.3);


function Face({ mood, turn, ink }: { mood: Mood; turn: number; ink: Ink }) {
  const eye = mood === 'senang' || mood === 'tidur' || mood === 'lelah' ? mood : mood === 'sakit' ? 'lelah' : 'biasa';
  return (
    <>
      {[-14, 18].map((x) => (
        <At key={x} x={turned(x, turn)} y={-31}>
          <Cut at={EYE[eye]} fill={ink(INK)} bulge={eye === 'biasa' ? undefined : 0} />
        </At>
      ))}
      {[-15, 18.6].map((x, i) => (
        <At key={x} x={turned(x, turn)} y={mood === 'biasa' ? -43.8 : -45} turn={BROW_TILT[mood][i]}>
          <Cut at={BROW} fill={ink(INK)} />
        </At>
      ))}
      <At x={turn * 0.7}>
        <Cut at={MOUTH_SHAPE[mood]} fill={ink(MOUTH)} />
        {/* Gigi yang gemeletuk. */}
        {mood === 'dingin' && <Cut at={[[-7, -11.6], [-2, -8], [3, -11.6], [8, -8], [13, -11.8], [12.6, -6], [8, -9.4], [3, -5.8], [-2, -9.4], [-6.6, -5.6]]} fill={ink('#FFFFFF')} bulge={0} />}
        {/* Termometer di mulut. */}
        {mood === 'sakit' && (
          <At x={8} y={-10} turn={-26}>
            <Cut at={[[0, -2.6], [32, -3.4], [32, 3.4], [0, 2.6]]} fill={ink('#FFFFFF')} bulge={0} />
            <Cut at={[[6, -1], [24, -1.2], [24, 1.2], [6, 1]]} fill={ink(CLOTH.merah[0])} bulge={0} />
          </At>
        )}
      </At>
      {mood === 'sedih' &&
        [[-15, -14], [20, -8]].map(([x, y]) => (
          <At key={x} x={turned(x, turn)} y={y}>
            <Cut at={DROP} fill={ink(WATER)} />
          </At>
        ))}
    </>
  );
}

function Head({ body, mood, turn, ink }: { body: Body; mood: Mood; turn: number; ink: Ink }) {
  const skin = both(ink, SKIN[body.skin]);
  const hair = both(ink, HAIR);
  const nose = NOSE.map(([x, y]): Point => [x + turn * 0.7, y]);
  const face = <Fold at={FACE[body.hair]} from={1} to={5} crease={nose} fill={skin} />;
  const features = <Face mood={mood} turn={turn} ink={ink} />;
  const sweat =
    mood === 'lelah' &&
    [[46, -62], [56, -40], [-48, -52]].map(([x, y]) => (
      <At key={x} x={x} y={y} turn={x > 0 ? 24 : -24}>
        <g transform="scale(1.3)">
          <Cut at={DROP} fill={ink(WATER)} />
        </g>
      </At>
    ));

  if (body.hair === 'kerudung' || body.hair === 'kerudung-pendek') {
    const long = body.hair === 'kerudung';
    return (
      <>
        <Fold
          at={long ? SCARF : SHORT_SCARF}
          from={1}
          to={6}
          crease={[[-6, 8], [14, -6], [27, -30], [24, -54]]}
          fill={both(ink, long ? CLOTH.putih : CLOTH.kunyit)}
        />
        {face}
        {features}
        {sweat}
      </>
    );
  }
  const tails = body.hair === 'kuncir';
  const bun = body.hair === 'sanggul';
  return (
    <>
      {bun && <Fold at={BUN} from={2} to={5} crease={[[20, -86]]} fill={hair} />}
      {bun && <Cut at={BUN_BACK} fill={hair[1]} />}
      {tails && <Cut at={LEFT_TAIL} fill={hair[0]} />}
      {tails && <Cut at={RIGHT_TAIL} fill={hair[1]} />}
      <Cut at={[[-29, -42], [-38, -40], [-38, -26], [-28, -22]]} fill={skin[0]} />
      <Cut at={[[29, -42], [38, -39], [37, -25], [27, -22]]} fill={skin[1]} />
      {face}
      {tails || bun ? (
        <Fold at={tails ? FRINGE : BUN_FRINGE} from={3} to={8} fill={hair} bulge={0.02} />
      ) : (
        <Fold at={SHORT_HAIR} from={5} to={11} fill={hair} bulge={0.02} />
      )}
      {features}
      {tails && <Cut at={[[-43, -64], [-33, -68], [-30, -50], [-39, -45]]} fill={ink(CLOTH.merah[0])} />}
      {tails && <Cut at={[[33, -60], [42, -58], [42, -41], [33, -40]]} fill={ink(CLOTH.merah[1])} />}
      {/* Kompres di dahi. */}
      {mood === 'sakit' && <Fold at={[[-25, -68], [14, -72], [27, -68], [28, -50], [14, -52], [-25, -49]]} from={1} to={4} fill={[ink('#FFFFFF'), ink('#D5DEEC')]} bulge={0} />}
      {sweat}
    </>
  );
}

/** Kepala saja, untuk wajah di dalam balon. (0, 0) = leher. */
export function Portrait({ body, ink }: { body: Body; ink: Ink }) {
  return <Head body={body} mood="biasa" turn={0} ink={ink} />;
}

/* ---- Lengan dan kaki ---- */

/** (0, 0) = pergelangan, jari ke bawah, jempol di x positif. */
const HAND: Record<Arm['hand'], Point[]> = {
  santai: [[-5, -4], [5, -4], [8, 2], [9.4, 9], [6.4, 8.6], [4.8, 15], [-1, 17.4], [-6.4, 12], [-6.8, 3]],
  buka: [[-5, -4], [5, -4], [9.4, -0.6], [14.6, 0.4], [16, 5.4], [9.4, 9.4], [8.8, 18.4], [4.2, 21.4], [2, 17], [-1, 22.2], [-6.4, 19.6], [-8.4, 11], [-7.4, 3]],
  genggam: [[-5, -4], [5, -4], [9, 2], [8.4, 10], [1, 14], [-6.6, 11.4], [-7.6, 3]],
  tunjuk: [[-5, -4], [5, -4], [9.4, 3], [7.6, 11], [2.4, 11.6], [1.6, 27], [-4.4, 27], [-7.4, 10], [-7.4, 2]],
};

interface ArmProps {
  body: Body;
  stance: Stance;
  side: -1 | 1;
  ink: Ink;
  part: 'atas' | 'bawah';
  chalk?: boolean;
}

/** Lengan atas dan bawah digambar terpisah: pangkalnya selalu di belakang kepala dan kerudung. */
function ArmCut({ body, stance, side, ink, part, chalk }: ArmProps) {
  const { size } = body;
  const arm = side < 0 ? stance.left : stance.right;
  const limb = bend(shoulderAt(size, stance.lean, side), arm.at, size.upperArm, size.forearm, -side);
  // Nada lengan berlawanan dengan nada badan di bawahnya, supaya lengan putih terpisah dari baju putih.
  const sleeve = ink(CLOTH[body.shirt][side < 0 ? 1 : 0]);
  const skin = ink(SKIN[body.skin][side < 0 ? 0 : 1]);
  const long = body.sleeves === 'panjang';
  if (part === 'bawah') {
    return (
      <At x={limb.joint[0]} y={limb.joint[1]} turn={limb.lower}>
        <At y={size.forearm} turn={arm.palm} flip={arm.thumb * -side < 0}>
          {chalk && <Cut at={[[-3, 4], [4, 4], [4, 27], [-3, 27]]} fill={ink('#FFFFFF')} bulge={0} />}
          <Cut at={HAND[arm.hand]} fill={skin} />
        </At>
        <Cut at={segment(size.forearm * (long ? 0.86 : 1), long ? 15 : 11, long ? 13 : 9)} fill={long ? sleeve : skin} bulge={0.01} />
      </At>
    );
  }
  return (
    <At x={limb.start[0]} y={limb.start[1]} turn={limb.upper}>
      <Cut at={segment(size.upperArm, long ? 16 : 12, long ? 15 : 11)} fill={long ? sleeve : skin} bulge={0.01} />
      {!long && (
        <Cut at={[[-9, -6], [2, -10], [9, -5], [11, size.upperArm * 0.62], [-11, size.upperArm * 0.7]]} fill={sleeve} />
      )}
    </At>
  );
}

const SHOE: Point[] = [[-9, -4], [9, -5], [11, 0], [19, 3], [21, 9], [-10, 9]];

function Leg({ body, limb, toe, side, shoes, walk, ink }: { body: Body; limb: Limb; toe: number; side: 0 | 1; shoes: boolean; walk: boolean; ink: Ink }) {
  const { thigh, shin } = body.size;
  const trousers = body.bottom.kind === 'celana-panjang';
  const skin = ink(trousers ? CLOTH[body.bottom.color][side] : SKIN[body.skin][side]);
  return (
    <At x={limb.start[0]} y={limb.start[1]} turn={limb.upper}>
      <At y={thigh} turn={limb.lower - limb.upper}>
        <Cut at={trousers ? segment(shin, 17, 16) : segment(shin, 13, 11)} fill={skin} bulge={0.01} />
        {body.size.head === 1 && (
          <Cut at={[[-7, shin * 0.55], [7, shin * 0.5], [6.5, shin + 3], [-6.5, shin + 3]]} fill={ink(CLOTH.putih[side])} />
        )}
        <At y={shin} turn={toe - limb.lower} flip={side === 0 && !walk}>
          <Cut at={SHOE} fill={ink(shoes ? INK : CLOTH.putih[side])} bulge={0.03} />
        </At>
      </At>
      <Cut at={trousers ? segment(thigh, 20, 17) : segment(thigh, 15, 13)} fill={skin} bulge={0.01} />
      {body.bottom.kind === 'celana' && (
        <Cut at={[[-12, -6], [12, -6], [15, thigh * 0.84], [-14, thigh * 0.92]]} fill={ink(CLOTH[body.bottom.color][side])} />
      )}
    </At>
  );
}

interface SkirtProps {
  body: Body;
  legs: readonly [Limb, Limb];
  lean: number;
  hem: number;
  flare: number;
  fill: Tones;
}

/** Rok dan jas: selubung di sekitar pinggang, lutut, dan kelim, jadi paha tidak pernah menembus kain. */
function Skirt({ body, legs, lean, hem, flare, fill }: SkirtProps) {
  const wide = body.coat ? 26 : 23;
  const at = (x: number, y: number) => onBody(body.size, lean, [x, y]);
  const hemOf = ({ joint, end }: Limb): Point[] => {
    const x = joint[0] + (end[0] - joint[0]) * hem;
    const y = joint[1] + (end[1] - joint[1]) * hem;
    return [[x - flare, y], [x + flare, y]];
  };
  const [left, right] = legs.map(hemOf);
  const knees = legs.flatMap(({ joint: [x, y] }): Point[] => [[x - 9, y], [x + 9, y]]);
  const middle: Point = [right[0][0] * 0.4 + right[1][0] * 0.6, right[1][1]];
  return (
    <>
      <Cut at={hull([at(-wide, -8), at(wide, -8), at(-wide - 2, 7), at(wide + 2, 7), ...knees, ...left, ...right])} fill={fill[0]} bulge={0} />
      <Cut at={hull([at(8, -8), at(wide, -8), at(wide + 2, 7), knees[3], middle, right[1]])} fill={fill[1]} bulge={0} />
    </>
  );
}

/** Potongan kunyit di baju batik Bu guru. */
const BATIK: Point[] = [[-18, -34], [-8, -43], [2, -52], [-17, -15], [-7, -24], [3, -33], [13, -42], [4, -13], [14, -22]];

/** Stetoskop: dua selang dari leher bertemu, lalu satu selang turun ke kepalanya. Selang boleh berupa pita. */
function Stethoscope({ top, ink }: { top: number; ink: Ink }) {
  const tube = { fill: 'none', stroke: ink(INK), strokeWidth: 4.5, strokeLinejoin: 'bevel' } as const;
  return (
    <>
      <path d={`M-16,${top + 4}L-13,${top + 27}L-2,${top + 35}L10,${top + 27}L14,${top + 4}`} {...tube} />
      <path d={`M-2,${top + 34}L-3,${top + 44}L-13,${top + 53}`} {...tube} />
      <Cut at={[[-22, top + 48], [-12, top + 45], [-4, top + 53], [-7, top + 64], [-18, top + 66], [-25, top + 58]]} fill={ink(INK)} />
      <Cut at={[[-18, top + 52], [-12, top + 50], [-8, top + 55], [-10, top + 61], [-17, top + 62], [-21, top + 57]]} fill={ink('#A8DCEB')} />
    </>
  );
}

/** Kaki bersila di lantai. (0, 0) = lantai di bawah badannya. */
function CrossedLegs({ body, ink }: { body: Body; ink: Ink }) {
  const k = body.size.thigh / 33;
  const skin = both(ink, SKIN[body.skin]);
  const sock = both(ink, CLOTH.putih);
  const wide = (points: Point[]) => points.map(([x, y]): Point => [x * k, y]);
  return (
    <>
      <Cut at={wide([[48, -15], [44, -2], [4, 6], [-14, 6], [-14, -4], [4, -7]])} fill={skin[1]} />
      <Cut at={wide([[-2, -6], [-14, -6], [-25, -1], [-26, 7], [-4, 8]])} fill={sock[1]} />
      <Cut at={wide([[-48, -15], [-44, -2], [-4, 7], [14, 7], [14, -4], [-4, -7]])} fill={skin[0]} />
      <Cut at={wide([[2, -6], [14, -6], [25, -1], [26, 7], [4, 8]])} fill={sock[0]} />
      <Fold
        at={wide([[-22, -26], [22, -26], [50, -17], [48, -4], [20, -7], [0, -9], [-20, -7], [-48, -4], [-50, -17]])}
        from={1}
        to={5}
        fill={both(ink, CLOTH[body.bottom.color])}
      />
    </>
  );
}

/** Satu halaman yang dibalik dari kanan ke kiri, satu kali tiap dua langkah. */
function Leaf({ beat, ink }: { beat: number; ink: Ink }) {
  const turn = Math.PI * Math.min(1, (beat % 2) / 1.2);
  const [x, y] = [33 * Math.cos(turn), -25 - 20 * Math.sin(turn)];
  return <Cut at={[[0, -20], [x, y], [x, y + 39], [0, 19]]} fill={ink('#F7E0B5')} bulge={0} />;
}

/** Selimut di depan badan yang berbaring. `breath`: naiknya dada. (0, 0) = lantai di kaki kasur. */
function Blanket({ breath, ink }: { breath: number; ink: Ink }) {
  const top = -102 - breath;
  return (
    <>
      <Fold at={[[-56, top + 4], [0, top - 5], [56, top + 4], [72, -40], [76, 2], [-76, 2], [-72, -40]]} from={1} to={4} crease={[[22, -44]]} fill={both(ink, CLOTH.daun)} bulge={0.02} />
      <Cut at={[[-57, top + 2], [0, top - 7], [57, top + 2], [61, top + 20], [0, top + 12], [-61, top + 20]]} fill={ink('#FFFFFF')} bulge={0} />
    </>
  );
}

/** Sampul buku Senin, Selasa, dan Rabu. */
const COVERS = [CLOTH.daun, CLOTH.merah, CLOTH.kunyit];

/** Benda yang muncul bersama posenya, tegak walau tangannya miring. */
function HeldThing({ holds, stance: { left, right, turn, thing }, day, ballX, ink }: { holds: Held; stance: Stance; day: number; ballX: number; ink: Ink }) {
  const beat = useContext(Beat);
  const middle: Point = [(left.at[0] + right.at[0]) / 2, (left.at[1] + right.at[1]) / 2];
  const cover = both(ink, COVERS[day % COVERS.length]);
  switch (holds) {
    case 'bola':
      return (
        <At x={(turn < 0 ? -ballX : ballX) + thing[0]} y={-40 + thing[1]}>
          <Football ink={ink} />
        </At>
      );
    case 'karet': {
      const hand = right.at[1] + 24;
      return (
        <At x={right.at[0] + 4} y={lerp(hand, -21, thing[1])}>
          <Rubber ink={ink} />
        </At>
      );
    }
    case 'mangkuk':
      return (
        <>
          <At x={left.at[0] - 4} y={left.at[1] - 6}>
            <Cut at={[[-25, -9], [-15, -24], [3, -30], [18, -22], [26, -9]]} fill={ink(CLOTH.kunyit[0])} />
            <Cut at={[[-10, -21], [-3, -23], [-2, -16], [-9, -14]]} fill={ink(CLOTH.daun[0])} bulge={0} />
            <Cut at={[[7, -19], [14, -18], [12, -12], [6, -13]]} fill={ink(CLOTH.daun[0])} bulge={0} />
            <Cut at={[[-28, -12], [28, -13], [18, 9], [8, 14], [-8, 14], [-19, 9]]} fill={ink(CLOTH.biru[0])} bulge={0} />
            <Cut at={[[8, -13], [28, -13], [18, 9], [8, 14], [2, 14]]} fill={ink(CLOTH.biru[1])} bulge={0} />
          </At>
          <At x={right.at[0]} y={right.at[1]} turn={-38}>
            <Cut at={[[-2, -18], [3, -18], [4, 12], [-3, 12]]} fill={ink(CLOTH.nila[0])} bulge={0} />
            <Cut at={[[-7, -28], [0, -33], [7, -28], [5, -18], [-5, -18]]} fill={ink(CLOTH.nila[0])} />
          </At>
        </>
      );
    case 'sendok':
      return (
        <At x={right.at[0]} y={right.at[1]} turn={-38}>
          <Cut at={[[-4, -14], [4, -14], [4, 44], [-4, 44]]} fill={ink(CLOTH.nila[0])} bulge={0} />
        </At>
      );
    case 'sarung':
      return (
        <At x={middle[0]} y={middle[1]}>
          <Fold at={[[-32, -30], [-12, -27], [0, -6], [12, -27], [32, -30], [48, 4], [53, 60], [0, 66], [-53, 60], [-48, 4]]} from={3} to={7} crease={[[2, 20]]} fill={both(ink, CLOTH.biru)} bulge={0.02} />
          {[12, 40].map((y) => (
            <Cut key={y} at={[[-49 - y * 0.06, y], [0, y + 4], [49 + y * 0.06, y], [49 + y * 0.07, y + 6], [0, y + 10], [-49 - y * 0.07, y + 6]]} fill={ink(CLOTH.kunyit[0])} bulge={0} />
          ))}
          {[-28, 28].map((x) => (
            <Cut key={x} at={[[x - 3, -28], [x + 3, -28], [x * 1.25 + 3, 62], [x * 1.25 - 3, 62]]} fill={ink(CLOTH.kunyit[0])} bulge={0} />
          ))}
        </At>
      );
    case 'sapu': {
      // Gagangnya lewat kedua tangan, dan ujungnya di lantai.
      const [x, y] = [right.at[0] - left.at[0], right.at[1] - left.at[1]];
      return (
        <At x={left.at[0]} y={left.at[1]} turn={(-Math.atan2(x, y) * 180) / Math.PI}>
          <Broom from={-20} to={(Math.hypot(x, y) * -left.at[1]) / y} ink={ink} />
        </At>
      );
    }
    case 'apel':
      return (
        <At x={right.at[0] - 3} y={right.at[1] - 15}>
          <Apple bitten ink={ink} />
        </At>
      );
    case 'air':
    case 'gelas':
      return (
        <At x={right.at[0]} y={right.at[1]} turn={-8}>
          <Cut at={[[-15, -46], [14, -47], [10, 5], [-10, 5]]} fill={ink('#6FB0C6')} bulge={0} />
          <Cut at={[[-11, -36], [10, -37], [7, 2], [-7, 2]]} fill={ink(holds === 'air' ? '#CDEBF3' : '#FFFFFF')} bulge={0} />
        </At>
      );
    case 'buku':
      return (
        <At x={middle[0]} y={middle[1] - 6}>
          <Cut at={[[-33, -25], [-2, -20], [2, -20], [33, -25], [33, 14], [0, 19], [-33, 14]]} fill={ink('#FFFFFF')} bulge={0} />
          {beat % 2 > 0 && <Leaf beat={beat} ink={ink} />}
          <Cut at={[[-35, -20], [-1, -15], [-1, 23], [-35, 18]]} fill={cover[0]} bulge={0} />
          <Cut at={[[1, -15], [35, -20], [35, 18], [1, 23]]} fill={cover[1]} bulge={0} />
          <Cut at={[[9, -6], [26, -8.5], [26, 2], [9, 4.5]]} fill={ink('#FFFFFF')} bulge={0} />
        </At>
      );
    case 'game':
      return (
        <At x={middle[0]} y={middle[1]}>
          <g transform="scale(1.2)">
            <Cut at={[[-20, -13], [20, -13], [28, 2], [25, 15], [15, 13], [9, 5], [-9, 5], [-15, 13], [-25, 15], [-28, 2]]} fill={ink(CLOTH.daun[0])} />
            <Cut at={[[-16, -9], [-11, -9], [-11, -6], [-8, -6], [-8, -1], [-11, -1], [-11, 2], [-16, 2], [-16, -1], [-19, -1], [-19, -6], [-16, -6]]} fill={ink('#FFFFFF')} bulge={0} />
            <Cut at={[[8, -5], [12, -9], [16, -5], [12, -1]]} fill={ink(CLOTH.kunyit[0])} />
            <Cut at={[[15, 0], [18, -3], [21, 0], [18, 3]]} fill={ink(CLOTH.merah[0])} />
          </g>
        </At>
      );
  }
}

interface ActorProps {
  who: Who;
  stance: Stance;
  mood: Mood;
  prop?: Prop;
  /** Di dalam rumah anak hanya memakai kaus kaki. */
  shoes: boolean;
  /** Hari ke berapa di kalender: bukunya berganti tiap hari. */
  day?: number;
  /** Jarak bola dari penendangnya. */
  ballX?: number;
  ink: Ink;
}

/** Satu orang. (0, 0) = tanah di antara kedua telapak kakinya. */
export function Actor({ who, stance, mood, prop, shoes, day = 0, ballX = BALL_X, ink }: ActorProps) {
  const body = BODIES[who];
  if (!body) return null;
  const { size } = body;
  const { lean } = stance;
  const legLength = size.thigh + size.shin;
  const leg = (side: 0 | 1): Limb => {
    const s = side ? 1 : -1;
    const { x, y } = stance.feet[side];
    const foot: Point = [x * legLength, -y * legLength - size.ankle];
    return bend([s * size.hip, -hipHeight(size)], foot, size.thigh, size.shin, -s);
  };
  const legs = [leg(0), leg(1)] as const;
  const shirt = both(ink, CLOTH[body.shirt]);
  const neck = onBody(size, lean, [0, -size.torso]);
  const top = -size.torso;
  const wide = size.shoulder + 3;
  const arm = (side: -1 | 1, part: ArmProps['part']) => <ArmCut body={body} stance={stance} side={side} ink={ink} part={part} chalk={prop === 'kapur' && side > 0} />;

  const legged = !stance.sit && !stance.lie;
  const held = stance.holds && <HeldThing holds={stance.holds} stance={stance} day={day} ballX={ballX} ink={ink} />;

  return (
    <At y={-stance.lift}>
      {prop === 'tas' && (
        <At y={-hipHeight(size)} turn={lean}>
          <Fold at={[[-38, top + 2], [34, top], [50, top + 13], [53, -4], [44, 7], [-46, 7], [-54, -4], [-51, top + 14]]} from={1} to={4} crease={[[24, -20]]} fill={both(ink, CLOTH.daun)} />
        </At>
      )}
      {legged && <Leg body={body} limb={legs[1]} toe={stance.feet[1].toe} side={1} shoes={shoes} walk={stance.walk} ink={ink} />}
      {legged && <Leg body={body} limb={legs[0]} toe={stance.feet[0].toe} side={0} shoes={shoes} walk={stance.walk} ink={ink} />}
      {stance.sit ? (
        <At y={stance.lift}>
          <CrossedLegs body={body} ink={ink} />
        </At>
      ) : stance.lie ? null : body.bottom.kind === 'rok' ? (
        <Skirt body={body} legs={legs} lean={lean} hem={body.bottom.hem} flare={body.bottom.hem > 0.3 ? 17 : 20} fill={both(ink, CLOTH[body.bottom.color])} />
      ) : (
        <At y={-hipHeight(size)} turn={lean}>
          <Fold at={[[-23, -10], [8, -10], [23, -10], [24, 8], [3, 10], [-24, 8]]} from={1} to={4} fill={both(ink, CLOTH[body.bottom.color])} />
        </At>
      )}
      {body.coat && <Skirt body={body} legs={legs} lean={lean} hem={0.16} flare={21} fill={shirt} />}
      {body.coat && (
        <At y={-hipHeight(size)} turn={lean}>
          <Cut at={[[0, -4], [5, -4], [13, size.thigh + 9], [-7, size.thigh + 9]]} fill={ink(CLOTH.nila[1])} bulge={0} />
        </At>
      )}
      <At x={neck[0]} y={neck[1]} turn={lean}>
        <Cut at={[[-9, -8], [9, -8], [10, 5], [0, 10], [-9, 5]]} fill={ink(SKIN[body.skin][1])} />
      </At>
      <At y={-hipHeight(size)} turn={lean}>
        <Fold
          at={[[-11, top - 1], [9, top - 2], [wide, top + 7], [25, -4], [6, -2], [-25, -5], [-wide - 1, top + 8]]}
          from={1}
          to={4}
          crease={[[10, top * 0.5]]}
          fill={shirt}
        />
        {body.tie && (
          <Cut
            at={[[-5, top], [5, top - 1], [4, top + 8], [8, top + 32], [1, top + 40], [-6, top + 31], [-3, top + 8]]}
            fill={ink(CLOTH.merah[0])}
          />
        )}
        {body.batik &&
          BATIK.map(([x, y]) => (
            <At key={`${x} ${y}`} x={x} y={y} turn={48}>
              <Cut at={[[-2.6, -5.6], [2.6, -3.6], [3, 5.6], [-2.6, 3.6]]} fill={ink(CLOTH.kunyit[x > 8 ? 1 : 0])} />
            </At>
          ))}
        {body.coat && <Cut at={[[-10, top], [10, top], [2, -16]]} fill={ink('#7FC3D8')} />}
        {prop === 'tas' &&
          [-1, 1].map((s, i) => (
            <Cut
              key={s}
              at={[[s * 13, top + 2], [s * 21, top + 2], [s * 20, -25], [s * 30, -14], [s * 30, -5], [s * 13, -19]]}
              fill={ink(CLOTH.daun[i])}
              bulge={0}
            />
          ))}
      </At>
      {!stance.left.front && arm(-1, 'bawah')}
      {arm(-1, 'atas')}
      {!stance.right.front && arm(1, 'bawah')}
      {arm(1, 'atas')}
      <At x={neck[0]} y={neck[1] - 2} turn={lean * 0.4 + stance.head}>
        <g transform={`scale(${size.head})`}>
          <Head body={body} mood={mood} turn={stance.turn} ink={ink} />
        </g>
      </At>
      {prop === 'stetoskop' && (
        <At y={-hipHeight(size)} turn={lean}>
          <Stethoscope top={top} ink={ink} />
        </At>
      )}
      {stance.holds !== 'game' && held}
      {stance.left.front && arm(-1, 'bawah')}
      {stance.right.front && arm(1, 'bawah')}
      {stance.holds === 'game' && held}
      {/* Menggigil. */}
      {mood === 'dingin' &&
        [-1, 1].map((s) => (
          <At key={s} x={s * 68} y={-96}>
            <Cut at={[[-3, -30], [5, -16], [-3, -2], [5, 12], [-3, 26], [-9, 26], [-1, 12], [-9, -2], [-1, -16], [-9, -30]]} fill={ink(CLOTH.nila[0])} bulge={0} />
          </At>
        ))}
      {stance.lie && (
        <At y={stance.lift}>
          <Blanket breath={stance.lift + 32} ink={ink} />
          {mood === 'tidur' && (
            <At x={112} y={-176}>
              <Snore />
            </At>
          )}
        </At>
      )}
    </At>
  );
}
