import type { UnitQuestion } from '../../content/schema.ts';
import { SpotTheMistakeQuestion } from '../game/SpotTheMistakeQuestion';
import { ChoiceQuestion } from './ChoiceQuestion';
import { JumbleQuestion } from './JumbleQuestion';

/** Hasil periksa yang sedang ditampilkan: benar, salah final, atau salah yang boleh dicoba lagi. */
export type Verdict = 'correct' | 'wrong' | 'retry' | null;

interface QuestionViewProps {
  question: UnitQuestion;
  disabled: boolean;
  value: string | string[] | null;
  onChange: (value: string | string[]) => void;
  verdict?: Verdict;
  ruledOut?: string | null;
}

/** Memilih tampilan soal menurut jenisnya. */
export function QuestionView({ question, disabled, value, onChange, verdict = null, ruledOut = null }: QuestionViewProps) {
  if (question.type === 'jumble') {
    return <JumbleQuestion question={question} disabled={disabled} onChange={onChange} verdict={verdict} />;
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
      disabled={disabled}
      value={selected}
      onChange={onChange}
      verdict={verdict}
      ruledOut={ruledOut}
    />
  );
}
