import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { Stage } from '../../learn/progress.ts';

const column = 'mx-auto w-full max-w-[560px] px-4';

interface SessionBarProps {
  phase: Stage;
  done: number;
  total: number;
  /** Di kuis: tirainya terbuka, jadi bar-nya berada di atas langit. Warnanya berganti sesudah tirai lewat. */
  day?: boolean;
}

/** Keluar ke peta, dan satu ruas kertas untuk tiap langkah di bagian ini. Warnanya ikut latar. */
export function SessionBar({ phase, done, total, day }: SessionBarProps) {
  const { t } = useTranslation();
  return (
    <header
      className={`relative z-10 mx-auto flex w-full max-w-[560px] shrink-0 items-center gap-2 pr-4 ${day ? 'text-nila transition-colors delay-300 duration-200 [--cincin:theme(colors.nila)] motion-reduce:transition-none' : ''}`}
    >
      <Link to="/lessons" aria-label={t('learn.session.exit')} className="grid h-14 w-14 shrink-0 place-items-center">
        <X aria-hidden="true" className="h-7 w-7" strokeWidth={3.4} />
      </Link>
      <div
        role="progressbar"
        aria-label={t(`learn.stage.${phase}`)}
        aria-valuemin={0}
        aria-valuenow={done}
        aria-valuemax={total}
        className="flex flex-1 gap-1.5"
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-3 flex-1 [clip-path:polygon(0_1px,100%_0,calc(100%-2px)_100%,2px_calc(100%-1px))] bg-current ${i < done ? '' : 'opacity-40'}`} />
        ))}
      </div>
    </header>
  );
}

const TABLE = { learn: '', practice: 'bg-kapur pt-3', quiz: 'bg-nila pt-3', done: 'bg-daun pt-4' };

interface StageFrameProps {
  /** Materi: adegan mengisi seluruh layar. Yang lain: adegan di atas, satu warna di bawah. */
  phase: keyof typeof TABLE;
  intro?: ReactNode;
  scene: ReactNode;
  children?: ReactNode;
  actions: ReactNode;
}

/** Kerangka isi sebuah langkah. Kalau layarnya pendek, adegannya yang mengecil. */
export function StageFrame({ phase, intro, scene, children, actions }: StageFrameProps) {
  return (
    <>
      {intro && <div className={`relative z-10 flex shrink-0 flex-col gap-1 pb-2 ${column}`}>{intro}</div>}
      <div className={`relative flex-1 ${phase === 'quiz' ? 'min-h-[96px]' : 'min-h-[160px]'}`}>
        <div className="absolute inset-0">{scene}</div>
      </div>
      <div className={`relative z-10 shrink-0 ${TABLE[phase]}`}>
        {children && <div className={column}>{children}</div>}
        <div className={`flex min-h-20 flex-wrap items-center gap-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 ${column}`}>
          {actions}
        </div>
      </div>
    </>
  );
}
