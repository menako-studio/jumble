import { Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { NodeStatus } from '../../learn/progress.ts';

interface UnitBannerProps {
  /** Misalnya "Unit 2". */
  label: string;
  /** Nama topik, misalnya "Simple present". */
  title: string;
  /** Pola yang dipelajari, selalu dalam bahasa Inggris, misalnya "I play, she plays". */
  topic: string;
  /** `soon` berarti unit terdaftar di kursus tetapi belum punya isi. */
  status: NodeStatus | 'soon';
  /** Persen tahap selesai, 0..100; ditampilkan untuk unit yang terbuka. */
  percent?: number;
}

const tone: Record<UnitBannerProps['status'], string> = {
  done: 'bg-duo-green-deep border-duo-green-deeper text-white',
  active: 'bg-duo-green-deep border-duo-green-deeper text-white',
  locked: 'bg-slate-200 border-slate-300 text-ink-500',
  soon: 'bg-slate-100 border-slate-200 text-ink-500',
};

export function UnitBanner({ label, title, topic, status, percent = 0 }: UnitBannerProps) {
  const { t } = useTranslation();

  return (
    <div className={`flex items-center gap-4 self-stretch rounded-2xl border-b-4 px-[18px] py-3.5 lg:px-5 lg:py-4 ${tone[status]}`}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-black uppercase tracking-wider">{label}</span>
        <h2 lang="en" className="text-[21px] font-black leading-tight lg:text-[22px]">{title}</h2>
        <span lang="en" className="text-base font-extrabold leading-snug">{topic}</span>
      </div>

      {(status === 'done' || status === 'active') && (
        <span
          role="img"
          aria-label={t('learn.path.percent', { count: percent })}
          className="shrink-0 rounded-xl bg-duo-green-deeper px-3 py-1 text-lg font-black tabular-nums"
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
  );
}
