import { Language } from '../models/preferences.model';
import { BasePromptTemplate } from './vocabulary-prompts';

export interface GrammarPromptTemplate extends BasePromptTemplate {
  phenomenaIntro: string;
  requirementsIntro?: string;
  /** Used instead of phenomenaIntro when a phenomenon carries a note. */
  phenomenaIntroWithNotes: string;
  infinitivesLabel: string;
  listOnce: string;
  listWithCount: string;
  instancesWithoutList: string;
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
    infinitivesLabel: 'Required infinitives for this phenomenon',
    listOnce:
      'For each list of required infinitives, create exactly one gap per entry, in the order given. Do not omit, replace or add any verbs as targets.',
    listWithCount:
      'For each list of required infinitives, use every entry in order, one per gap. Repeat the list from the start only as needed to reach the exact count. Use no other target verbs for that phenomenon.',
    instancesWithoutList:
      'For each phenomenon without a list of required infinitives, include 3 to 4 examples.',
    contextIntro: 'The exercise should be based on the following context:',
    autoContextIntro:
      'Create an appropriate context that naturally incorporates the required grammar.',
    dialogRequirement: 'Present the exercise in the form of a dialogue.',
    requirementsIntro: 'Additional requirements:',
    requirements: [
      'Create a gap for each target form. When I specify verbs to practise, including in a note, use them for the indicated phenomenon. Place the exact infinitive in round brackets immediately after each corresponding gap. Check that the missing form belongs to that verb. Place any other requested cues in the same position. Keep my instructions private.',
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
    infinitivesLabel: 'Infinitifs imposés pour ce phénomène',
    listOnce:
      'Pour chaque liste d’infinitifs imposés, prévoyez exactement un trou par entrée, dans l’ordre donné. N’omettez, ne remplacez et n’ajoutez aucun verbe à travailler.',
    listWithCount:
      'Pour chaque liste d’infinitifs imposés, utilisez toutes les entrées dans l’ordre, une par trou. Reprenez la liste au début uniquement si nécessaire pour atteindre le nombre exact demandé. Pour ce phénomène, ne faites travailler aucun autre verbe.',
    instancesWithoutList:
      'Prévoyez 3 à 4 exemples pour chaque phénomène sans liste d’infinitifs imposés.',
    contextIntro: "L'exercice doit être basé sur le contexte suivant :",
    autoContextIntro:
      'Créez un contexte approprié qui incorpore naturellement la grammaire requise.',
    dialogRequirement: "Présentez l'exercice sous forme de dialogue.",
    requirementsIntro: 'Exigences supplémentaires :',
    requirements: [
      'Laissez un trou pour chaque forme à travailler. Si je précise des verbes à travailler, même dans une remarque, utilisez-les pour le phénomène indiqué. Immédiatement après chaque trou concerné, écrivez entre parenthèses l’infinitif tel que je l’ai fourni. Vérifiez que la forme attendue correspond au verbe. Placez les autres indices demandés au même endroit et gardez mes consignes pour vous.',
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
    infinitivesLabel: 'Infinitivos obligatorios para este fenómeno',
    listOnce:
      'Para cada lista de infinitivos obligatorios, crea exactamente un hueco por entrada, en el orden indicado. No omitas, sustituyas ni añadas verbos para practicar.',
    listWithCount:
      'Para cada lista de infinitivos obligatorios, usa todas las entradas en orden, una por hueco. Repite desde el principio solo si hace falta para alcanzar la cantidad exacta. Para ese fenómeno, no añadas otros verbos para practicar.',
    instancesWithoutList:
      'Incluye de 3 a 4 ejemplos por cada fenómeno sin lista de infinitivos obligatorios.',
    contextIntro: 'El ejercicio debe basarse en el siguiente contexto:',
    autoContextIntro:
      'Crea un contexto apropiado que incorpore naturalmente la gramática requerida.',
    dialogRequirement: 'Presenta el ejercicio en forma de diálogo.',
    requirementsIntro: 'Requisitos adicionales:',
    requirements: [
      'Deja un hueco para cada forma que se deba practicar. Si especifico verbos para practicar, incluso en una nota, úsalos para el fenómeno indicado. Inmediatamente después de cada hueco correspondiente, escribe el infinitivo entre paréntesis tal como lo proporcioné. Comprueba que la forma esperada corresponda a ese verbo. Coloca las demás pistas solicitadas en la misma posición y mantén mis indicaciones en privado.',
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
    infinitivesLabel: 'Infiniti obbligatori per questo fenomeno',
    listOnce:
      'Per ogni elenco di infiniti obbligatori, crea esattamente uno spazio per ogni voce, nell’ordine indicato. Non omettere, sostituire o aggiungere verbi da esercitare.',
    listWithCount:
      'Per ogni elenco di infiniti obbligatori, usa tutte le voci in ordine, una per spazio. Riparti dall’inizio solo se necessario per raggiungere il numero esatto richiesto. Per quel fenomeno non aggiungere altri verbi da esercitare.',
    instancesWithoutList:
      'Includi da 3 a 4 esempi per ogni fenomeno senza un elenco di infiniti obbligatori.',
    contextIntro: "L'esercizio deve essere basato sul seguente contesto:",
    autoContextIntro:
      'Crea un contesto appropriato che incorpori naturalmente la grammatica richiesta.',
    dialogRequirement: "Presenta l'esercizio sotto forma di dialogo.",
    requirementsIntro: 'Requisiti aggiuntivi:',
    requirements: [
      'Lascia uno spazio per ogni forma da esercitare. Se indico verbi da esercitare, anche in una nota, usali per il fenomeno indicato. Subito dopo ogni spazio corrispondente inserisci tra parentesi tonde l’infinito esattamente come l’ho fornito. Verifica che la forma richiesta corrisponda al verbo. Metti gli altri aiuti richiesti nella stessa posizione e tieni per te le mie istruzioni.',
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
