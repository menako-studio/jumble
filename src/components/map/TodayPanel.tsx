import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { course, playableOrder, units } from '../../content/index.ts';
import { pick } from '../../content/schema.ts';
import { activeNode, dailyCount, dailyGoal, unitPercent, unitStatus } from '../../learn/progress.ts';
import { dailyItem } from '../../learn/rewards.ts';
import { useLearnState, useToday } from '../../learn/storage.ts';
import { useLang } from '../learn/useLang.ts';
import { PaperBar } from '../session/PaperBar.tsx';
import { primary, soft } from '../session/paperStyles.ts';
import { timeOf } from './landLook.ts';
import { openOnce } from './openOnce.ts';

function useDaily() {
  const state = useLearnState();
  const day = useToday();
  return {
    waiting: dailyItem(state, units, playableOrder, day) !== null,
    /** Semua unit selesai: tidak ada langkah berikutnya selain kalimat hari ini. */
    finished: activeNode(state, playableOrder) === null,
  };
}

/** Ajakan menyusun kalimat hari ini, selama masih menunggu. Di ponsel penjelasannya hanya tampil kalau ini ajakan utama. */
export function DailyInvite() {
  const { t } = useTranslation();
  const { waiting, finished } = useDaily();
  if (!waiting) return null;
  return (
    <div className="flex w-full flex-col gap-2">
      <p className={`text-lg leading-snug ${finished ? '' : 'hidden lg:block'}`}>{t('learn.kampung.dailyBody')}</p>
      <Link to="/lessons?hari-ini=1" state={{ fromMap: true }} onClick={openOnce} className={finished ? primary : soft}>
        {t('learn.kampung.daily')}
      </Link>
    </div>
  );
}

/** Langkah hari ini, dibatasi sampai target supaya bar tidak pernah lewat penuh. */
export function TodayBar() {
  const { t } = useTranslation();
  const state = useLearnState();
  const total = dailyGoal(state);
  const done = Math.min(dailyCount(state, useToday()), total);
  const { waiting, finished } = useDaily();
  if (finished && !waiting) return <p className="min-w-0 flex-1 basis-48 text-lg font-bold leading-tight">{t('learn.kampung.allDone')}</p>;

  return (
    <div className="flex min-w-0 flex-1 basis-48 flex-col gap-2">
      <p className="text-lg font-bold leading-tight">
        {done < total ? t('learn.kampung.today', { done, total }) : t('learn.kampung.todayDone')}
      </p>
      <PaperBar label={t('learn.daily.label')} done={done} total={total} />
    </div>
  );
}

/** Panel kanan di desktop: hari ini, lalu daftar topik. Topik terkunci hanya nama. */
export function TodayPanel() {
  const { t } = useTranslation();
  const lang = useLang();
  const state = useLearnState();

  return (
    <>
      <div className="flex flex-col gap-5 p-5 pb-6">
        <div className="flex">
          <TodayBar />
        </div>
        <DailyInvite />
      </div>
      {course.tenses.map((tense) => (
        <section key={tense.id} aria-labelledby={`topik-${tense.id}`} style={{ backgroundColor: timeOf(tense.id).sky }} className="px-5 pb-5 pt-4">
          <h2 id={`topik-${tense.id}`} className="text-xl font-extrabold">
            {pick(tense.gloss, lang)}
          </h2>
          <ul className="mt-1.5 flex flex-col gap-1.5 text-lg leading-snug">
            {tense.units.map((ref) => {
              const open = unitStatus(state, playableOrder, ref.id) !== 'locked';
              const count = unitPercent(state, ref.id, playableOrder);
              return (
                <li key={ref.id} className="flex justify-between gap-3">
                  <span lang="en" className={open ? 'font-bold' : ''}>
                    {pick(ref.title, lang)}
                  </span>
                  {open && (
                    <b className="font-extrabold tabular-nums">
                      <span aria-hidden="true">{count}%</span>
                      <span className="sr-only">{t('learn.path.percent', { count })}</span>
                    </b>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
