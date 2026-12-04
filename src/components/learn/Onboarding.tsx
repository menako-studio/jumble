import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Pencil, Trophy, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GOAL_CHOICES, STAGES, setGoalUnits } from '../../learn/progress.ts';
import type { GoalUnits } from '../../learn/progress.ts';
import { readLearnState, updateLearnState } from '../../learn/storage.ts';
import { ChoiceGroup } from './ChoiceCard';
import { ActionBar, PrimaryButton } from './PrimaryButton';
import { useLang } from './useLang.ts';

const LAST = 3;
const stageIcon = { learn: BookOpen, practice: Pencil, quiz: Trophy } as const;
const tile =
  'inline-flex min-h-16 items-center justify-center rounded-[18px] border-2 border-b-[5px] px-[22px] text-[26px] font-black';
const roundButton =
  'flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-surface-border bg-white text-ink-500 hover:bg-slate-100';
const title = 'text-center text-[26px] font-black leading-tight outline-none';

interface OnboardingProps {
  onDone: () => void;
  onOpenProfile: () => void;
}

/** Orientasi pertama: sambutan, bahasa, target harian, cara belajar. Satu hal per layar. */
export function Onboarding({ onDone, onOpenProfile }: OnboardingProps) {
  const { t, i18n } = useTranslation();
  const lang = useLang();
  const [step, setStep] = useState(0);
  // Target yang sudah pernah dipilih tetap terpilih bila orientasi dibuka lagi.
  const [goal, setGoal] = useState<GoalUnits | null>(() => readLearnState().goalUnits ?? null);

  // Pindahkan fokus ke judul layar baru supaya pembaca layar membacanya dari atas.
  const titleRef = useRef<HTMLHeadingElement>(null);
  const isFirst = useRef(true);
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    titleRef.current?.focus();
  }, [step]);

  const setLanguage = (code: 'id' | 'en') => {
    i18n.changeLanguage(code);
    try {
      localStorage.setItem('jumble_lang', code);
    } catch {
      // Bahasa tetap berganti untuk sesi ini walau tidak tersimpan.
    }
  };

  const forward = () => {
    if (step === 2 && goal !== null) updateLearnState((s) => setGoalUnits(s, goal));
    if (step === LAST) onDone();
    else setStep(step + 1);
  };

  const blocked = step === 2 && goal === null;
  const cta = step === 0 ? t('learn.start.cta') : step === LAST ? t('learn.onboard.how.cta') : t('learn.session.next');

  return (
    <div className="flex h-dvh flex-col bg-surface-canvas font-nunito text-ink-900">
      <header className="mx-auto flex w-full max-w-[560px] items-center gap-3.5 px-4 py-3.5">
        {step === 0 ? (
          <>
            <span className="flex-1 text-[26px] font-black tracking-tight">Jumble</span>
            <button type="button" onClick={onOpenProfile} aria-label={t('learn.nav.profile')} className={roundButton}>
              <User aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2.4} />
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => setStep(step - 1)} aria-label={t('learn.onboard.back')} className={roundButton}>
              <ArrowLeft aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2.6} />
            </button>
            <div
              role="progressbar"
              aria-label={t('learn.onboard.progress')}
              aria-valuemin={0}
              aria-valuenow={step}
              aria-valuemax={LAST}
              className="flex flex-1 gap-2"
            >
              {[1, 2, 3].map((n) => (
                <div key={n} className="progress-track flex-1">
                  <div className="progress-fill" style={{ width: step >= n ? '100%' : '0%' }} />
                </div>
              ))}
            </div>
          </>
        )}
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-[560px] flex-1 flex-col items-center justify-center gap-7 overflow-y-auto px-6 py-3">
        {step === 0 && (
          <>
            <div aria-hidden="true" lang="en" className="flex flex-col items-center gap-3.5">
              <div className="flex gap-2.5">
                <span className={`${tile} border-surface-border bg-white text-ink-900`}>I</span>
                <span className={`${tile} border-duo-blue bg-sky-50 text-sky-800`}>am</span>
                <span className={`${tile} border-surface-border bg-white text-ink-900`}>happy</span>
              </div>
              <div className="h-1.5 w-[236px] rounded-full bg-slate-200" />
            </div>
            <h1 ref={titleRef} tabIndex={-1} className="max-w-[440px] text-center text-[30px] font-black leading-tight outline-none">
              {t('learn.start.tagline')}
            </h1>
          </>
        )}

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
            <ol className="flex w-full flex-col gap-3">
              {STAGES.map((stage) => {
                const Icon = stageIcon[stage];
                return (
                  <li key={stage} className="flex min-h-[72px] items-center gap-4 rounded-2xl border-2 border-surface-border bg-white px-4 py-3">
                    <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-duo-green-dark text-white">
                      <Icon className="h-6 w-6" strokeWidth={2.6} />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-xl font-black leading-tight">{t(`learn.stage.${stage}`)}</span>
                      <span className="text-base font-bold text-ink-500">{t(`learn.onboard.how.${stage}`)}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </main>

      <ActionBar>
        <PrimaryButton onClick={forward} disabled={blocked} autoFocus={step === 0}>
          {cta}
        </PrimaryButton>
      </ActionBar>
    </div>
  );
}
