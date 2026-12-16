import { CEFRLevel, MaterialLanguage } from './preferences.model';

export const MARKDOWN_TARGETS = {
  mindmap: {
    name: 'BAF Maps', url: 'https://baf-maps.netlify.app/', editorPath: '',
    file: 'mindmap.md', icon: 'assets/apps/baf-maps.svg',
  },
  puzzle: {
    name: 'Puzzle Maker', url: 'https://puzzmaker.netlify.app/', editorPath: '#/make',
    file: 'puzzle.md', icon: 'assets/apps/puzzle-maker.svg',
  },
} as const;
export type MarkdownEditor = keyof typeof MARKDOWN_TARGETS;

export const MARKDOWN_SOURCES = [
  { value: 'topic', label: 'Thema' },
  { value: 'list', label: 'Eigene Liste' },
  { value: 'text', label: 'Text im KI-Tool' },
  { value: 'pdf', label: 'PDF im KI-Tool' },
  { value: 'docx', label: 'Word-Datei im KI-Tool' },
  { value: 'image', label: 'Bild im KI-Tool' },
] as const;
export type MarkdownSource = (typeof MARKDOWN_SOURCES)[number]['value'];
export type Attachment = Exclude<MarkdownSource, 'topic' | 'list'>;

// Only an active source enters the prompt. A fixed list determines its own count.
export type MarkdownContent =
  | { kind: 'topic'; topic: string; count?: number }
  | { kind: 'list'; entries: string[] }
  | { kind: Attachment; count?: number };

export interface MarkdownConfig {
  targetLanguage: MaterialLanguage;
  cefr: CEFRLevel | null;
  source: MarkdownContent;
  focus?: string;
}

export type MapMode = 'vocabulary' | 'subject';
export interface MindmapPromptConfig extends MarkdownConfig {
  mode: MapMode;
  branches: string[];
  translations: boolean;
}

export type PuzzleType = 'crossword' | 'wordsearch';
export type ClueStyle = 'definition' | 'german' | 'none';
export interface PuzzlePromptConfig extends MarkdownConfig {
  puzzleType: PuzzleType;
  clues: ClueStyle;
}
