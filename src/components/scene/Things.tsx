import type { ReactNode } from 'react';
import type { Who } from '../../content/schema.ts';
import type { Ink } from './Actor.tsx';
import { Cut, Fold } from './Cut.tsx';
import { CLOTH, HAIR, INK, SKIN } from './paper.ts';
import type { Point, Tones } from './paper.ts';

const FUR = ['#E88B3A', '#C96F25'] as const;
const WOOD = ['#8A5230', '#6E3F22'] as const;

/** Kucing duduk menghadap anak. (0, 0) = tanah di antara kaki depannya. */
function Cat({ ink }: { ink: Ink }) {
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
      <Cut at={[[-7, -65], [-1, -62.5], [6, -65.5], [-0.5, -59.5]]} fill={dark} />
    </>
  );
}

/** Kotak susu dengan bercak sapi. */
function Milk({ ink }: { ink: Ink }) {
  const spot = ink(INK);
  return (
    <>
      <Cut at={[[-28, -86], [12, -86], [12, 0], [-28, 0]]} fill={ink('#FFFFFF')} bulge={0} />
      <Cut at={[[12, -86], [30, -90], [30, -5], [12, 0]]} fill={ink('#D5DEEC')} bulge={0} />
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
  return (
    <>
      <Cut at={[[-26, -122], [-22, -124], [0, -92], [-5, -90]]} fill={ink(INK)} bulge={0} />
      <Cut at={[[26, -126], [30, -123], [6, -90], [1, -92]]} fill={ink(INK)} bulge={0} />
      <Cut at={[[-38, -10], [-28, -10], [-32, 0], [-40, 0]]} fill={ink(INK)} bulge={0} />
      <Cut at={[[28, -10], [38, -10], [40, 0], [32, 0]]} fill={ink(INK)} bulge={0} />
      <Cut at={[[-56, -94], [56, -95], [56, -8], [-56, -8]]} fill={ink(CLOTH.nila[0])} bulge={0} />
      <Cut at={[[44, -95], [56, -95], [56, -8], [44, -8]]} fill={ink(CLOTH.nila[1])} bulge={0} />
      <Cut at={[[-47, -85], [38, -86], [38, -18], [-47, -17]]} fill={ink('#F7E0B5')} bulge={0} />
      <Cut at={[[8, -76], [20, -79], [28, -70], [24, -59], [11, -58], [4, -66]]} fill={ink(CLOTH.merah[0])} />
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

const THINGS: Partial<Record<Who, (props: { ink: Ink }) => ReactNode>> = { kucing: Cat, anjing: Dog, bola: Ball, buku: Book, susu: Milk, tv: Television, ikan: Fish };

/** Pemain yang bukan orang. */
export function Thing({ who, ink }: { who: Who; ink: Ink }) {
  const Art = THINGS[who];
  return Art ? <Art ink={ink} /> : null;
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
