import { Injectable } from '@angular/core';
import { Language } from '../models/preferences.model';
import {
  VocabularyPromptConfig,
  VocabularyExerciseType,
  VOCABULARY_EXERCISE_TYPES,
} from '../models/vocabulary.model';
import {
  getBaseIntro,
  getExerciseTypeContent,
  commonTemplateParts,
  vocabularyExerciseTypeTranslations,
  vocabularySourceTypeTranslations,
  vocabularyFileSourceParts,
  itemCountRequirements,
} from '../templates/vocabulary-prompts';
import { grammarPromptTemplates } from '../templates/grammar-con-prompts';
import { worksheetGuidance } from '../templates/worksheet-guidance';
import { GrammarPromptConfig } from '../models/grammar.model';
import {
  ComprehensionPromptConfig,
  ComprehensionSourceType,
  ComprehensionExerciseType,
} from '../models/comprehension.model';
import {
  comprehensionPromptTemplates,
  exerciseTypeDescriptions,
  exerciseTypeInstructions,
  exerciseTypeTranslations,
  itemCountInstructions,
} from '../templates/comprehension-prompts';
import { ClonePromptConfig, CloneSourceType } from '../models/clone.model';
import { clonePromptTemplates } from '../templates/clone-prompts';
import { WordfieldPromptConfig } from '../models/wordfield.model';
import { buildWordfieldPrompt } from '../templates/wordfield-prompts';
import { KorrekturPromptConfig } from '../models/korrektur.model';
import { buildKorrekturPrompt } from '../templates/korrektur-prompts';
import {
  correctionGuidance,
  exerciseGuidance,
  wordfieldSourceCheck,
} from '../templates/didactic-guidance';

import { PersonaPromptConfig } from '../models/persona.model';
import { buildPersonaPrompt } from '../templates/persona-prompts';
import { MindmapPromptConfig, PuzzlePromptConfig } from '../models/markdown.model';
import { buildMindmapPrompt } from '../templates/mindmap-prompts';
import { buildPuzzlePrompt } from '../templates/puzzle-prompts';

@Injectable({
  providedIn: 'root',
})
export class PromptTemplateService {
  private readonly sourceTypeTranslations: Record<
    Language,
    Record<CloneSourceType | ComprehensionSourceType, string>
  > = {
    English: {
      docx: 'Word document',
      pdf: 'PDF document',
      screenshot: 'screenshot',
      'copied-text': 'copied text',
    },
    español: {
      docx: 'documento de Word',
      pdf: 'documento PDF',
      screenshot: 'captura de pantalla',
      'copied-text': 'texto copiado',
    },
    français: {
      docx: 'document Word',
      pdf: 'document PDF',
      screenshot: "capture d'écran",
      'copied-text': 'texte copié',
    },
    italiano: {
      docx: 'documento Word',
      pdf: 'documento PDF',
      screenshot: 'screenshot',
      'copied-text': 'testo copiato',
    },
  };

  generateVocabularyPrompt(config: VocabularyPromptConfig): string {
    const language = config.targetLanguage;
    const exerciseTypes: VocabularyExerciseType[] = config.exerciseTypes && config.exerciseTypes.length > 0 
      ? config.exerciseTypes 
      : ['gap-filling' as VocabularyExerciseType]; // Fallback for backward compatibility

    // Get base intro
    const baseIntro = getBaseIntro(language);
    const templateParts = commonTemplateParts[language];

    const parts: string[] = [];

    // Add base intro with replacements
    const formattedBaseIntro = baseIntro
      .replace(
        '[TARGET_LANGUAGE]',
        language === 'English' ? language : language.toLowerCase()
      )
      .replace('[CEFR]', config.cefr);

    // Build exercise types list for intro (using language-specific translations)
    const exerciseTypeLabels = exerciseTypes.map(type => {
      return vocabularyExerciseTypeTranslations[language]?.[type] || type;
    });

    // Language-specific text for multiple exercise types
    const multipleTypesIntro: Record<Language, string> = {
      English: 'Create vocabulary exercises with the following exercise types: ',
      français: 'Créez des exercices de vocabulaire avec les types d\'exercices suivants : ',
      español: 'Crea ejercicios de vocabulario con los siguientes tipos de ejercicios: ',
      italiano: 'Crea esercizi di vocabolario con i seguenti tipi di esercizi: ',
    };
    const multipleTypesInstruction: Record<Language, string> = {
      English: 'Create a separate exercise for each exercise type with the following instructions:\n',
      français: 'Créez un exercice séparé pour chaque type d\'exercice avec les instructions suivantes :\n',
      español: 'Crea un ejercicio separado para cada tipo de ejercicio con las siguientes instrucciones:\n',
      italiano: 'Crea un esercizio separato per ogni tipo di esercizio con le seguenti istruzioni:\n',
    };

    // Add intro with exercise types
    if (exerciseTypes.length === 1) {
      // Single exercise type - use the original format
      const exerciseContent = getExerciseTypeContent(language, exerciseTypes[0]);
      parts.push(formattedBaseIntro + exerciseContent.intro);
    } else {
      // Multiple exercise types - create combined intro, followed by the
      // per-type instruction lines the intro announces
      const exerciseTypesText = exerciseTypeLabels.join(', ');
      const instructionLines = exerciseTypes
        .map((type, index) => {
          const content = getExerciseTypeContent(language, type);
          return `- ${exerciseTypeLabels[index]}: ${content.instructions}`;
        })
        .join('\n');
      parts.push(
        formattedBaseIntro +
        multipleTypesIntro[language] + exerciseTypesText + '.\n' +
        multipleTypesInstruction[language] +
        instructionLines + '\n'
      );
    }

    // Word source: the teacher either typed the words manually, or chose to
    // attach a screenshot/PDF/Word doc in their AI tool — in which case the
    // prompt instructs the LLM to pull the vocab from that attachment.
    const inputMode = config.inputMode ?? 'manual';
    const typeMeta = (type: VocabularyExerciseType) =>
      VOCABULARY_EXERCISE_TYPES.find((t) => t.value === type);

    // Explicit item count set by the teacher for a type. With a typed word
    // list the list itself fixes the size of the word-bound types, so a
    // count for those only applies in file mode.
    const countFor = (type: VocabularyExerciseType): number | null => {
      if (inputMode === 'manual' && typeMeta(type)?.countBoundToWords) {
        return null;
      }
      return config.itemCounts?.[type] || null;
    };
    const hasCounts = exerciseTypes.some((type) => countFor(type) !== null);

    if (inputMode === 'file' && config.sourceType) {
      const sourceTypeLabel =
        vocabularySourceTypeTranslations[language][config.sourceType];
      const fileParts = vocabularyFileSourceParts[language];
      // "Use every word" would contradict "exactly N items"
      parts.push(
        fileParts.attachmentInstruction.replace(
          '[SOURCE_TYPE]',
          sourceTypeLabel
        ) +
          ' ' +
          (hasCounts ? fileParts.useSelectedWords : fileParts.useAllWords) +
          '\n'
      );
    } else {
      parts.push(
        templateParts.wordListIntro,
        config.wordList.map((w) => w.word).join(', '),
        ''
      );
    }

    // A context only makes sense for types built around running text or
    // sentences — a matching table or a categorization has none. When only
    // some of the selected types take a context, say which ones.
    const contextTypes = exerciseTypes.filter(
      (type) => typeMeta(type)?.supportsContext
    );
    if (contextTypes.length > 0) {
      const trimmedContext = config.situationalContext?.trim() ?? '';
      const isPartial = contextTypes.length < exerciseTypes.length;
      if (trimmedContext) {
        parts.push('', templateParts.contextIntro, trimmedContext);
      } else if (isPartial) {
        parts.push('', templateParts.autoContextIntro.trimEnd());
      } else {
        parts.push('', templateParts.autoContextIntro);
      }
      if (isPartial) {
        const contextTypeLabels = contextTypes.map(
          (type) => vocabularyExerciseTypeTranslations[language][type]
        );
        parts.push(
          templateParts.contextScopeIntro + contextTypeLabels.join(', ') + '.',
          ''
        );
      }
    }

    // Add dialog requirement if requested and gap-filling is selected.
    // With multiple exercise types the dialog only applies to gap-filling,
    // so it is added to that type's requirement block below instead.
    const hasGapFilling = exerciseTypes.includes('gap-filling');
    if (config.isDialog && hasGapFilling && exerciseTypes.length === 1) {
      parts.push('', templateParts.dialogRequirement);
    }

    parts.push('', exerciseGuidance(language, config.cefr, {
      kind: 'vocabulary',
      types: exerciseTypes,
      fromFile: inputMode === 'file',
    }));

    parts.push('', worksheetGuidance(language, exerciseTypes.some(type =>
      type === 'gap-filling' || type === 'word-formation' || type === 'multiple-choice'
    )));

    // Add requirements for each exercise type
    parts.push('', templateParts.requirementsIntro);
    
    // A type's requirement lines. For the word-bound types the count line
    // defines the exercise's word list, so it leads; for the others it is
    // one more requirement at the end.
    const requirementsFor = (type: VocabularyExerciseType): string[] => {
      const requirements = getExerciseTypeContent(
        language,
        type
      ).requirements.map((req) => req.replace('[CEFR]', config.cefr));
      const count = countFor(type);
      if (count === null) return requirements;
      const countLine = itemCountRequirements[language][type].replaceAll(
        '[COUNT]',
        String(count)
      );
      return typeMeta(type)?.countBoundToWords
        ? [countLine, ...requirements]
        : [...requirements, countLine];
    };

    if (exerciseTypes.length === 1) {
      // Single exercise type - simple requirements list
      requirementsFor(exerciseTypes[0]).forEach((req, index) => {
        parts.push(`${index + 1}. ${req}`);
      });
    } else {
      // Multiple exercise types - group requirements by type
      exerciseTypes.forEach((exerciseType) => {
        const typeLabel = vocabularyExerciseTypeTranslations[language]?.[exerciseType] || exerciseType;
        const requirements = requirementsFor(exerciseType);
        if (config.isDialog && exerciseType === 'gap-filling') {
          requirements.push(templateParts.dialogRequirement);
        }

        parts.push(`\n${typeLabel}:`);
        requirements.forEach((req, index) => {
          parts.push(`  ${index + 1}. ${req}`);
        });
      });
    }

    return parts.join('\n');
  }

  public generateGrammarPrompt(
    config: GrammarPromptConfig,
    language: Language
  ): string {
    if (!language) {
      throw new Error('Language is required for generating grammar prompts');
    }

    const template = grammarPromptTemplates[language];
    if (!template) {
      throw new Error(`No template found for language: ${language}`);
    }

    // Format target language based on the UI language
    const targetLanguage =
      language === 'English'
        ? config.targetLanguage
        : config.targetLanguage.toLowerCase();

    const parts: string[] = [
      template.intro
        .replace('[TARGET_LANGUAGE]', targetLanguage)
        .replace('[CEFR]', config.cefr),
      '',
      // Explain the bracketed notes only when the teacher wrote any
      config.phenomena.some((phenomenon) => phenomenon.hint?.trim())
        ? template.phenomenaIntroWithNotes
        : template.phenomenaIntro,
    ];

    // Printed verb cues belong to one phenomenon and are distinct from private notes.
    let lists = 0;
    config.phenomena.forEach((phenomenon) => {
      parts.push(
        `- ${phenomenon.description}${
          phenomenon.hint ? ` (${phenomenon.hint})` : ''
        }`
      );
      if (phenomenon.infinitives?.length) {
        lists++;
        parts.push(`  ${template.infinitivesLabel}: ${phenomenon.infinitives.join(', ')}`);
      }
    });

    // Add context if provided, otherwise use auto context
    const trimmedContext = config.situationalContext?.trim() ?? '';
    if (trimmedContext) {
      parts.push('', template.contextIntro, trimmedContext);
    } else {
      parts.push('', template.autoContextIntro);
    }

    // Add dialog requirement if requested
    if (config.situationalContextIsDialog && template.dialogRequirement) {
      parts.push('', template.dialogRequirement);
    }

    parts.push('', exerciseGuidance(language, config.cefr, {
      kind: 'grammar',
      goal: config.goal,
    }));

    parts.push('', worksheetGuidance(language, true));

    // Without an explicit count, a list fixes the number for its own phenomenon.
    // Keep the solution requirement last.
    if (template.requirementsIntro) {
      parts.push('', template.requirementsIntro);
      const requirements = [...template.requirements];
      if (lists) {
        requirements.splice(1, 0, config.instancesPerPhenomenon ? template.listWithCount : template.listOnce);
      }
      if (config.instancesPerPhenomenon) {
        requirements.splice(-1, 0, template.instancesRequirementExact.replaceAll(
          '[COUNT]', String(config.instancesPerPhenomenon)
        ));
      } else if (lists < config.phenomena.length) {
        requirements.splice(-1, 0,
          lists ? template.instancesWithoutList : template.instancesRequirement
        );
      }
      requirements.forEach((req) => {
        parts.push(`- ${req.replace('[CEFR]', config.cefr)}`);
      });
    }

    return parts.join('\n');
  }

  generateComprehensionPrompt(config: ComprehensionPromptConfig): string {
    const template = comprehensionPromptTemplates[config.targetLanguage];
    if (!template) {
      throw new Error(
        `No template found for language ${config.targetLanguage}`
      );
    }

    const parts: string[] = [];
    const localizedSourceType =
      this.sourceTypeTranslations[config.targetLanguage][
        config.sourceType
      ];

    // Add intro
    parts.push(
      template.exercisesIntro
        .replace('[TARGET_LANGUAGE]', config.targetLanguage)
        .replace('[CEFR]', config.cefr)
        .replace(
          '[COMPREHENSION_TYPES]',
          config.exercises
            .map(
              (ex: ComprehensionExerciseType) =>
                exerciseTypeTranslations[config.targetLanguage][ex]
            )
            .join(', ')
        )
        .replace('[COMPREHENSION_SOURCE_TYPE]', localizedSourceType)
    );

    parts.push(exerciseGuidance(config.targetLanguage, config.cefr, {
      kind: 'reading',
      goal: config.goal,
      types: config.exercises,
    }));
    parts.push('', worksheetGuidance(config.targetLanguage, config.exercises.includes('gapped-summary')));

    // Add exercise type descriptions for the bot
    parts.push('\n' + template.formatInstructionsHeader);
    config.exercises.forEach((exerciseType: ComprehensionExerciseType) => {
      const description =
        exerciseTypeDescriptions[config.targetLanguage]?.[exerciseType];
      const translatedType =
        exerciseTypeTranslations[config.targetLanguage][exerciseType];
      if (description) {
        const count = config.itemCounts?.[exerciseType];
        const countInstruction = count
          ? ' ' +
            itemCountInstructions[config.targetLanguage][
              exerciseType
            ].replaceAll('[COUNT]', String(count))
          : '';
        parts.push(`\n${translatedType}:\n${description}${countInstruction}`);
      }
    });

    // Add requirements
    parts.push('\n' + template.requirementsIntro);
    template.requirements.forEach((req) => {
      parts.push(`- ${req}`);
    });

    // Add exercise type instructions that will be shown above each exercise
    parts.push('\n' + template.exerciseInstructionsHeader);
    config.exercises.forEach((exerciseType: ComprehensionExerciseType) => {
      const instruction =
        exerciseTypeInstructions[config.targetLanguage]?.[exerciseType];
      const translatedType =
        exerciseTypeTranslations[config.targetLanguage][exerciseType];
      if (instruction) {
        parts.push(`\n${translatedType}:\n${instruction}`);
      }
    });

    return parts.join('\n');
  }

  generateClonePrompt(
    config: ClonePromptConfig & { newContext?: string }
  ): string {
    const template = clonePromptTemplates[config.targetLanguage];
    const localizedSourceType =
      this.sourceTypeTranslations[config.targetLanguage][config.sourceType];

    let prompt = template.exercisesIntro
      .replace('[TARGET_LANGUAGE]', config.targetLanguage)
      .replace('[CEFR]', config.cefr)
      .replace('[CLONE_SOURCE_TYPE]', localizedSourceType);

    const newContext = config.newContext?.trim();
    if (newContext) {
      prompt += template.contextIntro + newContext + '\n';
    } else {
      prompt += template.autoContextIntro + '\n';
    }

    prompt += '\n' + exerciseGuidance(config.targetLanguage, config.cefr, { kind: 'clone' }) + '\n\n';
    prompt += worksheetGuidance(config.targetLanguage, true) + '\n\n';
    prompt += template.requirementsIntro + '\n';
    const lengthRequirement = config.itemCount
      ? template.itemCountRequirement.replaceAll(
          '[COUNT]',
          String(config.itemCount)
        )
      : template.sameLengthRequirement;
    prompt += '- ' + lengthRequirement + '\n';
    template.requirements.forEach((req) => {
      prompt += '- ' + req.replace('[CEFR]', config.cefr) + '\n';
    });

    return prompt;
  }

  generateWordfieldPrompt(config: WordfieldPromptConfig): string {
    const prompt = buildWordfieldPrompt(config);
    return config.sourceType === 'topic'
      ? prompt
      : wordfieldSourceCheck(config.targetLanguage) + '\n\n' + prompt;
  }

  /** System prompt that makes a chatbot play a persona for the learners. */
  generatePersonaPrompt(config: PersonaPromptConfig): string {
    return buildPersonaPrompt(config);
  }

  generateKorrekturPrompt(config: KorrekturPromptConfig): string {
    return correctionGuidance(config) + '\n\n' + buildKorrekturPrompt(config);
  }

  generateMindmapPrompt(config: MindmapPromptConfig): string {
    return buildMindmapPrompt(config);
  }

  generatePuzzlePrompt(config: PuzzlePromptConfig): string {
    return buildPuzzlePrompt(config);
  }
}
