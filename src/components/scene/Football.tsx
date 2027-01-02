import type { Ink } from './Actor.tsx';
import { Cut, Fold } from './Cut.tsx';
import { CLOTH } from './paper.ts';

/** Bola sepak. (0, 0) = tengahnya. */
export function Football({ ink }: { ink: Ink }) {
  const patch = ink(CLOTH.nila[0]);
  return (
    <>
      <Fold
        at={[[-7, -19], [8, -19], [18, -9], [20, 5], [11, 17], [-4, 20], [-17, 12], [-20, -3], [-16, -13]]}
        from={1}
        to={5}
        crease={[[6, 8], [12, -6]]}
        fill={[ink('#FFFFFF'), ink('#D5DEEC')]}
        bulge={0.09}
      />
      <Cut at={[[-1, -8], [7, -2], [4, 7], [-6, 7], [-9, -2]]} fill={patch} bulge={0} />
      <Cut at={[[-6, -19.5], [6, -20], [3, -14], [-4, -14]]} fill={patch} bulge={0} />
      <Cut at={[[18.5, -9], [20.5, 3], [15, 0], [14, -6]]} fill={patch} bulge={0} />
      <Cut at={[[-20.5, -3], [-18, 9], [-14, 4], [-15, -3]]} fill={patch} bulge={0} />
      <Cut at={[[-2, 20.5], [9, 18], [6, 13], [0, 14]]} fill={patch} bulge={0} />
    </>
  );
}
