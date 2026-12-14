import { useTranslation } from 'react-i18next';
import { course, getUnitRef, playableOrder } from '../../content/index.ts';
import { pick, unitOrder } from '../../content/schema.ts';
import { dailyCount, dailyGoal, unitPercent } from '../../learn/progress.ts';
import { today, useLearnState } from '../../learn/storage.ts';
import { ProgressBar } from '../ui/ProgressBar';
import { useLang } from './useLang.ts';

export const card = 'rounded-2xl border-2 border-surface-border bg-white p-4';
export const cardTitle = 'text-lg font-black text-ink-900';

/** Bar dan angka "selesai/total". Angkanya sudah dibacakan oleh bar, jadi disembunyikan dari pembaca layar. */
export function BarWithCount({ done, total, label }: { done: number; total: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <ProgressBar current={done} total={total} label={label} />
      <span aria-hidden="true" className="min-w-8 text-right text-base font-black text-ink-700">
        {done}/{total}
      </span>
    </div>
  );
}

/** Satu topik: nama dan persen selesai. Persen sudah dibacakan oleh bar, jadi angkanya disembunyikan dari pembaca layar. */
function TopicRow({ id, title }: { id: string; title: string }) {
  const { t } = useTranslation();
  const percent = unitPercent(useLearnState(), id, playableOrder);

  return (
    <div className="flex flex-col gap-1.5">
      <p lang="en" className="text-base font-black text-ink-900">{title}</p>
      <div className="flex items-center gap-3">
        <ProgressBar current={percent} total={100} label={t('learn.progress.topic', { topic: title, count: percent })} />
        <span aria-hidden="true" className="min-w-11 text-right text-base font-black tabular-nums text-ink-700">
          {percent}%
        </span>
      </div>
    </div>
  );
}

/** Panel kanan di desktop: persen selesai tiap topik. */
export function TopicProgressCard() {
  const { t } = useTranslation();
  const lang = useLang();

  return (
    <section className={card} aria-labelledby="topic-progress-title">
      <h2 id="topic-progress-title" className={cardTitle}>
        {t('learn.progress.title')}
      </h2>
      <div className="mt-3 flex flex-col gap-4">
        {unitOrder(course).map((id) => (
          <TopicRow key={id} id={id} title={pick(getUnitRef(id)?.title, lang)} />
        ))}
      </div>
    </section>
  );
}

/** Tahap yang selesai hari ini, dibatasi sampai target supaya bar tidak pernah lewat penuh. */
function useDailyGoal(): { done: number; total: number } {
  const state = useLearnState();
  const total = dailyGoal(state);
  return { done: Math.min(dailyCount(state, today()), total), total };
}

/** Panel kanan di desktop: target harian. */
export function DailyGoalCard() {
  const { t } = useTranslation();
  const goal = useDailyGoal();

  return (
    <section className={card} aria-labelledby="daily-goal-title">
      <h2 id="daily-goal-title" className={cardTitle}>
        {t('learn.daily.title')}
      </h2>
      <p className="mb-3 mt-0.5 text-base font-bold text-ink-500">{t('learn.daily.goal', { n: goal.total })}</p>
      <BarWithCount {...goal} label={t('learn.daily.label')} />
    </section>
  );
}

/** Baris kedua bar atas di ponsel: target harian yang sama. */
export function DailyGoalRow() {
  const { t } = useTranslation();
  const goal = useDailyGoal();

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-black text-ink-700">{t('learn.daily.title')}</span>
      <div className="min-w-0 flex-1">
        <BarWithCount {...goal} label={t('learn.daily.label')} />
      </div>
    </div>
  );
}
