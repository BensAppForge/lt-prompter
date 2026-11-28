import { Language } from '../models/preferences.model';
import {
  KORREKTUR_FOCUS_LIMITS,
  KorrekturCriteriaSourceType,
  KorrekturPromptConfig,
  KorrekturSourceType,
} from '../models/korrektur.model';
import { CefrBand, cefrBand, fill } from './template-utils';

export interface KorrekturPromptTemplate {
  /** How the page is delivered, whatever the AI tool calls its preview. */
  render: string;
  /** Note that assessment criteria / a sample solution will be attached
   * ([CRITERIA_SOURCE_TYPE]). */
  criteriaNote: string;
  /** Full correction for the teacher. */
  teacher: {
    /** [SOURCE_TYPE] */
    opening: string;
    /** Layout of the page; [CEFR] */
    page: string;
    strictnessHeading: string;
    /** [CEFR] — only the line for the chosen level is used. */
    strictness: Record<CefrBand, string>;
    /** Optional written feedback on structure and content; [CEFR],
     * [SIMPLE_NOTE] */
    feedbackSection: string;
    /** Added to the feedback rule at the A levels only. */
    simpleNote: string;
  };
  /** Reduced page for learners who work on their own text alone. */
  learner: {
    /** [CEFR], [SOURCE_TYPE], [RENDER], [COUNT], [PRIORITY], [SOLUTION],
     * [LANGUAGE] */
    page: string;
    /** [CEFR] — what to pick first at the chosen level. */
    priority: Record<CefrBand, string>;
    solution: { reveal: string; direct: string };
    /** [CEFR] — target language by level band, or German. */
    language: Record<CefrBand | 'german', string>;
    feedbackSection: string;
  };
}

export const korrekturSourceTypeTranslations: Record<
  Language,
  Record<KorrekturSourceType, string>
> = {
  English: {
    pdf: 'PDF document',
    screenshot: 'screenshot',
    'copied-text': 'copied text',
  },
  español: {
    pdf: 'documento PDF',
    screenshot: 'captura de pantalla',
    'copied-text': 'texto copiado',
  },
  français: {
    pdf: 'document PDF',
    screenshot: "capture d'écran",
    'copied-text': 'texte copié',
  },
  italiano: {
    pdf: 'documento PDF',
    screenshot: 'screenshot',
    'copied-text': 'testo copiato',
  },
};

export const korrekturCriteriaSourceTypeTranslations: Record<
  Language,
  Record<KorrekturCriteriaSourceType, string>
> = {
  English: {
    screenshot: 'screenshot',
    txt: 'text file (TXT)',
    docx: 'Word document',
    pdf: 'PDF document',
  },
  français: {
    screenshot: "capture d'écran",
    txt: 'fichier texte (TXT)',
    docx: 'document Word',
    pdf: 'document PDF',
  },
  español: {
    screenshot: 'captura de pantalla',
    txt: 'archivo de texto (TXT)',
    docx: 'documento de Word',
    pdf: 'documento PDF',
  },
  italiano: {
    screenshot: 'screenshot',
    txt: 'file di testo (TXT)',
    docx: 'documento Word',
    pdf: 'documento PDF',
  },
};

export type KorrekturPromptTemplates = {
  [key in Language]: KorrekturPromptTemplate;
};

export const korrekturPromptTemplates: KorrekturPromptTemplates = {
  English: {
    render:
      'Show the page as an interactive preview (canvas, artifact or similar). If you cannot show a preview, output the complete HTML file in one code block instead.',
    criteriaNote:
      'I will also attach the assessment criteria or a sample solution as a [CRITERIA_SOURCE_TYPE]. Base your feedback on structure and content primarily on these criteria.',
    teacher: {
      opening:
        "Create a single self-contained HTML page (HTML, CSS and JavaScript in one file) that visualises the language mistakes in the text I'll provide as a [SOURCE_TYPE].",
      page: `**Visual formatting:**
- Visualise deletions with red text and strikethrough
- Visualise insertions, edits or corrections with green text
- Categorize each error by type: spelling (SP), grammar (GR), vocabulary (VOC), or punctuation (P) - add the abbreviation in superscript after each correction

**Page structure:**
1. Header section with:
   - Editable field for student name
   - Date field (pre-filled with today's date)
   - Display the CEFR level: [CEFR]

2. Legend/Key explaining:
   - Red strikethrough = deletion
   - Green text = correction/insertion
   - Error type abbreviations (SP, GR, VOC, P)

3. Main content area with the corrected text

4. Summary section at the bottom with:
   - Total error count
   - Breakdown by error type (spelling, grammar, vocabulary, punctuation)

**Interactive elements:**
- An "Export as PDF" button that uses the html2pdf.js library to export the document; if external libraries cannot be loaded in your environment, the button opens the browser's print dialog instead
- A toggle button to switch between "inline corrections" view and "side-by-side" view (original | corrected)

**CSS requirements for A4 PDF export:**
- Page dimensions: 210mm × 297mm (A4 format)
- Margins: 20mm on all sides
- Use CSS page-break properties (page-break-before, page-break-after, page-break-inside: avoid) for proper pagination
- Ensure content flows properly across multiple pages if needed
- Hide interactive buttons during PDF export
- Clean, readable typography with appropriate font sizes for print (body: 12pt, headings: 14-18pt)
- Set a max-width container that fits within A4 printable area`,
      strictnessHeading: '**Correction leniency:**',
      strictness: {
        a: 'The author is at CEFR level [CEFR]: correct only major errors that affect comprehension.',
        b: 'The author is at CEFR level [CEFR]: correct errors that affect comprehension as well as grammatical accuracy and vocabulary appropriateness.',
        c: 'The author is at CEFR level [CEFR]: correct all errors and include stylistic suggestions and nuanced language use.',
      },
      feedbackSection: `**Written feedback on structure and content:**
Add a separate feedback section below the summary section with written feedback on the structure and content of the text (independent of the language corrections):
- Structure: comment on the organisation of the text, paragraphing, coherence and the use of connectors
- Content: comment on task fulfilment, relevance and how well the ideas are developed
- Name concrete strengths first, then give specific suggestions for improvement
- Write the feedback in English, address the student directly, and phrase it so that a learner at [CEFR] level can easily understand it[SIMPLE_NOTE]`,
      simpleNote: ' – use very simple language',
    },
    learner: {
      page: `Create a single self-contained HTML page (HTML, CSS and JavaScript in one file) that helps a learner of English at CEFR level [CEFR] improve a text they have written. I'll provide the text as a [SOURCE_TYPE].
[RENDER]
The learner works through this page alone. It must not overwhelm them: show little, and make every item easy to grasp.

**What to mark:**
- First find all language mistakes, then keep only the [COUNT] most important points for this learner. Everything else stays unmarked and unmentioned.
- Mistakes of the same kind (for example the same verb ending in three places) are one point: highlight every occurrence, explain it once.
- [PRIORITY]
- Do not touch style or content, and leave correct sentences as they are.

**How to show each point:**
- Show the learner's text unchanged and highlight the selected spots, each with the number of its point.
- Below the text, list the points in the order in which they first occur. Give each one a short hint that helps the learner find the correction on their own: what kind of mistake it is and what to check, not the solution.
- [SOLUTION]

**Page structure:**
1. A short heading and one sentence that tells the learner what to do on this page
2. "What already works well": two concrete strengths of the text, one sentence each
3. The learner's text with the numbered highlights
4. The list of points with their hints
5. "Your next step": one single practice tip for the kind of mistake that matters most
Do not add error counts, statistics, grades, a legend or abbreviations for error types.

**Language and tone:**
- [LANGUAGE]
- Stay encouraging and matter-of-fact, without reproach.

**Design:**
- Calm and uncluttered: one accent colour for the highlights, large readable type, plenty of white space
- Easy to use on a phone or tablet`,
      priority: {
        a: 'At level [CEFR], give priority to mistakes that make the text hard to understand and to basic forms the learner should already know; leave aside everything beyond this level.',
        b: 'At level [CEFR], give priority to mistakes that get in the way of understanding, then to recurring grammar and vocabulary mistakes; leave aside fine points of style.',
        c: 'At level [CEFR], give priority to recurring mistakes and to the choices of word, register and structure that most keep the text from sounding natural.',
      },
      solution: {
        reveal:
          'Each point has a "Show solution" button. Only after a tap does the page show the corrected form and one sentence of explanation.',
        direct:
          'Directly below each hint, show the corrected form and one sentence of explanation.',
      },
      language: {
        a: 'Write all texts on the page in English, addressing the learner directly, in very short and simple sentences that a learner at level [CEFR] understands.',
        b: 'Write all texts on the page in English, addressing the learner directly, in clear and simple language at level [CEFR].',
        c: 'Write all texts on the page in English, addressing the learner directly.',
        german:
          'Write the hints, explanations and all other texts on the page, including the headings named above, in German, addressing the learner directly with "du"; corrected forms and examples stay in English.',
      },
      feedbackSection: `**Structure and content:**
Below "Your next step", add a short part on the structure and content of the text: one thing that works and one concrete suggestion, each in a single sentence.`,
    },
  },
  français: {
    render:
      "Affichez la page sous forme d'aperçu interactif (canvas, artefact ou équivalent). Si vous ne pouvez pas afficher d'aperçu, donnez à la place le fichier HTML complet dans un seul bloc de code.",
    criteriaNote:
      "Je joindrai également les critères d'évaluation ou un corrigé sous forme de [CRITERIA_SOURCE_TYPE]. Basez votre feedback sur la structure et le contenu principalement sur ces critères.",
    teacher: {
      opening:
        'Créez une page HTML unique et autonome (HTML, CSS et JavaScript dans un seul fichier) qui visualise les erreurs de langue dans le texte que je fournirai sous forme de [SOURCE_TYPE].',
      page: `**Formatage visuel :**
- Visualisez les suppressions en rouge avec texte barré
- Visualisez les insertions, modifications ou corrections en texte vert
- Catégorisez chaque erreur par type : orthographe (ORTH), grammaire (GR), vocabulaire (VOC), ou ponctuation (P) - ajoutez l'abréviation en exposant après chaque correction

**Structure de la page :**
1. Section d'en-tête avec :
   - Champ modifiable pour le nom de l'élève
   - Champ de date (pré-rempli avec la date du jour)
   - Affichage du niveau CECR : [CEFR]

2. Légende expliquant :
   - Rouge barré = suppression
   - Texte vert = correction/insertion
   - Abréviations des types d'erreurs (ORTH, GR, VOC, P)

3. Zone de contenu principal avec le texte corrigé

4. Section récapitulative en bas avec :
   - Nombre total d'erreurs
   - Répartition par type d'erreur (orthographe, grammaire, vocabulaire, ponctuation)

**Éléments interactifs :**
- Un bouton « Exporter en PDF » utilisant la bibliothèque html2pdf.js pour exporter le document ; si aucune bibliothèque externe ne peut être chargée dans votre environnement, le bouton ouvre à la place la boîte de dialogue d'impression du navigateur
- Un bouton de basculement pour passer de la vue « corrections intégrées » à la vue « côte à côte » (original | corrigé)

**Exigences CSS pour l'export PDF A4 :**
- Dimensions de page : 210mm × 297mm (format A4)
- Marges : 20mm sur tous les côtés
- Utiliser les propriétés CSS de saut de page (page-break-before, page-break-after, page-break-inside: avoid) pour une pagination correcte
- Assurer que le contenu s'écoule correctement sur plusieurs pages si nécessaire
- Masquer les boutons interactifs lors de l'export PDF
- Typographie propre et lisible avec des tailles de police appropriées pour l'impression (corps : 12pt, titres : 14-18pt)
- Définir un conteneur max-width qui s'adapte à la zone imprimable A4`,
      strictnessHeading: '**Indulgence de correction :**',
      strictness: {
        a: "L'auteur est au niveau [CEFR] du CECR : corrigez uniquement les erreurs majeures qui affectent la compréhension.",
        b: "L'auteur est au niveau [CEFR] du CECR : corrigez les erreurs qui affectent la compréhension ainsi que la précision grammaticale et la pertinence du vocabulaire.",
        c: "L'auteur est au niveau [CEFR] du CECR : corrigez toutes les erreurs et ajoutez des suggestions stylistiques et des remarques sur les nuances de la langue.",
      },
      feedbackSection: `**Feedback écrit sur la structure et le contenu :**
Ajoutez une section de feedback séparée sous la section récapitulative, avec un retour écrit sur la structure et le contenu du texte (indépendamment des corrections linguistiques) :
- Structure : commentez l'organisation du texte, la division en paragraphes, la cohérence et l'utilisation des connecteurs
- Contenu : commentez le respect de la consigne, la pertinence et le développement des idées
- Nommez d'abord des points forts concrets, puis donnez des suggestions d'amélioration précises
- Rédigez le feedback en français, adressez-vous directement à l'élève et formulez-le de manière qu'un apprenant de niveau [CEFR] puisse le comprendre facilement[SIMPLE_NOTE]`,
      simpleNote: ' – utilisez un langage très simple',
    },
    learner: {
      page: `Créez une page HTML unique et autonome (HTML, CSS et JavaScript dans un seul fichier) qui aide un apprenant de français de niveau [CEFR] du CECR à améliorer un texte qu'il a écrit. Je fournirai le texte sous forme de [SOURCE_TYPE].
[RENDER]
L'apprenant travaille seul avec cette page. Elle ne doit pas le submerger : montrez peu de choses et rendez chaque élément facile à saisir.

**Ce qu'il faut signaler :**
- Repérez d'abord toutes les erreurs de langue, puis ne retenez que les [COUNT] points les plus importants pour cet apprenant. Tout le reste n'est ni marqué ni mentionné.
- Les erreurs de même nature (par exemple la même terminaison verbale à trois endroits) forment un seul point : surlignez chaque occurrence, expliquez-la une seule fois.
- [PRIORITY]
- Ne touchez ni au style ni au contenu, et laissez les phrases correctes telles quelles.

**Comment présenter chaque point :**
- Affichez le texte de l'apprenant sans le modifier et surlignez les passages retenus, chacun avec le numéro de son point.
- Sous le texte, dressez la liste des points dans l'ordre de leur première apparition. Donnez pour chacun un court indice qui aide l'apprenant à trouver lui-même la correction : de quel type d'erreur il s'agit et ce qu'il faut vérifier, pas la solution.
- [SOLUTION]

**Structure de la page :**
1. Un titre court et une phrase qui dit à l'apprenant quoi faire sur cette page
2. « Ce qui fonctionne déjà bien » : deux points forts concrets du texte, une phrase chacun
3. Le texte de l'apprenant avec les passages surlignés et numérotés
4. La liste des points avec leurs indices
5. « Ta prochaine étape » : un seul conseil d'entraînement pour le type d'erreur le plus important
N'ajoutez ni nombre d'erreurs, ni statistiques, ni note, ni légende, ni abréviations de types d'erreurs.

**Langue et ton :**
- [LANGUAGE]
- Restez encourageant et factuel, sans reproches.

**Mise en page :**
- Sobre et aérée : une seule couleur d'accent pour les passages surlignés, des caractères grands et lisibles, beaucoup d'espace
- Facile à utiliser sur un téléphone ou une tablette`,
      priority: {
        a: "Au niveau [CEFR], donnez la priorité aux erreurs qui rendent le texte difficile à comprendre et aux formes de base que l'apprenant devrait déjà maîtriser ; laissez de côté tout ce qui dépasse ce niveau.",
        b: 'Au niveau [CEFR], donnez la priorité aux erreurs qui gênent la compréhension, puis aux erreurs récurrentes de grammaire et de vocabulaire ; laissez de côté les finesses de style.',
        c: 'Au niveau [CEFR], donnez la priorité aux erreurs récurrentes et aux choix de mots, de registre et de construction qui empêchent le plus le texte de paraître naturel.',
      },
      solution: {
        reveal:
          "Chaque point a un bouton « Voir la solution ». Ce n'est qu'après un appui que la page affiche la forme corrigée et une phrase d'explication.",
        direct:
          "Juste sous chaque indice, affichez la forme corrigée et une phrase d'explication.",
      },
      language: {
        a: "Rédigez tous les textes de la page en français, en tutoyant l'apprenant, avec des phrases très courtes et simples qu'un apprenant de niveau [CEFR] comprend.",
        b: "Rédigez tous les textes de la page en français, en tutoyant l'apprenant, dans une langue claire et simple de niveau [CEFR].",
        c: "Rédigez tous les textes de la page en français, en tutoyant l'apprenant.",
        german:
          "Rédigez les indices, les explications et tous les autres textes de la page, y compris les titres cités plus haut, en allemand, en tutoyant l'apprenant (« du ») ; les formes corrigées et les exemples restent en français.",
      },
      feedbackSection: `**Structure et contenu :**
Sous « Ta prochaine étape », ajoutez une courte partie sur la structure et le contenu du texte : une chose qui fonctionne et une suggestion concrète, chacune en une seule phrase.`,
    },
  },
  español: {
    render:
      'Muestra la página como vista previa interactiva (canvas, artefacto o similar). Si no puedes mostrar una vista previa, entrega en su lugar el archivo HTML completo en un único bloque de código.',
    criteriaNote:
      'También adjuntaré los criterios de evaluación o una solución modelo como [CRITERIA_SOURCE_TYPE]. Basa tu feedback sobre estructura y contenido principalmente en estos criterios.',
    teacher: {
      opening:
        'Crea una única página HTML autónoma (HTML, CSS y JavaScript en un solo archivo) que visualice los errores de lengua en el texto que proporcionaré como [SOURCE_TYPE].',
      page: `**Formato visual:**
- Visualiza las eliminaciones con texto rojo y tachado
- Visualiza las inserciones, ediciones o correcciones con texto verde
- Categoriza cada error por tipo: ortografía (ORT), gramática (GR), vocabulario (VOC), o puntuación (P) - añade la abreviatura en superíndice después de cada corrección

**Estructura de la página:**
1. Sección de encabezado con:
   - Campo editable para el nombre del estudiante
   - Campo de fecha (pre-rellenado con la fecha de hoy)
   - Mostrar el nivel MCER: [CEFR]

2. Leyenda explicando:
   - Rojo tachado = eliminación
   - Texto verde = corrección/inserción
   - Abreviaturas de tipos de error (ORT, GR, VOC, P)

3. Área de contenido principal con el texto corregido

4. Sección de resumen al final con:
   - Recuento total de errores
   - Desglose por tipo de error (ortografía, gramática, vocabulario, puntuación)

**Elementos interactivos:**
- Un botón "Exportar como PDF" que utiliza la biblioteca html2pdf.js para exportar el documento; si en tu entorno no se pueden cargar bibliotecas externas, el botón abre en su lugar el cuadro de diálogo de impresión del navegador
- Un botón de alternancia para cambiar entre vista de "correcciones en línea" y vista "lado a lado" (original | corregido)

**Requisitos de CSS para exportación PDF A4:**
- Dimensiones de página: 210mm × 297mm (formato A4)
- Márgenes: 20mm en todos los lados
- Usar propiedades CSS de salto de página (page-break-before, page-break-after, page-break-inside: avoid) para una paginación correcta
- Asegurar que el contenido fluya correctamente en múltiples páginas si es necesario
- Ocultar botones interactivos durante la exportación PDF
- Tipografía limpia y legible con tamaños de fuente apropiados para impresión (cuerpo: 12pt, títulos: 14-18pt)
- Establecer un contenedor max-width que se ajuste al área imprimible A4`,
      strictnessHeading: '**Indulgencia en la corrección:**',
      strictness: {
        a: 'El autor tiene un nivel [CEFR] del MCER: corrige solo los errores importantes que afecten a la comprensión.',
        b: 'El autor tiene un nivel [CEFR] del MCER: corrige los errores que afecten a la comprensión, así como la precisión gramatical y la adecuación del vocabulario.',
        c: 'El autor tiene un nivel [CEFR] del MCER: corrige todos los errores e incluye sugerencias estilísticas y matices de uso de la lengua.',
      },
      feedbackSection: `**Feedback escrito sobre estructura y contenido:**
Añade una sección de feedback separada debajo de la sección de resumen, con comentarios escritos sobre la estructura y el contenido del texto (independientemente de las correcciones lingüísticas):
- Estructura: comenta la organización del texto, la división en párrafos, la coherencia y el uso de conectores
- Contenido: comenta el cumplimiento de la tarea, la relevancia y el desarrollo de las ideas
- Nombra primero puntos fuertes concretos y después da sugerencias de mejora específicas
- Escribe el feedback en español, dirígete directamente al estudiante y formúlalo de manera que un estudiante de nivel [CEFR] pueda entenderlo fácilmente[SIMPLE_NOTE]`,
      simpleNote: ' – usa un lenguaje muy sencillo',
    },
    learner: {
      page: `Crea una única página HTML autónoma (HTML, CSS y JavaScript en un solo archivo) que ayude a un estudiante de español de nivel [CEFR] del MCER a mejorar un texto que ha escrito. Proporcionaré el texto como [SOURCE_TYPE].
[RENDER]
El estudiante trabaja solo con esta página. No debe abrumarlo: muestra poco y haz que cada elemento se entienda con facilidad.

**Qué señalar:**
- Primero localiza todos los errores de lengua y después quédate solo con los [COUNT] puntos más importantes para este estudiante. Todo lo demás no se marca ni se menciona.
- Los errores del mismo tipo (por ejemplo, la misma terminación verbal en tres lugares) son un solo punto: resalta cada aparición y explícalo una sola vez.
- [PRIORITY]
- No toques el estilo ni el contenido y deja las frases correctas como están.

**Cómo mostrar cada punto:**
- Muestra el texto del estudiante sin cambios y resalta los pasajes seleccionados, cada uno con el número de su punto.
- Debajo del texto, enumera los puntos en el orden en que aparecen por primera vez. Da para cada uno una pista breve que ayude al estudiante a encontrar la corrección por sí mismo: qué tipo de error es y qué debe comprobar, no la solución.
- [SOLUTION]

**Estructura de la página:**
1. Un título breve y una frase que le diga al estudiante qué hacer en esta página
2. «Lo que ya te sale bien»: dos puntos fuertes concretos del texto, una frase cada uno
3. El texto del estudiante con los pasajes resaltados y numerados
4. La lista de puntos con sus pistas
5. «Tu siguiente paso»: un único consejo de práctica para el tipo de error más importante
No añadas recuento de errores, estadísticas, notas, leyenda ni abreviaturas de tipos de error.

**Lengua y tono:**
- [LANGUAGE]
- Mantén un tono alentador y objetivo, sin reproches.

**Diseño:**
- Sereno y despejado: un solo color de acento para los pasajes resaltados, letra grande y legible, mucho espacio en blanco
- Fácil de usar en un móvil o una tableta`,
      priority: {
        a: 'En el nivel [CEFR], da prioridad a los errores que dificultan la comprensión del texto y a las formas básicas que el estudiante ya debería dominar; deja de lado todo lo que supere este nivel.',
        b: 'En el nivel [CEFR], da prioridad a los errores que dificultan la comprensión y, después, a los errores recurrentes de gramática y vocabulario; deja de lado los matices de estilo.',
        c: 'En el nivel [CEFR], da prioridad a los errores recurrentes y a las elecciones de palabras, registro y construcción que más impiden que el texto suene natural.',
      },
      solution: {
        reveal:
          'Cada punto tiene un botón «Ver solución». Solo después de pulsarlo, la página muestra la forma corregida y una frase de explicación.',
        direct:
          'Justo debajo de cada pista, muestra la forma corregida y una frase de explicación.',
      },
      language: {
        a: 'Escribe todos los textos de la página en español, tuteando al estudiante, con frases muy cortas y sencillas que un estudiante de nivel [CEFR] entienda.',
        b: 'Escribe todos los textos de la página en español, tuteando al estudiante, en un lenguaje claro y sencillo de nivel [CEFR].',
        c: 'Escribe todos los textos de la página en español, tuteando al estudiante.',
        german:
          'Escribe las pistas, las explicaciones y todos los demás textos de la página, incluidos los títulos citados arriba, en alemán, tuteando al estudiante («du»); las formas corregidas y los ejemplos se quedan en español.',
      },
      feedbackSection: `**Estructura y contenido:**
Debajo de «Tu siguiente paso», añade una parte breve sobre la estructura y el contenido del texto: algo que funciona y una sugerencia concreta, cada cosa en una sola frase.`,
    },
  },
  italiano: {
    render:
      "Mostra la pagina come anteprima interattiva (canvas, artefatto o simile). Se non puoi mostrare un'anteprima, fornisci invece il file HTML completo in un unico blocco di codice.",
    criteriaNote:
      'Allegherò anche i criteri di valutazione o una soluzione modello come [CRITERIA_SOURCE_TYPE]. Basa il tuo feedback su struttura e contenuto principalmente su questi criteri.',
    teacher: {
      opening:
        "Crea un'unica pagina HTML autonoma (HTML, CSS e JavaScript in un solo file) che visualizzi gli errori linguistici nel testo che fornirò come [SOURCE_TYPE].",
      page: `**Formattazione visiva:**
- Visualizza le eliminazioni con testo rosso e barrato
- Visualizza le inserzioni, modifiche o correzioni con testo verde
- Categorizza ogni errore per tipo: ortografia (ORT), grammatica (GR), vocabolario (VOC), o punteggiatura (P) - aggiungi l'abbreviazione in apice dopo ogni correzione

**Struttura della pagina:**
1. Sezione intestazione con:
   - Campo modificabile per il nome dello studente
   - Campo data (precompilato con la data odierna)
   - Visualizzazione del livello QCER: [CEFR]

2. Legenda che spiega:
   - Rosso barrato = eliminazione
   - Testo verde = correzione/inserzione
   - Abbreviazioni dei tipi di errore (ORT, GR, VOC, P)

3. Area contenuto principale con il testo corretto

4. Sezione riepilogativa in fondo con:
   - Conteggio totale degli errori
   - Suddivisione per tipo di errore (ortografia, grammatica, vocabolario, punteggiatura)

**Elementi interattivi:**
- Un pulsante "Esporta come PDF" che utilizza la libreria html2pdf.js per esportare il documento; se nel tuo ambiente non è possibile caricare librerie esterne, il pulsante apre invece la finestra di stampa del browser
- Un pulsante di alternanza per passare dalla vista "correzioni in linea" alla vista "affiancata" (originale | corretto)

**Requisiti CSS per esportazione PDF A4:**
- Dimensioni pagina: 210mm × 297mm (formato A4)
- Margini: 20mm su tutti i lati
- Utilizzare le proprietà CSS di interruzione pagina (page-break-before, page-break-after, page-break-inside: avoid) per una corretta paginazione
- Assicurare che il contenuto scorra correttamente su più pagine se necessario
- Nascondere i pulsanti interattivi durante l'esportazione PDF
- Tipografia pulita e leggibile con dimensioni dei caratteri appropriate per la stampa (corpo: 12pt, titoli: 14-18pt)
- Impostare un contenitore max-width che si adatti all'area stampabile A4`,
      strictnessHeading: '**Indulgenza nella correzione:**',
      strictness: {
        a: "L'autore è al livello [CEFR] del QCER: correggi solo gli errori importanti che compromettono la comprensione.",
        b: "L'autore è al livello [CEFR] del QCER: correggi gli errori che compromettono la comprensione, la precisione grammaticale e l'appropriatezza del lessico.",
        c: "L'autore è al livello [CEFR] del QCER: correggi tutti gli errori e aggiungi suggerimenti stilistici e osservazioni sulle sfumature della lingua.",
      },
      feedbackSection: `**Feedback scritto su struttura e contenuto:**
Aggiungi una sezione di feedback separata sotto la sezione riepilogativa, con un commento scritto sulla struttura e sul contenuto del testo (indipendentemente dalle correzioni linguistiche):
- Struttura: commenta l'organizzazione del testo, la divisione in paragrafi, la coerenza e l'uso dei connettivi
- Contenuto: commenta il rispetto della consegna, la pertinenza e lo sviluppo delle idee
- Indica prima i punti di forza concreti, poi dai suggerimenti di miglioramento specifici
- Scrivi il feedback in italiano, rivolgiti direttamente allo studente e formulalo in modo che uno studente di livello [CEFR] possa capirlo facilmente[SIMPLE_NOTE]`,
      simpleNote: ' – usa un linguaggio molto semplice',
    },
    learner: {
      page: `Crea un'unica pagina HTML autonoma (HTML, CSS e JavaScript in un solo file) che aiuti uno studente di italiano di livello [CEFR] del QCER a migliorare un testo che ha scritto. Fornirò il testo come [SOURCE_TYPE].
[RENDER]
Lo studente lavora da solo con questa pagina. Non deve sentirsi sopraffatto: mostra poco e rendi ogni elemento facile da capire.

**Che cosa segnalare:**
- Per prima cosa individua tutti gli errori di lingua, poi tieni soltanto i [COUNT] punti più importanti per questo studente. Tutto il resto non va né evidenziato né menzionato.
- Gli errori dello stesso tipo (per esempio la stessa desinenza verbale in tre punti) sono un solo punto: evidenzia ogni occorrenza, spiegalo una volta sola.
- [PRIORITY]
- Non toccare lo stile né il contenuto e lascia le frasi corrette così come sono.

**Come mostrare ogni punto:**
- Mostra il testo dello studente senza modifiche ed evidenzia i passaggi scelti, ciascuno con il numero del suo punto.
- Sotto il testo, elenca i punti nell'ordine in cui compaiono per la prima volta. Per ciascuno dai un breve suggerimento che aiuti lo studente a trovare da solo la correzione: di che tipo di errore si tratta e che cosa controllare, non la soluzione.
- [SOLUTION]

**Struttura della pagina:**
1. Un titolo breve e una frase che dica allo studente che cosa fare in questa pagina
2. «Che cosa ti riesce già bene»: due punti di forza concreti del testo, una frase ciascuno
3. Il testo dello studente con i passaggi evidenziati e numerati
4. L'elenco dei punti con i relativi suggerimenti
5. «Il tuo prossimo passo»: un solo consiglio di esercizio per il tipo di errore più importante
Non aggiungere conteggi degli errori, statistiche, voti, legenda o abbreviazioni dei tipi di errore.

**Lingua e tono:**
- [LANGUAGE]
- Mantieni un tono incoraggiante e oggettivo, senza rimproveri.

**Aspetto:**
- Sobrio e ordinato: un solo colore d'accento per i passaggi evidenziati, caratteri grandi e leggibili, molto spazio bianco
- Facile da usare su telefono o tablet`,
      priority: {
        a: 'Al livello [CEFR], dai la priorità agli errori che rendono il testo difficile da capire e alle forme di base che lo studente dovrebbe già conoscere; tralascia tutto ciò che va oltre questo livello.',
        b: 'Al livello [CEFR], dai la priorità agli errori che ostacolano la comprensione e poi agli errori ricorrenti di grammatica e di lessico; tralascia le finezze di stile.',
        c: 'Al livello [CEFR], dai la priorità agli errori ricorrenti e alle scelte di parole, registro e costruzione che più impediscono al testo di suonare naturale.',
      },
      solution: {
        reveal:
          'Ogni punto ha un pulsante «Mostra la soluzione». Solo dopo un tocco la pagina mostra la forma corretta e una frase di spiegazione.',
        direct:
          'Subito sotto ogni suggerimento, mostra la forma corretta e una frase di spiegazione.',
      },
      language: {
        a: 'Scrivi tutti i testi della pagina in italiano, dando del tu allo studente, con frasi molto brevi e semplici che uno studente di livello [CEFR] capisce.',
        b: 'Scrivi tutti i testi della pagina in italiano, dando del tu allo studente, in una lingua chiara e semplice di livello [CEFR].',
        c: 'Scrivi tutti i testi della pagina in italiano, dando del tu allo studente.',
        german:
          'Scrivi i suggerimenti, le spiegazioni e tutti gli altri testi della pagina, compresi i titoli citati sopra, in tedesco, dando del tu allo studente («du»); le forme corrette e gli esempi restano in italiano.',
      },
      feedbackSection: `**Struttura e contenuto:**
Sotto «Il tuo prossimo passo», aggiungi una breve parte sulla struttura e sul contenuto del testo: una cosa che funziona e un suggerimento concreto, ciascuno in una sola frase.`,
    },
  },
};

/**
 * Builds the correction prompt: the full visualisation for the teacher or a
 * reduced page for learners. Level-dependent rules are resolved here, so the
 * prompt states only what applies to the chosen level.
 */
export function buildKorrekturPrompt(config: KorrekturPromptConfig): string {
  const template = korrekturPromptTemplates[config.targetLanguage];
  if (!template) {
    throw new Error(`No template found for language: ${config.targetLanguage}`);
  }

  const cefr = config.cefr;
  const band = cefrBand(cefr);
  const sourceType =
    korrekturSourceTypeTranslations[config.targetLanguage][config.sourceType];
  const parts: string[] = [];

  if (config.audience === 'learner') {
    const learner = template.learner;
    parts.push(
      fill(learner.page, {
        CEFR: cefr,
        SOURCE_TYPE: sourceType,
        RENDER: template.render,
        COUNT: String(config.focusPoints ?? KORREKTUR_FOCUS_LIMITS.default),
        PRIORITY: fill(learner.priority[band], { CEFR: cefr }),
        SOLUTION:
          config.revealOnTap === false
            ? learner.solution.direct
            : learner.solution.reveal,
        LANGUAGE: fill(
          learner.language[config.hintLanguage === 'german' ? 'german' : band],
          { CEFR: cefr }
        ),
      })
    );
    if (config.includeFeedback) {
      parts.push('', learner.feedbackSection);
    }
  } else {
    const teacher = template.teacher;
    parts.push(
      fill(teacher.opening, { SOURCE_TYPE: sourceType }),
      template.render,
      '',
      fill(teacher.page, { CEFR: cefr }),
      '',
      teacher.strictnessHeading,
      fill(teacher.strictness[band], { CEFR: cefr })
    );
    if (config.includeFeedback) {
      parts.push(
        '',
        fill(teacher.feedbackSection, {
          CEFR: cefr,
          SIMPLE_NOTE: band === 'a' ? teacher.simpleNote : '',
        })
      );
    }
  }

  if (config.includeFeedback && config.criteriaSourceType) {
    parts.push(
      '',
      fill(template.criteriaNote, {
        CRITERIA_SOURCE_TYPE:
          korrekturCriteriaSourceTypeTranslations[config.targetLanguage][
            config.criteriaSourceType
          ],
      })
    );
  }

  return parts.join('\n');
}
