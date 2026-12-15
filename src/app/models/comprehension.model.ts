import { Language, CEFRLevel } from './preferences.model';

export const READING_GOALS = [
  { value: 'mixed', label: 'Verschiedene Leseziele' },
  { value: 'global', label: 'Globales Lesen' },
  { value: 'selective', label: 'Selektives Lesen' },
  { value: 'detailed', label: 'Detailliertes Lesen' },
] as const;
export type ReadingGoal = (typeof READING_GOALS)[number]['value'];

export type ComprehensionExerciseType =
  | 'true-false'
  | 'multiple-choice'
  | 'matching'
  | 'gapped-summary';

export type ComprehensionSourceType =
  | 'screenshot'
  | 'docx'
  | 'pdf'
  | 'copied-text';

export const COMPREHENSION_EXERCISE_TYPES: ComprehensionExerciseType[] = [
  'true-false',
  'multiple-choice',
  'matching',
  'gapped-summary'
];

export const SOURCE_TYPES: ComprehensionSourceType[] = [
  'screenshot',
  'docx',
  'pdf',
  'copied-text'
];

export interface ComprehensionPromptConfig {
  targetLanguage: Language;
  cefr: CEFRLevel;
  exercises: ComprehensionExerciseType[];
  goal?: ReadingGoal;
  sourceType: ComprehensionSourceType;
  situationalContext?: string;
  isDialog?: boolean;
  /** Optional per-exercise-type item counts; only present for types the user
   * explicitly set via the count sliders. */
  itemCounts?: Partial<Record<ComprehensionExerciseType, number>>;
}
