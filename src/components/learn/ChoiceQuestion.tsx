import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { UnitQuestion } from '../../content/schema.ts';
import type { QuestionMode, Verdict } from './QuestionView';
import { useLang } from './useLang.ts';

interface ChoiceQuestionProps {
  question: UnitQuestion;
  options: string[];
  disabled: boolean;
  value: string | null;
  onChange: (value: string) => void;
  verdict: Verdict;
  /** Pilihan yang sudah dicoba dan salah pada percobaan pertama latihan. */
  ruledOut: string | null;
  mode: QuestionMode;
}

const BLANK = '_____';

const option =
  'flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-b-4 px-4 text-[22px] font-black';
const idle = 'border-surface-border bg-white text-ink-900 hover:bg-sky-50';
const picked = 'border-duo-blue bg-sky-50 text-sky-800';
const good = 'border-duo-green bg-feedback-mint text-feedback-mintText';
const bad = 'border-duo-red bg-feedback-coral text-feedback-coralText';
const tried = 'border-amber-500 bg-amber-50 text-amber-900';
const faded = 'border-surface-border bg-white text-ink-500';

/** Soal pilihan: isi kalimat rumpang atau pilih jawaban. Pilihan bersusun ke bawah, selebar layar. */
export function ChoiceQuestion({ question, options, disabled, value, onChange, verdict, ruledOut, mode }: ChoiceQuestionProps) {
  const { t } = useTranslation();
  const lang = useLang();
  const isBlank = question.type === 'fill_in_blank';
  const [before, after] = isBlank ? question.prompt.split(BLANK) : [question.prompt, ''];
  const translated = lang === 'id' ? question.prompt_id : undefined;
  const answer = typeof question.correctAnswer === 'string' ? question.correctAnswer : '';

  const look = (text: string): { className: string; mark: 'check' | 'x' | null } => {
    if (text === ruledOut) return { className: tried, mark: 'x' };
    const selected = text === value;
    if (verdict === 'correct' && selected) return { className: `${good} anim-pop`, mark: 'check' };
    if (verdict === 'retry' && selected) return { className: `${tried} anim-shake`, mark: 'x' };
    if (verdict === 'wrong') {
      if (selected) return { className: `${bad} anim-shake`, mark: 'x' };
      if (text === answer) return { className: good, mark: 'check' };
      return { className: faded, mark: null };
    }
    if (selected) return { className: picked, mark: null };
    return { className: idle, mark: null };
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-2 text-center">
        <p className={mode === 'quiz' ? 'text-[17px] font-black text-ink-900' : 'text-[17px] font-extrabold text-ink-500'}>
          {mode === 'try' ? t('learn.session.try') : t(`learn.q.${question.type}`)}
        </p>
        {isBlank ? (
          <>
            <p lang="en" className="text-[28px] font-black leading-tight text-ink-900 sm:text-[32px]">
              {before}
              {value ? (
                <span className="mx-1 border-b-4 border-duo-blue px-1 text-sky-800">{value}</span>
              ) : (
                <span className="mx-1 inline-block w-16 translate-y-1 border-b-4 border-slate-400">
                  <span className="sr-only">{t('learn.q.blank')}</span>
                </span>
              )}
              {after}
            </p>
            {translated && <p className="text-lg font-bold text-ink-500">{translated}</p>}
          </>
        ) : (
          <p className="text-2xl font-black leading-tight text-ink-900">{translated ?? question.prompt}</p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {options.map((text) => {
          const { className, mark } = look(text);
          return (
            <button
              key={text}
              type="button"
              lang="en"
              aria-pressed={text === value}
              disabled={disabled || text === ruledOut}
              onClick={() => onChange(text)}
              className={`${option} ${className}`}
            >
              {mark === 'check' && <Check aria-hidden="true" className="h-6 w-6 shrink-0" strokeWidth={3} />}
              {mark === 'x' && <X aria-hidden="true" className="h-6 w-6 shrink-0" strokeWidth={3} />}
              <span>{text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
