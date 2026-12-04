import { Link } from 'react-router-dom';
import { BookOpen, PencilLine, Trophy, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Stage } from '../../learn/progress.ts';
import { ProgressBar } from '../ui/ProgressBar';

interface SessionHeaderProps {
  /** Tahap yang sedang dijalani; menentukan label dan ikon. */
  phase: Stage;
  done: number;
  total: number;
  /** Saat kuis: satu ruas per soal menggantikan bar unit. */
  quiz?: { done: number; total: number };
}

const face = {
  learn: { Icon: BookOpen, color: 'text-sky-800' },
  practice: { Icon: PencilLine, color: 'text-emerald-800' },
  quiz: { Icon: Trophy, color: 'text-amber-800' },
} as const;

/** Bar atas sesi: keluar ke peta, nama tahap, dan kemajuan. Tahap yang sudah selesai tetap tersimpan. */
export function SessionHeader({ phase, done, total, quiz }: SessionHeaderProps) {
  const { t } = useTranslation();
  const { Icon, color } = face[phase];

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
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className={`flex items-center gap-1.5 text-[15px] font-black leading-none ${color}`}>
            <Icon aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2.6} />
            {t(`learn.stage.${phase}`)}
          </p>
          {quiz ? (
            <div
              role="progressbar"
              aria-label={t('learn.progress.quiz', quiz)}
              aria-valuemin={0}
              aria-valuenow={quiz.done}
              aria-valuemax={quiz.total}
              className="flex gap-1.5"
            >
              {Array.from({ length: quiz.total }, (_, i) => (
                <span key={i} className="progress-track flex-1">
                  <span
                    className={`progress-fill block !bg-amber-500 ${i < quiz.done ? 'w-full' : 'w-0'}`}
                  />
                </span>
              ))}
            </div>
          ) : (
            <div className="flex">
              <ProgressBar current={done} total={total} label={t('learn.progress.session')} />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
