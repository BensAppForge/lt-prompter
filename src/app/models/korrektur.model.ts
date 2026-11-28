import { Language, CEFRLevel } from './preferences.model';

export type KorrekturSourceType = 'screenshot' | 'pdf' | 'copied-text';

export type KorrekturCriteriaSourceType = 'screenshot' | 'txt' | 'docx' | 'pdf';

export const KORREKTUR_CRITERIA_SOURCE_TYPES: {
  value: KorrekturCriteriaSourceType;
  label: string;
}[] = [
  { value: 'screenshot', label: 'Screenshot / Bild' },
  { value: 'txt', label: 'Textdatei (TXT)' },
  { value: 'docx', label: 'Word-Dokument' },
  { value: 'pdf', label: 'PDF' },
];

/** Who reads the correction page. */
export type KorrekturAudience = 'teacher' | 'learner';

export const KORREKTUR_AUDIENCES: readonly {
  value: KorrekturAudience;
  label: string;
  hint: string;
}[] = [
  {
    value: 'teacher',
    label: 'Für die Lehrkraft',
    hint: 'Vollständige Korrektur mit Fehlerarten, Statistik und PDF-Export.',
  },
  {
    value: 'learner',
    label: 'Für Lernende',
    hint: 'Reduzierte Seite zum selbstständigen Üben: nur die wichtigsten Fehlerschwerpunkte, erst ein Tipp, dann die Lösung.',
  },
];

/** Language of hints and explanations on the learner page. */
export type KorrekturHintLanguage = 'target' | 'german';

export const KORREKTUR_HINT_LANGUAGES: readonly {
  value: KorrekturHintLanguage;
  label: string;
}[] = [
  { value: 'target', label: 'Zielsprache (dem Niveau angepasst)' },
  { value: 'german', label: 'Deutsch' },
];

/** How many error points the learner page may show. */
export const KORREKTUR_FOCUS_LIMITS = { min: 3, max: 10, default: 5 } as const;

export interface KorrekturPromptConfig {
  targetLanguage: Language;
  cefr: CEFRLevel;
  sourceType: KorrekturSourceType;
  /** Request written feedback on structure and content in addition to the
   * error visualisation. */
  includeFeedback?: boolean;
  /** Set when the teacher will attach assessment criteria / a sample solution
   * in their AI tool; names the attachment format. */
  criteriaSourceType?: KorrekturCriteriaSourceType;
  /** Unset = full correction for the teacher. */
  audience?: KorrekturAudience;
  /** Learner page: number of error points to show. */
  focusPoints?: number;
  /** Learner page: show the correction only after a tap (default: true). */
  revealOnTap?: boolean;
  /** Learner page: language of hints and explanations. */
  hintLanguage?: KorrekturHintLanguage;
}
