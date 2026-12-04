import { Lock, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { NodeStatus } from '../../learn/progress.ts';

interface UnitBannerProps {
  /** Misalnya "Present, unit 2". */
  label: string;
  /** Nama unit, misalnya "Setiap hari". */
  title: string;
  /** Pola yang dipelajari, selalu dalam bahasa Inggris, misalnya "I play, she plays". */
  topic: string;
  /** `soon` berarti unit terdaftar di kursus tetapi belum punya isi. */
  status: NodeStatus | 'soon';
  /** Bintang terbaik unit ini; hanya ditampilkan bila unit selesai. */
  stars?: number;
}

const tone: Record<UnitBannerProps['status'], string> = {
  done: 'bg-duo-green-deep border-duo-green-deeper text-white',
  active: 'bg-duo-green-deep border-duo-green-deeper text-white',
  locked: 'bg-slate-200 border-slate-300 text-ink-500',
  soon: 'bg-slate-100 border-slate-200 text-ink-500',
};

export function UnitBanner({ label, title, topic, status, stars = 0 }: UnitBannerProps) {
  const { t } = useTranslation();

  return (
    <div className={`flex items-center gap-4 self-stretch rounded-2xl border-b-4 px-[18px] py-3.5 lg:px-5 lg:py-4 ${tone[status]}`}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-black uppercase tracking-wider">{label}</span>
        <h2 className="text-[21px] font-black leading-tight lg:text-[22px]">{title}</h2>
        <span lang="en" className="text-base font-extrabold leading-snug">{topic}</span>
      </div>

      {status === 'done' && (
        <span role="img" aria-label={t('learn.path.stars', { count: stars })} className="flex gap-0.5">
          {[0, 1, 2].map((i) => (
            <Star
              key={i}
              aria-hidden="true"
              className={`h-[26px] w-[26px] ${
                i < stars
                  ? 'fill-duo-yellow stroke-duo-yellow-shadow'
                  : 'fill-duo-green-deeper stroke-duo-green-deeper'
              }`}
            />
          ))}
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
