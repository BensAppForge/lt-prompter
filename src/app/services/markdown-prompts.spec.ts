import { MARKDOWN_SOURCES, MarkdownContent } from '../models/markdown.model';
import { CEFR_LEVELS, MATERIAL_LANGUAGES } from '../models/preferences.model';
import { PromptTemplateService } from './prompt-template.service';
import { parseLibraryImport } from './library-import';

describe('Markdown editors', () => {
  const service = new PromptTemplateService();
  for (const targetLanguage of MATERIAL_LANGUAGES) {
    it(`keeps sources and the two import formats distinct in ${targetLanguage}`, () => {
      for (const cefr of [null, ...CEFR_LEVELS]) {
        for (const { value: kind } of MARKDOWN_SOURCES) {
          const source: MarkdownContent = kind === 'topic'
            ? { kind, topic: 'Schule & Sport', count: 13 }
            : kind === 'list'
              ? { kind, entries: ['caffè', 'au revoir', 's’en aller'] }
              : { kind, count: 13 };
          const base = { targetLanguage, cefr, source };
          const map = service.generateMindmapPrompt({
            ...base, mode: 'subject', branches: ['A & B', 'C'], translations: false,
          });
          const crossword = service.generatePuzzlePrompt({
            ...base, puzzleType: 'crossword', clues: 'definition',
          });
          const search = service.generatePuzzlePrompt({
            ...base, puzzleType: 'wordsearch', clues: 'none',
          });
          for (const text of [map, crossword, search]) {
            expect(text).not.toMatch(/undefined|\bnull\b|\[[A-Z_]{3,}\]/);
            expect(text).toContain('UTF-8');
            expect(text.includes('Schule & Sport')).toBe(kind === 'topic');
            expect(text.includes('caffè\n- au revoir\n- s’en aller')).toBe(kind === 'list');
            expect(text.includes('13')).toBe(kind !== 'list');
            expect(text.includes('PDF')).toBe(kind === 'pdf');
            if (cefr) expect(text).toContain(cefr);
          }
          expect(map).toContain('BAF Maps (https://baf-maps.netlify.app/)');
          expect(map).toContain('mindmap.md');
          expect(map).toContain('## A & B\n## C');
          expect(map).not.toContain('puzzle.md');
          for (const puzzle of [crossword, search]) {
            expect(puzzle).toContain('Puzzle Maker (https://puzzmaker.netlify.app/)');
            expect(puzzle).toContain('puzzle.md');
            expect(puzzle).not.toContain('## ');
          }
          expect(crossword).not.toEqual(search);
        }
      }
    });
  }

  it('uses the teacher’s words literally, keeps German glosses out of subject maps and counts only entries', () => {
    const base = {
      targetLanguage: 'English' as const, cefr: 'B1' as const,
      source: { kind: 'topic' as const, topic: 'Elections [CEFR] $&', count: 15 },
      focus: 'Grade 9', branches: ['Voters', 'Parties'], translations: true,
    };
    const topics = service.generateMindmapPrompt({ ...base, mode: 'subject' });
    expect(topics).toContain('Elections [CEFR] $&');
    expect(topics).toContain('Grade 9');
    expect(topics).toContain('Exactly 15 entries');
    expect(topics).toContain('Count only entries');
    expect(topics).toContain('facts from opinions');
    expect(topics).not.toContain('German translation');
    const words = service.generateMindmapPrompt({ ...base, mode: 'vocabulary' });
    expect(words).toContain('German translation');
    expect(words).not.toContain('facts from opinions');
  });

  it('always supplies clues for crosswords and skips separators for a words-only search', () => {
    const base = {
      targetLanguage: 'English' as const, cefr: null, source: { kind: 'image' as const },
    };
    const crossword = service.generatePuzzlePrompt({ ...base, puzzleType: 'crossword', clues: 'none' });
    expect(crossword).toContain('Answer,Clue');
    expect(crossword).toContain('attached image');
    expect(crossword).toContain('ask me for it and wait');
    expect(crossword).toContain('English clue');
    expect(crossword).not.toContain('CEFR');
    const search = service.generatePuzzlePrompt({ ...base, puzzleType: 'wordsearch', clues: 'none' });
    expect(search).toContain('One search word per line');
    expect(search).not.toContain('Answer,Clue');
    const translated = service.generatePuzzlePrompt({ ...base, puzzleType: 'wordsearch', clues: 'german' });
    expect(translated).toContain('German translation');
    expect(translated).toContain('Answer,Clue');
    expect(translated).not.toContain('English clue');
  });

  it('round-trips German and optional levels only for the two new categories', () => {
    const rows = ['mindmap', 'puzzle', 'grammar', 'vocabulary'].map(category => ({
      name: category, category, targetLanguage: 'Deutsch', cefr: null, content: 'Test',
      editorConfig: { route: '/' + category, state: { form: { topic: 'Wahlen' } } },
    }));
    const { prompts, invalidCount } = parseLibraryImport([
      ...rows, { ...rows[0], cefr: 'Z9' }, { ...rows[1], targetLanguage: 'Unknown' },
    ]);
    expect(invalidCount).toBe(4);
    expect(prompts.map(p => p.editorConfig?.route)).toEqual(['/mindmap', '/puzzle']);
  });
});
