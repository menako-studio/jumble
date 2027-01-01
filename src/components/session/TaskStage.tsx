import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Check, Lightbulb, Pause } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { pick } from '../../content/schema.ts';
import type { Unit, UnitQuestion } from '../../content/schema.ts';
import { useSound } from '../../hooks/useSound';
import { boardParts, feedbackKind, tapEvents, verdictOf } from '../../learn/answer.ts';
import type { Slots } from '../../learn/answer.ts';
import { momentFor } from '../../learn/scene.ts';
import { correctText, isCorrect } from '../../learn/session.ts';
import type { Session, SessionEvent } from '../../learn/session.ts';
import { useTapGuard } from '../../learn/useTapGuard.ts';
import { shuffle } from '../../lib/evaluator';
import { useLang } from '../learn/useLang.ts';
import { Scene } from '../scene/Scene.tsx';
import { EnText } from './EnText.tsx';
import { chip, primary, quiet } from './paperStyles.ts';
import { SentenceBoard } from './SentenceBoard.tsx';
import { StageFrame } from './StageFrame.tsx';
import { useAutoNext } from './useAutoNext.ts';
import { WordTable } from './WordTable.tsx';

/** Lamanya adegan bergerak. */
const MOVE_MS = 500;
const icon = { 'aria-hidden': true, className: 'h-6 w-6 shrink-0', strokeWidth: 2.4 } as const;

interface TaskStageProps {
  unit: Unit;
  question: UnitQuestion;
  /** Pilihan menurut urutan tampil. Tidak ada untuk soal susun kata. */
  options?: string[];
  session: Session;
  dispatch: (e: SessionEvent) => void;
  /** Jawaban benar lanjut sendiri. */
  auto: boolean;
}

/** Satu soal Coba atau Latihan. Jawaban langsung diperiksa, dan adegannya ikut berubah. */
export function TaskStage({ unit, question: q, options, session, dispatch, auto }: TaskStageProps) {
  const { t } = useTranslation();
  const lang = useLang();
  const { playPaper, playWood, playFlip } = useSound();
  const [tried, setTried] = useState<string[]>([]);
  const [bank] = useState(() => shuffle(q.jumbledOptions ?? []));
  const [slots, setSlots] = useState<Slots>(() => (q.type === 'jumble' ? Array(q.correctAnswer.length).fill(null) : []));
  const [hinting, setHinting] = useState(false);
  /** Kata pertama, sesudah anak keliru urutan. Tetap ada selama anak memperbaikinya. */
  const [startWith, setStartWith] = useState<string | null>(null);

  const { feedback } = session;
  const final = feedback?.final ?? false;
  const right = feedback?.correct ?? false;
  const next = () => dispatch({ type: 'continue' });
  const { held, hold } = useAutoNext(auto && final && right, q.id, MOVE_MS, next);
  // Ketukan ganda tidak boleh ikut menekan tombol yang baru muncul di tempat yang sama.
  const ready = useTapGuard(`${final}:${held}`);

  // Keping yang baru diketuk hilang atau mati sesudah jawaban terakhir, jadi fokus keyboard pindah ke tombol bawah.
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const at = document.activeElement;
    if (final && (at === document.body || at?.matches('[aria-disabled="true"]:focus-visible'))) go.current?.focus();
  }, [final]);

  const placed = slots.flatMap((tile) => (tile === null ? [] : [bank[tile]]));
  const answer = q.type === 'jumble' ? placed : (tried.at(-1) ?? null);
  const verdict = feedback && answer !== null ? verdictOf(unit, q, answer) : null;

  const submit = (value: string | string[]) => {
    const correct = isCorrect(q, value);
    if (correct) playWood();
    else playFlip();
    setHinting(false);
    const result = verdictOf(unit, q, value);
    setStartWith(result.kind === 'urutan' ? result.first : null);
    tapEvents(session, correct).forEach(dispatch);
  };

  const choose = (option: string) => {
    if (!ready || final || tried.includes(option)) return;
    setTried([...tried, option]);
    submit(option);
  };

  const arrange = (changed: Slots) => {
    if (!ready || final) return;
    setSlots(changed);
    if (!changed.includes(null)) submit(changed.map((tile) => bank[tile!]));
    else {
      playPaper();
      if (feedback) next();
    }
  };

  const reasonOf = () => {
    const { detailedReason, detailedReason_id } = q.explanation;
    return lang === 'id' ? (detailedReason_id ?? detailedReason) : detailedReason;
  };
  const feedbackText = () => {
    if (!verdict) return '';
    const kind = feedbackKind(q, verdict, final);
    if (kind === 'reason') return t('learn.kampung.notYet', { note: reasonOf() });
    if (kind === 'note' && verdict.kind === 'kata') return t('learn.kampung.notYet', { note: pick(verdict.note, lang) });
    return t(`learn.kampung.${kind}`);
  };
  const hint = startWith ? t('learn.kampung.startWith', { word: startWith }) : pick(q.hint, lang);
  const status = hinting && !final ? hint : feedbackText();

  const picksSentence = q.type === 'multiple_choice';
  const prompt = (lang === 'id' && q.prompt_id) || q.prompt;
  const instruction = picksSentence ? prompt : t(`learn.q.${q.type}`);
  // Arti kalimatnya untuk pembaca berbahasa Indonesia. Dalam bahasa Inggris, soal susun kata tetap butuh maksudnya.
  const meaning = lang === 'id' ? pick(q.meaning, lang) || q.prompt_id || '' : '';
  const cue = meaning || (q.type === 'jumble' ? q.prompt : '');

  const [before, verb, after] = boardParts(unit, q);
  const solved = final && <SentenceBoard parts={[{ text: before }, { text: verb, mark: true }, { text: after }]} />;
  const [left, rest] = q.prompt.split('_____');
  const open = picksSentence ? [{ text: null, wide: true }] : [{ text: left }, { text: null }, { text: rest }];

  const message = (
    <div className="min-h-[52px] text-lg leading-snug">
      <p role="status" className={right ? 'flex items-center gap-2 text-2xl font-extrabold text-daun' : undefined}>
        {right && <Check {...icon} strokeWidth={4} />}
        {status && <EnText text={status} />}
      </p>
      {!status && <p>{instruction}</p>}
    </div>
  );

  const scene = q.scene!;
  const label = final ? meaning || `${correctText(q).replace(/[.]$/, '')}.` : t('learn.kampung.waiting');

  let action: ReactNode;
  if (!final) {
    action = (
      <button type="button" aria-pressed={hinting} onClick={() => ready && setHinting(!hinting)} className={quiet}>
        <Lightbulb {...icon} fill={hinting ? 'currentColor' : 'none'} />
        {t('learn.kampung.hint')}
      </button>
    );
  } else if (auto && right && !held) {
    action = (
      <button ref={go} type="button" onClick={() => ready && hold()} className={quiet}>
        <Pause {...icon} fill="currentColor" />
        {t('learn.kampung.hold')}
      </button>
    );
  } else {
    action = (
      <button ref={go} type="button" onClick={() => ready && next()} className={`flex-1 ${primary}`}>
        {t('learn.session.next')}
      </button>
    );
  }

  return (
    <StageFrame
      phase="practice"
      scene={<Scene scene={scene} moment={final ? 'benar' : momentFor(q, answer)} label={label} />}
      actions={action}
    >
      {scene.meet && (
        <p className="pb-1 text-lg leading-snug">
          <EnText text={pick(scene.meet, lang)} />
        </p>
      )}
      {cue && <p className="text-xl font-bold leading-snug">{cue}</p>}
      {q.type === 'jumble' ? (
        <WordTable
          bank={bank}
          slots={slots}
          wrongTile={!final && verdict?.kind === 'kata' ? slots.find((tile) => tile !== null && bank[tile] === verdict.word) ?? null : null}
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
              const moved = final && option === q.correctAnswer;
              return (
                <button
                  key={option}
                  type="button"
                  lang="en"
                  onClick={() => choose(option)}
                  aria-disabled={final || tried.includes(option)}
                  className={`${picksSentence ? '!justify-start' : 'flex-1'} ${chip(i, tried.includes(option) && option !== q.correctAnswer)} ${moved ? 'opacity-0' : ''}`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </StageFrame>
  );
}
