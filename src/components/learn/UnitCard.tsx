import type { Ref } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, Lock, Pencil, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { pick } from '../../content/schema.ts';
import type { CourseUnitRef } from '../../content/schema.ts';
import { STAGES, nodeStatus, unitPercent, unitStatus } from '../../learn/progress.ts';
import type { LearnState, NodeStatus, Stage } from '../../learn/progress.ts';
import { useLang } from './useLang.ts';

interface UnitCardProps {
  unit: CourseUnitRef;
  /** Nomor unit dalam kursus, mulai dari 1. */
  n: number;
  /** `false` berarti unit terdaftar di kursus tetapi belum punya isi. */
  playable: boolean;
  state: LearnState;
  /** Urutan unit yang punya isi; menentukan unit mana yang terbuka. */
  order: string[];
  /** Diisi untuk langkah aktif, supaya peta bisa menggulirnya ke tengah layar. */
  activeRef?: Ref<HTMLAnchorElement>;
}

const stageIcon = { learn: BookOpen, practice: Pencil, quiz: Trophy } as const;

const tile =
  'flex min-h-[92px] flex-col items-center justify-center gap-1 rounded-2xl border-2 border-b-4 px-1.5 py-2 text-center';
const pressable = 'motion-safe:transition-transform motion-safe:active:translate-y-0.5';

function StageTile({
  unitId,
  stage,
  status,
  continuing,
  activeRef,
}: {
  unitId: string;
  stage: Stage;
  status: NodeStatus;
  continuing: boolean;
  activeRef?: Ref<HTMLAnchorElement>;
}) {
  const { t } = useTranslation();
  const name = t(`learn.stage.${stage}`);
  const to = `/play/${unitId}?stage=${stage}`;
  const Icon = stageIcon[stage];

  if (status === 'locked') {
    return (
      <div className={`${tile} border-slate-300 bg-slate-100 text-ink-500`}>
        <Lock aria-hidden="true" className="h-6 w-6" strokeWidth={2.4} />
        <span className="text-base font-black">{name}</span>
        <span className="sr-only">{t('learn.path.locked')}</span>
      </div>
    );
  }

  if (status === 'done') {
    return (
      <Link
        to={to}
        aria-label={t('learn.path.done', { stage: name })}
        className={`${tile} ${pressable} border-duo-yellow-shadow bg-duo-yellow text-yellow-950`}
      >
        <Check aria-hidden="true" className="h-7 w-7" strokeWidth={3.2} />
        <span className="text-base font-black">{name}</span>
      </Link>
    );
  }

  return (
    <Link
      ref={activeRef}
      to={to}
      className={`${tile} ${pressable} border-duo-green-deeper bg-duo-green-deep text-white hover:bg-duo-green-ink`}
    >
      <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={2.6} />
      <span className="text-base font-black">{name}</span>
      <span className="text-sm font-black uppercase tracking-wider">{t(continuing ? 'learn.path.continue' : 'learn.path.start')}</span>
    </Link>
  );
}

/** Satu modul belajar: nama topik, persen selesai, dan tiga langkahnya dalam satu baris. */
export function UnitCard({ unit, n, playable, state, order, activeRef }: UnitCardProps) {
  const { t } = useTranslation();
  const lang = useLang();
  const status = playable ? unitStatus(state, order, unit.id) : 'soon';
  const open = status === 'done' || status === 'active';
  const percent = unitPercent(state, unit.id, order);
  const continuing = (state.stages[unit.id] ?? 0) > 0;

  return (
    <section
      aria-label={t('learn.path.unitLabel', { n })}
      className={`flex flex-col gap-3 rounded-3xl border-2 p-4 ${
        open ? 'border-surface-border bg-white' : 'border-slate-200 bg-slate-100 text-ink-500'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-sm font-black uppercase tracking-wider text-ink-500">{t('learn.path.unitLabel', { n })}</span>
          <h2 lang="en" className={`text-[22px] font-black leading-tight ${open ? 'text-ink-900' : ''}`}>
            {pick(unit.title, lang)}
          </h2>
          <span lang="en" className="text-base font-extrabold leading-snug text-ink-700">
            {unit.topic}
          </span>
        </div>

        {open && (
          <span
            role="img"
            aria-label={t('learn.path.percent', { count: percent })}
            className={`shrink-0 rounded-xl px-3 py-1 text-lg font-black tabular-nums ${
              status === 'done' ? 'bg-duo-green-deep text-white' : 'bg-surface-canvas text-ink-700'
            }`}
          >
            {percent}%
          </span>
        )}
        {status === 'locked' && (
          <>
            <Lock aria-hidden="true" className="h-6 w-6 shrink-0" strokeWidth={2.4} />
            <span className="sr-only">{t('learn.path.locked')}</span>
          </>
        )}
        {status === 'soon' && (
          <span className="shrink-0 rounded-xl border-2 border-slate-300 px-3 py-1 text-sm font-black uppercase tracking-wider">
            {t('learn.path.soon')}
          </span>
        )}
      </div>

      {open && (
        <div className="grid grid-cols-3 gap-2">
          {STAGES.map((stage) => {
            const node = nodeStatus(state, order, unit.id, stage);
            return (
              <StageTile
                key={stage}
                unitId={unit.id}
                stage={stage}
                status={node}
                continuing={continuing}
                activeRef={node === 'active' ? activeRef : undefined}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
