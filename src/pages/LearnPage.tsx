import { useTranslation } from 'react-i18next';
import { LearnLayout } from '../components/learn/LearnLayout';
import { KampungMap } from '../components/map/KampungMap.tsx';

/** Peta belajar: satu kampung, satu lahan aktif. */
export function LearnPage() {
  const { t } = useTranslation();

  return (
    <LearnLayout>
      <h1 className="sr-only">{t('learn.nav.learn')}</h1>
      <KampungMap />
    </LearnLayout>
  );
}
