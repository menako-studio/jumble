import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Pause } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { unitRules } from '../../content/schema.ts';
import type { Unit, UnitQuestion } from '../../content/schema.ts';
import { useSound } from '../../hooks/useSound';
import { feedbackKind, pairText, verdictOf } from '../../learn/answer.ts';
import type { Slots } from '../../learn/answer.ts';
import { isCorrect } from '../../learn/session.ts';
import type { Session, SessionEvent } from '../../learn/session.ts';
import { useTapGuard } from '../../learn/useTapGuard.ts';
import { shuffle } from '../../lib/evaluator';
import { useLang } from '../learn/useLang.ts';
import { Scene } from '../scene/Scene.tsx';
import { CURTAIN_MS, Curtain } from './Curtain.tsx';
import { chip, plain, quiet, waiting } from './paperStyles.ts';
import { SentenceBoard } from './SentenceBoard.tsx';
import { StageFrame } from './StageFrame.tsx';
import { StatusLine } from './StatusLine.tsx';
import { useAutoNext } from './useAutoNext.ts';
import { useQuestionText } from './useQuestionText.ts';
import { WordTable } from './WordTable.tsx';

/** Sebelum kuis: aturan unit diingat sekali lagi, di depan tirai yang masih tertutup. */
export function QuizOpening({ unit, onStart }: { unit: Unit; onStart: () => void }) {
  const { t } = useTranslation();
  const lang = useLang();
  return (
    <StageFrame
      phase="quiz"
      scene={<Curtain open={false} />}
      actions={
        <button type="button" onClick={onStart} className={`flex-1 ${plain}`}>
          {t('learn.quizIntro.cta')}
        </button>
      }
    >
      <h1 className="text-[1.625rem] font-extrabold leading-tight">
        {t('learn.kampung.quizIntro', { count: unit.quiz.length })}
      </h1>
      <ul className="flex flex-col gap-1 pt-2 text-lg leading-snug">
        {unitRules(unit, lang).map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </StageFrame>
  );
}

interface QuizStageProps {
  unit: Unit;
  question: UnitQuestion;
  /** Soal yang tadi salah, diulang di akhir kuis. */
  retry: boolean;
  /** Pilihan menurut urutan tampil. Tidak ada untuk soal susun kata. */
  options?: string[];
  session: Session;
  dispatch: (e: SessionEvent) => void;
  /** Jawaban benar lanjut sendiri. */
  auto: boolean;
}

/** Satu soal kuis. Adegannya di balik tirai, dan tirainya hanya terbuka untuk kalimat yang benar. */
export function QuizStage({ unit, question: q, retry, options, session, dispatch, auto }: QuizStageProps) {
  const { t } = useTranslation();
  const { playPaper, playWood, playFlip } = useSound();
  const [picked, setPicked] = useState<string | null>(null);
  const [bank] = useState(() => shuffle(q.jumbledOptions ?? []));
  const [slots, setSlots] = useState<Slots>(() => (q.type === 'jumble' ? Array(q.correctAnswer.length).fill(null) : []));
  const text = useQuestionText(unit, q);

  const answered = session.feedback !== null;
  const right = session.feedback?.correct ?? false;
  const next = () => dispatch({ type: 'continue' });
  const { held, hold } = useAutoNext(auto && right, q.id, CURTAIN_MS, next);
  // Ketukan ganda tidak boleh ikut menekan tombol yang baru muncul di tempat yang sama.
  const ready = useTapGuard(`${answered}:${held}`);

  // Di layar pendek atau teks besar, "Periksa" ada di bawah gulungan: hasilnya dibawa ke pandangan,
  // dan yang tidak muat tidak lanjut sendiri karena tombol jedanya tidak terlihat.
  const table = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const main = table.current?.closest('main');
    if (!answered || !main || main.scrollHeight <= main.clientHeight) return;
    if (!right) {
      table.current!.scrollIntoView({ block: 'start' });
      return;
    }
    main.scrollTo(0, 0);
    hold();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hanya saat hasilnya muncul
  }, [answered, right]);

  const answer = q.type !== 'jumble' ? picked : slots.includes(null) ? null : slots.map((tile) => bank[tile!]);
  const verdict = answered && answer !== null ? verdictOf(unit, q, answer) : null;

  const check = () => {
    if (!ready || answered || answer === null) return;
    const correct = isCorrect(q, answer);
    if (correct) playWood();
    else playFlip();
    dispatch({ type: 'answer', correct });
  };
  const choose = (option: string) => {
    if (!ready || answered || option === picked) return;
    playPaper();
    setPicked(option);
  };
  const arrange = (changed: Slots) => {
    if (!ready || answered) return;
    playPaper();
    setSlots(changed);
  };

  const feedbackText = () => {
    if (!verdict) return '';
    if (right) return t('learn.kampung.rightPair', { pair: pairText(unit, q) });
    return feedbackKind(q, verdict, true) === 'orderShown'
      ? t('learn.kampung.orderShown')
      : t('learn.kampung.notYet', { note: text.reason });
  };
  const picksSentence = q.type === 'multiple_choice';
  const message = (
    <StatusLine
      dark
      right={right}
      status={feedbackText()}
      instruction={retry ? `${t('learn.kampung.again')} ${text.instruction}${picksSentence ? '' : '.'}` : text.instruction}
    />
  );

  const [left, rest] = q.prompt.split('_____');
  const open = picksSentence
    ? [{ text: picked, wide: true }]
    : [{ text: left }, { text: picked, mark: true }, { text: rest }];
  const solved = answered && <SentenceBoard parts={text.solved} />;

  // Selalu satu `button` di tempat yang sama, supaya fokus keyboard tidak hilang.
  let action: { look: string; onClick: () => void; label: ReactNode };
  if (!answered) {
    action = {
      look: `flex-1 ${answer === null ? waiting : plain}`,
      onClick: check,
      label: t(answer !== null ? 'learn.session.check' : q.type === 'jumble' ? 'learn.session.buildFirst' : 'learn.session.pickFirst'),
    };
  } else if (auto && right && !held) {
    action = {
      look: quiet,
      onClick: () => ready && hold(),
      label: (
        <>
          <Pause aria-hidden="true" className="h-6 w-6 shrink-0" strokeWidth={2.4} fill="currentColor" />
          {t('learn.kampung.hold')}
        </>
      ),
    };
  } else {
    action = { look: `flex-1 ${plain}`, onClick: () => ready && next(), label: t('learn.session.next') };
  }

  return (
    <StageFrame
      phase="quiz"
      scene={
        <>
          {right && <Scene scene={q.scene!} moment="benar" label={text.sceneLabel} />}
          <Curtain open={right} />
        </>
      }
      actions={
        <button type="button" aria-disabled={!answered && answer === null} onClick={action.onClick} className={action.look}>
          {action.label}
        </button>
      }
    >
      <div ref={table}>
        {text.cue && <p className="text-xl font-bold leading-snug">{text.cue}</p>}
        {q.type === 'jumble' ? (
          <WordTable
            bank={bank}
            slots={slots}
            wrongTile={verdict?.kind === 'kata' ? slots.find((tile) => tile !== null && bank[tile] === verdict.word) ?? null : null}
            onChange={arrange}
            solved={solved}
          >
            {message}
          </WordTable>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex min-h-[44px] items-center">{solved || <SentenceBoard parts={open} />}</div>
            {message}
            <div className={`flex gap-3 ${picksSentence ? 'flex-col' : 'flex-wrap'}`}>
              {(options ?? []).map((option, i) => {
                // Kata yang benar pindah ke papan. Tempatnya tetap ada supaya keping lain tidak bergeser.
                const moved = answered && option === q.correctAnswer;
                const tone = option !== picked ? 'siang' : answered && !right ? 'kunyit' : 'kapur';
                return (
                  <button
                    key={option}
                    type="button"
                    lang="en"
                    onClick={() => choose(option)}
                    aria-pressed={option === picked}
                    aria-disabled={answered}
                    className={`${picksSentence ? '!justify-start' : 'flex-1'} ${chip(i, tone)} ${picksSentence && tone === 'kunyit' ? '!-rotate-2' : ''} ${moved ? 'invisible' : ''}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </StageFrame>
  );
}
