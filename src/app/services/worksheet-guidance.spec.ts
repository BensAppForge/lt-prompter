import { LANGUAGES } from '../models/preferences.model';
import { OUTPUT_FORMATS } from '../models/output-format.model';
import { grammarPromptTemplates } from '../templates/grammar-con-prompts';
import { appendOutputFormat, outputFormatParts } from '../templates/output-format-prompts';
import { PromptTemplateService } from './prompt-template.service';

describe('Worksheet instructions', () => {
  const service = new PromptTemplateService();
  const wording = {
    English: ['double line spacing (2.0)', 'two underscores (_) per character', 'round brackets immediately after'],
    français: ['interligne double (2,0)', 'deux traits de soulignement (_) par caractère', 'Immédiatement après chaque trou'],
    español: ['interlineado doble (2,0)', 'dos guiones bajos (_) por carácter', 'Inmediatamente después de cada hueco'],
    italiano: ['interlinea doppia (2,0)', 'due trattini bassi (_) per ogni carattere', 'Subito dopo ogni spazio'],
  };

  for (const targetLanguage of LANGUAGES) {
    const base = { targetLanguage, cefr: 'A2' as const };
    const source = { ...base, sourceType: 'pdf' as const };
    const words = { ...base, numberOfWords: 2, wordList: [{ word: 'one' }, { word: 'two' }] };
    const [spacing, size, placement] = wording[targetLanguage];
    const grammar = grammarPromptTemplates[targetLanguage];
    const listed = { description: 'X', hint: 'private $&', infinitives: ['a b', 'c', 'a b'] };
    const unlisted = { description: 'Y' };

    it(`places verb cues with their topic and scopes instance counts in ${targetLanguage}`, () => {
      const prompt = service.generateGrammarPrompt({
        ...base, phenomena: [listed, unlisted], situationalContext: 'Test $& [CEFR]',
      }, targetLanguage);
      expect(prompt).toContain(`- X (private $&)\n  ${grammar.infinitivesLabel}: a b, c, a b\n- Y\n`);
      expect(prompt).toContain('Test $& [CEFR]');
      expect(prompt).toContain(placement);
      expect(prompt).toContain(grammar.listOnce);
      expect(prompt).toContain(grammar.instancesWithoutList);
      expect(prompt).not.toContain(grammar.instancesRequirement);
      expect(prompt).not.toContain(grammar.listWithCount);

      const onlyList = service.generateGrammarPrompt({ ...base, phenomena: [listed] }, targetLanguage);
      expect(onlyList).not.toContain(grammar.instancesRequirement);
      expect(onlyList).not.toContain(grammar.instancesWithoutList);

      const explicit = service.generateGrammarPrompt({
        ...base, phenomena: [listed, unlisted], instancesPerPhenomenon: 6,
      }, targetLanguage);
      expect(explicit).toContain(grammar.listWithCount);
      expect(explicit).toContain(grammar.instancesRequirementExact.replace('[COUNT]', '6'));
      expect(explicit).not.toContain(grammar.listOnce);
      expect(explicit).not.toContain(grammar.instancesWithoutList);
      const legacy = service.generateGrammarPrompt({
        ...base, phenomena: [{ description: 'X', hint: 'a b, c' }],
      }, targetLanguage);
      expect(legacy).toContain(placement);
      expect(legacy).toContain('- X (a b, c)');
      expect(legacy).toContain(grammar.instancesRequirement);
      expect(legacy).not.toContain(grammar.infinitivesLabel);
    });

    it(`sizes fill-in gaps only, keeping tables and checkboxes intact in ${targetLanguage}`, () => {
      const gaps = [
        service.generateVocabularyPrompt({ ...words, exerciseTypes: ['gap-filling', 'matching'] }),
        service.generateVocabularyPrompt({ ...words, exerciseTypes: ['word-formation'] }),
        service.generateVocabularyPrompt({ ...words, exerciseTypes: ['multiple-choice'] }),
        service.generateGrammarPrompt({ ...base, phenomena: [listed] }, targetLanguage),
        service.generateComprehensionPrompt({ ...source, exercises: ['true-false', 'gapped-summary'] }),
        service.generateClonePrompt(source),
      ];
      for (const prompt of gaps) {
        expect(prompt).toContain(spacing);
        expect(prompt.split(size).length).toBe(2);
        expect(prompt).toContain('(________)');
        expect(prompt).toContain('A4');
        expect(prompt).toContain('Aptos');
        expect(prompt).toContain('Arial');
      }
      const reading = service.generateComprehensionPrompt({
        ...source, exercises: ['true-false', 'multiple-choice', 'matching'],
      });
      expect(reading).toContain('[_]');
      for (const prompt of [
        reading, service.generateVocabularyPrompt({ ...words, exerciseTypes: ['categorization'] }),
      ]) {
        expect(prompt).toContain(spacing);
        expect(prompt).not.toContain(size);
      }
    });

    it(`requires actual bold green answer text across worksheet and delivery types in ${targetLanguage}`, () => {
      const style = {
        English: 'bold with green font colour',
        français: 'en gras et en vert',
        español: 'negrita y color de fuente verde',
        italiano: 'in grassetto e in verde',
      }[targetLanguage];
      const prompts = [
        service.generateGrammarPrompt({ ...base, phenomena: [listed] }, targetLanguage),
        service.generateVocabularyPrompt({ ...words, exerciseTypes: ['matching', 'gap-filling'] }),
        service.generateComprehensionPrompt({ ...source, exercises: ['true-false', 'matching'] }),
        service.generateClonePrompt(source),
      ];
      for (const body of prompts) {
        for (const { value } of OUTPUT_FORMATS) {
          const prompt = appendOutputFormat(body, targetLanguage, value);
          expect(prompt).toContain(style);
          expect(prompt.match(/#008000/g)).toEqual(['#008000']);
        }
      }
    });

    it(`keeps the original solution line and delivery block in ${targetLanguage}`, () => {
      const body = service.generateGrammarPrompt({ ...base, phenomena: [listed] }, targetLanguage);
      expect(body.endsWith('- ' + grammar.requirements.at(-1))).toBeTrue();
      const file = outputFormatParts[targetLanguage];
      for (const { value } of OUTPUT_FORMATS) {
        const expected = value === 'chat' ? body :
          [body, '', file.heading, file.request[value], file.layout, file.fallback].join('\n');
        expect(appendOutputFormat(body, targetLanguage, value)).toBe(expected);
      }
    });
  }
});
