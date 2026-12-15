import { CEFRLevel, Language } from '../models/preferences.model';
import { KorrekturPromptConfig } from '../models/korrektur.model';
import { GrammarGoal } from '../models/grammar.model';
import { ReadingGoal, ComprehensionExerciseType } from '../models/comprehension.model';
import { VocabularyExerciseType } from '../models/vocabulary.model';
import { levelGuidance } from './level-guidance';

interface Guidance {
  source: string;
  planning: string;
  levelScope: string;
  review: string;
  vocabulary: Record<VocabularyExerciseType, string>;
  grammar: Record<GrammarGoal, string>;
  grammarCheck: string;
  reading: Record<ReadingGoal, string>;
  evidence: string;
  readingCheck: Record<ComprehensionExerciseType, string>;
  clone: string;
  wordfield: string;
  correction: {
    source: string;
    teacher: string;
    learner: string;
    fidelity: string;
    criteria: string;
  };
}

// These are instructions for planning and checking the task. The exercise
// templates alone specify what the learners and the teacher will receive.
const guidance: Record<Language, Guidance> = {
  English: {
    source: 'Before starting, check that the promised material is present, legible and sufficient for the task. If anything essential is missing, ask me for it and wait. Never guess missing content or silently change the requested quantity.',
    planning: 'Learning goals and checks (for your own use only):',
    levelScope: 'Where relevant, apply this level guidance to the language you supply. Keep the given material and target skill intact.',
    review: 'Before delivering, solve each item independently and check it against the key. Revise any ambiguous or inconsistent items and check again. Keep these checks private.',
    vocabulary: {
      'gap-filling': 'Learners infer meaning from context. Try the entire word bank in each gap independently. Exactly one word must fit both meaning and grammar, even before any other gap is filled.',
      matching: 'Learners distinguish meanings. Check that each definition fits just one entry and does not give it away by repeating it.',
      'multiple-choice': 'Learners distinguish plausible alternatives in context. Test every option in the sentence. Each distractor should reflect a likely misunderstanding and be ruled out by a specific clue.',
      'word-formation': 'Learners derive the required form from a base word. Check that syntax and meaning together determine a single natural derivative.',
      categorization: 'Learners recognise semantic relationships. Use one consistent sorting criterion and test each word against all categories to rule out overlap.',
      'odd-one-out': 'Learners identify and justify a shared feature. Check that only one word falls outside the group under the intended criterion and avoid equally plausible rival groupings.',
    },
    grammar: {
      auto: 'Infer the skill from the specified grammar and any notes. Let learners practise forming the target structure or choosing it for its meaning, as appropriate.',
      formation: 'Learners form the target structure accurately. Make its function clear in advance so the challenge lies in forming it.',
      use: 'Learners decide which form expresses the intended meaning. Give a decisive situational clue without naming the choice to make.',
    },
    grammarCheck: 'Test alternative forms in the full passage. If another form works just as well, sharpen the context while respecting the specified grammar.',
    reading: {
      mixed: 'Learners connect the main ideas with supporting details. Distribute these reading skills across the selected activities as the text allows.',
      global: 'Learners identify the topic, main ideas and purpose of the whole text. Focus on the overall message rather than isolated details.',
      selective: 'Learners locate specific information efficiently and distinguish the relevant passage from similar details elsewhere.',
      detailed: 'Learners interpret precise details and connect them through references, reasons or consequences supported by the text.',
    },
    evidence: 'Verify every answer against a specific passage. Use only evidence in the text, including inferences it supports.',
    readingCheck: {
      'true-false': 'Verify each statement against the text. A false statement must be contradicted by the text. An unstated claim is insufficient.',
      'multiple-choice': 'Paraphrase correct options. Make distractors plausible but refutable from the text. Check the entire set of correct options against specific passages.',
      matching: 'Test each possible pairing against the text. Ensure a unique match based on meaning, with no giveaway from repeated wording.',
      'gapped-summary': 'Check that each gap tests a key idea recoverable from the text and that the summary preserves the original meaning.',
    },
    clone: 'First identify the skill and the decision learners must make in the source exercise. Keep both in the new items, use fresh examples and check that they require comparable reasoning at the chosen level.',
    wordfield: 'Before compiling the word field, check the legibility of the material and whether it supports enough distinct, suitable entries. If it falls short, ask for more material or my permission to reduce the number before proceeding.',
    correction: {
      source: 'If the text or a promised attachment is missing or unclear, ask for clarification before correcting. Never reconstruct illegible words.',
      teacher: 'You are an experienced teacher of English as a foreign language. Help the teacher identify language difficulties relevant to this learner’s level and plan further practice.',
      learner: 'As a teacher of English as a foreign language, help the learner notice patterns in their own writing and correct them independently.',
      fidelity: 'Preserve the writer’s meaning and voice. Mark only genuine errors supported by the original wording. Accept valid variants, even if this leaves fewer errors than anticipated.',
      criteria: 'Distinguish the learner’s text from the accompanying criteria or model answer. If their roles are unclear, ask me to identify them before evaluating the text.',
    },
  },
  italiano: {
    source: 'Prima di iniziare verifica che il materiale previsto sia presente, leggibile e sufficiente per il compito. Se manca qualcosa di essenziale, chiedimelo e attendi. Non inventare contenuti mancanti e non modificare di tua iniziativa la quantità richiesta.',
    planning: 'Obiettivi e controlli (solo per te):',
    levelScope: 'Applica le indicazioni di livello pertinenti alla lingua che aggiungi, rispettando il materiale dato e l’obiettivo didattico.',
    review: 'Prima della consegna risolvi ogni quesito in autonomia e confronta il risultato con le soluzioni. Riformula i quesiti ambigui o incoerenti e ricontrollali. Non mostrare queste verifiche.',
    vocabulary: {
      'gap-filling': 'Gli studenti deducono il significato dal contesto. Prova tutte le parole dell’elenco in ogni spazio. Una sola deve essere adatta per senso e grammatica anche quando gli altri spazi sono ancora vuoti.',
      matching: 'Gli studenti distinguono i significati. Verifica che ogni definizione corrisponda a una sola voce e non la sveli ripetendola.',
      'multiple-choice': 'Gli studenti distinguono alternative plausibili nel contesto. Prova tutte le opzioni nella frase. Ogni distrattore deve riflettere un possibile equivoco ed essere escluso da un indizio preciso.',
      'word-formation': 'Gli studenti ricavano dalla parola di base la forma richiesta. Verifica che sintassi e significato ammettano un solo derivato naturale.',
      categorization: 'Gli studenti riconoscono relazioni semantiche. Usa un criterio di classificazione coerente e prova ogni parola in tutte le categorie per escludere sovrapposizioni.',
      'odd-one-out': 'Gli studenti riconoscono e motivano un tratto comune. Verifica che un solo elemento sia estraneo al gruppo secondo il criterio scelto ed evita raggruppamenti alternativi altrettanto plausibili.',
    },
    grammar: {
      auto: 'Ricava l’obiettivo dai fenomeni indicati e dalle eventuali note. Fai esercitare gli studenti nella formazione della struttura o nella scelta della forma in base al significato, secondo il caso.',
      formation: 'Gli studenti formano correttamente la struttura richiesta. Rendine chiara la funzione in modo che la difficoltà consista nel costruire la forma.',
      use: 'Gli studenti scelgono la forma adatta al significato da esprimere. Fornisci un indizio decisivo nella situazione senza anticipare quale forma scegliere.',
    },
    grammarCheck: 'Prova le forme alternative nel brano completo. Se un’altra forma è altrettanto valida, precisa il contesto rispettando i fenomeni indicati.',
    reading: {
      mixed: 'Gli studenti collegano le idee principali ai dettagli che le sostengono. Distribuisci questi obiettivi tra le attività scelte in base al testo.',
      global: 'Gli studenti individuano l’argomento, le idee principali e lo scopo del testo nel suo insieme. Privilegia il senso globale rispetto ai dettagli isolati.',
      selective: 'Gli studenti trovano in modo mirato informazioni precise e distinguono il passaggio pertinente da dettagli simili in altre parti del testo.',
      detailed: 'Gli studenti interpretano i dettagli e li collegano attraverso riferimenti, cause o conseguenze ricavabili dal testo.',
    },
    evidence: 'Verifica ogni risposta su un passaggio preciso. Basati solo sul testo e sulle deduzioni che consente.',
    readingCheck: {
      'true-false': 'Verifica ogni affermazione sul testo. Il testo deve contraddire le affermazioni false. La semplice assenza di un’informazione non basta.',
      'multiple-choice': 'Parafrasa le opzioni corrette. Usa distrattori plausibili ma confutabili in base al testo. Verifica l’intero insieme delle opzioni corrette su passaggi precisi.',
      matching: 'Controlla ogni possibile abbinamento sul testo. Assicura una sola corrispondenza in base al significato, evitando ripetizioni che svelino la risposta.',
      'gapped-summary': 'Verifica che ogni spazio riguardi un’idea chiave ricavabile dal testo e che il riassunto ne conservi il senso.',
    },
    clone: 'Individua prima la competenza e la scelta che l’esercizio originale richiede agli studenti. Mantienile nei nuovi quesiti, usa esempi nuovi e verifica che richiedano un ragionamento analogo al livello scelto.',
    wordfield: 'Prima di comporre il campo lessicale, verifica che il materiale sia leggibile e contenga abbastanza voci distinte e adatte. Se non basta, chiedimi altro materiale o il permesso di ridurre il numero prima di procedere.',
    correction: {
      source: 'Se il testo o un allegato previsto manca o è poco chiaro, chiedi chiarimenti prima di correggere. Non ricostruire parole illeggibili.',
      teacher: 'Sei un docente esperto di italiano come lingua straniera. Aiuta l’insegnante a individuare le difficoltà linguistiche rilevanti per il livello dello studente e a pianificare il lavoro successivo.',
      learner: 'Come docente di italiano come lingua straniera, aiuta lo studente a riconoscere gli errori ricorrenti nel proprio testo e a correggersi in autonomia.',
      fidelity: 'Rispetta il significato e la voce di chi scrive. Segnala solo errori effettivamente presenti nel testo originale. Accetta le varianti corrette anche quando gli errori sono meno del previsto.',
      criteria: 'Distingui il testo dello studente dai criteri o dalla soluzione modello allegati. Se i ruoli dei documenti non sono chiari, chiedimi di identificarli prima di valutare il testo.',
    },
  },
  français: {
    source: 'Avant de commencer, vérifiez que le matériel annoncé est présent, lisible et suffisant pour la tâche. Si un élément essentiel manque, demandez-le-moi et attendez. N’inventez aucun contenu manquant et ne modifiez pas la quantité demandée sans mon accord.',
    planning: 'Objectifs et vérifications (pour votre usage interne uniquement) :',
    levelScope: 'Appliquez les repères de niveau pertinents à vos propres formulations en respectant les documents fournis et l’objectif visé.',
    review: 'Avant de rendre le travail, résolvez chaque question indépendamment et comparez le résultat au corrigé. Reformulez toute question ambiguë ou incohérente, puis vérifiez-la de nouveau. Gardez ces vérifications pour vous.',
    vocabulary: {
      'gap-filling': 'Les élèves déduisent le sens grâce au contexte. Essayez tous les mots de la liste dans chaque trou. Un seul doit convenir au sens et à la grammaire, même si les autres trous sont encore vides.',
      matching: 'Les élèves distinguent les sens. Vérifiez que chaque définition correspond à une seule entrée sans la dévoiler en la répétant.',
      'multiple-choice': 'Les élèves distinguent les possibilités en contexte. Essayez chaque option dans la phrase. Chaque distracteur doit refléter une confusion plausible et pouvoir être écarté grâce à un indice précis.',
      'word-formation': 'Les élèves forment le mot attendu à partir du mot de base. Vérifiez que la syntaxe et le sens imposent un seul dérivé naturel.',
      categorization: 'Les élèves reconnaissent les liens sémantiques. Appliquez un critère de tri cohérent et testez chaque mot dans toutes les catégories pour éviter les chevauchements.',
      'odd-one-out': 'Les élèves repèrent et justifient un trait commun. Vérifiez qu’un seul mot échappe au critère retenu et évitez les regroupements concurrents tout aussi plausibles.',
    },
    grammar: {
      auto: 'Déduisez l’objectif des phénomènes indiqués et des éventuelles remarques. Selon le cas, entraînez les élèves à construire la forme visée ou à la choisir en fonction du sens.',
      formation: 'Les élèves construisent correctement la forme visée. Rendez sa fonction évidente pour que la difficulté porte sur la formation elle-même.',
      use: 'Les élèves choisissent la forme adaptée au sens voulu. Fournissez un indice décisif dans la situation sans nommer la forme à choisir.',
    },
    grammarCheck: 'Essayez les formes alternatives dans le passage entier. Si une autre forme convient tout aussi bien, précisez le contexte en respectant les phénomènes indiqués.',
    reading: {
      mixed: 'Les élèves relient les idées principales aux détails qui les étayent. Répartissez ces objectifs entre les activités choisies selon le texte.',
      global: 'Les élèves dégagent le sujet, les idées principales et le but du texte dans son ensemble. Privilégiez le message global par rapport aux détails isolés.',
      selective: 'Les élèves repèrent rapidement des informations précises et distinguent le passage pertinent de détails semblables ailleurs dans le texte.',
      detailed: 'Les élèves interprètent des détails précis et les relient grâce aux renvois, aux causes ou aux conséquences que le texte permet d’établir.',
    },
    evidence: 'Vérifiez chaque réponse à partir d’un passage précis. Utilisez uniquement les éléments du texte et les déductions qu’ils permettent.',
    readingCheck: {
      'true-false': 'Vérifiez chaque affirmation à partir du texte. Le texte doit contredire les affirmations fausses. La simple absence d’une information ne suffit pas.',
      'multiple-choice': 'Reformulez les bonnes options. Choisissez des distracteurs plausibles mais réfutables à partir du texte. Vérifiez l’ensemble des options correctes à l’aide de passages précis.',
      matching: 'Testez chaque association possible à partir du texte. Assurez une correspondance unique fondée sur le sens, sans répétition qui dévoilerait la réponse.',
      'gapped-summary': 'Vérifiez que chaque trou porte sur une idée clé que les élèves peuvent retrouver dans le texte et que le résumé en respecte le sens.',
    },
    clone: 'Repérez d’abord la compétence et le choix que l’exercice initial exige des élèves. Conservez-les dans les nouvelles questions, changez les exemples et vérifiez que le raisonnement est comparable au niveau choisi.',
    wordfield: 'Avant de constituer le champ lexical, vérifiez que le document est lisible et offre suffisamment d’entrées distinctes et adaptées. Sinon, demandez-moi un complément ou mon accord pour réduire le nombre avant de poursuivre.',
    correction: {
      source: 'Si le texte ou une pièce jointe annoncée est absent ou peu lisible, demandez des précisions avant de corriger. Ne reconstituez pas les mots illisibles.',
      teacher: 'Vous enseignez le français langue étrangère et avez une solide expérience de la correction. Aidez l’enseignant à repérer les difficultés pertinentes au niveau de l’élève et à préparer la suite de l’apprentissage.',
      learner: 'En tant que professeur de français langue étrangère, aidez l’élève à repérer les erreurs récurrentes de son texte et à se corriger de façon autonome.',
      fidelity: 'Respectez le sens et la voix de l’auteur. Ne relevez que les erreurs avérées dans le texte original. Acceptez les variantes correctes même si les erreurs sont moins nombreuses que prévu.',
      criteria: 'Distinguez le texte de l’élève des critères ou du corrigé fournis. En cas de doute sur le rôle de ces documents, demandez-moi de les identifier avant d’évaluer le texte.',
    },
  },
  español: {
    source: 'Antes de empezar, comprueba que el material anunciado esté disponible, sea legible y baste para la tarea. Si falta algo esencial, pídemelo y espera. No inventes el contenido que falta ni cambies la cantidad solicitada sin mi permiso.',
    planning: 'Objetivos y comprobaciones (solo para tu uso interno):',
    levelScope: 'Aplica las pautas de nivel pertinentes a la lengua que añadas, respetando el material dado y el objetivo didáctico.',
    review: 'Antes de entregar el trabajo, resuelve cada pregunta por tu cuenta y compara el resultado con las soluciones. Reformula las preguntas ambiguas o incoherentes y vuelve a comprobarlas. No muestres estas comprobaciones.',
    vocabulary: {
      'gap-filling': 'Los estudiantes deducen el significado por el contexto. Prueba todas las palabras de la lista en cada hueco. Solo una debe encajar por el sentido y la gramática, aunque los demás huecos estén vacíos.',
      matching: 'Los estudiantes distinguen significados. Comprueba que cada definición corresponda a una sola entrada y no la revele al repetirla.',
      'multiple-choice': 'Los estudiantes distinguen alternativas plausibles en contexto. Prueba cada opción en la oración. Cada distractor debe reflejar una confusión probable y poder descartarse gracias a una pista concreta.',
      'word-formation': 'Los estudiantes obtienen la forma requerida a partir de la palabra base. Comprueba que la sintaxis y el significado determinen un solo derivado natural.',
      categorization: 'Los estudiantes reconocen relaciones semánticas. Usa un criterio de clasificación coherente y prueba cada palabra en todas las categorías para evitar solapamientos.',
      'odd-one-out': 'Los estudiantes identifican y justifican un rasgo común. Comprueba que solo una palabra quede fuera según el criterio elegido y evita agrupaciones alternativas igual de plausibles.',
    },
    grammar: {
      auto: 'Deduce el objetivo a partir de los fenómenos indicados y de las posibles observaciones. Según el caso, haz que los estudiantes practiquen la formación de la estructura o la elección de la forma según el significado.',
      formation: 'Los estudiantes construyen correctamente la forma requerida. Deja clara su función para que la dificultad se centre en formar la estructura.',
      use: 'Los estudiantes eligen la forma adecuada para expresar el significado previsto. Ofrece una pista decisiva en la situación sin nombrar la forma que deben elegir.',
    },
    grammarCheck: 'Prueba formas alternativas en el pasaje completo. Si otra forma es igualmente válida, precisa el contexto respetando los fenómenos indicados.',
    reading: {
      mixed: 'Los estudiantes relacionan las ideas principales con los detalles que las sustentan. Distribuye estos objetivos entre las actividades elegidas según el texto.',
      global: 'Los estudiantes identifican el tema, las ideas principales y la finalidad del texto en su conjunto. Da prioridad al sentido global frente a los detalles aislados.',
      selective: 'Los estudiantes localizan información específica y distinguen el pasaje pertinente de detalles similares en otras partes del texto.',
      detailed: 'Los estudiantes interpretan detalles precisos y establecen relaciones de referencia, causa o consecuencia fundamentadas en el texto.',
    },
    evidence: 'Comprueba cada respuesta en un pasaje concreto. Usa solo las pruebas del texto y las deducciones que permiten.',
    readingCheck: {
      'true-false': 'Comprueba cada afirmación con el texto. El texto debe contradecir las afirmaciones falsas. La mera ausencia de información no basta.',
      'multiple-choice': 'Parafrasea las opciones correctas. Usa distractores plausibles pero refutables a partir del texto. Comprueba el conjunto de opciones correctas en pasajes concretos.',
      matching: 'Comprueba cada emparejamiento posible con el texto. Asegúrate de que haya una correspondencia única basada en el sentido, sin repeticiones que revelen la respuesta.',
      'gapped-summary': 'Comprueba que cada hueco corresponda a una idea clave recuperable del texto y que el resumen conserve el sentido original.',
    },
    clone: 'Identifica primero la destreza y la decisión que el ejercicio original exige a los estudiantes. Consérvalas en las nuevas preguntas, usa ejemplos nuevos y comprueba que requieran un razonamiento comparable al nivel elegido.',
    wordfield: 'Antes de preparar el campo léxico, comprueba que el material sea legible y contenga suficientes entradas distintas y adecuadas. Si no basta, pídeme más material o permiso para reducir la cantidad antes de continuar.',
    correction: {
      source: 'Si falta el texto o algún adjunto anunciado o no se lee bien, pide una aclaración antes de corregir. No reconstruyas palabras ilegibles.',
      teacher: 'Eres docente de español como lengua extranjera con experiencia en corrección. Ayuda al profesor a detectar las dificultades lingüísticas pertinentes para el nivel del estudiante y a planificar la práctica posterior.',
      learner: 'Como docente de español como lengua extranjera, ayuda al estudiante a detectar errores recurrentes en su propio texto y a corregirse de manera autónoma.',
      fidelity: 'Respeta el sentido y la voz de quien escribe. Señala únicamente errores comprobables en el texto original. Acepta las variantes correctas aunque haya menos errores de los previstos.',
      criteria: 'Distingue el texto del estudiante de los criterios o del modelo de respuesta adjuntos. Si no queda clara la función de cada documento, pídeme que los identifique antes de evaluar el texto.',
    },
  },
};

type Task =
  | { kind: 'vocabulary'; types: VocabularyExerciseType[]; fromFile: boolean }
  | { kind: 'grammar'; goal?: GrammarGoal }
  | { kind: 'reading'; goal?: ReadingGoal; types: ComprehensionExerciseType[] }
  | { kind: 'clone' };

export function exerciseGuidance(language: Language, cefr: CEFRLevel, task: Task): string {
  const copy = guidance[language];
  const checks: string[] = [];
  let needsSource = false;
  switch (task.kind) {
    case 'vocabulary':
      needsSource = task.fromFile;
      checks.push(...task.types.map(type => copy.vocabulary[type]));
      break;
    case 'grammar':
      checks.push(copy.grammar[task.goal ?? 'auto'], copy.grammarCheck);
      break;
    case 'reading':
      needsSource = true;
      checks.push(
        copy.reading[task.goal ?? 'mixed'],
        copy.evidence,
        ...task.types.map(type => copy.readingCheck[type])
      );
      break;
    case 'clone':
      needsSource = true;
      checks.push(copy.clone);
      break;
  }

  return [
    ...(needsSource ? [copy.source, ''] : []),
    copy.planning,
    ...checks.map(check => '- ' + check),
    '- ' + copy.levelScope + ' ' + levelGuidance[language][cefr],
    '- ' + copy.review,
  ].join('\n');
}

export function wordfieldSourceCheck(language: Language): string {
  return guidance[language].wordfield;
}

export function correctionGuidance(config: KorrekturPromptConfig): string {
  const copy = guidance[config.targetLanguage];
  const role = config.audience === 'learner' ? copy.correction.learner : copy.correction.teacher;
  const lines = [role, copy.correction.source, copy.correction.fidelity];
  if (config.includeFeedback && config.criteriaSourceType) {
    lines.push(copy.correction.criteria);
  }
  return lines.join('\n');
}
