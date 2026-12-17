import { PromptTemplateService } from './prompt-template.service';
import { CEFR_LEVELS, LANGUAGES } from '../models/preferences.model';
import {
  VOCABULARY_EXERCISE_TYPES,
  VocabularyPromptConfig,
} from '../models/vocabulary.model';
import { COMPREHENSION_EXERCISE_TYPES } from '../models/comprehension.model';
import {
  PERSONA_TYPES,
  PersonaPromptConfig,
} from '../models/persona.model';
import { OUTPUT_FORMATS } from '../models/output-format.model';
import { GrammarPromptConfig } from '../models/grammar.model';
import { KorrekturPromptConfig } from '../models/korrektur.model';
import { WordfieldPromptConfig } from '../models/wordfield.model';
import { appendOutputFormat } from '../templates/output-format-prompts';

/** No template placeholder like [CEFR] or [TARGET_LANGUAGE] may survive. */
const PLACEHOLDER = /\[[A-Z_]{3,}\]/;

describe('PromptTemplateService', () => {
  const service = new PromptTemplateService();

  const vocabulary = (
    overrides: Partial<VocabularyPromptConfig> = {}
  ): string =>
    service.generateVocabularyPrompt({
      targetLanguage: 'English',
      cefr: 'B1',
      numberOfWords: 2,
      exerciseTypes: ['gap-filling'],
      wordList: [{ word: 'house' }, { word: 'garden' }],
      inputMode: 'manual',
      ...overrides,
    });

  describe('placeholders', () => {
    for (const targetLanguage of LANGUAGES) {
      it(`are all replaced in every ${targetLanguage} prompt`, () => {
        const cefr = CEFR_LEVELS[4];
        const allVocabularyTypes = VOCABULARY_EXERCISE_TYPES.map(
          (t) => t.value
        );
        const allCounts = Object.fromEntries(
          allVocabularyTypes.map((type) => [type, 5])
        );
        const prompts = [
          ...allVocabularyTypes.map((type) =>
            vocabulary({ targetLanguage, exerciseTypes: [type] })
          ),
          vocabulary({
            targetLanguage,
            exerciseTypes: allVocabularyTypes,
            inputMode: 'file',
            sourceType: 'pdf',
            wordList: [],
            itemCounts: allCounts,
            isDialog: true,
          }),
          service.generateGrammarPrompt(
            {
              targetLanguage,
              cefr,
              phenomena: [{ description: 'past tense', hint: 'regular verbs' }],
              situationalContextIsDialog: true,
              instancesPerPhenomenon: 3,
            },
            targetLanguage
          ),
          service.generateComprehensionPrompt({
            targetLanguage,
            cefr,
            exercises: COMPREHENSION_EXERCISE_TYPES,
            sourceType: 'pdf',
            itemCounts: {
              'true-false': 4,
              'multiple-choice': 4,
              matching: 4,
              'gapped-summary': 4,
            },
          }),
          service.generateClonePrompt({
            targetLanguage,
            cefr,
            sourceType: 'screenshot',
            itemCount: 8,
          }),
          service.generateWordfieldPrompt({
            targetLanguage,
            cefr,
            sourceType: 'image',
            outputType: 'table',
            wordCount: 20,
          }),
          service.generateWordfieldPrompt({
            targetLanguage,
            cefr,
            sourceType: 'topic',
            topic: 'la vita in città',
            outputType: 'markdown',
          }),
          service.generateKorrekturPrompt({
            targetLanguage,
            cefr,
            sourceType: 'copied-text',
            includeFeedback: true,
            criteriaSourceType: 'docx',
          }),
          ...(['target', 'german'] as const).map((hintLanguage) =>
            service.generateKorrekturPrompt({
              targetLanguage,
              cefr,
              sourceType: 'pdf',
              audience: 'learner',
              focusPoints: 4,
              revealOnTap: hintLanguage === 'target',
              hintLanguage,
              includeFeedback: true,
              criteriaSourceType: 'pdf',
            })
          ),
          ...PERSONA_TYPES.map((type) =>
            service.generatePersonaPrompt({
              targetLanguage,
              cefr,
              personaType: type.value,
              persona: 'Leonardo da Vinci',
              personaDescription: 'pittore e inventore del Rinascimento',
              topics: 'le invenzioni, la pittura',
              researchGoal: 'Scoprire quali macchine ha disegnato Leonardo',
              conversationStyle: 'dialogue',
              maxSentences: 4,
              errorHandling: 'explicit',
              avoidLiteraryTense: true,
              languageNotes: 'Usa il lessico della famiglia',
              turnLimit: 12,
              closingSummary: true,
              closingFeedback: true,
              stopWord: 'Arrivederci, maestro',
              extraRules: 'Non parlare degli studi di anatomia',
            })
          ),
          ...OUTPUT_FORMATS.map((format) =>
            appendOutputFormat('Prompt', targetLanguage, format.value)
          ),
        ];

        for (const prompt of prompts) {
          expect(prompt).not.toMatch(PLACEHOLDER);
        }
      });
    }
  });

  describe('vocabulary context', () => {
    const autoContext = 'Create a context that is appropriate';
    const scopeNote = 'The context applies only to';

    it('is requested for exercise types built around text', () => {
      const prompt = vocabulary({ exerciseTypes: ['gap-filling'] });
      expect(prompt).toContain(autoContext);
      expect(prompt).not.toContain(scopeNote);
    });

    it('is left out when no selected type works with a context', () => {
      const prompt = vocabulary({
        exerciseTypes: ['matching', 'categorization', 'odd-one-out'],
        situationalContext: 'A day at the zoo',
      });
      expect(prompt).not.toContain(autoContext);
      expect(prompt).not.toContain('Context:');
      expect(prompt).not.toContain('A day at the zoo');
    });

    it('names the types it applies to when only some take a context', () => {
      const prompt = vocabulary({
        exerciseTypes: ['matching', 'gap-filling', 'multiple-choice'],
        situationalContext: 'A day at the zoo',
      });
      expect(prompt).toContain('A day at the zoo');
      expect(prompt).toContain(
        `${scopeNote} the following exercise types: Gap-filling, Multiple choice.`
      );
    });
  });

  describe('vocabulary from a file', () => {
    const fromFile = (overrides: Partial<VocabularyPromptConfig> = {}) =>
      vocabulary({
        inputMode: 'file',
        sourceType: 'pdf',
        wordList: [],
        ...overrides,
      });

    it('uses every extracted word when no counts are set', () => {
      const prompt = fromFile();
      expect(prompt).toContain('PDF document');
      expect(prompt).toContain('Use every word');
    });

    it('does not ask for every word and an exact count at once', () => {
      const prompt = fromFile({ itemCounts: { 'gap-filling': 4 } });
      expect(prompt).not.toContain('Use every word');
      expect(prompt).toContain('You do not need to use every extracted word');
      // The count line defines the word list, so it leads the requirements
      expect(prompt).toContain(
        '1. Select exactly 4 words from the extracted vocabulary.'
      );
    });
  });

  it('ignores counts for word-bound types when the words are typed in', () => {
    const prompt = vocabulary({
      exerciseTypes: ['gap-filling', 'multiple-choice'],
      itemCounts: { 'gap-filling': 4, 'multiple-choice': 6 },
    });
    expect(prompt).not.toContain('Select exactly 4 words');
    expect(prompt).toContain('Include exactly 6 sentences.');
  });

  describe('grammar notes', () => {
    const grammar = (phenomena: GrammarPromptConfig['phenomena']): string =>
      service.generateGrammarPrompt(
        { targetLanguage: 'English', cefr: 'B1', phenomena },
        'English'
      );

    it('explains bracketed notes only when the teacher wrote one', () => {
      const plain = grammar([{ description: 'past tense' }]);
      expect(plain).toContain('following grammatical phenomena:\n- past tense');
      expect(plain).not.toContain('notes in brackets');

      const noted = grammar([
        { description: 'past tense', hint: 'regular verbs' },
      ]);
      expect(noted).toContain('notes in brackets are instructions for you');
      expect(noted).toContain('- past tense (regular verbs)');
    });
  });

  describe('word field', () => {
    const wordfield = (
      overrides: Partial<WordfieldPromptConfig> = {}
    ): string =>
      service.generateWordfieldPrompt({
        targetLanguage: 'English',
        cefr: 'B1',
        sourceType: 'pdf',
        outputType: 'table',
        ...overrides,
      });

    it('builds on a described topic without asking for a source', () => {
      const prompt = wordfield({
        sourceType: 'topic',
        topic: '  city life:\n transport, shops. ',
      });
      expect(prompt).toContain('for the topic below.');
      expect(prompt).toContain('Topic: city life: transport, shops');
      expect(prompt).toContain('about 20 entries');
      expect(prompt).not.toContain('source');
    });

    it('keeps to the source when one is provided', () => {
      const prompt = wordfield();
      expect(prompt).toContain('this message (PDF document)');
      expect(prompt).toContain('ask me for it before you start');
      expect(prompt).toContain('add nothing from outside it');
      expect(prompt).not.toContain('Topic:');
      expect(prompt).not.toContain('about 20 entries');
    });

    it('describes only the chosen presentation', () => {
      const table = wordfield();
      expect(table).toContain(
        'Lemma | Example sentence | Definition | German translation'
      );
      expect(table).not.toContain('Markdown');
      expect(table).not.toContain('code block');

      const markdown = wordfield({ outputType: 'markdown' });
      expect(markdown).toContain('one single code block');
      expect(markdown).toContain('Skeleton:\n# …\n## …\n- …');
      expect(markdown).not.toContain('table with exactly');
      expect(markdown).not.toContain('Example sentence');
    });

    it('describes the vocabulary of the chosen level only', () => {
      const a = wordfield({ cefr: 'A2' });
      expect(a).toContain('frequent, concrete everyday words');
      expect(a).not.toContain('idiomatic');
      expect(wordfield({ cefr: 'B1+' })).toContain('Go beyond basic vocabulary');
      expect(wordfield({ cefr: 'C1' })).toContain('precise and idiomatic');
    });

    it('asks for an exact number of entries when one is set', () => {
      const prompt = wordfield({ sourceType: 'topic', topic: 'food', wordCount: 15 });
      expect(prompt).toContain('exactly 15 entries');
      expect(prompt).not.toContain('about 20');
    });
  });

  describe('correction', () => {
    const korrektur = (
      overrides: Partial<KorrekturPromptConfig> = {}
    ): string =>
      service.generateKorrekturPrompt({
        targetLanguage: 'English',
        cefr: 'B1',
        sourceType: 'copied-text',
        ...overrides,
      });

    it('names no particular AI tool and offers a way out without a preview', () => {
      for (const prompt of [korrektur(), korrektur({ audience: 'learner' })]) {
        expect(prompt).not.toContain('Gemini');
        expect(prompt).not.toContain('your canvas environment');
        expect(prompt).toContain('interactive preview (canvas, artifact or similar)');
        expect(prompt).toContain('complete HTML file in one code block');
      }
    });

    it('states the strictness of the chosen level only', () => {
      const a = korrektur({ cefr: 'A2' });
      expect(a).toContain('level A2: correct only major errors');
      expect(a).not.toContain('stylistic');
      expect(a).not.toContain('A1-A2');

      const b = korrektur();
      expect(b).toContain('level B1: correct errors that affect comprehension as well as');
      expect(b).not.toContain('only major errors');

      expect(korrektur({ cefr: 'C1' })).toContain('stylistic suggestions');
    });

    it('asks for very simple feedback language at the A levels only', () => {
      const a = korrektur({ cefr: 'A1', includeFeedback: true });
      expect(a).toContain('easily understand it – use very simple language');
      const b = korrektur({ includeFeedback: true });
      expect(b).toContain('Written feedback on structure and content');
      expect(b).not.toContain('very simple language');
      expect(b).not.toContain('lower levels');
    });

    it('keeps the full correction page for the teacher', () => {
      const prompt = korrektur();
      expect(prompt).toContain('Total error count');
      expect(prompt).toContain('"side-by-side" view');
      expect(prompt).not.toContain('Show solution');
    });

    it('reduces the page for learners', () => {
      const prompt = korrektur({ audience: 'learner', focusPoints: 4 });
      expect(prompt).toContain('keep only the 4 most important points');
      expect(prompt).toContain('are one point');
      expect(prompt).toContain('"What already works well"');
      expect(prompt).toContain('"Your next step"');
      expect(prompt).toContain('Each point has a "Show solution" button');
      expect(prompt).toContain('Do not add error counts, statistics');
      expect(prompt).toContain('At level B1, give priority to');
      expect(prompt).toContain('clear and simple language at level B1');
      // Nothing of the teacher's page
      expect(prompt).not.toContain('Total error count');
      expect(prompt).not.toContain('html2pdf');
      expect(prompt).not.toContain('side-by-side');
    });

    it('follows the learner options', () => {
      const direct = korrektur({ audience: 'learner', revealOnTap: false });
      expect(direct).toContain('Directly below each hint');
      expect(direct).not.toContain('Show solution');
      expect(direct).toContain('keep only the 5 most important points');

      const german = korrektur({ audience: 'learner', hintLanguage: 'german' });
      expect(german).toContain('in German');
      expect(german).toContain('stay in English');
      expect(german).not.toContain('Write all texts on the page in English');

      const feedback = korrektur({
        audience: 'learner',
        includeFeedback: true,
        criteriaSourceType: 'pdf',
      });
      expect(feedback).toContain('**Structure and content:**');
      expect(feedback).toContain('each in a single sentence');
      expect(feedback).toContain('sample solution as a PDF document');
      expect(feedback).not.toContain('Written feedback on structure and content');
    });
  });

  describe('persona chat', () => {
    const persona = (overrides: Partial<PersonaPromptConfig> = {}): string =>
      service.generatePersonaPrompt({
        targetLanguage: 'italiano',
        cefr: 'A2',
        personaType: 'historical',
        persona: 'Leonardo da Vinci',
        conversationStyle: 'interview',
        maxSentences: 4,
        errorHandling: 'recast',
        ...overrides,
      });

    for (const targetLanguage of LANGUAGES) {
      it(`uses exactly the selected response to another language in ${targetLanguage}`, () => {
        const [always, answer, reminder, fixed] = {
          English: ['Write only in English', 'without commenting', 'kindly ask', "Sorry, I don't understand you."],
          français: ['uniquement en français', 'sans commenter', 'invitez-le gentiment', 'Pardon, je ne te comprends pas.'],
          español: ['únicamente en español', 'sin comentar', 'pídele amablemente', 'Lo siento, no te entiendo.'],
          italiano: ['soltanto in italiano', 'senza commentare', 'chiedigli gentilmente', 'Mi dispiace, non ti capisco.'],
        }[targetLanguage];
        const modes = { answer, remind: reminder, strict: fixed };
        for (const languageMode of ['answer', 'remind', 'strict'] as const) {
          const prompt = persona({ targetLanguage, languageMode, conversationStyle: 'dialogue',
            errorHandling: 'explicit', closingFeedback: true, stopWord: 'STOPP' });
          expect(prompt).not.toMatch(PLACEHOLDER);
          expect(prompt).toContain(always);
          expect(prompt).toContain('STOPP');
          expect(Object.values(modes).filter(rule => prompt.includes(rule))).toEqual([modes[languageMode]]);
          expect(prompt).not.toContain('#008000');
        }
        expect(persona({ targetLanguage })).toEqual(persona({ targetLanguage, languageMode: 'remind' }));
      });
    }

    it('keeps strict replies independent of normal corrections and follow-up questions', () => {
      const prompt = persona({ targetLanguage: 'English', languageMode: 'strict',
        errorHandling: 'explicit', conversationStyle: 'dialogue' });
      expect(prompt).toContain('Add no answer, translation, correction or follow-up question');
      expect(prompt).toContain('Accept imperfect English');
      expect(prompt).toContain('trusted adult');
      expect(prompt).not.toContain('END');
    });

    it('contains the essentials of a persona chat', () => {
      const prompt = persona({
        personaDescription: 'pittore e inventore del Rinascimento.',
        avoidLiteraryTense: true,
      });
      expect(prompt).toContain(
        'vesti i panni di Leonardo da Vinci, pittore e inventore del Rinascimento. Ti scrivono'
      );
      expect(prompt).toContain('messaggio sei Leonardo da Vinci: racconta');
      expect(prompt).toContain('livello A2 del QCER');
      expect(prompt).toContain('Il passato remoto è escluso');
      expect(prompt).toContain('fra parentesi, una breve parafrasi facile');
      expect(prompt).toContain('al massimo 4 frasi');
      expect(prompt).toContain('Chiudi ogni messaggio con un breve spunto');
      expect(prompt).toContain('1. Chi sei');
      expect(prompt).toContain('2. Come si svolge lo scambio');
      expect(prompt).toContain('3. La tua lingua: livello A2');
      expect(prompt).toContain('4. Regole da rispettare');
    });

    it('bans the literary past tense only where the language has one', () => {
      expect(persona({ avoidLiteraryTense: false })).not.toContain(
        'passato remoto'
      );
      expect(
        persona({ targetLanguage: 'français', avoidLiteraryTense: true })
      ).toContain('Le passé simple est exclu');
      const english = persona({
        targetLanguage: 'English',
        avoidLiteraryTense: true,
      });
      expect(english).not.toContain('passato remoto');
      expect(english).not.toContain('passé simple');
    });

    it('adapts the language rule to the level', () => {
      expect(persona({ cefr: 'A1+' })).toContain('frasi molto brevi e semplici');
      expect(persona({ cefr: 'B2' })).toContain('lingua naturale e ben strutturata');
      expect(persona({ cefr: 'C1' })).toContain('come farebbe un madrelingua colto');
    });

    it('speaks under the name alone when the persona field describes more', () => {
      const prompt = persona({
        targetLanguage: 'français',
        personaType: 'everyday',
        persona: 'Camille, boulangère à Lyon',
      });
      expect(prompt).toContain(
        'dans la peau de Camille, boulangère à Lyon. Ceux'
      );
      expect(prompt).toContain('vous êtes Camille : racontez');
    });

    it('handles facts according to the kind of persona', () => {
      expect(persona()).toContain('ciò che si sa con certezza');
      expect(persona({ personaType: 'fictional' })).toContain(
        "Resta fedele all'opera"
      );
      expect(persona({ personaType: 'everyday' })).toContain(
        'Sei una persona inventata ma realistica'
      );
    });

    it('adds the closing part and its stop word only when asked for', () => {
      const plain = persona();
      expect(plain).not.toContain('5. ');
      expect(plain).not.toContain('FINE');

      const withClosing = persona({ closingSummary: true });
      expect(withClosing).toContain('5. Per concludere');
      expect(withClosing).toContain('possono scrivere «FINE»');
      expect(withClosing).toContain('- Riassunto:');
      expect(withClosing).not.toContain('Feedback linguistico');

      expect(persona({ closingFeedback: true })).toContain(
        '- Feedback linguistico:'
      );
    });

    it("uses the teacher's own stop word or phrase", () => {
      const withClosing = persona({
        closingSummary: true,
        stopWord: '  Arrivederci,  maestro. ',
      });
      expect(withClosing).toContain('possono scrivere «Arrivederci, maestro»');
      expect(withClosing).toContain(
        'Quando uno studente scrive «Arrivederci, maestro», o quando concludi'
      );
      expect(withClosing).not.toContain('FINE');

      // Without a closing part the word simply ends the conversation
      const plain = persona({ stopWord: 'Basta' });
      expect(plain).toContain('possono scrivere «Basta»');
      expect(plain).toContain('scrive «Basta», saluta brevemente');
      expect(plain).not.toContain('5. ');

      expect(persona({ stopWord: '   ' })).not.toContain('possono scrivere');
    });

    it('includes goal, topics, limits and own rules as written', () => {
      const prompt = persona({
        topics: 'le invenzioni,  la pittura',
        researchGoal: 'Scoprire quali macchine\nha disegnato Leonardo.',
        turnLimit: 10,
        extraRules: 'Costa $& [CEFR] poco',
      });
      expect(prompt).toContain('su questi temi: le invenzioni, la pittura.');
      expect(prompt).toContain(
        '«Scoprire quali macchine ha disegnato Leonardo». Aiutali'
      );
      expect(prompt).toContain('Dopo circa 10 messaggi degli studenti');
      // Typed text is neither treated as a placeholder nor as a pattern
      expect(prompt).toContain('Altre regole: Costa $& [CEFR] poco.');

      const bare = persona();
      expect(bare).not.toContain('su questi temi');
      expect(bare).not.toContain('Dopo circa');
      expect(bare).not.toContain('Altre regole');
    });
  });

  describe('file output', () => {
    it('leaves the prompt alone for chat output', () => {
      expect(appendOutputFormat('Prompt\n', 'English', 'chat')).toBe('Prompt\n');
    });

    it('asks for the chosen file and offers a fallback', () => {
      const word = appendOutputFormat('Prompt\n', 'English', 'docx');
      expect(word.startsWith('Prompt\n\nOutput format:\n')).toBeTrue();
      expect(word).toContain('downloadable Word document (.docx)');
      expect(word).not.toContain('PDF');
      expect(word).toContain('If you cannot create files');

      expect(appendOutputFormat('Prompt', 'français', 'pdf')).toContain(
        'fichier PDF téléchargeable'
      );
      const both = appendOutputFormat('Prompt', 'italiano', 'docx-pdf');
      expect(both).toContain('un documento Word (.docx) e un file PDF');
    });
  });
});
