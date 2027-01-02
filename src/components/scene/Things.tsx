import type { ReactNode } from 'react';
import type { Bubble, Mood, Who } from '../../content/schema.ts';
import { House } from './Places.tsx';
import { Football } from './Football.tsx';
import type { Ink } from './Actor.tsx';
import { useSwing } from './beat.ts';
import { Cut, Fold, Rod } from './Cut.tsx';
import { CLOTH, HAIR, INK, MOUTH, SKIN } from './paper.ts';
import type { Point, Tones } from './paper.ts';

const FUR = ['#E88B3A', '#C96F25'] as const;
const WOOD = ['#8A5230', '#6E3F22'] as const;

type About = Bubble['about'];

interface ThingProps {
  ink: Ink;
  mood?: Mood;
}

/** Kucing duduk menghadap anak. (0, 0) = tanah di antara kaki depannya. */
function Cat({ ink, mood }: ThingProps) {
  const fur = [ink(FUR[0]), ink(FUR[1])] as const;
  const white = ink('#FFFFFF');
  const dark = ink(INK);
  return (
    <>
      <Cut at={[[16, -4], [44, -8], [57, -28], [53, -54], [43, -58], [45, -32], [36, -20], [16, -20]]} fill={fur[1]} />
      <Fold at={[[-14, -64], [12, -66], [24, -46], [31, -18], [27, 0], [-27, 0], [-31, -18], [-23, -44]]} from={1} to={4} crease={[[16, -24]]} fill={fur} />
      <Cut at={[[-12, -58], [7, -58], [12, -36], [4, -12], [-7, -12], [-14, -34]]} fill={white} />
      <Cut at={[[-21, -9], [-6, -10], [-3, 1], [-23, 1]]} fill={white} />
      <Cut at={[[5, -10], [19, -9], [22, 1], [3, 1]]} fill={ink('#D5DEEC')} />
      <Cut at={[[-35, -92], [-33, -131], [-8, -112]]} fill={fur[0]} />
      <Cut at={[[34, -92], [34, -133], [8, -113]]} fill={fur[1]} />
      <Cut at={[[-28, -102], [-27, -120], [-15, -111]]} fill={ink('#F6C7B0')} />
      <Cut at={[[28, -102], [28, -121], [16, -112]]} fill={ink('#E5A58B')} />
      <Fold
        at={[[-20, -113], [18, -115], [34, -99], [37, -78], [24, -61], [3, -54], [-20, -61], [-37, -78], [-33, -98]]}
        from={1}
        to={5}
        crease={[[5, -66], [-2, -77], [6, -92]]}
        fill={fur}
      />
      <Cut at={[[-17, -70], [-2, -77], [15, -71], [12, -60], [2, -55], [-12, -60]]} fill={white} />
      <Cut at={[[-9, -113], [-3, -114], [-5, -99]]} fill={fur[1]} />
      <Cut at={[[2, -114], [9, -114], [4, -98]]} fill={dark} />
      <Cut at={[[-19, -91], [-11, -92], [-9, -82], [-14, -77], [-19, -81]]} fill={dark} />
      <Cut at={[[12, -92], [20, -91], [21, -81], [16, -77], [11, -82]]} fill={dark} />
      <Cut at={[[-6, -74], [4, -74], [-1, -67.5]]} fill={ink('#A3232F')} />
      {mood === 'lapar' ? (
        <>
          {/* Mengeong minta makan. */}
          <Cut at={[[-8, -65], [-1, -66], [7, -65.5], [6, -55], [-1, -51], [-7, -55]]} fill={ink(MOUTH)} />
          <Cut at={[[-23, -95], [-9, -103], [-8, -99], [-21, -91]]} fill={dark} bulge={0} />
          <Cut at={[[10, -103], [24, -95], [22, -91], [9, -99]]} fill={dark} bulge={0} />
        </>
      ) : (
        <Cut at={[[-7, -65], [-1, -62.5], [6, -65.5], [-0.5, -59.5]]} fill={dark} />
      )}
    </>
  );
}

/** Kotak susu dengan bercak sapi. */
function Milk({ ink }: { ink: Ink }) {
  const spot = ink(INK);
  return (
    <>
      <Cut at={[[-28, -86], [12, -86], [12, 0], [-28, 0]]} fill={ink('#CDEBF3')} bulge={0} />
      <Cut at={[[12, -86], [30, -90], [30, -5], [12, 0]]} fill={ink('#A8DCEB')} bulge={0} />
      <Cut at={[[-28, -86], [-20, -112], [18, -114], [12, -86]]} fill={ink(CLOTH.biru[0])} bulge={0} />
      <Cut at={[[12, -86], [18, -114], [30, -90]]} fill={ink(CLOTH.biru[1])} bulge={0} />
      <Cut at={[[-20, -126], [18, -128], [18, -113], [-20, -111]]} fill={ink(CLOTH.biru[0])} bulge={0} />
      <Cut at={[[-28, -74], [-14, -78], [-7, -66], [-16, -56], [-28, -58]]} fill={spot} />
      <Cut at={[[-4, -44], [8, -50], [12, -36], [12, -24], [0, -26]]} fill={spot} />
      <Cut at={[[-24, -26], [-14, -30], [-10, -18], [-20, -12]]} fill={spot} />
    </>
  );
}

/** Televisi yang sedang menyala. */
function Television({ ink }: { ink: Ink }) {
  const swing = useSwing();
  return (
    <>
      <Cut at={[[-26, -122], [-22, -124], [0, -92], [-5, -90]]} fill={ink(INK)} bulge={0} />
      <Cut at={[[26, -126], [30, -123], [6, -90], [1, -92]]} fill={ink(INK)} bulge={0} />
      <Cut at={[[-38, -10], [-28, -10], [-32, 0], [-40, 0]]} fill={ink(INK)} bulge={0} />
      <Cut at={[[28, -10], [38, -10], [40, 0], [32, 0]]} fill={ink(INK)} bulge={0} />
      <Cut at={[[-56, -94], [56, -95], [56, -8], [-56, -8]]} fill={ink(CLOTH.nila[0])} bulge={0} />
      <Cut at={[[44, -95], [56, -95], [56, -8], [44, -8]]} fill={ink(CLOTH.nila[1])} bulge={0} />
      <Cut at={[[-47, -85], [38, -86], [38, -18], [-47, -17]]} fill={ink('#F7E0B5')} bulge={0} />
      <g transform={`translate(${(-44 * swing).toFixed(1)} 0)`}>
        <Cut at={[[8, -76], [20, -79], [28, -70], [24, -59], [11, -58], [4, -66]]} fill={ink(CLOTH.merah[0])} />
      </g>
      <Cut at={[[-47, -40], [-22, -58], [2, -36], [18, -46], [38, -34], [38, -18], [-47, -17]]} fill={ink(CLOTH.daun[0])} bulge={0} />
      {[-72, -56].map((y) => (
        <Cut key={y} at={[[46, y - 5], [53, y - 5], [53, y + 4], [46, y + 4]]} fill={ink(CLOTH.kunyit[0])} />
      ))}
    </>
  );
}

/** Ikan di atas piring. */
function Fish({ ink }: { ink: Ink }) {
  const fish = [ink(CLOTH.biru[0]), ink(CLOTH.biru[1])] as const;
  return (
    <>
      <Cut at={[[-54, -14], [54, -15], [38, 0], [-38, 0]]} fill={ink('#D5DEEC')} bulge={0} />
      <Cut at={[[-58, -18], [-40, -24], [40, -25], [58, -19], [44, -11], [-44, -10]]} fill={ink('#FFFFFF')} />
      <Cut at={[[22, -32], [50, -54], [46, -33], [52, -14], [22, -25]]} fill={fish[1]} bulge={0} />
      <Cut at={[[-12, -44], [4, -60], [16, -42]]} fill={fish[1]} bulge={0} />
      <Cut at={[[-46, -29], [-28, -45], [0, -49], [30, -30], [2, -14], [-28, -15]]} fill={fish[0]} bulge={0.06} />
      <Cut at={[[-46, -29], [30, -30], [2, -14], [-28, -15]]} fill={fish[1]} bulge={0.04} />
      <Cut at={[[-35, -37], [-27, -38], [-26, -30], [-34, -29]]} fill={ink('#FFFFFF')} />
      <Cut at={[[-33, -36], [-28.5, -36], [-29, -31], [-33, -31]]} fill={ink(INK)} />
    </>
  );
}

/** Teko air bening. */
function Jug({ ink }: { ink: Ink }) {
  return (
    <>
      <Cut at={[[22, -76], [48, -72], [46, -28], [20, -22], [20, -32], [37, -36], [38, -64], [22, -66]]} fill={ink('#6FB0C6')} bulge={0} />
      <Cut at={[[-32, -98], [-20, -92], [24, -92], [20, -78], [27, -8], [20, 0], [-22, 0], [-28, -8], [-21, -78]]} fill={ink('#6FB0C6')} bulge={0} />
      <Cut at={[[-17, -58], [17, -60], [21, -9], [16, -6], [-18, -6], [-22, -9]]} fill={ink('#CDEBF3')} bulge={0} />
      <Cut at={[[-17, -58], [-4, -62], [8, -57], [17, -60], [17, -53], [-17, -51]]} fill={ink('#FFFFFF')} bulge={0} />
    </>
  );
}

/** Panci sayur di atas kompor yang menyala, dengan uap. (0, 0) = alas kompor. */
function Pot({ ink }: { ink: Ink }) {
  const swing = useSwing();
  return (
    <>
      {[-14, 12].map((x, i) => (
        <g key={x} transform={`translate(${x} ${(-76 - 8 * (i ? swing : 1 - swing)).toFixed(1)})`}>
          <Cut at={[[-4, 0], [-9, -11], [0, -20], [-5, -32], [5, -21], [-1, -11], [5, 0]]} fill={ink('#FFFFFF')} />
        </g>
      ))}
      <Cut at={[[-46, -14], [46, -14], [50, 0], [-50, 0]]} fill={ink(CLOTH.nila[0])} bulge={0} />
      {[-20, 0, 20].map((x) => (
        <Cut key={x} at={[[x - 8, -14], [x - 5, -22], [x, -28], [x + 5, -21], [x + 8, -14]]} fill={ink(CLOTH.kunyit[0])} />
      ))}
      <Cut at={[[-54, -56], [-36, -58], [-36, -48], [-54, -48]]} fill={ink(INK)} bulge={0} />
      <Cut at={[[36, -58], [54, -56], [54, -48], [36, -48]]} fill={ink(INK)} bulge={0} />
      <Cut at={[[-32, -68], [-16, -73], [2, -69], [18, -74], [32, -68], [30, -58], [-30, -58]]} fill={ink('#8FD3A6')} />
      <Cut at={[[-40, -65], [18, -65], [18, -24], [-34, -24]]} fill={ink(CLOTH.merah[0])} bulge={0} />
      <Cut at={[[18, -65], [40, -65], [34, -24], [18, -24]]} fill={ink(CLOTH.merah[1])} bulge={0} />
    </>
  );
}

/** Kasur dilihat dari kakinya: kepala ranjang, lalu bantal. Selimutnya datang bersama yang tidur. */
export function Bed() {
  return (
    <>
      <Cut at={[[-96, -196], [0, -210], [96, -196], [96, -20], [-96, -20]]} fill={WOOD[0]} bulge={0} />
      <Cut at={[[78, -199], [96, -196], [96, -20], [78, -20]]} fill={WOOD[1]} bulge={0} />
      <Cut at={[[-76, -172], [-60, -182], [58, -183], [77, -171], [80, -112], [-80, -110]]} fill="#FFFFFF" />
      <Cut at={[[-84, -118], [84, -118], [90, 2], [-90, 2]]} fill="#D5DEEC" bulge={0} />
      {[-94, 80].map((x) => (
        <Cut key={x} at={[[x, -30], [x + 14, -30], [x + 13, 10], [x + 1, 10]]} fill={WOOD[1]} bulge={0} />
      ))}
    </>
  );
}

/** Kasur yang sudah rapi, di kamar yang sedang dibersihkan. */
export function MadeBed() {
  return (
    <>
      <Bed />
      <Cut at={[[-86, -102], [86, -102], [92, -8], [-92, -8]]} fill={CLOTH.daun[0]} bulge={0} />
      <Cut at={[[58, -102], [86, -102], [92, -8], [70, -8]]} fill={CLOTH.daun[1]} bulge={0} />
      <Cut at={[[-87, -106], [87, -107], [89, -86], [-89, -85]]} fill="#FFFFFF" bulge={0} />
    </>
  );
}

/** Tanda tidur: dua huruf z dari kertas yang naik turun bersama napasnya. */
export function Snore() {
  const swing = useSwing();
  const z: Point[] = [[-11, -12], [11, -12], [11, -6], [-2, 7], [11, 7], [11, 13], [-12, 13], [-12, 7], [1, -6], [-11, -6]];
  return [0, 1].map((i) => (
    <g key={i} transform={`translate(${i * 24} ${(-i * 26 - 7 * swing).toFixed(1)}) scale(${i ? 1.25 : 0.85})`}>
      <Cut at={z} fill={CLOTH.nila[0]} bulge={0} />
    </g>
  ));
}

/** Anjing tidur menelungkup, kepalanya di atas kaki depan. (0, 0) = tanah di tengahnya. */
export function SleepingDog() {
  const swing = useSwing();
  return (
    <>
      <Cut at={[[70, -12], [98, -10], [112, -24], [118, -18], [106, 0], [70, 2]]} fill={DOG[1]} />
      <g transform={`scale(1 ${(1 + 0.06 * swing).toFixed(3)})`}>
        <Fold at={[[-44, -50], [-8, -68], [42, -66], [78, -44], [86, -12], [74, 0], [-52, 0]]} from={2} to={5} crease={[[40, -28]]} fill={DOG} />
      </g>
      <Cut at={[[36, -28], [64, -24], [68, -2], [26, 1], [22, -10]]} fill={DOG[1]} />
      <Cut at={[[-98, -10], [-30, -12], [-26, 1], [-98, 1]]} fill="#F3E2C8" />
      <Fold
        at={[[-82, -74], [-52, -78], [-34, -62], [-32, -32], [-46, -12], [-76, -8], [-100, -16], [-106, -30], [-94, -44]]}
        from={1}
        to={5}
        crease={[[-62, -32], [-58, -54]]}
        fill={DOG}
      />
      <Cut at={[[-108, -32], [-88, -38], [-74, -26], [-78, -10], [-98, -9], [-109, -18]]} fill="#F3E2C8" />
      <Cut at={[[-112, -32], [-100, -36], [-96, -26], [-104, -21], [-112, -24]]} fill={INK} />
      <Cut at={[[-86, -48], [-78, -43], [-69, -48], [-71, -43], [-78, -38], [-84, -43]]} fill={INK} bulge={0} />
      <Cut at={[[-58, -76], [-38, -70], [-24, -46], [-28, -24], [-42, -30], [-52, -52]]} fill={DOG[1]} />
      <g transform="translate(-56 -104)">
        <Snore />
      </g>
    </>
  );
}

/** Ayunan di taman. (0, 0) = tanah di tengahnya. */
function Swing({ ink }: { ink: Ink }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <g key={s}>
          <Rod a={[s * 52, -138]} b={[s * 38, 0]} w={7} fill={ink(CLOTH.nila[1])} />
          <Rod a={[s * 52, -138]} b={[s * 68, 0]} w={8} fill={ink(CLOTH.nila[0])} />
        </g>
      ))}
      <Rod a={[-62, -138]} b={[62, -139]} w={11} fill={ink(CLOTH.nila[0])} />
      {[-22, 22].map((x) => (
        <Rod key={x} a={[x, -136]} b={[x, -42]} w={4} fill={ink(INK)} />
      ))}
      <Cut at={[[-31, -46], [31, -47], [31, -35], [-31, -34]]} fill={ink(CLOTH.merah[0])} bulge={0} />
    </>
  );
}

/** Mangkuk makan kucing di lantai, kosong atau berisi ikan. */
export function Bowl({ ink, full, children }: { ink: Ink; full?: boolean; children?: ReactNode }) {
  return (
    <>
      <Cut at={[[-46, -34], [-24, -42], [24, -43], [46, -35], [26, -26], [-26, -26]]} fill={ink(CLOTH.nila[0])} />
      {full && (
        <>
          <Cut at={[[-32, -36], [-20, -58], [4, -60], [18, -46], [20, -32], [-28, -30]]} fill={ink(CLOTH.biru[0])} />
          <Cut at={[[16, -46], [38, -68], [38, -44], [22, -34]]} fill={ink(CLOTH.biru[1])} bulge={0} />
          <Cut at={[[-18, -50], [-11, -51], [-10, -44], [-17, -43]]} fill={ink('#FFFFFF')} />
        </>
      )}
      {children}
      <Cut at={[[-47, -35], [-26, -28], [26, -28], [47, -35], [36, 0], [-36, 0]]} fill={ink(CLOTH.merah[0])} bulge={0} />
      <Cut at={[[26, -28], [47, -35], [36, 0], [20, 0]]} fill={ink(CLOTH.merah[1])} bulge={0} />
    </>
  );
}

/** Sarung kotak-kotak di jemuran bambu, sama dengan yang dipakai Rani. */
function HungBlanket({ ink }: { ink: Ink }) {
  return (
    <>
      {[-66, 66].map((x) => (
        <Rod key={x} a={[x, -136]} b={[x, 0]} w={8} fill={ink(WOOD[0])} />
      ))}
      <Rod a={[-76, -124]} b={[76, -125]} w={8} fill={ink(WOOD[1])} />
      <Fold at={[[-50, -131], [50, -132], [53, -30], [28, -36], [2, -28], [-24, -35], [-52, -28]]} from={1} to={3} crease={[[24, -130]]} fill={[ink(CLOTH.biru[0]), ink(CLOTH.biru[1])]} bulge={0.02} />
      {[-106, -64].map((y) => (
        <Cut key={y} at={[[-51, y], [51, y - 1], [52, y + 9], [-51, y + 10]]} fill={ink(CLOTH.kunyit[0])} bulge={0} />
      ))}
      {[-32, 4, 38].map((x) => (
        <Cut key={x} at={[[x - 4, -131], [x + 4, -131], [x + 5, -33], [x - 4, -33]]} fill={ink(CLOTH.kunyit[0])} bulge={0} />
      ))}
    </>
  );
}

/** Burung di atas tiang. (0, 0) = tanah di bawah tiangnya. */
function Bird({ ink }: { ink: Ink }) {
  const [light, dark] = [ink(CLOTH.biru[0]), ink(CLOTH.biru[1])];
  return (
    <>
      <Rod a={[0, -76]} b={[0, 0]} w={11} fill={ink(WOOD[0])} />
      <Rod a={[-34, -76]} b={[36, -77]} w={9} fill={ink(WOOD[1])} />
      {[-8, 8].map((x) => (
        <Rod key={x} a={[x, -96]} b={[x, -79]} w={4} fill={ink(CLOTH.kunyit[1])} />
      ))}
      <Cut at={[[22, -112], [64, -94], [58, -82], [18, -92]]} fill={dark} bulge={0} />
      <Cut at={[[-28, -108], [-16, -130], [10, -134], [30, -116], [32, -98], [14, -88], [-12, -88]]} fill={light} />
      <Cut at={[[-27, -110], [-10, -116], [2, -100], [-4, -89], [-14, -89]]} fill={ink('#FFFFFF')} />
      <Cut at={[[-36, -128], [-30, -147], [-12, -153], [4, -142], [5, -122], [-14, -112], [-31, -117]]} fill={light} />
      <Cut at={[[-35, -137], [-54, -128], [-34, -121]]} fill={ink(CLOTH.kunyit[0])} bulge={0} />
      <Cut at={[[-4, -118], [22, -116], [42, -98], [12, -96]]} fill={dark} />
      <Cut at={[[-23, -139], [-16, -140], [-14, -132], [-19, -129], [-24, -132]]} fill={ink(INK)} />
    </>
  );
}

/** Sapu, tegak ke bawah dari `from` sampai lantai di `to`. */
export function Broom({ from, to, ink }: { from: number; to: number; ink: Ink }) {
  const neck = to - 46;
  return (
    <>
      <Rod a={[0, from]} b={[0, neck + 4]} w={7} fill={ink(WOOD[0])} />
      <Cut at={[[-11, neck], [11, neck], [27, to], [-27, to]]} fill={ink(CLOTH.kunyit[0])} bulge={0} />
      <Cut at={[[5, neck], [11, neck], [27, to], [11, to]]} fill={ink(CLOTH.kunyit[1])} bulge={0} />
      <Cut at={[[-13, neck - 4], [13, neck - 4], [15, neck + 7], [-15, neck + 7]]} fill={ink(CLOTH.merah[0])} bulge={0} />
    </>
  );
}

/** Satu apel. (0, 0) = tengahnya. */
export function Apple({ bitten, ink }: { bitten?: boolean; ink: Ink }) {
  return (
    <>
      <Fold at={[[-13, -17], [0, -13], [13, -17], [21, -4], [15, 13], [5, 19], [-6, 19], [-16, 12], [-21, -4]]} from={2} to={5} crease={[[6, 2]]} fill={[ink(CLOTH.merah[0]), ink(CLOTH.merah[1])]} />
      <Rod a={[1, -25]} b={[0, -12]} w={4} fill={ink(WOOD[1])} />
      <Cut at={[[2, -19], [9, -28], [19, -27], [12, -18]]} fill={ink(CLOTH.daun[0])} />
      {bitten && <Cut at={[[-22, -9], [-11, -11], [-7, -3], [-9, 6], [-20, 6]]} fill={ink('#F7E0B5')} />}
    </>
  );
}

/** Keranjang apel. */
function AppleBasket({ ink }: { ink: Ink }) {
  return (
    <>
      {[[0, -82], [-28, -60], [28, -60], [0, -56]].map(([x, y]) => (
        <g key={`${x} ${y}`} transform={`translate(${x} ${y}) scale(1.25)`}>
          <Apple ink={ink} />
        </g>
      ))}
      <Cut at={[[-60, -50], [60, -51], [46, 0], [-46, 0]]} fill={ink(WOOD[0])} bulge={0} />
      <Cut at={[[36, -51], [60, -51], [46, 0], [28, 0]]} fill={ink(WOOD[1])} bulge={0} />
      <Cut at={[[-64, -54], [64, -55], [62, -42], [-62, -41]]} fill={ink(CLOTH.kunyit[0])} bulge={0} />
      <Cut at={[[-54, -24], [54, -25], [51, -15], [-51, -14]]} fill={ink(CLOTH.kunyit[1])} bulge={0} />
    </>
  );
}

/** Tas sekolah. */
export function Bag({ ink }: { ink: Ink }) {
  return (
    <>
      {[-22, 14].map((x) => (
        <Rod key={x} a={[x, -74]} b={[x + 4, -92]} w={7} fill={ink(CLOTH.daun[1])} />
      ))}
      <Rod a={[-18, -91]} b={[20, -91]} w={7} fill={ink(CLOTH.daun[1])} />
      <Cut at={[[-34, -70], [-20, -80], [20, -80], [34, -70], [37, 0], [-37, 0]]} fill={ink(CLOTH.daun[0])} />
      <Cut at={[[18, -79], [34, -70], [37, 0], [20, 0]]} fill={ink(CLOTH.daun[1])} bulge={0} />
      <Cut at={[[-22, -38], [22, -39], [20, -8], [-20, -8]]} fill={ink(CLOTH.kunyit[0])} />
      <Cut at={[[-22, -38], [22, -39], [21, -31], [-21, -30]]} fill={ink(CLOTH.kunyit[1])} bulge={0} />
    </>
  );
}

/** Bakul nasi. */
function RiceBasket({ ink }: { ink: Ink }) {
  return (
    <>
      <Cut at={[[-40, -46], [-30, -66], [-6, -78], [22, -74], [40, -46]]} fill={ink('#F7E0B5')} />
      <Cut at={[[14, -73], [22, -74], [40, -46], [24, -46]]} fill={ink('#D9B45F')} bulge={0} />
      <Cut at={[[-52, -48], [52, -49], [36, 0], [-36, 0]]} fill={ink(CLOTH.kunyit[1])} bulge={0} />
      {[-34, -20].map((y) => (
        <Cut key={y} at={[[-46 + (y + 48) / 3, y], [46 - (y + 48) / 3, y - 1], [44 - (y + 48) / 3, y + 6], [-44 + (y + 48) / 3, y + 7]]} fill={ink(WOOD[0])} bulge={0} />
      ))}
      <Cut at={[[-55, -52], [55, -53], [54, -43], [-54, -42]]} fill={ink(WOOD[0])} bulge={0} />
    </>
  );
}

/** Sepasang sandal jepit, disandarkan. */
function Sandals({ ink }: { ink: Ink }) {
  return (
    <>
      {[-28, 28].map((x) => (
        <g key={x} transform={`translate(${x} 0) rotate(${x / 5} 0 -40)`}>
          <Cut at={[[-16, -72], [0, -84], [16, -72], [18, -46], [12, -28], [17, -8], [8, 0], [-8, 0], [-17, -8], [-12, -28], [-18, -46]]} fill={ink(CLOTH.biru[0])} />
          <Rod a={[-13, -44]} b={[0, -66]} w={6} fill={ink(CLOTH.merah[0])} />
          <Rod a={[13, -44]} b={[0, -66]} w={6} fill={ink(CLOTH.merah[0])} />
        </g>
      ))}
    </>
  );
}

const THINGS: Partial<Record<Who, (props: ThingProps) => ReactNode>> = {
  kucing: Cat, anjing: Dog, bola: Ball, buku: Book, susu: Milk, tv: Television, ikan: Fish, air: Jug, panci: Pot,
  ayunan: Swing, mangkuk: ({ ink }) => <Bowl ink={ink} full />, selimut: HungBlanket,
  burung: Bird, sapu: ({ ink }) => <Broom from={-152} to={0} ink={ink} />, apel: AppleBasket,
  tas: Bag, bakul: RiceBasket, sandal: Sandals,
};

/** Pemain yang bukan orang. */
export function Thing({ who, ink, mood }: ThingProps & { who: Who }) {
  const Art = THINGS[who];
  return Art ? <Art ink={ink} mood={mood} /> : null;
}

/** Kursi kayu setinggi orang dewasa, supaya yang di sampingnya terlihat kecil. */
export function Chair() {
  return (
    <>
      <Cut at={[[-46, -226], [-34, -228], [-35, -100], [-46, -100]]} fill={WOOD[0]} bulge={0} />
      <Cut at={[[33, -228], [45, -226], [45, -100], [34, -100]]} fill={WOOD[1]} bulge={0} />
      <Cut at={[[-43, -216], [42, -218], [42, -194], [-43, -192]]} fill={WOOD[0]} bulge={0} />
      <Cut at={[[-38, -172], [37, -173], [37, -156], [-38, -155]]} fill={WOOD[1]} bulge={0} />
      <Cut at={[[-38, -138], [37, -139], [37, -124], [-38, -123]]} fill={WOOD[1]} bulge={0} />
      <Cut at={[[-36, -96], [-25, -96], [-26, -8], [-35, -8]]} fill={WOOD[1]} bulge={0} />
      <Cut at={[[25, -96], [36, -96], [35, -8], [26, -8]]} fill={WOOD[1]} bulge={0} />
      <Cut at={[[-46, -118], [45, -119], [56, -98], [-57, -97]]} fill={WOOD[0]} bulge={0} />
      <Cut at={[[-57, -97], [56, -98], [55, -84], [-56, -83]]} fill={WOOD[1]} bulge={0} />
      <Cut at={[[-54, -84], [-41, -84], [-43, 2], [-54, 2]]} fill={WOOD[0]} bulge={0} />
      <Cut at={[[41, -84], [54, -84], [54, 2], [43, 2]]} fill={WOOD[1]} bulge={0} />
      <Cut at={[[-43, -46], [43, -47], [43, -38], [-43, -37]]} fill={WOOD[0]} bulge={0} />
    </>
  );
}

const DOG = ['#7B4A2E', '#5F371F'] as const;

/** Anjing duduk menghadap anak. (0, 0) = tanah di antara kaki depannya. */
function Dog({ ink }: { ink: Ink }) {
  const fur = [ink(DOG[0]), ink(DOG[1])] as const;
  const cream = [ink('#F3E2C8'), ink('#DCC6A3')] as const;
  const dark = ink(INK);
  return (
    <>
      <Cut at={[[22, -6], [48, -12], [62, -34], [60, -60], [49, -62], [49, -38], [38, -24], [22, -22]]} fill={fur[1]} />
      <Fold at={[[-20, -84], [18, -86], [32, -56], [40, -22], [35, 0], [-35, 0], [-40, -22], [-31, -56]]} from={1} to={4} crease={[[22, -30]]} fill={fur} />
      <Cut at={[[-13, -80], [12, -80], [16, -44], [8, -14], [-8, -14], [-16, -44]]} fill={cream[0]} />
      <Cut at={[[-28, -12], [-8, -13], [-4, 1], [-30, 1]]} fill={cream[0]} />
      <Cut at={[[8, -13], [26, -12], [30, 1], [4, 1]]} fill={cream[1]} />
      <Fold
        at={[[-20, -147], [18, -149], [33, -134], [36, -108], [26, -84], [2, -74], [-24, -84], [-35, -108], [-32, -134]]}
        from={1}
        to={5}
        crease={[[4, -96], [6, -124]]}
        fill={fur}
      />
      <Cut at={[[-22, -144], [-42, -134], [-53, -106], [-44, -86], [-31, -98], [-28, -122]]} fill={fur[1]} />
      <Cut at={[[22, -146], [43, -135], [54, -106], [45, -85], [32, -98], [28, -122]]} fill={fur[1]} />
      <Cut at={[[-13, -102], [12, -103], [20, -88], [12, -72], [-11, -72], [-19, -88]]} fill={cream[0]} />
      <Cut at={[[-20, -122], [-11, -123], [-9, -112], [-14, -107], [-20, -112]]} fill={dark} />
      <Cut at={[[12, -123], [21, -122], [22, -112], [17, -107], [11, -112]]} fill={dark} />
      <Cut at={[[-9, -103], [8, -103], [6, -94], [0, -90], [-7, -94]]} fill={dark} />
      <Cut at={[[-9, -85], [0, -82], [9, -86], [1, -78]]} fill={dark} />
    </>
  );
}

/** Kandang anjing yang kekecilan. */
export function Kennel() {
  return (
    <>
      <Cut at={[[-38, -62], [34, -62], [34, 0], [-38, 0]]} fill={WOOD[0]} bulge={0} />
      <Cut at={[[22, -62], [38, -62], [38, 0], [22, 0]]} fill={WOOD[1]} bulge={0} />
      <Cut at={[[-22, 0], [-22, -32], [-8, -44], [8, -32], [8, 0]]} fill={INK} bulge={0} />
      <Cut at={[[-50, -56], [-4, -98], [10, -98], [-34, -54]]} fill={CLOTH.nila[0]} bulge={0} />
      <Cut at={[[-4, -98], [10, -98], [50, -56], [36, -54]]} fill={CLOTH.nila[1]} bulge={0} />
      <Cut at={[[-34, -56], [3, -90], [38, -56]]} fill={WOOD[0]} bulge={0} />
    </>
  );
}

/** Bola karet seukuran tangan. (0, 0) = tengahnya. */
export const Rubber = ({ ink }: { ink: Ink }) => (
  <g transform="translate(0 17) scale(0.42)">
    <Ball ink={ink} />
  </g>
);

/** Bola karet merah dengan satu pita putih. */
function Ball({ ink }: { ink: Ink }) {
  return (
    <g transform="scale(0.8)">
      <Fold
        at={[[-19, -101], [15, -102], [39, -84], [52, -56], [47, -27], [27, -5], [-5, 0], [-33, -11], [-50, -36], [-46, -75]]}
        from={1}
        to={6}
        crease={[[16, -24], [25, -58]]}
        fill={[ink(CLOTH.merah[0]), ink(CLOTH.merah[1])]}
        bulge={0.09}
      />
      <Cut at={[[-51, -48], [24, -62], [22, -47], [-49, -34]]} fill={ink('#FFFFFF')} bulge={0} />
      <Cut at={[[24, -62], [51, -66], [52.5, -52], [22, -47]]} fill={ink('#D5DEEC')} bulge={0} />
    </g>
  );
}

/** Buku berdiri dengan sampul menghadap anak. Yang baru sudutnya tajam dan masih berlabel harga. */
function Book({ ink }: { ink: Ink }) {
  return (
    <>
      <Cut at={[[38, -124], [48, -119], [48, -6], [38, 0]]} fill={ink('#D5DEEC')} bulge={0} />
      <Cut at={[[-40, -126], [30, -126], [30, 0], [-40, 0]]} fill={ink(CLOTH.merah[0])} bulge={0} />
      <Cut at={[[30, -126], [40, -126], [40, 0], [30, 0]]} fill={ink(CLOTH.merah[1])} bulge={0} />
      <Cut at={[[-31, -126], [-26, -126], [-26, 0], [-31, 0]]} fill={ink(CLOTH.kunyit[0])} bulge={0} />
      <Cut at={[[-16, -106], [22, -106], [22, -74], [-16, -74]]} fill={ink('#FFFFFF')} bulge={0} />
      <Cut at={[[27, -120], [31, -121], [44, -98], [40, -97]]} fill={ink('#FFFFFF')} bulge={0} />
      <Cut at={[[32, -96], [42, -102], [54, -94], [54, -58], [32, -58]]} fill={ink(CLOTH.kunyit[0])} bulge={0} />
    </>
  );
}

/** Buku tua: bentuknya sama dengan buku baru, tetapi pudar, terlipat, ditambal, dan lembarannya keluar. */
export function OldBook() {
  const [cover, worn, page] = ['#A08A6C', '#84704F', '#E2D3AE'];
  return (
    <g transform="rotate(-5)">
      <Cut at={[[30, -115], [45, -110], [42, -82], [49, -60], [43, -36], [47, -6], [30, 1]]} fill={page} bulge={0} />
      <Cut at={[[-40, -118], [16, -120], [36, -98], [35, -1], [6, 1], [-4, -7], [-14, 1], [-40, 0]]} fill={cover} bulge={0} />
      <Cut at={[[26, -98], [36, -98], [35, -1], [26, 0]]} fill={worn} bulge={0} />
      <Cut at={[[-31, -118], [-26, -118], [-26, 0], [-31, 0]]} fill={worn} bulge={0} />
      <Cut at={[[16, -120], [36, -98], [14, -96]]} fill={page} bulge={0} />
      <Cut at={[[-18, -84], [14, -88], [16, -62], [-16, -58]]} fill={page} bulge={0} />
      <Cut at={[[-42, -34], [-12, -44], [-9, -32], [-40, -21]]} fill={page} bulge={0} />
    </g>
  );
}

/** Meja. (0, 0) = tengah bidang atasnya. */
export function Table({ width, height }: { width: number; height: number }) {
  const w = width / 2;
  return (
    <>
      <Cut at={[[-w + 8, 8], [-w + 20, 8], [-w + 18, height], [-w + 8, height]]} fill={WOOD[0]} bulge={0} />
      <Cut at={[[w - 20, 8], [w - 8, 8], [w - 8, height], [w - 18, height]]} fill={WOOD[1]} bulge={0} />
      <Cut at={[[-w + 8, -9], [w - 8, -9], [w, 6], [-w, 6]]} fill={WOOD[0]} bulge={0} />
      <Cut at={[[-w, 6], [w, 6], [w - 1, 17], [-w + 1, 17]]} fill={WOOD[1]} bulge={0} />
    </>
  );
}

const ONE: Point[] = [[-9, -25], [3, -33], [8, -33], [8, 0], [-1, 0], [-1, -21], [-9, -17]];

/** Kue dengan lilin angka 10. (0, 0) = alas kue. */
export function Cake() {
  const [pink, rose] = ['#F3B7B0', '#DE968F'];
  return (
    <>
      <Cut at={[[-44, -6], [44, -6], [36, 2], [-36, 2]]} fill="#FFFFFF" bulge={0} />
      <Cut at={[[-36, -46], [24, -46], [24, -5], [-36, -5]]} fill={WOOD[0]} bulge={0} />
      <Cut at={[[24, -46], [36, -46], [36, -5], [24, -5]]} fill={WOOD[1]} bulge={0} />
      <Cut at={[[-38, -54], [38, -54], [38, -34], [28, -24], [18, -36], [4, -26], [-10, -36], [-24, -25], [-38, -36]]} fill={pink} bulge={0} />
      <Cut at={[[26, -54], [38, -54], [38, -34], [28, -24]]} fill={rose} bulge={0} />
      <g transform="translate(-15 -54)">
        <Cut at={ONE} fill={CLOTH.nila[0]} bulge={0} />
      </g>
      <g transform="translate(13 -54)">
        <path fillRule="evenodd" d="M-10,0L-13,-8L-13,-25L-7,-33L6,-33L12,-25L12,-8L7,0ZM-3,-9L-4,-23L3,-24L3,-9Z" fill={CLOTH.nila[0]} />
      </g>
      {[-12, 12].map((x) => (
        <Cut key={x} at={[[x - 5, -91], [x + 1, -104], [x + 6, -92], [x + 1, -87]]} fill={CLOTH.kunyit[0]} />
      ))}
    </>
  );
}

/** Piring kosong. (0, 0) = tengah piring. */
export function Plate() {
  return (
    <>
      <Cut at={[[-38, -3], [-26, -11], [22, -12], [38, -4], [24, 6], [-25, 6]]} fill="#FFFFFF" />
      <Cut at={[[-22, -3], [-14, -7], [14, -7], [22, -3], [13, 2], [-14, 2]]} fill="#D5DEEC" />
    </>
  );
}

/** Foto keluarga di dinding: ibu, Bayu, dan Rani. (0, 0) = tengah foto. */
export function Photo() {
  const face: Point[] = [[-6, -8], [5, -8], [7, 1], [1, 8], [-5, 5], [-7, -1]];
  const person = (x: number, y: number, skin: Tones, shirt: string, head: ReactNode) => (
    <g transform={`translate(${x} ${y})`}>
      <Cut at={[[-11, 9], [11, 9], [13, 36 - y], [-13, 36 - y]]} fill={shirt} bulge={0} />
      {head}
      <Cut at={face} fill={skin[0]} />
    </g>
  );
  const scarf = (fill: string) => <Cut at={[[-8, -12], [7, -12], [11, 0], [10, 15], [-10, 15], [-11, 0]]} fill={fill} />;
  return (
    <>
      <Cut at={[[-35, -42], [35, -42], [35, 42], [-35, 42]]} fill={WOOD[1]} bulge={0} />
      <Cut at={[[-29, -36], [29, -36], [29, 36], [-29, 36]]} fill="#F7E0B5" bulge={0} />
      {person(0, -12, SKIN.terang, CLOTH.daun[0], scarf(CLOTH.daun[0]))}
      {person(-14, 9, SKIN.tua, '#D5DEEC', <Cut at={[[-9, 0], [-9, -11], [1, -15], [9, -11], [9, 0]]} fill={HAIR[0]} />)}
      {person(14, 12, SKIN.terang, '#FFFFFF', scarf('#FFFFFF'))}
      <Cut at={[[-35, 36], [35, 36], [35, 42], [-35, 42]]} fill={WOOD[1]} bulge={0} />
    </>
  );
}

/** Sofa di ruang tamu, di belakang pemain. (0, 0) = lantai di tengahnya. */
export function Sofa() {
  const [light, dark] = ['#F3E6C4', '#D9C38F'];
  return (
    <>
      <Cut at={[[-122, -100], [-4, -104], [-4, -44], [-122, -44]]} fill={light} bulge={0} />
      <Cut at={[[4, -104], [122, -100], [122, -44], [4, -44]]} fill={light} bulge={0} />
      <Cut at={[[-4, -102], [4, -102], [4, -44], [-4, -44]]} fill={dark} bulge={0} />
      <Cut at={[[-122, -50], [122, -50], [122, -12], [-122, -12]]} fill={dark} bulge={0} />
      <Cut at={[[-152, -74], [-118, -76], [-118, -12], [-152, -12]]} fill={light} bulge={0} />
      <Cut at={[[118, -76], [152, -74], [152, -12], [118, -12]]} fill={dark} bulge={0} />
      {[-140, 126].map((x) => (
        <Cut key={x} at={[[x, -12], [x + 14, -12], [x + 11, 0], [x + 3, 0]]} fill={WOOD[1]} bulge={0} />
      ))}
    </>
  );
}

/** Papan pengukur tinggi. Penunjuknya setinggi `left` dan `right`. (0, 0) = tanah di tengahnya. */
export function Measure({ left, right }: { left: number; right: number }) {
  return (
    <>
      <Cut at={[[-15, -266], [15, -266], [15, 0], [-15, 0]]} fill={CLOTH.kunyit[0]} bulge={0} />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={-7} y={-22 * (i + 1) - 1.5} width={14} height={3} fill={CLOTH.nila[0]} />
      ))}
      <Cut at={[[-46, -left - 5], [15, -left - 5], [15, -left + 2], [-46, -left + 2]]} fill={CLOTH.merah[0]} bulge={0} />
      <Cut at={[[-15, -right - 5], [46, -right - 5], [46, -right + 2], [-15, -right + 2]]} fill={CLOTH.merah[0]} bulge={0} />
    </>
  );
}

/** Balon ucapan di antara dua kepala. Ekornya ke Rani di kanan: dia berbicara kepada yang di kiri. */
export function Speech() {
  return (
    <>
      <Cut at={[[-28, -22], [26, -24], [30, 14], [20, 16], [36, 36], [4, 17], [-26, 18]]} fill="#FFFFFF" bulge={0} />
      <Cut at={[[-18, -12], [18, -13], [18, -7], [-18, -6]]} fill={CLOTH.nila[0]} bulge={0} />
      <Cut at={[[-18, 1], [6, 0], [6, 6], [-18, 7]]} fill={CLOTH.nila[0]} bulge={0} />
    </>
  );
}

/** Pagar sekolah yang sudah ditutup, dengan jam di antara dua anak: sudah lewat jam masuk. (0, 0) = tanah di tengahnya. */
export function ShutGate() {
  return (
    <>
      {Array.from({ length: 13 }, (_, i) => -138 + i * 23).map((x) => (
        <Cut key={x} at={[[x - 4, -200], [x + 4, -200], [x + 4, -12], [x - 4, -12]]} fill="#FFFFFF" bulge={0} />
      ))}
      {[-188, -32].map((y) => (
        <Cut key={y} at={[[-144, y], [144, y - 1], [144, y + 9], [-144, y + 10]]} fill="#D5DEEC" bulge={0} />
      ))}
      <g transform="translate(-2 -88)">
        <Cut at={[[31, 8], [23, 23], [8, 31], [-8, 31], [-23, 23], [-31, 8], [-31, -8], [-23, -23], [-8, -31], [8, -31], [23, -23], [31, -8]]} fill={CLOTH.merah[0]} bulge={0.04} />
        <Cut at={[[25, 7], [18, 18], [7, 25], [-7, 25], [-18, 18], [-25, 7], [-25, -7], [-18, -18], [-7, -25], [7, -25], [18, -18], [25, -7]]} fill="#FFFFFF" bulge={0.04} />
        {[[0, -1], [1, 0], [0, 1], [-1, 0]].map(([x, y]) => (
          <Rod key={`${x} ${y}`} a={[x * 19, y * 19]} b={[x * 24, y * 24]} w={3} fill={INK} />
        ))}
        {/* Pukul delapan. */}
        <Rod a={[2, -1]} b={[-11, 7]} w={5} fill={INK} />
        <Rod a={[0, 2]} b={[0, -17]} w={4} fill={INK} />
      </g>
    </>
  );
}

/** Sekolah kecil dengan bendera, supaya terbaca walau sekecil isi balon. */
function SchoolIcon() {
  return (
    <>
      <Rod a={[0, -92]} b={[0, -134]} w={5} fill={WOOD[1]} />
      <Cut at={[[2, -132], [34, -132], [34, -122], [2, -122]]} fill={CLOTH.merah[0]} bulge={0} />
      <Cut at={[[2, -122], [34, -122], [34, -112], [2, -112]]} fill="#D5DEEC" bulge={0} />
      <Cut at={[[-50, -60], [50, -60], [50, 0], [-50, 0]]} fill="#E9DDBB" bulge={0} />
      <Cut at={[[-64, -56], [0, -98], [64, -56]]} fill={CLOTH.merah[1]} bulge={0} />
      {[-40, 20].map((x) => (
        <Cut key={x} at={[[x, -44], [x + 20, -44], [x + 20, -22], [x, -22]]} fill="#3E5AA6" bulge={0} />
      ))}
      <Cut at={[[-11, -38], [11, -38], [11, 0], [-11, 0]]} fill={WOOD[0]} bulge={0} />
    </>
  );
}

const color = (original: string) => original;
/** Gambar di dalam balon, dan kotak yang memuatnya utuh: "x y lebar tinggi". */
const ICONS: Record<About, [string, ReactNode]> = {
  // Bola putih di kartu putih butuh tepi.
  bola: [
    '-24 -24 48 48',
    <>
      <circle r={22.5} fill={CLOTH.nila[0]} />
      <Football ink={color} />
    </>,
  ],
  tv: ['-60 -128 120 130', <Thing who="tv" ink={color} />],
  // Nasi, bukan isi mangkuk yang biasa. Krem, supaya terlihat di kartu putih.
  mangkuk: [
    '-50 -72 100 74',
    <>
      <Bowl ink={color}>
        <Cut at={[[-41, -30], [-38, -48], [-27, -61], [-10, -69], [10, -69], [27, -61], [38, -48], [41, -30]]} fill="#D9B45F" />
        <Cut at={[[-37, -32], [-34, -47], [-24, -58], [-9, -65], [8, -65], [22, -58], [32, -46], [33, -32]]} fill="#F7E0B5" />
        {/* Butir nasi, supaya tidak terbaca roti. */}
        {[[-20, -46], [-6, -55], [10, -50], [-9, -40], [6, -39], [21, -42]].map(([x, y], i) => (
          <Rod key={i} a={[x - 4, y]} b={[x + 4, y + (i % 2 ? 3 : -3)]} w={4} fill="#FFFFFF" />
        ))}
      </Bowl>
    </>,
  ],
  burung: ['-58 -156 126 158', <Thing who="burung" ink={color} />],
  sekolah: ['-68 -138 136 140', <SchoolIcon />],
  rumah: ['-96 -124 196 126', <House />],
};

/** Balon di dalam foto: bendanya disilang (tidak terjadi), atau diberi tanda tanya (Rani bertanya). (0, 0) = tengahnya. */
export function Balloon({ about, kind, w, h, faces }: Bubble & { w: number; h: number; faces?: ReactNode[] }) {
  const [l, t, r, b] = [-w / 2, -h / 2, w / 2, h / 2];
  const [view, art] = ICONS[about];
  const asks = kind === 'tanya';
  // Dengan wajah, isinya berjajar: wajah, benda, tanda tanya.
  const tall = !faces && h > w;
  // Di balon tanya, bendanya berbagi tempat dengan tanda tanyanya: di atasnya, atau di kirinya.
  const icon = faces
    ? { x: l + 8 + 76 * faces.length, y: t + 12, width: 62, height: h - 24 }
    : !asks ? { x: l + 8, y: t + 8, width: w - 16, height: h - 16 } : tall ? { x: l + 7, y: t + 7, width: w - 14, height: h / 2 - 6 } : { x: l + 7, y: t + 10, width: w / 2, height: h - 20 };
  // Ekornya ke arah Rani, di kanan bawah.
  const tail: [number, number][] = faces ? [[54, b], [50, b + 18], [22, b]] : [[r - 4, b], [r + 14, b + 18], [r - 24, b]];
  return (
    <>
      <Cut
        at={asks ? [[l, t], [r, t - 1], [r, b - 10], ...tail, [l + 4, b + 1]] : [[l, t], [r, t - 1], [r - 1, b], [l + 1, b - 1]]}
        fill="#FFFFFF"
        bulge={0.02}
      />
      {faces?.map((face, i) => (
        <svg key={i} x={l + 8 + 76 * i} y={t + 8} width={76} height={h - 16} viewBox="-70 -98 140 124">
          {face}
        </svg>
      ))}
      <svg {...icon} viewBox={view}>
        {art}
      </svg>
      {asks && (
        <text x={faces ? r - 24 : tall ? 0 : w / 4} y={tall ? b - 10 : 18} textAnchor="middle" fontSize={52} fontWeight={800} className="font-atkinson" fill={CLOTH.nila[0]}>
          ?
        </text>
      )}
      {!asks &&
        [1, -1].map((s) => (
          <g key={s}>
            <Rod a={[s * (l + 12), t + 12]} b={[s * (r - 12), b - 12]} w={11} fill="#FFFFFF" />
            <Rod a={[s * (l + 12), t + 12]} b={[s * (r - 12), b - 12]} w={6} fill={INK} />
          </g>
        ))}
    </>
  );
}
