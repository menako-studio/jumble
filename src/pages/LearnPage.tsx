import { useTranslation } from 'react-i18next';
import { LearnLayout } from '../components/learn/LearnLayout';
import { LearnPath } from '../components/learn/LearnPath';
import { DailyGoalCard, TenseProgressCard } from '../components/learn/ProgressCards';
import { StatsChips } from '../components/learn/StatsChips';

/** Peta belajar: satu jalur, satu titik aktif. */
export function LearnPage() {
  const { t } = useTranslation();

  return (
    <LearnLayout
      aside={
        <>
          <StatsChips />
          <DailyGoalCard />
          <TenseProgressCard />
        </>
      }
    >
      <h1 className="sr-only">{t('learn.nav.learn')}</h1>
      <LearnPath />
    </LearnLayout>
  );
}
