import { Language } from '../models/preferences.model';
import {
  WordfieldOutputType,
  WordfieldPromptConfig,
  WordfieldSourceType,
} from '../models/wordfield.model';
import { CefrBand, cefrBand, fill, phrase } from './template-utils';

/** Sources the teacher hands to the AI tool ('topic' has none). */
type WordfieldAttachmentType = Exclude<WordfieldSourceType, 'topic'>;

export interface WordfieldPromptTemplate {
  /** [CEFR] */
  intro: string;
  task: {
    topic: string;
    /** [TOPIC] */
    topicLabel: string;
    /** [SOURCE_TYPE] */
    source: string;
  };
  sourceTypes: Record<WordfieldAttachmentType, string>;
  contentHeading: string;
  content: {
    /** Only with a source: nothing from outside it. */
    sourceOnly: string;
    /** [COUNT] */
    countExact: string;
    countTopicDefault: string;
    countSourceDefault: string;
    /** [CEFR] — one line per band, only the chosen band is used. */
    level: Record<CefrBand, string>;
    mix: string;
    form: string;
    unique: string;
  };
  presentationHeading: string;
  /** Rules for the chosen presentation only ([CEFR]). */
  presentation: Record<WordfieldOutputType, string[]>;
  skeletonLabel: string;
}

/** Shape of the mind-map Markdown, shown literally so it is followed. */
const MARKDOWN_SKELETON = ['# …', '## …', '- …', '- …', '## …', '- …'];

export const wordfieldPromptTemplates: Record<
  Language,
  WordfieldPromptTemplate
> = {
  English: {
    intro:
      'You are an expert in teaching English as a foreign language. Your students are German-speaking teenagers at CEFR level [CEFR].',
    task: {
      topic:
        'Task: compile a word field (thematic vocabulary) in English for the topic below.',
      topicLabel: 'Topic: [TOPIC]',
      source:
        'Task: compile a word field (thematic vocabulary) in English from the source I provide with this message ([SOURCE_TYPE]). If you have not received the source, ask me for it before you start.',
    },
    sourceTypes: {
      image: 'image',
      docx: 'Word document',
      pdf: 'PDF document',
      'copied-text': 'copied text',
    },
    contentHeading: 'Content:',
    content: {
      sourceOnly:
        'Use only vocabulary that the source contains or shows; add nothing from outside it.',
      countExact:
        'The word field has exactly [COUNT] entries. Count them before you answer.',
      countTopicDefault: 'The word field has about 20 entries.',
      countSourceDefault:
        'Include the words and phrases that matter most for the topic of the source.',
      level: {
        a: 'Choose frequent, concrete everyday words that learners at level [CEFR] need to talk about the topic in simple sentences.',
        b: 'Go beyond basic vocabulary: include less frequent words, common collocations and fixed expressions that learners at level [CEFR] need to talk about the topic in detail.',
        c: 'Aim for precise and idiomatic vocabulary: nuanced, abstract and register-specific words, collocations and idioms that learners at level [CEFR] need for a differentiated discussion of the topic.',
      },
      mix: 'Mix the word classes: nouns, verbs, adjectives and useful phrases – not only nouns.',
      form: 'Give each entry in its dictionary form: nouns in the singular, verbs with "to" (to travel), adjectives in the base form.',
      unique: 'No entry appears twice.',
    },
    presentationHeading: 'Presentation:',
    presentation: {
      table: [
        'Present the word field as one table with exactly these four columns in this order: Lemma | Example sentence | Definition | German translation.',
        'One row per entry. Example sentence: one short sentence in English at level [CEFR] that shows the word in a typical context. Definition: a simple explanation in English that does not use the word itself. German translation: the meaning the word has in the example sentence.',
        'Arrange the rows so that words that belong together stand next to each other.',
        'Put a short title above the table. Apart from the title and the table, write nothing: no introduction, no notes, no closing remarks.',
      ],
      markdown: [
        'Present the word field as hierarchical Markdown that can be imported into a mind-mapping app. Put the whole Markdown into one single code block so that it can be copied unchanged.',
        'Follow exactly this structure: one line starting with "# " for the topic, lines starting with "## " for 3 to 6 subtopics and, under each subtopic, one line starting with "- " per entry.',
        'Each entry line contains only the word or phrase: no translations, explanations, bold type or tables.',
        'Write nothing outside the code block.',
      ],
    },
    skeletonLabel: 'Skeleton:',
  },

  français: {
    intro:
      "Vous êtes un expert de l'enseignement du français langue étrangère. Vos élèves sont des adolescents germanophones de niveau [CEFR] du CECR.",
    task: {
      topic:
        'Tâche : constituez en français un champ lexical (vocabulaire thématique) sur le thème ci-dessous.',
      topicLabel: 'Thème : [TOPIC]',
      source:
        "Tâche : constituez en français un champ lexical (vocabulaire thématique) à partir de la source que je fournis avec ce message ([SOURCE_TYPE]). Si vous n'avez pas reçu la source, demandez-la-moi avant de commencer.",
    },
    sourceTypes: {
      image: 'image',
      docx: 'document Word',
      pdf: 'document PDF',
      'copied-text': 'texte copié',
    },
    contentHeading: 'Contenu :',
    content: {
      sourceOnly:
        "Utilisez uniquement le vocabulaire que la source contient ou montre ; n'ajoutez rien d'extérieur.",
      countExact:
        'Le champ lexical comporte exactement [COUNT] entrées. Comptez-les avant de répondre.',
      countTopicDefault: 'Le champ lexical comporte environ 20 entrées.',
      countSourceDefault:
        'Retenez les mots et expressions les plus importants pour le thème de la source.',
      level: {
        a: 'Choisissez des mots courants et concrets du quotidien, dont des apprenants de niveau [CEFR] ont besoin pour parler du thème en phrases simples.',
        b: 'Allez au-delà du vocabulaire de base : ajoutez des mots moins fréquents, des collocations courantes et des expressions figées dont des apprenants de niveau [CEFR] ont besoin pour parler du thème en détail.',
        c: 'Visez un vocabulaire précis et idiomatique : mots nuancés, abstraits ou propres à un registre, collocations et expressions idiomatiques dont des apprenants de niveau [CEFR] ont besoin pour traiter le thème de façon nuancée.',
      },
      mix: 'Variez les classes de mots : noms, verbes, adjectifs et expressions utiles, pas seulement des noms.',
      form: "Donnez chaque entrée sous sa forme de dictionnaire : noms au singulier avec l'article indéfini (un, une), verbes à l'infinitif, adjectifs au masculin singulier.",
      unique: "Aucune entrée n'apparaît deux fois.",
    },
    presentationHeading: 'Présentation :',
    presentation: {
      table: [
        "Présentez le champ lexical dans un seul tableau comportant exactement ces quatre colonnes, dans cet ordre : Lemme | Phrase d'exemple | Définition | Traduction allemande.",
        "Une ligne par entrée. Phrase d'exemple : une phrase courte en français de niveau [CEFR] qui montre le mot dans un contexte typique. Définition : une explication simple en français qui n'emploie pas le mot lui-même. Traduction allemande : le sens du mot dans la phrase d'exemple.",
        'Ordonnez les lignes de sorte que les mots qui vont ensemble se suivent.',
        "Placez un titre court au-dessus du tableau. En dehors du titre et du tableau, n'écrivez rien : ni introduction, ni remarques, ni conclusion.",
      ],
      markdown: [
        "Présentez le champ lexical en Markdown hiérarchique, importable dans une application de cartes mentales. Placez tout le Markdown dans un seul bloc de code afin qu'il puisse être copié tel quel.",
        'Respectez exactement cette structure : une ligne commençant par « # » pour le thème, des lignes commençant par « ## » pour 3 à 6 sous-thèmes et, sous chaque sous-thème, une ligne commençant par « - » par entrée.',
        "Chaque ligne d'entrée contient uniquement le mot ou l'expression : pas de traduction, pas d'explication, pas de gras, pas de tableau.",
        "N'écrivez rien en dehors du bloc de code.",
      ],
    },
    skeletonLabel: 'Schéma :',
  },

  español: {
    intro:
      'Eres un experto en la enseñanza del español como lengua extranjera. Tus alumnos son adolescentes de habla alemana con un nivel [CEFR] del MCER.',
    task: {
      topic:
        'Tarea: elabora en español un campo léxico (vocabulario temático) sobre el tema indicado abajo.',
      topicLabel: 'Tema: [TOPIC]',
      source:
        'Tarea: elabora en español un campo léxico (vocabulario temático) a partir de la fuente que te proporciono con este mensaje ([SOURCE_TYPE]). Si no has recibido la fuente, pídemela antes de empezar.',
    },
    sourceTypes: {
      image: 'imagen',
      docx: 'documento de Word',
      pdf: 'documento PDF',
      'copied-text': 'texto copiado',
    },
    contentHeading: 'Contenido:',
    content: {
      sourceOnly:
        'Utiliza únicamente el vocabulario que la fuente contiene o muestra; no añadas nada ajeno a ella.',
      countExact:
        'El campo léxico tiene exactamente [COUNT] entradas. Cuéntalas antes de responder.',
      countTopicDefault: 'El campo léxico tiene unas 20 entradas.',
      countSourceDefault:
        'Recoge las palabras y expresiones más importantes para el tema de la fuente.',
      level: {
        a: 'Elige palabras frecuentes y concretas de la vida cotidiana que los estudiantes de nivel [CEFR] necesitan para hablar del tema con frases sencillas.',
        b: 'Ve más allá del vocabulario básico: incluye palabras menos frecuentes, colocaciones habituales y expresiones fijas que los estudiantes de nivel [CEFR] necesitan para hablar del tema con detalle.',
        c: 'Busca un vocabulario preciso e idiomático: palabras matizadas, abstractas o propias de un registro, colocaciones y modismos que los estudiantes de nivel [CEFR] necesitan para tratar el tema de forma matizada.',
      },
      mix: 'Combina distintas clases de palabras: sustantivos, verbos, adjetivos y expresiones útiles, no solo sustantivos.',
      form: 'Da cada entrada en su forma de diccionario: sustantivos en singular con el artículo determinado (el, la), verbos en infinitivo, adjetivos en masculino singular.',
      unique: 'Ninguna entrada aparece dos veces.',
    },
    presentationHeading: 'Presentación:',
    presentation: {
      table: [
        'Presenta el campo léxico en una sola tabla con exactamente estas cuatro columnas, en este orden: Lema | Frase de ejemplo | Definición | Traducción al alemán.',
        'Una fila por entrada. Frase de ejemplo: una frase corta en español de nivel [CEFR] que muestre la palabra en un contexto típico. Definición: una explicación sencilla en español que no utilice la propia palabra. Traducción al alemán: el significado que la palabra tiene en la frase de ejemplo.',
        'Ordena las filas de modo que las palabras relacionadas queden juntas.',
        'Pon un título breve encima de la tabla. Aparte del título y la tabla, no escribas nada: ni introducción, ni notas, ni comentarios finales.',
      ],
      markdown: [
        'Presenta el campo léxico en Markdown jerárquico que pueda importarse en una aplicación de mapas mentales. Coloca todo el Markdown en un único bloque de código para que se pueda copiar sin cambios.',
        'Sigue exactamente esta estructura: una línea que empieza por «# » para el tema, líneas que empiezan por «## » para entre 3 y 6 subtemas y, debajo de cada subtema, una línea que empieza por «- » por cada entrada.',
        'Cada línea de entrada contiene solo la palabra o expresión: sin traducciones, explicaciones, negrita ni tablas.',
        'No escribas nada fuera del bloque de código.',
      ],
    },
    skeletonLabel: 'Esquema:',
  },

  italiano: {
    intro:
      "Sei un esperto nell'insegnamento dell'italiano come lingua straniera. I tuoi studenti sono adolescenti di lingua tedesca di livello [CEFR] del QCER.",
    task: {
      topic:
        'Compito: componi in italiano un campo lessicale (vocabolario tematico) sul tema indicato qui sotto.',
      topicLabel: 'Tema: [TOPIC]',
      source:
        'Compito: componi in italiano un campo lessicale (vocabolario tematico) a partire dalla fonte che ti fornisco con questo messaggio ([SOURCE_TYPE]). Se non hai ricevuto la fonte, chiedimela prima di cominciare.',
    },
    sourceTypes: {
      image: 'immagine',
      docx: 'documento Word',
      pdf: 'documento PDF',
      'copied-text': 'testo copiato',
    },
    contentHeading: 'Contenuto:',
    content: {
      sourceOnly:
        'Usa soltanto il lessico che la fonte contiene o mostra; non aggiungere nulla di esterno.',
      countExact:
        'Il campo lessicale ha esattamente [COUNT] voci. Contale prima di rispondere.',
      countTopicDefault: 'Il campo lessicale ha circa 20 voci.',
      countSourceDefault:
        'Raccogli le parole e le espressioni più importanti per il tema della fonte.',
      level: {
        a: 'Scegli parole frequenti e concrete della vita quotidiana, che servono a studenti di livello [CEFR] per parlare del tema con frasi semplici.',
        b: 'Vai oltre il lessico di base: includi parole meno frequenti, collocazioni comuni ed espressioni fisse che servono a studenti di livello [CEFR] per parlare del tema in modo dettagliato.',
        c: 'Punta a un lessico preciso e idiomatico: parole sfumate, astratte o legate a un registro, collocazioni e modi di dire che servono a studenti di livello [CEFR] per trattare il tema in modo articolato.',
      },
      mix: 'Alterna le classi di parole: sostantivi, verbi, aggettivi ed espressioni utili, non solo sostantivi.',
      form: "Riporta ogni voce nella forma del dizionario: sostantivi al singolare con l'articolo determinativo, verbi all'infinito, aggettivi al maschile singolare.",
      unique: 'Nessuna voce compare due volte.',
    },
    presentationHeading: 'Presentazione:',
    presentation: {
      table: [
        "Presenta il campo lessicale in un'unica tabella con esattamente queste quattro colonne, in quest'ordine: Lemma | Frase di esempio | Definizione | Traduzione tedesca.",
        'Una riga per voce. Frase di esempio: una frase breve in italiano di livello [CEFR] che mostri la parola in un contesto tipico. Definizione: una spiegazione semplice in italiano che non usi la parola stessa. Traduzione tedesca: il significato che la parola ha nella frase di esempio.',
        'Ordina le righe in modo che le parole legate tra loro stiano vicine.',
        'Metti un titolo breve sopra la tabella. Oltre al titolo e alla tabella non scrivere nulla: né introduzione, né note, né commenti finali.',
      ],
      markdown: [
        "Presenta il campo lessicale in Markdown gerarchico, importabile in un'app per mappe mentali. Inserisci tutto il Markdown in un unico blocco di codice, così da poterlo copiare senza modifiche.",
        'Segui esattamente questa struttura: una riga che inizia con «# » per il tema, righe che iniziano con «## » per 3-6 sottotemi e, sotto ogni sottotema, una riga che inizia con «- » per ogni voce.',
        "Ogni riga di voce contiene solo la parola o l'espressione: niente traduzioni, spiegazioni, grassetto o tabelle.",
        'Non scrivere nulla fuori dal blocco di codice.',
      ],
    },
    skeletonLabel: 'Schema:',
  },
};

/**
 * Builds the word-field prompt. It names only what applies to the teacher's
 * choices: one source or topic, one level band, one presentation.
 */
export function buildWordfieldPrompt(config: WordfieldPromptConfig): string {
  const template = wordfieldPromptTemplates[config.targetLanguage];
  if (!template) {
    throw new Error(`No template found for language: ${config.targetLanguage}`);
  }

  const cefr = config.cefr;
  const fromTopic = config.sourceType === 'topic';
  const parts: string[] = [fill(template.intro, { CEFR: cefr }), ''];

  if (config.sourceType === 'topic') {
    parts.push(
      template.task.topic,
      fill(template.task.topicLabel, { TOPIC: phrase(config.topic) })
    );
  } else {
    parts.push(
      fill(template.task.source, {
        SOURCE_TYPE: template.sourceTypes[config.sourceType],
      })
    );
  }

  const content: string[] = [];
  if (!fromTopic) content.push(template.content.sourceOnly);
  if (config.wordCount) {
    content.push(
      fill(template.content.countExact, { COUNT: String(config.wordCount) })
    );
  } else {
    content.push(
      fromTopic
        ? template.content.countTopicDefault
        : template.content.countSourceDefault
    );
  }
  content.push(
    fill(template.content.level[cefrBand(cefr)], { CEFR: cefr }),
    template.content.mix,
    template.content.form,
    template.content.unique
  );

  parts.push('', template.contentHeading);
  content.forEach((line) => parts.push(`- ${line}`));

  parts.push('', template.presentationHeading);
  template.presentation[config.outputType].forEach((line) =>
    parts.push(`- ${fill(line, { CEFR: cefr })}`)
  );
  if (config.outputType === 'markdown') {
    parts.push('', template.skeletonLabel, ...MARKDOWN_SKELETON);
  }

  return parts.join('\n');
}
