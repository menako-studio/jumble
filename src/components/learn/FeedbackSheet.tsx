import { Check, X } from 'lucide-react';
import { PrimaryButton } from './PrimaryButton';

interface FeedbackSheetProps {
  tone: 'correct' | 'retry' | 'wrong';
  title: string;
  lines: string[];
  /** Teks XP yang didapat, misalnya "+10 XP". */
  xp?: string;
  actionLabel: string;
  onAction: () => void;
  /** Aksi kecil di samping aksi utama, misalnya "Kenapa?". */
  secondary?: { label: string; onClick: () => void };
}

const sheet = {
  correct: 'feedback-drawer--correct',
  wrong: 'feedback-drawer--incorrect',
  retry: 'border-t-2 border-amber-200 bg-amber-50',
} as const;

const titleColor = {
  correct: 'text-feedback-mintText',
  wrong: 'text-feedback-coralText',
  retry: 'text-amber-900',
} as const;

const lineColor = {
  correct: 'text-feedback-mintText',
  wrong: 'text-red-900',
  retry: 'text-amber-900',
} as const;

const buttonTone = { correct: 'go', wrong: 'wrong', retry: 'retry' } as const;

/** Umpan balik setelah "Periksa". Menggantikan kaki layar dan membawa aksi berikutnya. */
export function FeedbackSheet({ tone, title, lines, xp, actionLabel, onAction, secondary }: FeedbackSheetProps) {
  return (
    <section
      aria-live="polite"
      className={`anim-sheet ${sheet[tone]} px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3`}
    >
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            {tone === 'correct' && (
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-duo-green-dark text-white">
                <Check className="h-6 w-6" strokeWidth={3.2} />
              </span>
            )}
            {tone === 'wrong' && (
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-duo-red-shadow text-white">
                <X className="h-6 w-6" strokeWidth={3.2} />
              </span>
            )}
            <p className={`flex-1 text-2xl font-black leading-tight ${titleColor[tone]}`}>{title}</p>
            {xp && (
              <span className="shrink-0 rounded-full border-2 border-duo-green bg-white px-3 py-1 text-base font-black text-feedback-mintText">
                {xp}
              </span>
            )}
          </div>
          {lines.map((line, i) => (
            <p
              key={i}
              className={`text-lg leading-snug ${i === 0 ? 'font-black' : 'font-bold'} ${lineColor[tone]}`}
            >
              {line}
            </p>
          ))}
        </div>
        <div className="flex items-stretch gap-3">
          {secondary && (
            <button
              type="button"
              onClick={secondary.onClick}
              className={`min-h-14 shrink-0 rounded-2xl border-2 border-b-4 border-surface-border bg-white px-4 text-base font-black ${titleColor[tone]} hover:bg-slate-50 active:translate-y-0.5 active:border-b-2`}
            >
              {secondary.label}
            </button>
          )}
          <div className="min-w-0 flex-1">
            <PrimaryButton tone={buttonTone[tone]} onClick={onAction} autoFocus>
              {actionLabel}
            </PrimaryButton>
          </div>
        </div>
      </div>
    </section>
  );
}
