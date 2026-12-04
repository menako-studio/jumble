import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useTranslation } from 'react-i18next';
import type { UnitQuestion } from '../../content/schema.ts';
import { useSound } from '../../hooks/useSound';
import { shuffle } from '../../lib/evaluator';
import type { WordItem } from '../../types';
import { AnswerZone } from '../game/AnswerZone';
import { WordBank } from '../game/WordBank';
import { WordBlock } from '../game/WordBlock';
import type { QuestionMode, Verdict } from './QuestionView';
import { useLang } from './useLang.ts';

interface JumbleQuestionProps {
  question: UnitQuestion;
  disabled: boolean;
  onChange: (words: string[]) => void;
  verdict: Verdict;
  mode: QuestionMode;
}

function startingBank(question: UnitQuestion): WordItem[] {
  const answer = Array.isArray(question.correctAnswer) ? question.correctAnswer : [];
  const words = question.jumbledOptions ?? answer;
  return shuffle(words).map((word, i) => ({ id: `${word}-${i}`, word }));
}

/** Soal susun kata. Ketuk keping untuk memindahkannya; menyeret juga bisa. */
export function JumbleQuestion({ question, disabled, onChange, verdict, mode }: JumbleQuestionProps) {
  const { t } = useTranslation();
  const lang = useLang();
  const { playTilePop, playTileRemove } = useSound();
  const [bank, setBank] = useState<WordItem[]>(() => startingBank(question));
  const [answer, setAnswer] = useState<WordItem[]>([]);
  const [dragged, setDragged] = useState<WordItem | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
  );

  const commit = (nextBank: WordItem[], nextAnswer: WordItem[]) => {
    setBank(nextBank);
    setAnswer(nextAnswer);
    onChange(nextAnswer.map((item) => item.word));
  };

  const addWord = (id: string) => {
    const item = bank.find((i) => i.id === id);
    if (disabled || !item) return;
    playTilePop();
    commit(bank.filter((i) => i.id !== id), [...answer, item]);
  };

  const removeWord = (id: string) => {
    const item = answer.find((i) => i.id === id);
    if (disabled || !item) return;
    playTileRemove();
    commit([...bank, item], answer.filter((i) => i.id !== id));
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    setDragged(bank.find((i) => i.id === active.id) ?? answer.find((i) => i.id === active.id) ?? null);
  };

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;
    const fromBank = bank.find((i) => i.id === active.id);
    const fromAnswer = answer.find((i) => i.id === active.id);
    const overAnswer = over.id === 'answer-zone' || answer.some((i) => i.id === over.id);
    const overBank = over.id === 'word-bank' || bank.some((i) => i.id === over.id);

    if (fromBank && overAnswer) {
      const at = answer.findIndex((i) => i.id === over.id);
      const nextAnswer = [...answer];
      if (at >= 0) nextAnswer.splice(at, 0, fromBank);
      else nextAnswer.push(fromBank);
      commit(bank.filter((i) => i.id !== active.id), nextAnswer);
    } else if (fromAnswer && overBank) {
      commit([...bank, fromAnswer], answer.filter((i) => i.id !== active.id));
    }
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setDragged(null);
    if (!over) return;
    playTilePop();
    const from = answer.findIndex((i) => i.id === active.id);
    const to = answer.findIndex((i) => i.id === over.id);
    if (from >= 0 && to >= 0 && from !== to) commit(bank, arrayMove(answer, from, to));
  };

  const meaning = lang === 'id' ? (question.prompt_id ?? question.prompt) : question.prompt;
  const zoneLook = verdict === 'correct' ? 'correct' : verdict === 'wrong' ? 'incorrect' : 'answer';

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-2 text-center">
        <p className={mode === 'quiz' ? 'text-[17px] font-black text-ink-900' : 'text-[17px] font-extrabold text-ink-500'}>
          {mode === 'try' ? t('learn.session.try') : t('learn.q.jumble')}
        </p>
        <p className="text-2xl font-black leading-tight text-ink-900">{meaning}</p>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {/* Setelah diperiksa, keping tidak bisa digeser lagi tetapi tetap terbaca jelas. */}
        <div lang="en" className={`flex flex-col gap-4 ${disabled ? 'pointer-events-none' : ''}`}>
          <AnswerZone items={answer} variant={zoneLook} onWordClick={removeWord} />
          <WordBank items={bank} onWordClick={addWord} />
        </div>
        <DragOverlay>{dragged ? <WordBlock word={dragged.word} /> : null}</DragOverlay>
      </DndContext>
    </div>
  );
}
