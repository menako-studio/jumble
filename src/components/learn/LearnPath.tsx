import { useEffect, useRef } from 'react';
import { course, playableOrder, units } from '../../content/index.ts';
import { activeNode } from '../../learn/progress.ts';
import { useLearnState } from '../../learn/storage.ts';
import { UnitCard } from './UnitCard';

const allUnits = course.tenses.flatMap((tense) => tense.units);

/** Peta belajar: satu kartu per modul, berurutan. Hanya langkah aktif yang berwarna hijau. */
export function LearnPath() {
  const state = useLearnState();
  const activeRef = useRef<HTMLAnchorElement>(null);
  const active = activeNode(state, playableOrder);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, []);

  return (
    <div className="flex flex-col gap-4">
      {allUnits.map((unit, i) => (
        <UnitCard
          key={unit.id}
          unit={unit}
          n={i + 1}
          playable={unit.id in units}
          state={state}
          order={playableOrder}
          activeRef={active?.unitId === unit.id ? activeRef : undefined}
        />
      ))}
    </div>
  );
}
