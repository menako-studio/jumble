import type { UnitQuestion } from '../../content/schema.ts';
import { SpotTheMistakeQuestion } from '../game/SpotTheMistakeQuestion';
import { ChoiceQuestion } from './ChoiceQuestion';
import { JumbleQuestion } from './JumbleQuestion';

/** Hasil periksa yang sedang ditampilkan: benar, salah final, atau salah yang boleh dicoba lagi. */
export type Verdict = 'correct' | 'wrong' | 'retry' | null;

/** Wajah soal: Coba di tengah materi, latihan berpetunjuk, atau kuis tanpa bantuan. */
export type QuestionMode = 'try' | 'practice' | 'quiz';

interface QuestionViewProps {
  question: UnitQuestion;
  /** Pilihan jawaban menurut urutan tampil; kosong untuk soal susun kata. */
  options: string[];
  disabled: boolean;
  value: string | string[] | null;
  onChange: (value: string | string[]) => void;
  verdict?: Verdict;
  ruledOut?: string | null;
  mode?: QuestionMode;
}

/** Memilih tampilan soal menurut jenisnya. */
export function QuestionView({ question, options, disabled, value, onChange, verdict = null, ruledOut = null, mode = 'practice' }: QuestionViewProps) {
  if (question.type === 'jumble') {
    return <JumbleQuestion question={question} disabled={disabled} onChange={onChange} verdict={verdict} mode={mode} />;
  }

  const selected = typeof value === 'string' ? value : null;

  if (question.type === 'spot_the_mistake') {
    return (
      <SpotTheMistakeQuestion
        prompt={question.prompt}
        sentenceWords={question.sentence_words}
        options={question.options}
        selectedWord={selected}
        onSelect={onChange}
        disabled={disabled}
      />
    );
  }

  return (
    <ChoiceQuestion
      question={question}
      options={options}
      disabled={disabled}
      value={selected}
      onChange={onChange}
      verdict={verdict}
      ruledOut={ruledOut}
      mode={mode}
    />
  );
}
