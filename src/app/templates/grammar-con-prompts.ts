import { Language } from '../models/preferences.model';
import { BasePromptTemplate } from './vocabulary-prompts';

export interface GrammarPromptTemplate extends BasePromptTemplate {
  phenomenaIntro: string;
  requirementsIntro?: string;
  /** Used instead of phenomenaIntro when a phenomenon carries a note. */
  phenomenaIntroWithNotes: string;
  /** Default requirement: rough number of instances per phenomenon. */
  instancesRequirement: string;
  /** Used instead when the teacher sets an exact count ([COUNT]). */
  instancesRequirementExact: string;
}

export const grammarPromptTemplates: Record<Language, GrammarPromptTemplate> = {
  English: {
    intro:
      'You are an expert in teaching English as a foreign language and teach German teenage students. Create a grammar exercise in [TARGET_LANGUAGE] suitable for learners at the [CEFR] level.',
    phenomenaIntro:
      'The exercise should focus on practicing the following grammatical phenomena:',
    phenomenaIntroWithNotes:
      'The exercise should focus on practicing the following grammatical phenomena (the notes in brackets are instructions for you and are not part of the exercise):',
    contextIntro: 'The exercise should be based on the following context:',
    autoContextIntro:
      'Create an appropriate context that naturally incorporates the required grammar.',
    dialogRequirement: 'Present the exercise in the form of a dialogue.',
    requirementsIntro: 'Additional requirements:',
    requirements: [
      'If a gap needs a cue (for example the infinitive of the verb), put it in brackets behind the gap, not in front of it.',
      'Ensure all examples are appropriate for the [CEFR] level.',
      'Ensure the gaps are wide enough for students to write their answers.',
      'Make sure the text sounds natural and authentic.',
      'Ensure students can infer the missing forms from the context.',
      'Provide the solutions by filling the gaps with the correct forms in bold.',
    ],
    instancesRequirement:
      'Include at least 3 to 4 instances of each grammatical phenomenon.',
    instancesRequirementExact:
      'Include exactly [COUNT] instances of each grammatical phenomenon.',
  },
  français: {
    intro:
      "Vous êtes un expert dans l'enseignement du français comme langue étrangère et vous enseignez à des adolescents allemands. Créez un exercice de grammaire en [TARGET_LANGUAGE] adapté aux apprenants de niveau [CEFR].",
    phenomenaIntro:
      "L'exercice doit se concentrer sur la pratique des phénomènes grammaticaux suivants :",
    phenomenaIntroWithNotes:
      "L'exercice doit se concentrer sur la pratique des phénomènes grammaticaux suivants (les remarques entre parenthèses sont des consignes pour vous et ne font pas partie de l'exercice) :",
    contextIntro: "L'exercice doit être basé sur le contexte suivant :",
    autoContextIntro:
      'Créez un contexte approprié qui incorpore naturellement la grammaire requise.',
    dialogRequirement: "Présentez l'exercice sous forme de dialogue.",
    requirementsIntro: 'Exigences supplémentaires :',
    requirements: [
      "Si un trou nécessite une aide (par exemple l'infinitif du verbe), placez-la entre parenthèses après le trou, et non avant.",
      'Assurez-vous que tous les exemples sont appropriés pour le niveau [CEFR].',
      'Assurez-vous que les espaces soient suffisamment larges pour que les élèves puissent écrire leurs réponses.',
      'Le texte doit sembler naturel et authentique.',
      'Assurez-vous que les élèves puissent déduire les mots manquants à partir du contexte.',
      'Fournissez les solutions en remplissant les espaces avec les formes correctes en gras.',
    ],
    instancesRequirement:
      'Incluez au moins 3 à 4 occurrences de chaque phénomène grammatical.',
    instancesRequirementExact:
      'Incluez exactement [COUNT] occurrences de chaque phénomène grammatical.',
  },
  español: {
    intro:
      'Eres un experto en la enseñanza del español como lengua extranjera y enseñas a adolescentes alemanes. Crea un ejercicio de gramática en [TARGET_LANGUAGE] adecuado para estudiantes de nivel [CEFR].',
    phenomenaIntro:
      'El ejercicio debe centrarse en practicar los siguientes fenómenos gramaticales:',
    phenomenaIntroWithNotes:
      'El ejercicio debe centrarse en practicar los siguientes fenómenos gramaticales (las notas entre paréntesis son indicaciones para ti y no forman parte del ejercicio):',
    contextIntro: 'El ejercicio debe basarse en el siguiente contexto:',
    autoContextIntro:
      'Crea un contexto apropiado que incorpore naturalmente la gramática requerida.',
    dialogRequirement: 'Presenta el ejercicio en forma de diálogo.',
    requirementsIntro: 'Requisitos adicionales:',
    requirements: [
      'Si un espacio necesita una ayuda (por ejemplo, el infinitivo del verbo), ponla entre paréntesis después del espacio, no antes.',
      'Asegúrate de que todos los ejemplos sean apropiados para el nivel [CEFR].',
      'Asegúrate de que los espacios sean lo suficientemente amplios para que los estudiantes puedan escribir sus respuestas.',
      'El texto debe sonar natural y auténtico.',
      'Asegúrate de que los estudiantes puedan deducir las palabras faltantes a partir del contexto.',
      'Proporciona las soluciones rellenando los espacios con las formas correctas en negrita.',
    ],
    instancesRequirement:
      'Incluye al menos de 3 a 4 ejemplos de cada fenómeno gramatical.',
    instancesRequirementExact:
      'Incluye exactamente [COUNT] ejemplos de cada fenómeno gramatical.',
  },
  italiano: {
    intro:
      "Sei un esperto nell'insegnamento dell'italiano come lingua straniera e insegni a studenti adolescenti tedeschi. Crea un esercizio di grammatica in [TARGET_LANGUAGE] adatto a studenti di livello [CEFR].",
    phenomenaIntro:
      "L'esercizio deve concentrarsi sulla pratica dei seguenti fenomeni grammaticali:",
    phenomenaIntroWithNotes:
      "L'esercizio deve concentrarsi sulla pratica dei seguenti fenomeni grammaticali (le note tra parentesi sono indicazioni per te e non fanno parte dell'esercizio):",
    contextIntro: "L'esercizio deve essere basato sul seguente contesto:",
    autoContextIntro:
      'Crea un contesto appropriato che incorpori naturalmente la grammatica richiesta.',
    dialogRequirement: "Presenta l'esercizio sotto forma di dialogo.",
    requirementsIntro: 'Requisiti aggiuntivi:',
    requirements: [
      "Se uno spazio richiede un aiuto (per esempio l'infinito del verbo), mettilo tra parentesi dopo lo spazio, mai prima.",
      'Assicurati che tutti gli esempi siano appropriati per il livello [CEFR].',
      'Assicurati che gli spazi siano abbastanza ampi per permettere agli studenti di scrivere le risposte.',
      'Il testo deve sembrare naturale e autentico.',
      'Assicurati che gli studenti possano dedurre le parole mancanti dal contesto.',
      'Fornisci le soluzioni riempiendo gli spazi con le forme corrette in grassetto.',
    ],
    instancesRequirement:
      'Includi almeno 3 o 4 esempi di ciascun fenomeno grammaticale.',
    instancesRequirementExact:
      'Includi esattamente [COUNT] esempi di ciascun fenomeno grammaticale.',
  },
};
