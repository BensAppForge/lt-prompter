import { Language, CEFRLevel } from './preferences.model';

export const GRAMMAR_GOALS = [
  { value: 'auto', label: 'Passend zum Phänomen' },
  { value: 'formation', label: 'Formen bilden' },
  { value: 'use', label: 'Formen im Kontext wählen' },
] as const;
export type GrammarGoal = (typeof GRAMMAR_GOALS)[number]['value'];

export interface GrammarPhenomenon {
  description: string;
  /** Private instructions for the AI. */
  hint?: string;
  /** Learner-facing cues, in the teacher's spelling, for this phenomenon only. */
  infinitives?: string[];
}

export interface GrammarPromptConfig {
  targetLanguage: Language;
  cefr: CEFRLevel;
  phenomena: GrammarPhenomenon[];
  goal?: GrammarGoal;
  situationalContext?: string;
  situationalContextIsDialog?: boolean;
  /** Without an explicit count, use one gap per listed verb or the usual 3–4 examples. */
  instancesPerPhenomenon?: number;
}
