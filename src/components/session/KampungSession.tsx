import { useEffect, useReducer, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { playableOrder } from '../../content/index.ts';
import type { Unit } from '../../content/schema.ts';
import { addXp, autoAdvance, completeStage, isReplay } from '../../learn/progress.ts';
import type { Stage } from '../../learn/progress.ts';
import { SESSION_KEY, packSession, unpackSession } from '../../learn/resume.ts';
import {
  choiceOrders,
  completedStages,
  createSession,
  currentStep,
  firstTryScore,
  quizProgress,
  sessionReducer,
  sessionStars,
  sessionXp,
  settle,
  stageProgress,
  stagesToSave,
  stepPhase,
  stepQuestion,
} from '../../learn/session.ts';
import type { Session } from '../../learn/session.ts';
import { readLearnState, saveUnitStars, today, updateLearnState } from '../../learn/storage.ts';
import { useTapGuard } from '../../learn/useTapGuard.ts';
import { readItem, removeItem, writeItem } from '../../lib/safeStorage.ts';
import { Scene } from '../scene/Scene.tsx';
import { DoneStage } from './DoneStage.tsx';
import { LessonStage } from './LessonStage.tsx';
import { dark, primary } from './paperStyles.ts';
import { QuizOpening, QuizStage } from './QuizStage.tsx';
import { SessionBar, StageFrame } from './StageFrame.tsx';
import { TaskStage } from './TaskStage.tsx';

/** Hanya membaca: StrictMode menjalankannya dua kali. */
function openSession(unit: Unit, start: Stage): Session {
  const saved = unpackSession(readItem(SESSION_KEY), unit, start);
  if (saved) return saved;
  const replay = isReplay(readLearnState(), unit.id, start);
  const fresh = createSession(unit, start, replay, replay ? 'stage' : 'unit');
  // Tanpa kartu pembuka: peta sudah mengatakan apa yang dipelajari.
  return currentStep(fresh).kind === 'intro' ? sessionReducer(fresh, { type: 'next' }) : fresh;
}

interface KampungSessionProps {
  unit: Unit;
  start: Stage;
  /** Memulai sesi kuis baru. */
  onRetake: () => void;
}

/** Sesi dengan tampilan kampung, dari Materi sampai Selesai. */
export function KampungSession({ unit, start, onRetake }: KampungSessionProps) {
  const { t } = useTranslation();
  const reduced = useReducedMotion() ?? false;
  const [, setParams] = useSearchParams();
  const [session, dispatch] = useReducer(sessionReducer, null, () => openSession(unit, start));
  const [orders] = useState(() => choiceOrders(unit));
  const [auto] = useState(() => autoAdvance(readLearnState(), reduced));
  const step = currentStep(session);
  const ready = useTapGuard(session.pos);

  // Jawaban yang umpan baliknya sedang tampil sudah dihitung, jadi menutup aplikasi tidak menghapusnya.
  const saved = useRef(completedStages(session));
  const ahead = currentStep(settle(session));
  const stage = ahead.kind === 'done' ? start : stepPhase(ahead);
  useEffect(() => {
    for (const done of stagesToSave(session, saved.current)) {
      saved.current.push(done);
      updateLearnState((s) => completeStage(s, playableOrder, unit.id, done, today()));
      if (done === 'quiz') {
        const end = settle(session);
        updateLearnState((s) => addXp(s, sessionXp(end)));
        saveUnitStars(unit.id, sessionStars(end));
      }
    }
    const packed = packSession(session);
    if (packed) writeItem(SESSION_KEY, packed);
    else {
      removeItem(SESSION_KEY);
      // Memuat ulang di layar Selesai membuka peta, bukan kuis dari awal. Layarnya sendiri tidak berpindah.
      window.history.replaceState(window.history.state, '', '/lessons');
    }
  }, [session, unit.id]);

  // Alamatnya mengikuti bagian yang sedang dijalani, supaya memuat ulang tidak kembali ke bagian yang sudah selesai.
  useEffect(() => {
    if (stage !== start) setParams({ stage }, { replace: true });
  }, [stage, start, setParams]);

  // Fokus pindah ke isi layar baru supaya pembaca layar membacanya dari atas.
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    main.current?.scrollTo(0, 0);
    main.current?.focus();
  }, [session.pos]);

  const question = stepQuestion(unit, step);
  const score = step.kind === 'done' ? firstTryScore(session) : null;
  const quiz = step.kind !== 'done' && stepPhase(step) === 'quiz';
  const paper = quiz ? `bg-nila ${dark}` : score ? `bg-daun ${dark}` : `text-nila ${question ? 'bg-kapur' : 'bg-tanah'}`;
  return (
    <main
      ref={main}
      tabIndex={-1}
      className={`sesi h-dvh overflow-y-auto overflow-x-hidden font-atkinson font-medium outline-none ${paper}`}
    >
      {/* Latar adegan meluber sampai ke tepi layar dan dipotong di sini. */}
      <div className="relative flex min-h-full flex-col overflow-hidden">
        {step.kind !== 'done' && (
          <SessionBar
            phase={stepPhase(step)}
            {...(quiz ? quizProgress(session) : stageProgress(session))}
            day={quiz && session.feedback?.correct}
          />
        )}
        {step.kind === 'learn' && (
          <LessonStage key={session.pos} screen={unit.learn[step.i]} ready={ready} onNext={() => dispatch({ type: 'next' })} />
        )}
        {step.kind === 'quizIntro' && <QuizOpening unit={unit} onStart={() => ready && dispatch({ type: 'next' })} />}
        {score && <DoneStage
            unit={unit}
            score={score}
            onRetake={() => {
              setParams({ stage: 'quiz' }, { replace: true });
              onRetake();
            }}
          />}
        {step.kind === 'done' && !score && (
          <StageFrame
            phase="learn"
            intro={
              <h1 className="pt-6 text-[1.625rem] font-extrabold leading-tight">
                {t(start === 'learn' ? 'learn.kampung.learnAgain' : 'learn.kampung.practiceAgain')}
              </h1>
            }
            scene={
              <div aria-hidden="true" className="h-full">
                <Scene scene={unit.learn.at(-1)!.scene!} moment="benar" label="" />
              </div>
            }
            actions={
              <Link to="/lessons" replace onClick={(e) => !ready && e.preventDefault()} className={`flex-1 ${primary}`}>
                {t('learn.kampung.toMap')}
              </Link>
            }
          />
        )}
        {question && step.kind === 'quiz' && (
          <QuizStage
            key={session.pos}
            unit={unit}
            question={question}
            retry={step.retry}
            options={orders[question.id]}
            session={session}
            dispatch={dispatch}
            auto={auto}
          />
        )}
        {question && step.kind !== 'quiz' && (
          <TaskStage
            key={session.pos}
            unit={unit}
            question={question}
            options={orders[question.id]}
            session={session}
            dispatch={dispatch}
            auto={auto}
          />
        )}
      </div>
    </main>
  );
}
