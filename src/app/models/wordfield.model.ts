import { Language, CEFRLevel } from './preferences.model';

/** 'topic' needs no source: the teacher only describes the word field. */
export type WordfieldSourceType =
  | 'topic'
  | 'image'
  | 'docx'
  | 'pdf'
  | 'copied-text';

export const WORDFIELD_SOURCE_TYPES: WordfieldSourceType[] = [
  'topic',
  'image',
  'docx',
  'pdf',
  'copied-text',
];
export type WordfieldOutputType = 'table' | 'markdown';

export const WORDFIELD_OUTPUT_TYPES: WordfieldOutputType[] = [
  'table',
  'markdown',
];

export interface WordfieldPromptConfig {
  targetLanguage: Language;
  cefr: CEFRLevel;
  sourceType: WordfieldSourceType;
  outputType: WordfieldOutputType;
  /** Description of the word field; required for the source type 'topic'. */
  topic?: string;
  /** Exact number of entries for the word field; unset = AI decides. */
  wordCount?: number;
}
