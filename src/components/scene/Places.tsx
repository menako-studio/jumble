import type { ReactNode } from 'react';
import { Cut } from './Cut.tsx';
import type { Point } from './paper.ts';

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

/** Rumah kampung di kejauhan. (0, 0) = tengah dasarnya. */
function House() {
  return (
    <>
      <Cut at={[[-72, -66], [40, -66], [40, 0], [-72, 0]]} fill="#E9DDBB" bulge={0} />
      <Cut at={[[40, -66], [76, -66], [76, 0], [40, 0]]} fill="#CDBD93" bulge={0} />
      <Cut at={[[-26, -46], [0, -47], [0, 0], [-26, 0]]} fill="#3F7A94" bulge={0} />
      <Cut at={[[-60, -46], [-38, -46], [-38, -24], [-60, -24]]} fill="#3F7A94" bulge={0} />
      <Cut at={[[-92, -62], [-50, -118], [34, -120], [50, -62]]} fill="#C77E5B" bulge={0} />
      <Cut at={[[34, -120], [58, -118], [96, -62], [50, -62]]} fill="#A9623F" bulge={0} />
    </>
  );
}

/** Halaman rumah: pagar bambu, rumput, lalu tanah tempat pemain berdiri. */
function Yard() {
  return (
    <>
      <rect x={-EDGE} y={-EDGE} width={EDGE * 2} height={EDGE * 2} fill="#A8DCEB" />
      {/* Di kanan, supaya tangan di antara dua pemain terlihat di depan langit. */}
      <g transform="translate(122 -56) scale(1.12)">
        <House />
      </g>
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
function Home() {
  return (
    <>
      <rect x={-EDGE} y={-EDGE} width={EDGE * 2} height={EDGE * 2} fill="#CDE6CF" />
      <Repeat every={420}>
        <g transform="translate(-66 -24)">
          <Cut at={[[-46, -226], [41, -226], [41, -126], [-46, -126]]} fill="#F7FBF4" bulge={0} />
          <Cut at={[[-38, -218], [33, -218], [33, -134], [-38, -134]]} fill="#A8DCEB" bulge={0} />
          <Cut at={[[-6, -218], [1, -218], [1, -134], [-6, -134]]} fill="#F7FBF4" bulge={0} />
          <Cut at={[[-52, -126], [47, -126], [47, -117], [-52, -117]]} fill="#DDE9DC" bulge={0} />
        </g>
      </Repeat>
      <Cut at={[[-EDGE, -48], [EDGE, -50], [EDGE, -34], [-EDGE, -34]]} fill="#8DBE9B" bulge={0} />
      <rect x={-EDGE} y={-36} width={EDGE * 2} height={DEEP} fill="#EBC48E" />
      <Cut at={[[-EDGE, -9], [EDGE, -10], [EDGE, -7], [-EDGE, -6]]} fill="#DDB279" bulge={0} />
      <Repeat every={86}>
        <Cut at={[[18, -36], [21, -36], [27, DEEP / 2], [20, DEEP / 2]]} fill="#DDB279" bulge={0} />
      </Repeat>
    </>
  );
}

const PLACE = { halaman: Yard, rumah: Home } as const;

export function PlaceArt({ place }: { place: string }) {
  const Art = PLACE[place as keyof typeof PLACE];
  return Art ? <Art /> : null;
}
