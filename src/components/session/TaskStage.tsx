import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Lightbulb, Pause } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { pick } from '../../content/schema.ts';
import type { Unit, UnitQuestion } from '../../content/schema.ts';
import { useSound } from '../../hooks/useSound';
import { feedbackKind, tapEvents, verdictOf } from '../../learn/answer.ts';
import type { Slots } from '../../learn/answer.ts';
import { momentFor, moveMsOf } from '../../learn/scene.ts';
import { isCorrect } from '../../learn/session.ts';
import type { Session, SessionEvent } from '../../learn/session.ts';
import { useTapGuard } from '../../learn/useTapGuard.ts';
import { shuffle } from '../../lib/evaluator';
import { useLang } from '../learn/useLang.ts';
import { Scene } from '../scene/Scene.tsx';
import { EnText } from './EnText.tsx';
import { chip, primary, quiet } from './paperStyles.ts';
import { PictureChoices } from './PictureChoices.tsx';
import { SentenceBoard } from './SentenceBoard.tsx';
import { StageFrame } from './StageFrame.tsx';
import { StatusLine } from './StatusLine.tsx';
import { useAutoNext } from './useAutoNext.ts';
import { useQuestionText } from './useQuestionText.ts';
import { WordTable } from './WordTable.tsx';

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
  const text = useQuestionText(unit, q);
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
  const scene = q.scene!;
  const next = () => dispatch({ type: 'continue' });
  const { held, hold } = useAutoNext(auto && final && right, q.id, moveMsOf(scene), next);
  // Ketukan ganda tidak boleh ikut menekan tombol yang baru muncul di tempat yang sama.
  const ready = useTapGuard(`${final}:${held}`);

  // Keping yang baru diketuk hilang atau mati sesudah jawaban terakhir, jadi fokus keyboard pindah ke tombol bawah.
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const at = document.activeElement;
    if (final && (at === document.body || at?.matches('[aria-disabled="true"]:focus-visible'))) go.current?.focus();
  }, [final]);

  // Di layar pendek atau teks besar, tombol jeda ada di luar layar: jangan lanjut sendiri.
  useLayoutEffect(() => {
    const main = go.current?.closest('main');
    if (!final || !right || !main || main.scrollHeight <= main.clientHeight) return;
    main.scrollTo(0, 0);
    hold();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hanya saat hasilnya muncul
  }, [final, right]);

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

  const feedbackText = () => {
    if (!verdict) return '';
    const kind = feedbackKind(q, verdict, final);
    if (kind === 'pictureSays' && verdict.kind === 'gambar') {
      return t('learn.kampung.notYet', { note: t('learn.kampung.pictureSays', { sentence: verdict.sentence }) });
    }
    if (kind === 'reason') return t('learn.kampung.notYet', { note: text.reason });
    if (kind === 'note' && verdict.kind === 'kata') return t('learn.kampung.notYet', { note: pick(verdict.note, lang) });
    return t(`learn.kampung.${kind}`);
  };
  const picksPicture = q.type === 'pick_scene';
  // Petunjuk soal gambar adalah arti kalimatnya, yang hanya ada dalam bahasa Indonesia.
  const ownHint = picksPicture && lang !== 'id' ? '' : pick(q.hint, lang);
  const hint = startWith ? t('learn.kampung.startWith', { word: startWith }) : ownHint;
  const status = hinting && !final ? hint : feedbackText();

  const picksSentence = q.type === 'multiple_choice';
  const solved = final && <SentenceBoard parts={text.solved} />;
  const [left, rest] = q.prompt.split('_____');
  const open = picksSentence ? [{ text: null, wide: true }] : [{ text: left }, { text: null }, { text: rest }];

  const message = <StatusLine right={right} status={status} instruction={text.instruction} />;

  const label = final ? text.sceneLabel : t('learn.kampung.waiting');

  let action: ReactNode;
  if (!final) {
    action = picksPicture && !hint ? null : (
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
      tall={picksPicture}
      scene={
        picksPicture ? (
          <PictureChoices question={q} options={options!} tried={tried} final={final} onChoose={choose} />
        ) : (
          <Scene scene={scene} moment={final ? 'benar' : momentFor(q, answer)} label={label} />
        )
      }
      actions={action}
    >
      {scene.meet && !picksPicture && (
        <p className="pb-1 text-lg leading-snug">
          <EnText text={pick(scene.meet, lang)} />
        </p>
      )}
      {text.cue && <p className="text-xl font-bold leading-snug">{text.cue}</p>}
      {picksPicture ? (
        <div className="flex flex-col gap-2 pt-1">
          <p lang="en" className="text-[1.75rem] font-extrabold leading-tight">
            {q.prompt}
          </p>
          {message}
        </div>
      ) : q.type === 'jumble' ? (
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
              const missed = tried.includes(option) && option !== q.correctAnswer;
              return (
                <button
                  key={option}
                  type="button"
                  lang="en"
                  onClick={() => choose(option)}
                  aria-disabled={final || tried.includes(option)}
                  className={`${picksSentence ? '!justify-start' : 'flex-1'} ${chip(i, missed ? 'kunyit' : 'siang')} ${picksSentence && missed ? '!-rotate-2' : ''} ${moved ? 'invisible' : ''}`}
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
