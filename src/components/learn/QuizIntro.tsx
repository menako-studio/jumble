import { useTranslation } from 'react-i18next';

/** Jeda sebelum kuis: mengingatkan aturan unit, lalu memberi tahu bahwa petunjuk tidak ada lagi. */
export function QuizIntro({ count, rules }: { count: number; rules: string[] }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-1 flex-col justify-center gap-6 px-2">
      {rules.length > 0 && (
        <section aria-labelledby="quiz-recap-title" className="flex flex-col gap-2.5">
          <h2 id="quiz-recap-title" className="text-base font-black uppercase tracking-wider text-ink-500">
            {t('learn.quizIntro.recap')}
          </h2>
          <ul className="flex flex-col gap-2">
            {rules.map((rule) => (
              <li
                key={rule}
                className="flex min-h-12 items-center rounded-2xl border-2 border-surface-border bg-white px-4 py-2 text-lg font-black leading-snug text-ink-900"
              >
                {rule}
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-[30px] font-black leading-tight text-ink-900">{t('learn.quizIntro.title')}</h1>
        <p className="text-xl font-bold text-ink-500">{t('learn.quizIntro.body', { count })}</p>
      </div>
    </div>
  );
}
