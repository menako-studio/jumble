import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { course, playableOrder, units } from '../../content/index.ts';
import { pick } from '../../content/schema.ts';
import { STAGES, activeNode, nodeStatus, unitStatus } from '../../learn/progress.ts';
import { useLearnState, useUnitStars } from '../../learn/storage.ts';
import { NodeSheet } from './NodeSheet';
import { PathNode } from './PathNode';
import { TenseHeading } from './ProgressCards';
import { UnitBanner } from './UnitBanner';
import { useLang } from './useLang.ts';

/** Jalur belajar: tiap unit adalah banner dan tiga titik (Materi, Latihan, Kuis). */
export function LearnPath() {
  const { t } = useTranslation();
  const lang = useLang();
  const state = useLearnState();
  const stars = useUnitStars();
  const activeRef = useRef<HTMLButtonElement>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const active = activeNode(state, playableOrder);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, []);

  const toggleSheet = () => {
    // Bawa titik ke tengah dulu supaya lembar tidak menutupinya.
    if (!sheetOpen) activeRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    setSheetOpen(!sheetOpen);
  };
  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    activeRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="flex flex-col gap-8">
      {course.tenses.map((tense) => (
        <div key={tense.id} className="flex flex-col gap-6">
          <TenseHeading tense={tense} />

          {tense.units.map((ref, i) => {
            const label = t('learn.path.unitLabel', { tense: pick(tense.label, lang), n: i + 1 });
            const playable = ref.id in units;
            const status = playable ? unitStatus(state, playableOrder, ref.id) : 'soon';
            const showNodes = status === 'done' || status === 'active';
            const side = playableOrder.indexOf(ref.id) % 2 === 0 ? 'right' : 'left';

            return (
              <section key={ref.id} aria-label={label} className="flex flex-col items-center gap-3">
                <div className="mb-1 self-stretch">
                  <UnitBanner label={label} title={pick(ref.title, lang)} topic={ref.topic} status={status} stars={stars[ref.id]} />
                </div>
                {showNodes &&
                  STAGES.map((stage, n) => {
                    const node = nodeStatus(state, playableOrder, ref.id, stage);
                    return (
                      <PathNode
                        key={stage}
                        unitId={ref.id}
                        stage={stage}
                        status={node}
                        continuing={(state.stages[ref.id] ?? 0) > 0}
                        shift={n === 1 ? side : 'none'}
                        activeRef={node === 'active' ? activeRef : undefined}
                        open={node === 'active' && sheetOpen}
                        onToggle={node === 'active' ? toggleSheet : undefined}
                      />
                    );
                  })}
              </section>
            );
          })}
        </div>
      ))}
      {sheetOpen && active && (
        <NodeSheet
          unitId={active.unitId}
          stage={active.stage}
          continuing={(state.stages[active.unitId] ?? 0) > 0}
          onClose={closeSheet}
        />
      )}
    </div>
  );
}
