import type { ReactNode } from 'react';
import type { Mood, Who } from '../../content/schema.ts';
import { BODIES, hipHeight, onBody, shoulderAt } from './bodies.ts';
import type { Arm, Body, Stance } from './bodies.ts';
import { Cut, Fold } from './Cut.tsx';
import { CLOTH, HAIR, INK, MOUTH, SKIN, bend, hull, segment } from './paper.ts';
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
  kuncir: [[-20, -70], [12, -73], [31, -58], [36, -33], [25, -12], [7, 2], [-6, 1], [-27, -14], [-36, -35], [-32, -56]],
};
const NOSE: Point[] = [[8, -8], [7.4, -17.4], [-2, -19], [4.6, -33]];
const EYE = {
  biasa: [[-4.4, -5.8], [3.2, -7], [5, 2], [1, 7], [-4.6, 4.2]],
  senang: [[-8.4, 3.8], [-0.8, -6.6], [8.4, 3.2], [5.8, 5.8], [-0.2, -0.2], [-5.6, 6.2]],
} satisfies Record<string, Point[]>;
const BROW: Point[] = [[-5.6, -1.4], [5, -2], [5.6, 1.2], [-5, 1.8]];
const SMILE = {
  biasa: [[-7, -13.4], [-0.6, -9.8], [7, -9.8], [13.6, -14], [12, -9.4], [7.4, -6.6], [-0.6, -6.4], [-5.4, -9]],
  senang: [[-9, -15.4], [3, -13.4], [16, -16], [12.4, -6], [4, -1.6], [-4.6, -5.4]],
} satisfies Record<string, Point[]>;
const BROW_TILT = { biasa: [-7, 6], senang: [-11, 11] };

const SCARF: Point[] = [[-16, -78], [13, -81], [34, -64], [39, -36], [35, -10], [45, 13], [7, 41], [-46, 18], [-34, -10], [-38, -36], [-34, -62]];
const SHORT_HAIR: Point[] = [[-34, -32], [-38, -58], [-28, -77], [-9, -84], [7, -97], [11, -86], [24, -90], [28, -77], [38, -58], [35, -31], [29, -48], [20, -60], [12, -51], [3, -63], [-7, -51], [-16, -61], [-28, -47]];
const FRINGE: Point[] = [[-33, -36], [-36, -60], [-22, -79], [9, -83], [30, -72], [37, -50], [35, -34], [27, -52], [13, -66], [-8, -53], [-29, -47]];
const LEFT_TAIL: Point[] = [[-26, -58], [-38, -77], [-57, -79], [-70, -62], [-66, -38], [-58, -46], [-53, -32], [-45, -44], [-34, -46]];
const RIGHT_TAIL: Point[] = [[27, -52], [43, -66], [60, -58], [66, -36], [57, -14], [52, -26], [43, -15], [40, -32], [30, -40]];

function Face({ mood, ink }: { mood: Mood; ink: Ink }) {
  const look = mood === 'senang' ? 'senang' : 'biasa';
  const browY = look === 'senang' ? -45 : -43.8;
  return (
    <>
      {[-14, 18].map((x) => (
        <At key={x} x={x} y={-31}>
          <Cut at={EYE[look]} fill={ink(INK)} bulge={look === 'senang' ? 0 : undefined} />
        </At>
      ))}
      {[-15, 18.6].map((x, i) => (
        <At key={x} x={x} y={browY} turn={BROW_TILT[look][i]}>
          <Cut at={BROW} fill={ink(INK)} />
        </At>
      ))}
      <Cut at={SMILE[look]} fill={ink(MOUTH)} />
    </>
  );
}

function Head({ body, mood, turn, ink }: { body: Body; mood: Mood; turn: number; ink: Ink }) {
  const skin = both(ink, SKIN[body.skin]);
  const hair = both(ink, HAIR);
  const nose = NOSE.map(([x, y]): Point => [x + turn, y]);
  const face = <Fold at={FACE[body.hair]} from={1} to={5} crease={nose} fill={skin} />;
  const features = (
    <At x={turn}>
      <Face mood={mood} ink={ink} />
    </At>
  );

  if (body.hair === 'kerudung') {
    return (
      <>
        <Fold at={SCARF} from={1} to={6} crease={[[-6, 8], [14, -6], [27, -30], [24, -54]]} fill={both(ink, CLOTH.putih)} />
        {face}
        {features}
      </>
    );
  }
  const tails = body.hair === 'kuncir';
  return (
    <>
      {tails && <Cut at={LEFT_TAIL} fill={hair[0]} />}
      {tails && <Cut at={RIGHT_TAIL} fill={hair[1]} />}
      <Cut at={[[-29, -42], [-38, -40], [-38, -26], [-28, -22]]} fill={skin[0]} />
      <Cut at={[[29, -42], [38, -39], [37, -25], [27, -22]]} fill={skin[1]} />
      {face}
      {tails ? (
        <Fold at={FRINGE} from={3} to={8} fill={hair} bulge={0.02} />
      ) : (
        <Fold at={SHORT_HAIR} from={5} to={11} fill={hair} bulge={0.02} />
      )}
      {features}
      {tails && <Cut at={[[-43, -64], [-33, -68], [-30, -50], [-39, -45]]} fill={ink(CLOTH.merah[0])} />}
      {tails && <Cut at={[[33, -60], [42, -58], [42, -41], [33, -40]]} fill={ink(CLOTH.merah[1])} />}
    </>
  );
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
}

/** Lengan atas dan bawah digambar terpisah: pangkalnya selalu di belakang kepala dan kerudung. */
function ArmCut({ body, stance, side, ink, part }: ArmProps) {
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

function Leg({ body, limb, side, ink }: { body: Body; limb: Limb; side: 0 | 1; ink: Ink }) {
  const { thigh, shin } = body.size;
  const skin = ink(SKIN[body.skin][side]);
  return (
    <At x={limb.start[0]} y={limb.start[1]} turn={limb.upper}>
      <At y={thigh} turn={limb.lower - limb.upper}>
        <Cut at={segment(shin, 13, 11)} fill={skin} bulge={0.01} />
        <Cut at={[[-7, shin * 0.55], [7, shin * 0.5], [6.5, shin + 3], [-6.5, shin + 3]]} fill={ink(CLOTH.putih[side])} />
        <At y={shin} turn={-limb.lower} flip={side === 0}>
          <Cut at={SHOE} fill={ink(INK)} bulge={0.03} />
        </At>
      </At>
      <Cut at={segment(thigh, 15, 13)} fill={skin} bulge={0.01} />
      {body.bottom.kind === 'celana' && (
        <Cut at={[[-12, -6], [12, -6], [15, thigh * 0.84], [-14, thigh * 0.92]]} fill={ink(CLOTH[body.bottom.color][side])} />
      )}
    </At>
  );
}

function Skirt({ body, legs, lean, ink }: { body: Body; legs: readonly [Limb, Limb]; lean: number; ink: Ink }) {
  const [young, old] = both(ink, CLOTH[body.bottom.color]);
  const { hem } = body.bottom;
  const flare = hem > 0.3 ? 17 : 20;
  const at = (x: number, y: number) => onBody(body.size, lean, [x, y]);
  const hemOf = ({ joint, end }: Limb): [Point, Point] => {
    const x = joint[0] + (end[0] - joint[0]) * hem;
    const y = joint[1] + (end[1] - joint[1]) * hem;
    return [[x - flare, y], [x + flare, y]];
  };
  const [left, right] = legs.map(hemOf);
  const middle: Point = [right[0][0] * 0.4 + right[1][0] * 0.6, right[1][1]];
  return (
    <>
      <Cut at={hull([at(-23, -8), at(23, -8), at(-25, 7), at(25, 7), ...left, ...right])} fill={young} bulge={0} />
      <Cut at={hull([at(8, -8), at(23, -8), at(25, 7), middle, right[1]])} fill={old} bulge={0} />
    </>
  );
}

interface ActorProps {
  who: Who;
  stance: Stance;
  mood: Mood;
  ink: Ink;
}

/** Satu orang. (0, 0) = tanah di antara kedua telapak kakinya. */
export function Actor({ who, stance, mood, ink }: ActorProps) {
  const body = BODIES[who];
  if (!body) return null;
  const { size } = body;
  const { lean } = stance;
  const legLength = size.thigh + size.shin;
  const leg = (side: 0 | 1): Limb => {
    const s = side ? 1 : -1;
    const foot: Point = [(side ? 0.25 : -0.2) * legLength, -size.ankle];
    return bend([s * size.hip, -hipHeight(size)], foot, size.thigh, size.shin, -s);
  };
  const legs = [leg(0), leg(1)] as const;
  const shirt = both(ink, CLOTH[body.shirt]);
  const neck = onBody(size, lean, [0, -size.torso]);
  const top = -size.torso;
  const wide = size.shoulder + 3;
  const arm = (side: -1 | 1, part: ArmProps['part']) => <ArmCut body={body} stance={stance} side={side} ink={ink} part={part} />;

  return (
    <>
      <Leg body={body} limb={legs[1]} side={1} ink={ink} />
      <Leg body={body} limb={legs[0]} side={0} ink={ink} />
      {body.bottom.kind === 'rok' ? (
        <Skirt body={body} legs={legs} lean={lean} ink={ink} />
      ) : (
        <At y={-hipHeight(size)} turn={lean}>
          <Fold at={[[-23, -10], [8, -10], [23, -10], [24, 8], [3, 10], [-24, 8]]} from={1} to={4} fill={both(ink, CLOTH[body.bottom.color])} />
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
      </At>
      {!stance.left.front && arm(-1, 'bawah')}
      {arm(-1, 'atas')}
      {!stance.right.front && arm(1, 'bawah')}
      {arm(1, 'atas')}
      <At x={neck[0]} y={neck[1] - 2} turn={lean * 0.4 + stance.head}>
        <Head body={body} mood={mood} turn={stance.turn} ink={ink} />
      </At>
      {stance.left.front && arm(-1, 'bawah')}
      {stance.right.front && arm(1, 'bawah')}
    </>
  );
}
