import type { Ink } from './Actor.tsx';
import { Cut, Fold } from './Cut.tsx';
import { INK } from './paper.ts';

const FUR = ['#E88B3A', '#C96F25'] as const;
const WOOD = ['#8A5230', '#6E3F22'] as const;

/** Kucing duduk menghadap anak. (0, 0) = tanah di antara kaki depannya. */
export function Cat({ ink }: { ink: Ink }) {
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
