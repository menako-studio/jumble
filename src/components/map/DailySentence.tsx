import { useEffect, useRef, useState } from 'react';
import { Lightbulb, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { playableOrder, units } from '../../content/index.ts';
import { useSound } from '../../hooks/useSound';
import { feedbackKind, verdictOf } from '../../learn/answer.ts';
import type { Slots } from '../../learn/answer.ts';
import { completeDaily, newTomorrow } from '../../learn/rewards.ts';
import type { DailyItem } from '../../learn/rewards.ts';
import { momentFor } from '../../learn/scene.ts';
import { today, updateLearnState } from '../../learn/storage.ts';
import { useTapGuard } from '../../learn/useTapGuard.ts';
import { Scene } from '../scene/Scene.tsx';
import { primary, quiet } from '../session/paperStyles.ts';
import { SentenceBoard } from '../session/SentenceBoard.tsx';
import { StageFrame } from '../session/StageFrame.tsx';
import { StatusLine } from '../session/StatusLine.tsx';
import { useQuestionText } from '../session/useQuestionText.ts';
import { WordTable } from '../session/WordTable.tsx';

interface DailySentenceProps {
  item: DailyItem;
  onDone: (id: string) => void;
  onClose: () => void;
}

/** Satu kalimat susun kata, tanpa batas percobaan. Yang ditutup di tengah jalan tidak tersimpan dan tetap menunggu. */
export function DailySentence({ item, onDone, onClose }: DailySentenceProps) {
  const { t } = useTranslation();
  const { playPaper, playWood, playFlip } = useSound();
  const { question: q, unitId } = item;
  const unit = units[unitId];
  const text = useQuestionText(unit, q);
  const bank = q.jumbledOptions!;
  const [slots, setSlots] = useState<Slots>(() => Array(q.correctAnswer.length).fill(null));
  const [misses, setMisses] = useState(0);
  const [hinting, setHinting] = useState(false);
  const [more, setMore] = useState(false);

  const placed = slots.flatMap((tile) => (tile === null ? [] : [bank[tile]]));
  const verdict = slots.includes(null) ? null : verdictOf(unit, q, placed);
  const right = verdict?.kind === 'pas';
  // Ketukan ganda tidak boleh ikut menekan tombol yang baru muncul di tempat yang sama.
  const ready = useTapGuard(String(right));

  // Keping yang baru diketuk hilang sesudah kalimatnya jadi, jadi fokus keyboard pindah ke tombol bawah.
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (right) go.current?.focus();
  }, [right]);

  const arrange = (changed: Slots) => {
    if (!ready || right) return;
    setSlots(changed);
    if (changed.includes(null)) {
      playPaper();
      return;
    }
    if (verdictOf(unit, q, changed.map((tile) => bank[tile!])).kind !== 'pas') {
      playFlip();
      setMisses(misses + 1);
      setHinting(misses > 0);
      return;
    }
    playWood();
    setMore(newTomorrow(updateLearnState((s) => completeDaily(s, item.id, today())), units, playableOrder));
    onDone(item.id);
  };

  const status = [
    verdict && t(`learn.kampung.${feedbackKind(q, verdict, false)}`),
    hinting && !right && t('learn.kampung.startWith', { word: q.correctAnswer[0] }),
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="relative flex min-h-full flex-col overflow-hidden">
      <header className="relative z-10 mx-auto flex w-full max-w-[560px] shrink-0 items-center pr-4">
        <button type="button" onClick={onClose} aria-label={t('ui.close')} className="grid h-14 w-14 shrink-0 place-items-center [outline-offset:-3px]">
          <X aria-hidden="true" className="h-7 w-7" strokeWidth={3.4} />
        </button>
        <h2 className="text-xl font-extrabold leading-tight">{t('learn.kampung.daily')}</h2>
      </header>
      <StageFrame
        phase="practice"
        scene={<Scene scene={item.scene} moment={momentFor(q, placed)} label={right ? text.sceneLabel : t('learn.kampung.waiting')} />}
        actions={
          right ? (
            <button ref={go} type="button" aria-describedby="besok" onClick={() => ready && onClose()} className={`flex-1 ${primary}`}>
              {t('learn.kampung.toMap')}
            </button>
          ) : (
            <button type="button" aria-pressed={hinting} onClick={() => ready && setHinting(!hinting)} className={quiet}>
              <Lightbulb aria-hidden="true" className="h-6 w-6 shrink-0" strokeWidth={2.4} fill={hinting ? 'currentColor' : 'none'} />
              {t('learn.kampung.hint')}
            </button>
          )
        }
      >
        <p className="text-xl font-bold leading-snug">{text.cue}</p>
        <WordTable
          bank={bank}
          slots={slots}
          wrongTile={verdict?.kind === 'kata' ? slots.find((tile) => tile !== null && bank[tile] === verdict.word) ?? null : null}
          onChange={arrange}
          solved={right && <SentenceBoard parts={text.solved} />}
        >
          <StatusLine right={right} status={status} instruction={text.cue.startsWith(text.instruction) ? '' : text.instruction} />
          {/* Menempati meja kata yang sudah kosong, supaya gambarnya tidak mengecil. */}
          {right && more && <p id="besok" className="-mt-3 h-0 text-lg leading-snug">{t('learn.kampung.tomorrow')}</p>}
        </WordTable>
      </StageFrame>
    </div>
  );
}
