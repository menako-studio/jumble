import { useEffect, useRef, useState } from 'react';
import type { Ref } from 'react';
import { Check, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { pick } from '../../content/schema.ts';
import type { CourseUnitRef, Unit, Who } from '../../content/schema.ts';
import { STAGES, hasStarted, nodeStatus, unitPercent } from '../../learn/progress.ts';
import type { LearnState } from '../../learn/progress.ts';
import { landState } from '../../learn/rewards.ts';
import { speak, stopSpeech } from '../../lib/speech';
import { useLang } from '../learn/useLang.ts';
import { REWARD_SIZE } from '../scene/paper.ts';
import { Thing } from '../scene/Things.tsx';
import { plain, primary } from '../session/paperStyles.ts';
import { LandArt } from './LandArt.tsx';
import { OPEN_GROUND, lookOf, timeOf } from './landLook.ts';
import { openOnce } from './openOnce.ts';
import { SESSION_KEY, hasSavedSession } from '../../learn/resume.ts';
import { readItem } from '../../lib/safeStorage.ts';

interface RewardProps {
  item: string;
  sentence: string;
  /** Baru saja dipilih: kalimatnya langsung tampil dan tombolnya mendapat fokus. */
  fresh: boolean;
}

/** Benda pilihan anak. Mengetuknya menampilkan dan membacakan kalimatnya. */
function LandReward({ item, sentence, fresh }: RewardProps) {
  const [open, setOpen] = useState(fresh);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (fresh) button.current?.focus();
    return stopSpeech;
  }, [fresh]);

  return (
    <div className="absolute inset-x-0 bottom-0 flex items-end gap-2 px-4">
      <button
        ref={button}
        type="button"
        lang="en"
        aria-label={sentence}
        onClick={() => {
          setOpen(true);
          void speak(sentence);
        }}
        className="h-[96px] w-[96px] shrink-0 [outline-offset:-3px]"
      >
        <svg viewBox="-80 -156 160 160" aria-hidden="true" className="h-full w-full">
          <g transform={`scale(${REWARD_SIZE[item] ?? 1})`}>
            <Thing who={item as Who} ink={(color) => color} />
          </g>
        </svg>
      </button>
      <p role="status" lang="en" className="mb-5 min-w-0">
        {open && <span className="kertas guntingan-2 block px-3 py-2 text-xl font-extrabold [--kertas:theme(colors.kapur)]">{sentence}</span>}
      </p>
    </div>
  );
}

const label = 'flex min-h-14 flex-col justify-center gap-1.5 text-lg leading-tight';
const mark = 'flex items-center gap-1.5';
const ruas = 'h-2.5 [clip-path:polygon(0_1px,100%_0,calc(100%-1px)_100%,1px_calc(100%-1px))]';

interface ModuleLandProps {
  info: CourseUnitRef;
  unit: Unit;
  /** Nomor unit dalam kursus, mulai dari 1. */
  n: number;
  /** Waktu yang dibuka lahan ini, hanya di lahan pertama tiap waktu. */
  time?: string;
  state: LearnState;
  order: string[];
  fresh: boolean;
  /** Diisi untuk lahan yang harus terlihat saat peta dibuka. */
  landRef?: Ref<HTMLElement>;
}

/** Satu lahan adalah satu modul: nama topik, persen selesai, dan tiga langkahnya. */
export function ModuleLand({ info, unit, n, time, state, order, fresh, landRef }: ModuleLandProps) {
  const { t } = useTranslation();
  const lang = useLang();
  const land = landState(state, order, unit);
  const locked = land === 'terkunci';
  const active = land === 'terbuka';
  const ground = locked ? timeOf(unit.tense).pale : OPEN_GROUND;
  const reward = unit.rewards?.find(({ item }) => item === state.kampung?.[unit.id]);
  const started = (state.stages[unit.id] ?? 0) > 0 || hasSavedSession(readItem(SESSION_KEY), unit.id);
  const friends = !active && !locked && n === 1;

  return (
    <section ref={landRef} tabIndex={-1} className="outline-none" aria-labelledby={`lahan-${unit.id}`} style={{ backgroundColor: ground }}>
      <div className={`relative overflow-hidden ${locked ? 'h-32 lg:h-40' : 'h-44 lg:h-52'}`}>
        <LandArt look={lookOf(unit.tense, unit.id)} ground={ground} locked={locked} people={active ? ['rani'] : friends ? ['sifa', 'bayu'] : []} />
        <p className="absolute left-4 top-3 text-lg font-bold lg:left-7">{t('learn.path.unitLabel', { n })}</p>
        {time && <p className="absolute right-4 top-3 text-lg font-bold lg:right-7">{time}</p>}
        {land === 'pilih' && (
          <span aria-hidden="true" className="absolute bottom-1 left-6 h-5 w-24 bg-nila opacity-30 [clip-path:polygon(12%_10%,86%_0,100%_60%,80%_100%,16%_94%,0_50%)]" />
        )}
        {reward && <LandReward {...reward} fresh={fresh} />}
      </div>

      <div className="flex flex-col gap-3 px-4 pb-5 pt-2 lg:px-7 lg:pb-6">
        <div className="flex flex-wrap items-start justify-between gap-x-4">
          <div className="min-w-0 flex-1 basis-36">
            <h2 id={`lahan-${unit.id}`} lang="en" className="text-2xl font-extrabold leading-tight">
              {pick(info.title, lang)}
            </h2>
            <p lang="en" className="text-lg">
              {info.topic}
            </p>
          </div>
          {locked ? (
            <Lock aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" strokeWidth={2.6} />
          ) : (
            <p className="flex shrink-0 items-center gap-1.5 text-[1.75rem] font-extrabold leading-tight tabular-nums">
              {!active && <Check aria-hidden="true" className="h-7 w-7" strokeWidth={4} />}
              <span aria-hidden="true">{unitPercent(state, unit.id, order)}%</span>
              <span className="sr-only">{t('learn.path.percent', { count: unitPercent(state, unit.id, order) })}</span>
            </p>
          )}
        </div>

        {locked && <p className="text-lg">{t('learn.kampung.lockedBy', { n: n - 1 })}</p>}
        {active && !hasStarted(state) && <p className="text-lg">{pick(unit.intro, lang)}</p>}

        {!locked && (
          <ol className="grid grid-cols-[repeat(auto-fit,minmax(5.25rem,1fr))] gap-3">
            {STAGES.map((stage) => {
              const node = nodeStatus(state, order, unit.id, stage);
              const name = t(`learn.stage.${stage}`);
              if (node === 'done') {
                return (
                  <li key={stage}>
                    <Link to={`/play/${unit.id}?stage=${stage}`} aria-label={t('learn.path.done', { stage: name })} className={`${label} font-bold`}>
                      <span className={`${ruas} bg-daun`} />
                      <span className={`${mark} underline decoration-2 underline-offset-4`}>
                        <Check aria-hidden="true" className="h-5 w-5 shrink-0" strokeWidth={4} />
                        {name}
                      </span>
                    </Link>
                  </li>
                );
              }
              return (
                <li key={stage} aria-current={node === 'active' ? 'step' : undefined} className={`${label} ${node === 'active' ? 'font-extrabold' : ''}`}>
                  <span className={`${ruas} bg-nila ${node === 'active' ? '' : 'opacity-40'}`} />
                  <span className={mark}>
                    {node === 'locked' && <Lock aria-hidden="true" className="h-[1.125rem] w-[1.125rem] shrink-0" strokeWidth={2.8} />}
                    {name}
                    {node === 'locked' && <span className="sr-only">{t('learn.path.locked')}</span>}
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        {active && (
          <Link to={`/play/${unit.id}?stage=${STAGES[state.stages[unit.id] ?? 0]}`} className={`${primary} lg:min-w-72 lg:self-start`}>
            {t(started ? 'learn.path.continue' : 'learn.path.start')}
          </Link>
        )}
        {land === 'pilih' && (
          <Link to={`/lessons?pilih=${unit.id}`} state={{ fromMap: true }} onClick={openOnce} className={`${plain} lg:min-w-72 lg:self-start`}>
            {t('learn.kampung.chooseOne')}
          </Link>
        )}
      </div>
    </section>
  );
}
