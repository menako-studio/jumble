import { useTranslation } from 'react-i18next';
import { pick } from '../../content/schema.ts';
import type { Unit, UnitQuestion } from '../../content/schema.ts';
import { boardParts } from '../../learn/answer.ts';
import { ended } from '../../learn/scene.ts';
import { correctText } from '../../learn/session.ts';
import { useLang } from '../learn/useLang.ts';
import type { BoardPart } from './SentenceBoard.tsx';

/** Semua teks sebuah soal dalam bahasa yang sedang dipakai. */
export function useQuestionText(unit: Unit, q: UnitQuestion) {
  const { t } = useTranslation();
  const lang = useLang();
  const prompt = (lang === 'id' && q.prompt_id) || q.prompt;
  // Arti kalimatnya untuk pembaca berbahasa Indonesia. Dalam bahasa Inggris, soal susun kata tetap butuh maksudnya.
  const meaning = lang === 'id' ? pick(q.meaning, lang) || q.prompt_id || '' : '';
  const { detailedReason, detailedReason_id } = q.explanation;
  const [before, verb, after] = boardParts(unit, q);
  const solved: BoardPart[] = [{ text: before }, { text: verb, mark: true }, { text: after }];
  return {
    instruction: q.type === 'multiple_choice' ? prompt : t(`learn.q.${q.type}`),
    // Di soal pilih gambar, artinya baru tampil lewat Petunjuk: kalau langsung, kalimat Inggrisnya tidak perlu dibaca.
    cue: q.type === 'pick_scene' ? '' : meaning || (q.type === 'jumble' ? q.prompt : ''),
    reason: lang === 'id' ? (detailedReason_id ?? detailedReason) : detailedReason,
    /** Kalimat benar di papan. */
    solved,
    /** Keterangan adegan sesudah kalimatnya benar. */
    sceneLabel: meaning || ended(correctText(q)),
  };
}
