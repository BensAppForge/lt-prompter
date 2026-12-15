import { CEFR_LEVELS, LANGUAGES } from '../models/preferences.model';
import { GRAMMAR_GOALS } from '../models/grammar.model';
import { READING_GOALS } from '../models/comprehension.model';
import { VOCABULARY_EXERCISE_TYPES } from '../models/vocabulary.model';
import { levelGuidance } from '../templates/level-guidance';
import { getExerciseTypeContent } from '../templates/vocabulary-prompts';
import { grammarPromptTemplates } from '../templates/grammar-con-prompts';
import { comprehensionPromptTemplates } from '../templates/comprehension-prompts';
import { clonePromptTemplates } from '../templates/clone-prompts';
import { buildKorrekturPrompt } from '../templates/korrektur-prompts';
import { buildWordfieldPrompt } from '../templates/wordfield-prompts';
import { PromptTemplateService } from './prompt-template.service';

describe('Didactic guidance in assembled prompts', () => {
  const service = new PromptTemplateService();
  const words = {
    numberOfWords: 2,
    wordList: [{ word: 'station' }, { word: 'train' }],
  };
  const phenomena = [{ description: 'past tense' }];

  for (const targetLanguage of LANGUAGES) {
    const config = { targetLanguage, cefr: 'B1' as const };

    it(`selects just the requested level for all four exercise builders in ${targetLanguage}`, () => {
      const levels = levelGuidance[targetLanguage];
      expect(new Set(Object.values(levels)).size).toBe(CEFR_LEVELS.length);
      for (const cefr of CEFR_LEVELS) {
        const base = { targetLanguage, cefr };
        const prompts = [
          service.generateVocabularyPrompt({ ...base, ...words, exerciseTypes: ['matching'] }),
          service.generateGrammarPrompt({ ...base, phenomena }, targetLanguage),
          service.generateComprehensionPrompt({
            ...base, exercises: ['matching', 'true-false'], sourceType: 'pdf',
          }),
          service.generateClonePrompt({ ...base, sourceType: 'screenshot' }),
        ];
        for (const prompt of prompts) {
          expect(CEFR_LEVELS.filter(level => prompt.includes(levels[level]))).toEqual([cefr]);
          expect(prompt).not.toContain('undefined');
        }
      }
    });

    it(`retains each vocabulary type's original numbered requirements in ${targetLanguage}`, () => {
      for (const { value } of VOCABULARY_EXERCISE_TYPES) {
        const prompt = service.generateVocabularyPrompt({
          ...config, ...words, exerciseTypes: [value],
        });
        const expected = getExerciseTypeContent(targetLanguage, value).requirements
          .map((req, i) => `${i + 1}. ${req.replace('[CEFR]', config.cefr)}`)
          .join('\n');
        expect(prompt.endsWith(expected)).withContext(value).toBeTrue();
      }
    });

    it(`changes the goal independently of the instructions and solutions in ${targetLanguage}`, () => {
      const grammar = GRAMMAR_GOALS.map(({ value: goal }) =>
        service.generateGrammarPrompt({ ...config, phenomena, goal }, targetLanguage)
      );
      const reading = READING_GOALS.map(({ value: goal }) =>
        service.generateComprehensionPrompt({
          ...config, exercises: ['multiple-choice', 'true-false'], sourceType: 'pdf', goal,
        })
      );
      for (const [prompts, heading] of [
        [grammar, grammarPromptTemplates[targetLanguage].requirementsIntro!],
        [reading, comprehensionPromptTemplates[targetLanguage].formatInstructionsHeader],
      ] as const) {
        expect(new Set(prompts).size).toBe(prompts.length);
        const tail = prompts[0].slice(prompts[0].indexOf(heading));
        expect(tail).toContain(heading);
        for (const prompt of prompts) expect(prompt.endsWith(tail)).toBeTrue();
      }

      const clone = service.generateClonePrompt({ ...config, sourceType: 'pdf' });
      for (const rule of clonePromptTemplates[targetLanguage].requirements) {
        expect(clone).toContain(rule.replace('[CEFR]', config.cefr));
      }
    });

    it(`preserves the full correction and word field templates in ${targetLanguage}`, () => {
      for (const audience of ['learner', 'teacher'] as const) {
        for (const revealOnTap of [true, false]) {
          const correction = {
            ...config, audience, revealOnTap, sourceType: 'pdf' as const,
            includeFeedback: true, criteriaSourceType: 'docx' as const,
          };
          expect(service.generateKorrekturPrompt(correction).endsWith(
            buildKorrekturPrompt(correction)
          )).toBeTrue();
        }
      }
      for (const outputType of ['table', 'markdown'] as const) {
        const topic = { ...config, outputType, sourceType: 'topic' as const, topic: 'food' };
        const source = { ...config, outputType, sourceType: 'pdf' as const, wordCount: 16 };
        expect(service.generateWordfieldPrompt(topic)).toBe(buildWordfieldPrompt(topic));
        expect(service.generateWordfieldPrompt(source).endsWith(buildWordfieldPrompt(source))).toBeTrue();
      }
    });
  }

  it('only adds checks relevant to the selected exercise types and source', () => {
    const config = { targetLanguage: 'English' as const, cefr: 'A2' as const };
    const gaps = service.generateVocabularyPrompt({
      ...config, ...words, exerciseTypes: ['gap-filling'],
    });
    expect(gaps).toContain('entire word bank in each gap independently');
    expect(gaps).not.toContain('promised material');
    expect(gaps).not.toContain('distractor');
    const fromFile = service.generateVocabularyPrompt({
      ...config, numberOfWords: 0, wordList: [], exerciseTypes: ['multiple-choice'],
      inputMode: 'file', sourceType: 'pdf',
    });
    expect(fromFile).toContain('ask me for it and wait');
    expect(fromFile).toContain('Each distractor');
    expect(fromFile).not.toContain('entire word bank');
    const reading = service.generateComprehensionPrompt({
      ...config, sourceType: 'copied-text', exercises: ['true-false', 'matching'],
    });
    expect(reading).toContain('contradicted by the text');
    expect(reading).toContain('unique match based on meaning');
    expect(reading).not.toContain('Paraphrase correct options');
    const correction = service.generateKorrekturPrompt({
      ...config, sourceType: 'pdf', includeFeedback: false,
    });
    expect(correction).toContain('teacher of English as a foreign language');
    expect(correction).not.toContain('accompanying criteria');
  });
});
