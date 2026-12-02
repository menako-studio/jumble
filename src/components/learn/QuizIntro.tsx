import { useTranslation } from 'react-i18next';

/** Jeda sebelum kuis: memberi tahu bahwa petunjuk tidak ada lagi. */
export function QuizIntro({ count }: { count: number }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-7 px-2 text-center">
      <div aria-hidden="true" className="flex flex-wrap justify-center gap-2.5">
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className="flex h-14 w-12 items-center justify-center rounded-2xl border-2 border-b-4 border-surface-border bg-white text-xl font-black text-ink-500"
          >
            {i + 1}
          </span>
        ))}
      </div>
      <div className="flex flex-col items-center gap-2.5">
        <h1 className="text-[34px] font-black leading-tight text-ink-900">{t('learn.quizIntro.title')}</h1>
        <p className="text-xl font-bold text-ink-500">{t('learn.quizIntro.body', { count })}</p>
      </div>
    </div>
  );
}
