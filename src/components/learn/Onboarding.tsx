import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { units } from '../../content/index.ts';
import { GOAL_CHOICES, STAGES, setGoalUnits } from '../../learn/progress.ts';
import type { GoalUnits } from '../../learn/progress.ts';
import { readLearnState, updateLearnState } from '../../learn/storage.ts';
import { ACCOUNTS_ON } from '../../lib/accounts.ts';
import { writeItem } from '../../lib/safeStorage.ts';
import { PaperBar } from '../session/PaperBar.tsx';
import { BackButton, PaperPage, column } from '../session/PaperPage.tsx';
import { plain, primary, quiet } from '../session/paperStyles.ts';
import { StageFrame } from '../session/StageFrame.tsx';
import { usePlay } from '../session/usePlay.ts';
import { ChoiceGroup } from './ChoiceCard';
import { useLang } from './useLang.ts';
import { WelcomeScene, WelcomeSentence } from './WelcomeHero';

const LAST = 3;
/** Tiap bagian memakai warna layarnya di sesi, supaya anak mengenalinya nanti. */
const STAGE_PAPER = {
  learn: 'guntingan-1 bg-tanah',
  practice: 'guntingan-2 bg-siang',
  quiz: 'guntingan-3 bg-nila text-kapur',
} as const;
const title = 'text-center text-[1.625rem] font-extrabold leading-tight outline-none';

interface OnboardingProps {
  onDone: () => void;
  /** Langkah pembuka. Akun baru melewati sambutan dan mulai dari pilihan bahasa. */
  startStep?: number;
}

/** Pertama kali: sambutan, bahasa, target harian, cara belajar. Satu hal per layar. */
export function Onboarding({ onDone, startStep = 0 }: OnboardingProps) {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const lang = useLang();
  const [step, setStep] = useState(startStep);
  // Target yang sudah pernah dipilih tetap terpilih bila layar ini dibuka lagi.
  const [goal, setGoal] = useState<GoalUnits | null>(() => readLearnState().goalUnits ?? null);
  const opening = units['present-1'].learn[0];
  const built = usePlay(true, false) === 'benar';

  // Pindahkan fokus ke judul layar baru supaya pembaca layar membacanya dari atas.
  const titleRef = useRef<HTMLHeadingElement>(null);
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    titleRef.current?.focus();
  }, [step]);

  const setLanguage = (code: 'id' | 'en') => {
    i18n.changeLanguage(code);
    writeItem('jumble_lang', code);
  };

  const forward = () => {
    if (step === 2 && goal !== null) updateLearnState((s) => setGoalUnits(s, goal));
    if (step === LAST) onDone();
    else setStep(step + 1);
  };

  const account = (mode: 'signup' | 'signin') => navigate('/akun', { state: { mode } });

  if (step === 0) {
    return (
      <PaperPage tone="bg-tanah">
        <StageFrame
          phase="learn"
          intro={
            <>
              <span className="pt-3 text-3xl font-extrabold">Jumble</span>
              <h1 ref={titleRef} tabIndex={-1} className="text-[1.625rem] font-extrabold leading-tight outline-none [text-wrap:balance]">
                {t('learn.start.tagline')}
              </h1>
              <p className="text-lg leading-snug [text-wrap:balance]">{t('learn.start.sub')}</p>
            </>
          }
          scene={<WelcomeScene screen={opening} built={built} />}
          actions={
            <>
              <button type="button" onClick={forward} className={`w-full ${primary}`}>
                {t(ACCOUNTS_ON ? 'learn.start.guest' : 'learn.start.begin')}
              </button>
              {ACCOUNTS_ON && (
                <>
                  <button type="button" onClick={() => account('signup')} className={`grow ${plain}`}>
                    {t('learn.start.create')}
                  </button>
                  <button type="button" onClick={() => account('signin')} className={`grow justify-center underline decoration-2 underline-offset-4 ${quiet}`}>
                    {t('learn.start.haveAccount')}
                  </button>
                </>
              )}
            </>
          }
        >
          <WelcomeSentence screen={opening} built={built} />
        </StageFrame>
      </PaperPage>
    );
  }

  const blocked = step === 2 && goal === null;

  return (
    <PaperPage tone="bg-kapur">
      <header className="mx-auto flex w-full max-w-[560px] shrink-0 items-center gap-2 pr-4">
        {step > startStep ? <BackButton label={t('learn.onboard.back')} onClick={() => setStep(step - 1)} /> : <span className="h-14 w-2" />}
        <PaperBar label={t('learn.onboard.progress')} done={step} total={LAST} />
      </header>

      <div className={`flex flex-1 flex-col justify-center gap-6 py-4 ${column}`}>
        {step === 1 && (
          <>
            <h1 id="onboard-title" ref={titleRef} tabIndex={-1} className={title}>
              {t('learn.onboard.lang.title')}
            </h1>
            <ChoiceGroup
              labelledBy="onboard-title"
              value={lang}
              onChange={setLanguage}
              options={[
                { value: 'id', label: 'Bahasa Indonesia', lang: 'id' },
                { value: 'en', label: 'English', lang: 'en' },
              ]}
            />
          </>
        )}

        {step === 2 && (
          <>
            <h1 id="onboard-title" ref={titleRef} tabIndex={-1} className={title}>
              {t('learn.onboard.goal.title')}
            </h1>
            <ChoiceGroup
              labelledBy="onboard-title"
              value={goal}
              onChange={setGoal}
              options={GOAL_CHOICES.map((n) => ({
                value: n,
                label: t('learn.onboard.goal.option', { count: n }),
                sub: t('learn.onboard.goal.sub', { count: n * STAGES.length }),
              }))}
            />
          </>
        )}

        {step === LAST && (
          <>
            <h1 ref={titleRef} tabIndex={-1} className={title}>
              {t('learn.onboard.how.title')}
            </h1>
            <ol className="flex flex-col gap-3">
              {STAGES.map((stage, i) => (
                <li key={stage} className={`flex min-h-[72px] items-center gap-4 px-5 py-3 ${STAGE_PAPER[stage]}`}>
                  <span aria-hidden="true" className="text-3xl font-extrabold">
                    {i + 1}
                  </span>
                  <span className="flex flex-col">
                    <span className="text-xl font-extrabold leading-tight">{t(`learn.stage.${stage}`)}</span>
                    <span className="text-lg leading-snug">{t(`learn.onboard.how.${stage}`)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>

      <div className={`shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 ${column}`}>
        <button
          type="button"
          onClick={forward}
          disabled={blocked}
          className={`w-full disabled:cursor-default disabled:text-nila disabled:[--kertas:theme(colors.siang/45%)] ${primary}`}
        >
          {step === LAST ? t('learn.onboard.how.cta') : t('learn.session.next')}
        </button>
      </div>
    </PaperPage>
  );
}
