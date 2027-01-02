import { memo } from 'react';
import type { ReactNode } from 'react';
import type { Decor, Place } from '../../content/schema.ts';
import { Cut, Rod } from './Cut.tsx';
import { CLOTH } from './paper.ts';
import type { Point } from './paper.ts';
import { Thing } from './Things.tsx';

// Tempat meluber jauh ke luar bidang pandang, supaya adegan mengisi layar selebar apa pun.
const EDGE = 1600;
const DEEP = 900;

const band = (left: number, right: number): Point[] => [[-EDGE, left], [0, (left + right) / 2 - 3], [EDGE, right], [EDGE, DEEP], [-EDGE, DEEP]];

function Repeat({ every, children }: { every: number; children: ReactNode }) {
  const count = Math.ceil(EDGE / every);
  return Array.from({ length: count * 2 + 1 }, (_, i) => (
    <g key={i} transform={`translate(${(i - count) * every} 0)`}>
      {children}
    </g>
  ));
}

/** Rumah kampung. (0, 0) = tengah dasarnya. */
export function House() {
  return (
    <>
      <Cut at={[[-72, -66], [40, -66], [40, 0], [-72, 0]]} fill="#E9DDBB" bulge={0} />
      <Cut at={[[40, -66], [76, -66], [76, 0], [40, 0]]} fill="#CDBD93" bulge={0} />
      <Cut at={[[-26, -46], [0, -47], [0, 0], [-26, 0]]} fill="#8FC3D4" bulge={0} />
      <Cut at={[[-60, -46], [-38, -46], [-38, -24], [-60, -24]]} fill="#8FC3D4" bulge={0} />
      <Cut at={[[-92, -62], [-50, -118], [34, -120], [50, -62]]} fill="#C77E5B" bulge={0} />
      <Cut at={[[34, -120], [58, -118], [96, -62], [50, -62]]} fill="#A9623F" bulge={0} />
    </>
  );
}

interface PlaceProps {
  decor: readonly Decor[];
}

/** Halaman rumah: pagar bambu, rumput, lalu tanah tempat pemain berdiri. */
function Yard({ decor }: PlaceProps) {
  return (
    <>
      <rect x={-EDGE} y={-EDGE} width={EDGE * 2} height={EDGE * 2} fill="#A8DCEB" />
      {/* Di kanan, supaya tangan di antara dua pemain terlihat di depan langit. */}
      {!decor.includes('kandang') && (
        <g transform="translate(122 -56) scale(0.85)">
          <House />
        </g>
      )}
      <Cut at={[[-EDGE, -88], [EDGE, -90], [EDGE, -83], [-EDGE, -81]]} fill="#D9B45F" bulge={0} />
      <Cut at={[[-EDGE, -70], [EDGE, -69], [EDGE, -62], [-EDGE, -63]]} fill="#BD9747" bulge={0} />
      <Repeat every={34}>
        <Cut at={[[-4, -102], [1, -106], [5, -101], [4, -50], [-4, -50]]} fill="#D9B45F" bulge={0} />
        <Cut at={[[1, -106], [5, -101], [4, -50], [1, -50]]} fill="#BD9747" bulge={0} />
      </Repeat>
      <Cut at={band(-54, -56)} fill="#9CCB8A" bulge={0} />
      <Cut at={band(-22, -20)} fill="#EBC48E" bulge={0} />
    </>
  );
}

/** Di dalam rumah: dinding, jendela, dan lantai tegel. */
function Home({ decor }: PlaceProps) {
  const night = decor.includes('malam');
  const morning = decor.includes('pagi');
  // Jendela pindah ke tempat yang tidak tertutup pemain, dan hilang kalau ada benda yang harus terbaca di sana.
  const window = decor.includes('foto') || decor.includes('kue') || decor.includes('susu') || decor.includes('kasur') || decor.includes('panci') || decor.includes('kamar') ? null : decor.includes('kursi') ? -66 : night || morning ? 84 : 0;
  return (
    <>
      <rect x={-EDGE} y={-EDGE} width={EDGE * 2} height={EDGE * 2} fill={night ? '#8DBE9B' : '#CDE6CF'} />
      {window !== null && (
        <g transform={`translate(${window} -24)`}>
          <Cut at={[[-46, -226], [41, -226], [41, -126], [-46, -126]]} fill="#F7FBF4" bulge={0} />
          <Cut at={[[-38, -218], [33, -218], [33, -134], [-38, -134]]} fill={night ? CLOTH.nila[0] : morning ? '#F8CB9B' : '#A8DCEB'} bulge={0} />
          {/* Matahari terbit. */}
          {morning && <Cut at={[[-30, -134], [-27, -153], [-14, -166], [6, -166], [20, -153], [24, -134]]} fill={CLOTH.kunyit[0]} />}
          {/* Bulan sabit. */}
          {night && <Cut at={[[16, -208], [25, -198], [26, -184], [17, -174], [6, -176], [14, -182], [17, -191], [15, -200]]} fill={CLOTH.kunyit[0]} />}
          <Cut at={[[-6, -218], [1, -218], [1, -134], [-6, -134]]} fill="#F7FBF4" bulge={0} />
          <Cut at={[[-52, -126], [47, -126], [47, -117], [-52, -117]]} fill="#DDE9DC" bulge={0} />
        </g>
      )}
      <Cut at={[[-EDGE, -48], [EDGE, -50], [EDGE, -34], [-EDGE, -34]]} fill="#8DBE9B" bulge={0} />
      <rect x={-EDGE} y={-36} width={EDGE * 2} height={DEEP} fill="#EBC48E" />
      <Cut at={[[-EDGE, -9], [EDGE, -10], [EDGE, -7], [-EDGE, -6]]} fill="#DDB279" bulge={0} />
      <Repeat every={86}>
        <Cut at={[[18, -36], [21, -36], [27, DEEP / 2], [20, DEEP / 2]]} fill="#DDB279" bulge={0} />
      </Repeat>
    </>
  );
}

/** Gedung sekolah. (0, 0) = tengah dasarnya. */
export function SchoolHouse() {
  return (
    <>
      <Cut at={[[-210, -72], [210, -72], [210, 0], [-210, 0]]} fill="#E9DDBB" bulge={0} />
      <Cut at={[[-226, -68], [-196, -116], [196, -116], [226, -68]]} fill="#C77E5B" bulge={0} />
      {[-180, -128, -76, 46, 98, 150].map((x) => (
        <Cut key={x} at={[[x, -54], [x + 34, -54], [x + 34, -26], [x, -26]]} fill="#8FC3D4" bulge={0} />
      ))}
      <Cut at={[[-18, -58], [18, -58], [18, 0], [-18, 0]]} fill="#8FC3D4" bulge={0} />
    </>
  );
}

/** Sekolah, dilihat dari halamannya. */
function School() {
  return (
    <>
      <rect x={-EDGE} y={-EDGE} width={EDGE * 2} height={EDGE * 2} fill="#A8DCEB" />
      <g transform="translate(0 -54)">
        <SchoolHouse />
      </g>
      <Cut at={band(-56, -54)} fill="#9CCB8A" bulge={0} />
      <Cut at={band(-26, -24)} fill="#EBC48E" bulge={0} />
    </>
  );
}

/** Gapura dengan papan nama. Tingginya melewati kepala anak, jadi tulisannya tidak pernah tertutup. */
export function Gate() {
  return (
    <>
      {[-152, 140].map((x) => (
        <g key={x}>
          <Cut at={[[x, -226], [x + 8, -226], [x + 8, -8], [x, -8]]} fill={CLOTH.nila[0]} bulge={0} />
          <Cut at={[[x + 6, -226], [x + 12, -226], [x + 12, -8], [x + 6, -8]]} fill={CLOTH.nila[1]} bulge={0} />
        </g>
      ))}
      <Cut at={[[-160, -262], [161, -264], [160, -222], [-158, -221]]} fill={CLOTH.nila[0]} bulge={0} />
      <text x={0} y={-231} textAnchor="middle" fontSize={34} fontWeight={800} className="font-atkinson" fill="#FFFFFF">
        Sekolah
      </text>
    </>
  );
}

/** Ruang kelas: papan tulis dengan huruf kapur. */
function Classroom() {
  return (
    <>
      <rect x={-EDGE} y={-EDGE} width={EDGE * 2} height={EDGE * 2} fill="#F3E6C4" />
      <Cut at={[[-166, -256], [166, -258], [166, -92], [-166, -90]]} fill="#8A5230" bulge={0} />
      <Cut at={[[-158, -248], [158, -250], [158, -100], [-158, -98]]} fill="#5E9A83" bulge={0} />
      <text x={74} y={-222} textAnchor="middle" fontSize={32} letterSpacing={10} fontWeight={700} className="font-atkinson" fill="#FFFFFF">
        ABC
      </text>
      <Cut at={[[-EDGE, -48], [EDGE, -50], [EDGE, -34], [-EDGE, -34]]} fill="#D9C38F" bulge={0} />
      <rect x={-EDGE} y={-36} width={EDGE * 2} height={DEEP} fill="#EBC48E" />
      <Cut at={[[-EDGE, -9], [EDGE, -10], [EDGE, -7], [-EDGE, -6]]} fill="#DDB279" bulge={0} />
    </>
  );
}

/** Jalan ke sekolah, ke taman, atau pulang. Tujuannya selalu di kanan, di ujung jalan. */
function Road({ decor }: PlaceProps) {
  const school = !decor.includes('ke-taman') && !decor.includes('ke-rumah');
  return (
    <>
      <rect x={-EDGE} y={-EDGE} width={EDGE * 2} height={EDGE * 2} fill="#A8DCEB" />
      {school && (
        <g transform="translate(58 -60) scale(0.3)">
          <Cut at={[[-12, -300], [-4, -300], [-4, -110], [-12, -110]]} fill={CLOTH.nila[0]} bulge={0} />
          <Cut at={[[-4, -298], [76, -300], [76, -272], [-4, -270]]} fill={CLOTH.merah[0]} bulge={0} />
          <Cut at={[[-4, -270], [76, -272], [76, -244], [-4, -242]]} fill="#FFFFFF" bulge={0} />
          <SchoolHouse />
        </g>
      )}
      {decor.includes('ke-taman') && (
        <g transform="translate(114 -56) scale(0.58)">
          <Tree />
          <g transform="translate(-36 0)">
            <Thing who="ayunan" ink={(color) => color} />
          </g>
          <g transform="translate(66 0)">
            <Slide />
          </g>
        </g>
      )}
      {decor.includes('ke-rumah') && (
        <g transform="translate(112 -56) scale(0.66)">
          <House />
        </g>
      )}
      <Cut at={band(-62, -60)} fill="#9CCB8A" bulge={0} />
      <Cut at={band(-26, -24)} fill="#EBC48E" bulge={0} />
      <g transform={`translate(${school ? 0 : 46} 0)`}>
        <Cut at={[[52, -61], [64, -61], [58, -22], [-2, -22]]} fill="#EBC48E" bulge={0} />
      </g>
    </>
  );
}

/** Pohon. (0, 0) = pangkal batangnya. */
function Tree() {
  return (
    <>
      <Cut at={[[-7, -60], [7, -60], [9, 0], [-9, 0]]} fill="#8A5230" bulge={0} />
      <Cut at={[[-46, -62], [-40, -110], [-4, -140], [36, -116], [48, -68], [6, -48]]} fill="#5E9A4E" />
    </>
  );
}

/** Perosotan, tangganya di kiri. */
function Slide() {
  return (
    <>
      {[-34, -14].map((x) => (
        <Rod key={x} a={[x, -124]} b={[x, 0]} w={6} fill={CLOTH.biru[1]} />
      ))}
      {[-96, -72, -48, -24].map((y) => (
        <Rod key={y} a={[-34, y]} b={[-14, y]} w={5} fill={CLOTH.biru[0]} />
      ))}
      <Cut at={[[-36, -106], [-4, -106], [30, -24], [52, -12], [52, 0], [24, -6], [-12, -92], [-36, -94]]} fill={CLOTH.kunyit[0]} bulge={0} />
    </>
  );
}

/** Taman bermain: ayunan di kiri, perosotan di kanan. */
function Park() {
  return (
    <>
      <rect x={-EDGE} y={-EDGE} width={EDGE * 2} height={EDGE * 2} fill="#A8DCEB" />
      <Repeat every={150}>
        <g transform="translate(0 -50)">
          <Tree />
        </g>
      </Repeat>
      <Cut at={band(-60, -58)} fill="#9CCB8A" bulge={0} />
      <g transform="translate(-102 -26) scale(0.86)">
        <Thing who="ayunan" ink={(color) => color} />
      </g>
      <g transform="translate(112 -26)">
        <Slide />
      </g>
    </>
  );
}

const JAR = ['#F2B233', '#C9303E', '#8FD3A6'];

/** Di dalam warung: rak toples. Mejanya digambar bersama bendanya. */
function Stall() {
  return (
    <>
      <rect x={-EDGE} y={-EDGE} width={EDGE * 2} height={EDGE * 2} fill="#E3C795" />
      <Repeat every={40}>
        <Cut at={[[-20, -EDGE], [-18, -EDGE], [-18, 0], [-20, 0]]} fill="#D3B37C" bulge={0} />
      </Repeat>
      <Cut at={[[-EDGE, -196], [EDGE, -197], [EDGE, -187], [-EDGE, -186]]} fill="#6E3F22" bulge={0} />
      <Repeat every={44}>
        <g transform="translate(22 -196)">
          <Cut at={[[-15, -42], [15, -42], [16, 0], [-16, 0]]} fill="#DDEFF4" bulge={0} />
          <Cut at={[[-17, -51], [17, -51], [16, -41], [-16, -41]]} fill="#C9303E" bulge={0} />
        </g>
      </Repeat>
      {JAR.map((fill, j) => (
        <Repeat key={fill} every={132}>
          <g transform={`translate(${22 + (j - 1) * 44} -196)`}>
            <Cut at={[[-12, -28], [12, -30], [12, -3], [-12, -3]]} fill={fill} bulge={0} />
          </g>
        </Repeat>
      ))}
      <rect x={-EDGE} y={-36} width={EDGE * 2} height={DEEP} fill="#CFA36B" />
    </>
  );
}

const PLACE: Record<Place, (props: PlaceProps) => ReactNode> = {
  halaman: Yard,
  sekolah: School,
  kelas: Classroom,
  rumah: Home,
  warung: Stall,
  jalan: Road,
  taman: Park,
};

export const PlaceArt = memo(function PlaceArt({ place, decor }: PlaceProps & { place: Place }) {
  const Art = PLACE[place];
  return <Art decor={decor} />;
});
