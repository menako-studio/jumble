import { Flame, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { currentStreak } from '../../learn/progress.ts';
import { today, useLearnState } from '../../learn/storage.ts';

const chip =
  'flex min-h-11 items-center gap-1.5 rounded-2xl border-2 border-surface-border bg-white px-3 text-lg font-black text-ink-900';

/** Streak dan XP. Hanya angka dan ikon; keterangannya dibacakan untuk pembaca layar. */
export function StatsChips() {
  const { t } = useTranslation();
  const state = useLearnState();
  const streak = currentStreak(state, today());

  return (
    <div className="flex gap-2">
      <span className={chip}>
        <Flame aria-hidden="true" className="h-5 w-5 fill-duo-orange stroke-duo-orange-shadow" />
        <span aria-hidden="true">{streak}</span>
        <span className="sr-only">{t('learn.stats.streak', { count: streak })}</span>
      </span>
      <span className={chip}>
        <Zap aria-hidden="true" className="h-5 w-5 fill-duo-yellow stroke-yellow-700" />
        <span aria-hidden="true">{state.xp}</span>
        <span className="sr-only">{t('learn.stats.xp', { count: state.xp })}</span>
      </span>
    </div>
  );
}
