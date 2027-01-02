// Bentuk soal. Bidang tambahan unit ada di content/schema.ts.

export type QuestionType = 'jumble' | 'multiple_choice' | 'fill_in_blank' | 'spot_the_mistake' | 'pick_scene';

export interface QuestionExplanation {
  rule: string;
  rule_id?: string;
  detailedReason: string;
  detailedReason_id?: string;
  commonMistakeNote?: string;
  commonMistakeNote_id?: string;
  exampleContext?: string;
}

export interface Question {
  id: string;
  lesson_id?: string;
  type: QuestionType;
  prompt: string;
  prompt_id?: string;
  options?: string[];
  jumbledOptions?: string[];
  distractors?: string[]; // Extra distractor words in bank to prevent predictable elimination
  correctAnswer: string | string[]; // string for MC/FIB/Mistake, string[] for Jumble
  correct_word_order?: string[];
  jumbled_word_order?: string[];
  sentence_words?: string[]; // For spot_the_mistake: tokens of the target sentence
  mistake_index?: number;    // Index of the erroneous word
  correction?: string;       // Correct word replacement
  explanation: QuestionExplanation;
  explanation_id?: string | null;
  display_order?: number;
}
