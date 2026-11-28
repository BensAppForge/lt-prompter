import { CEFRLevel } from '../models/preferences.model';

/**
 * Replaces [PLACEHOLDER] tokens in one pass, so text typed by the teacher
 * is never scanned for placeholders itself.
 */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\[([A-Z_]+)\]/g, (token, key: string) =>
    key in values ? values[key] : token
  );
}

/** Free text from a form as a single line. */
export function oneLine(text: string | undefined): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

/** Free text that completes a sentence of the prompt: end it properly. */
export function sentence(text: string | undefined): string {
  const line = oneLine(text);
  return line && !/[.!?…]$/.test(line) ? line + '.' : line;
}

/** Free text placed inside a sentence: no punctuation of its own at the end. */
export function phrase(text: string | undefined): string {
  return oneLine(text).replace(/[.,;:\s]+$/, '');
}

/**
 * The three CEFR bands. Prompts carry only the guidance for the band the
 * teacher chose instead of listing what would apply at every level.
 */
export type CefrBand = 'a' | 'b' | 'c';

export function cefrBand(level: CEFRLevel): CefrBand {
  return level.charAt(0).toLowerCase() as CefrBand;
}
