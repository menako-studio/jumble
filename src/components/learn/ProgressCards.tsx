import { useTranslation } from 'react-i18next';
import { course } from '../../content/index.ts';
import { pick } from '../../content/schema.ts';
import type { CourseTense } from '../../content/schema.ts';
import { tenseProgress } from '../../learn/progress.ts';
import { useLearnState } from '../../learn/storage.ts';
import { ProgressBar } from '../ui/ProgressBar';
import { useLang } from './useLang.ts';

export const card = 'rounded-2xl border-2 border-surface-border bg-white p-4';
export const cardTitle = 'text-lg font-black text-ink-900';

/** Bar dan angka "selesai/total". Angkanya sudah dibacakan oleh bar, jadi disembunyikan dari pembaca layar. */
export function BarWithCount({ done, total, label }: { done: number; total: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <ProgressBar current={done} total={total} label={label} />
      <span aria-hidden="true" className="min-w-8 text-right text-base font-black text-ink-700">
        {done}/{total}
      </span>
    </div>
  );
}

/** Unit selesai per tense. Penyebutnya semua unit di course.json, termasuk yang belum punya isi. */
function TenseRow({ tense, size }: { tense: CourseTense; size: 'heading' | 'row' }) {
  const { t } = useTranslation();
  const lang = useLang();
  const state = useLearnState();
  const name = pick(tense.label, lang);
  const { done, total } = tenseProgress(
    state,
    tense.units.map((u) => u.id),
  );

  return (
    <div className="flex flex-col gap-1.5">
      <p className="flex items-baseline gap-2">
        <span className={`font-black text-ink-900 ${size === 'heading' ? 'text-xl' : 'text-base'}`}>{name}</span>
        <span className={`font-bold text-ink-500 ${size === 'heading' ? 'text-base' : 'text-sm'}`}>
          {pick(tense.gloss, lang)}
        </span>
      </p>
      <BarWithCount done={done} total={total} label={t('learn.progress.tense', { tense: name })} />
    </div>
  );
}

/** Panel kanan di desktop: kemajuan tiga tense. */
export function TenseProgressCard() {
  const { t } = useTranslation();

  return (
    <section className={card} aria-labelledby="tense-progress-title">
      <h2 id="tense-progress-title" className={cardTitle}>
        {t('learn.progress.title')}
      </h2>
      <div className="mt-3 flex flex-col gap-4">
        {course.tenses.map((tense) => (
          <TenseRow key={tense.id} tense={tense} size="row" />
        ))}
      </div>
    </section>
  );
}

/** Judul tense di jalur ponsel, dengan angka dan bar yang sama seperti panel kanan. */
export function TenseHeading({ tense }: { tense: CourseTense }) {
  return (
    <div className="px-1 lg:hidden">
      <TenseRow tense={tense} size="heading" />
    </div>
  );
}
