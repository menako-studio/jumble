import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ProgressBar } from '../ui/ProgressBar';

/** Bar atas sesi: keluar ke peta dan kemajuan unit. Tahap yang sudah selesai tetap tersimpan. */
export function SessionHeader({ done, total }: { done: number; total: number }) {
  const { t } = useTranslation();

  return (
    <header className="border-b-2 border-surface-border bg-white px-4 py-2.5">
      <div className="mx-auto flex w-full max-w-[560px] items-center gap-3.5">
        <Link
          to="/lessons"
          aria-label={t('learn.session.exit')}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-ink-700 hover:bg-slate-200"
        >
          <X aria-hidden="true" className="h-6 w-6" strokeWidth={2.6} />
        </Link>
        <ProgressBar current={done} total={total} label={t('learn.progress.session')} />
      </div>
    </header>
  );
}
