import { useEffect, useReducer, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { Unit } from '../../content/schema.ts';
import type { Stage } from '../../learn/progress.ts';
import { createSession, currentStep, sessionReducer } from '../../learn/session.ts';
import { useTapGuard } from '../../learn/useTapGuard.ts';
import { LearnScreen } from './LearnScreen';
import { ActionBar, PrimaryButton } from './PrimaryButton';
import { QuizIntro } from './QuizIntro';
import { SessionHeader } from './SessionHeader';

interface LearnSessionProps {
  unit: Unit;
  start: Stage;
  /** Unit ini sudah pernah tuntas; sesi ini ulangan. */
  replay: boolean;
}

/** Satu sesi belajar: materi, lalu latihan, lalu kuis, tanpa kembali ke peta di antaranya. */
export function LearnSession({ unit, start, replay }: LearnSessionProps) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [session, dispatch] = useReducer(sessionReducer, null, () => createSession(unit, start, replay));
  const step = currentStep(session);
  const { pos, attempt, feedback } = session;

  const stepKey = `${pos}:${attempt}`;
  const ready = useTapGuard(`${stepKey}:${feedback ? 1 : 0}`);

  // Pindahkan fokus ke isi layar baru supaya pembaca layar membacanya dari atas.
  const mainRef = useRef<HTMLElement>(null);
  const isFirstStep = useRef(true);
  useEffect(() => {
    if (isFirstStep.current) {
      isFirstStep.current = false;
      return;
    }
    mainRef.current?.focus();
  }, [stepKey]);

  const next = () => {
    if (ready) dispatch({ type: 'next' });
  };

  return (
    <div className="flex h-dvh flex-col bg-surface-canvas font-nunito text-ink-900">
      <SessionHeader />

      <main ref={mainRef} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto outline-none">
        <motion.div
          key={stepKey}
          initial={reduceMotion ? false : { opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.15 }}
          className="mx-auto flex min-h-full w-full max-w-[560px] flex-col px-4 py-5"
        >
          {step.kind === 'learn' && (
            <LearnScreen screen={unit.learn[step.i]} placeholder={unit.placeholder === true} />
          )}
          {step.kind === 'quizIntro' && <QuizIntro count={unit.quiz.length} />}
        </motion.div>
      </main>

      {step.kind === 'learn' && (
        <ActionBar>
          <PrimaryButton onClick={next}>{t('learn.session.next')}</PrimaryButton>
        </ActionBar>
      )}
      {step.kind === 'quizIntro' && (
        <ActionBar>
          <PrimaryButton onClick={next}>{t('learn.quizIntro.cta')}</PrimaryButton>
        </ActionBar>
      )}
    </div>
  );
}
