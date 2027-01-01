import { useEffect, useReducer, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { pick, unitRules } from '../../content/schema.ts';
import type { Unit, UnitQuestion } from '../../content/schema.ts';
import { useSound } from '../../hooks/useSound';
import { getUnitRef, playableOrder } from '../../content/index.ts';
import { STREAK_CALLOUTS, XP } from '../../learn/config.ts';
import { addXp, completeStage, isFirstStageToday } from '../../learn/progress.ts';
import type { Stage } from '../../learn/progress.ts';
import {
  choiceOrders,
  completedStages,
  correctText,
  createSession,
  currentStep,
  isCorrect,
  praiseIndex,
  quizProgress,
  sessionProgress,
  sessionReducer,
  sessionStars,
  sessionXp,
  stepFace,
  stepPhase,
  stepQuestion,
} from '../../learn/session.ts';
import { readLearnState, saveUnitStars, today, updateLearnState } from '../../learn/storage.ts';
import { useTapGuard } from '../../learn/useTapGuard.ts';
import { DayToast } from './DayToast';
import { DoneScreen } from './DoneScreen';
import { FeedbackSheet } from './FeedbackSheet';
import { LearnScreen } from './LearnScreen';
import { ActionBar, PrimaryButton } from './PrimaryButton';
import { QuestionView } from './QuestionView';
import type { Verdict } from './QuestionView';
import { QuizIntro } from './QuizIntro';
import { SessionHeader } from './SessionHeader';
import { UnitIntro } from './UnitIntro';
import { useLang } from './useLang.ts';

interface LearnSessionProps {
  unit: Unit;
  start: Stage;
  /** Unit ini sudah pernah tuntas; sesi ini ulangan. */
  replay: boolean;
}

type Answer = string | string[] | null;

function hasAnswer(value: Answer): value is string | string[] {
  return Array.isArray(value) ? value.length > 0 : value !== null;
}

/** Satu sesi belajar: materi, lalu latihan, lalu kuis, tanpa kembali ke peta di antaranya. */
export function LearnSession({ unit, start, replay }: LearnSessionProps) {
  const { t } = useTranslation();
  const lang = useLang();
  const reduceMotion = useReducedMotion();
  const { playCorrect, playMistake } = useSound();
  const [session, dispatch] = useReducer(sessionReducer, null, () => createSession(unit, start, replay));
  // Diacak sekali per sesi: urutannya tetap sama saat soal dicoba lagi.
  const [orders] = useState(() => choiceOrders(unit));
  const [value, setValue] = useState<Answer>(null);
  const [ruledOut, setRuledOut] = useState<string | null>(null);
  // Kunci lembar umpan balik yang alasannya sudah dibuka lewat "Kenapa?" atau "Bantu aku".
  const [explained, setExplained] = useState<string | null>(null);

  const step = currentStep(session);
  const { pos, attempt, feedback } = session;
  const question: UnitQuestion | null = stepQuestion(unit, step);
  const phase = stepPhase(step);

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

  // Simpan tiap tahap begitu selesai, supaya keluar di tengah sesi tidak menghapus tahap yang sudah lewat.
  // Ref menjaga tiap tahap hanya disimpan sekali walau efek dijalankan ulang.
  const savedStages = useRef(new Set<Stage>());
  const savedResult = useRef(false);
  // Ucapan sekali sehari: hanya bila belum ada tahap yang tercatat hari ini saat sesi dibuka.
  const [firstToday] = useState(() => isFirstStageToday(readLearnState(), today()));
  const dayToast = firstToday && completedStages(session).length > 0 ? <DayToast key="day-toast" /> : null;
  useEffect(() => {
    for (const stage of completedStages(session)) {
      if (savedStages.current.has(stage)) continue;
      savedStages.current.add(stage);
      updateLearnState((s) => completeStage(s, playableOrder, session.unit.id, stage, today()));
    }
    if (currentStep(session).kind === 'done' && !savedResult.current) {
      savedResult.current = true;
      updateLearnState((s) => addXp(s, sessionXp(session)));
      saveUnitStars(session.unit.id, sessionStars(session));
    }
  }, [session]);

  const next = () => {
    if (ready) dispatch({ type: 'next' });
  };

  const check = () => {
    if (!ready || !question || !hasAnswer(value)) return;
    const correct = isCorrect(question, value);
    if (correct) playCorrect();
    else playMistake();
    dispatch({ type: 'answer', correct });
  };

  const proceed = () => {
    if (!ready || !feedback) return;
    // Salah pertama di latihan: soal yang sama, tanpa pilihan yang baru saja dicoba.
    setRuledOut(!feedback.final && typeof value === 'string' ? value : null);
    setValue(null);
    dispatch({ type: 'continue' });
  };

  const verdict: Verdict = !feedback ? null : feedback.correct ? 'correct' : feedback.final ? 'wrong' : 'retry';
  const hint = question ? pick(question.hint, lang) || question.explanation.rule : '';

  const sheet = () => {
    if (!feedback || !question) return null;
    const { detailedReason, detailedReason_id } = question.explanation;
    const reason = lang === 'id' ? (detailedReason_id ?? detailedReason) : detailedReason;
    const sheetKey = `${stepKey}:${verdict}`;
    const open = explained === sheetKey;
    const explain = (label: string) =>
      open || !reason ? undefined : { label, onClick: () => setExplained(sheetKey) };
    if (verdict === 'retry') {
      return (
        <FeedbackSheet
          tone="retry"
          title={t('learn.fb.almost')}
          lines={open ? [hint, reason] : [hint]}
          actionLabel={t('learn.session.retry')}
          onAction={proceed}
          secondary={explain(t('learn.fb.help'))}
        />
      );
    }
    if (verdict === 'correct') {
      const inQuiz = step.kind === 'quiz';
      const gained = inQuiz && !replay ? (step.retry ? XP.retry : XP.firstTry) : 0;
      const callout = inQuiz && STREAK_CALLOUTS.includes(session.run);
      return (
        <FeedbackSheet
          tone="correct"
          title={t(`learn.fb.praise.${praiseIndex(session)}`)}
          lines={[...(callout ? [t('learn.fb.run', { count: session.run })] : []), ...(open ? [reason] : [])]}
          xp={gained > 0 ? t('learn.fb.xp', { count: gained }) : undefined}
          actionLabel={t('learn.session.next')}
          onAction={proceed}
          // Kuis dikerjakan sendiri: tanpa "Kenapa?".
          secondary={inQuiz ? undefined : explain(t('learn.fb.why'))}
        />
      );
    }
    return (
      <FeedbackSheet
        tone="wrong"
        title={t('learn.fb.wrong')}
        lines={[correctText(question), reason]}
        actionLabel={t('learn.session.next')}
        onAction={proceed}
      />
    );
  };

  if (step.kind === 'done') {
    return (
      // Pembungkus `div` yang sama dengan layar soal, supaya toast yang sedang tampil tidak dipasang ulang.
      <div className="contents">
        <DoneScreen key="done" unitId={unit.id} xp={sessionXp(session)} stars={sessionStars(session)} />
        {dayToast}
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col bg-surface-canvas font-nunito text-ink-900">
      <SessionHeader
        phase={stepFace(step)}
        {...sessionProgress(session)}
        quiz={phase === 'quiz' ? quizProgress(session) : undefined}
      />

      <main ref={mainRef} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden outline-none">
        <motion.div
          key={stepKey}
          initial={reduceMotion ? false : { opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.15 }}
          className="mx-auto flex min-h-full w-full max-w-[560px] flex-col gap-3 px-4 py-3"
        >
          {step.kind === 'intro' && <UnitIntro unit={unit} unitRef={getUnitRef(unit.id)} />}
          {step.kind === 'learn' && <LearnScreen screen={unit.learn[step.i]} />}
          {step.kind === 'quizIntro' && <QuizIntro count={unit.quiz.length} rules={unitRules(unit, lang)} />}
          {question && (
            <>
              {step.kind === 'practice' && hint && (
                <p className="flex min-h-12 items-center gap-2.5 rounded-2xl border-2 border-amber-200 bg-amber-50 px-4 py-2 text-amber-900">
                  <span className="text-[15px] font-extrabold">{t('learn.session.remember')}</span>
                  <span lang="en" className="text-[19px] font-black">{hint}</span>
                </p>
              )}
              <QuestionView
                question={question}
                options={orders[question.id] ?? []}
                mode={step.kind === 'try' ? 'try' : step.kind === 'quiz' ? 'quiz' : 'practice'}
                disabled={feedback !== null}
                value={value}
                onChange={setValue}
                verdict={verdict}
                ruledOut={ruledOut}
              />
            </>
          )}
        </motion.div>
      </main>

      {(step.kind === 'intro' || step.kind === 'learn' || step.kind === 'quizIntro') && (
        <ActionBar>
          <PrimaryButton tone="read" onClick={next}>
            {t(
              step.kind === 'intro'
                ? 'learn.session.start'
                : step.kind === 'quizIntro'
                  ? 'learn.quizIntro.cta'
                  : 'learn.session.next',
            )}
          </PrimaryButton>
        </ActionBar>
      )}
      {question && !feedback && (
        <ActionBar>
          <PrimaryButton onClick={check} disabled={!hasAnswer(value)}>
            {t('learn.session.check')}
          </PrimaryButton>
          {/* Menjelaskan kenapa tombol belum bisa ditekan; ruangnya tetap ada supaya tata letak tidak melompat. */}
          <p
            aria-hidden={hasAnswer(value)}
            className={`text-center text-[15px] font-bold text-ink-500 ${hasAnswer(value) ? 'invisible' : ''}`}
          >
            {t(question.type === 'jumble' ? 'learn.session.buildFirst' : 'learn.session.pickFirst')}
          </p>
        </ActionBar>
      )}
      {sheet()}
      {dayToast}
    </div>
  );
}
