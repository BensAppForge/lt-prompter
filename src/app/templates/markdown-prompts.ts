import { Attachment, MARKDOWN_TARGETS, MarkdownConfig, MarkdownEditor } from '../models/markdown.model';
import { MaterialLanguage } from '../models/preferences.model';
import { fill } from './template-utils';

interface MarkdownInstructions {
  role: string;
  level: string;
  topic: string;
  mapTitle: string;
  focus: string;
  list: string;
  attachments: Record<Attachment, string>;
  source: string;
  count: string;
  check: string;
  delivery: string;
}

const instructions: Record<MaterialLanguage, MarkdownInstructions> = {
  Deutsch: {
    role: 'Du bist Lehrkraft. Erstelle auf Deutsch Material für meine Klasse.',
    level: 'Passe Wortwahl und Komplexität an das Niveau [CEFR] (GER) an.',
    topic: 'Thema',
    mapTitle: 'Das zentrale Thema ist die erste Zeile der Markdown-Datei. Übernimm sie exakt so',
    focus: 'Lerngruppe und Schwerpunkt',
    list: 'Verwende jeden der folgenden [COUNT] Einträge genau einmal in meiner Schreibweise. Ersetze oder ergänze keinen Eintrag.',
    attachments: { text: 'den eingefügten Text', pdf: 'die angehängte PDF-Datei', docx: 'das angehängte Word-Dokument', image: 'das angehängte Bild' },
    source: 'Nutze ausschließlich [SOURCE] als inhaltliche Grundlage. Fehlt die Quelle, ist sie unleserlich oder reicht sie nicht aus, frage nach und warte.',
    count: 'Genau [COUNT] Einträge insgesamt.',
    check: 'Prüfe vor der Ausgabe intern Inhalt, Anzahl und Format. Bei unvereinbaren Vorgaben frage nach, bevor du Einträge änderst oder auslässt.',
    delivery: 'Erstelle eine herunterladbare UTF-8-Datei „[FILE]“. Die Datei enthält ausschließlich die Importzeilen, ohne Codeblockmarkierungen oder Kommentare. Falls du keine Datei erstellen kannst, gib nur den vollständigen Dateiinhalt in einem einzigen kopierbaren Codeblock aus.',
  },
  English: {
    role: 'You are a teacher. Prepare material in English for my class.',
    level: 'Adapt vocabulary and complexity to CEFR level [CEFR].',
    topic: 'Topic',
    mapTitle: 'Use this exact first line of the Markdown file for the central topic',
    focus: 'Learners and focus',
    list: 'Use each of the following [COUNT] entries exactly once with my spelling. Do not substitute or add entries.',
    attachments: { text: 'the pasted text', pdf: 'the attached PDF', docx: 'the attached Word document', image: 'the attached image' },
    source: 'Base the content exclusively on [SOURCE]. If it is missing, illegible or insufficient, ask me for it and wait.',
    count: 'Exactly [COUNT] entries in total.',
    check: 'Privately check content, count and format before delivery. If constraints conflict, ask before changing or dropping entries.',
    delivery: 'Create a downloadable UTF-8 file named “[FILE]”. Include only import lines in the file, without code fences or commentary. If file creation is unavailable, return only the complete file contents in a single copyable code block.',
  },
  italiano: {
    role: 'Sei un insegnante. Prepara in italiano materiale per la mia classe.',
    level: 'Adatta il lessico e la complessità al livello [CEFR] del QCER.',
    topic: 'Tema',
    mapTitle: 'Il tema centrale va nella prima riga del file Markdown. Scrivi esattamente',
    focus: 'Classe e obiettivo',
    list: 'Usa ciascuna delle seguenti [COUNT] voci una sola volta, rispettandone la grafia. Non sostituire né aggiungere voci.',
    attachments: { text: 'il testo incollato', pdf: 'il PDF allegato', docx: 'il documento Word allegato', image: 'l’immagine allegata' },
    source: 'Usa esclusivamente [SOURCE] come fonte dei contenuti. Se la fonte manca, è illeggibile o insufficiente, chiedi chiarimenti e attendi.',
    count: 'Esattamente [COUNT] voci in totale.',
    check: 'Verifica internamente contenuti, numero di voci e formato. Se le richieste sono incompatibili, chiedi chiarimenti prima di modificare o omettere voci.',
    delivery: 'Crea un file UTF-8 scaricabile chiamato “[FILE]”. Il file deve contenere solo le righe da importare, senza delimitatori di blocchi di codice né commenti. Se non puoi creare file, restituisci soltanto il contenuto completo in un unico blocco di codice copiabile.',
  },
  français: {
    role: 'Tu es enseignant. Prépare en français un support pour ma classe.',
    level: 'Adapte le lexique et la complexité au niveau [CEFR] du CECR.',
    topic: 'Thème',
    mapTitle: 'Le sujet central figure sur la première ligne du fichier Markdown. Recopie exactement cette ligne',
    focus: 'Classe et objectif',
    list: 'Utilise chacune des [COUNT] entrées suivantes une seule fois en conservant mon orthographe. Ne remplace et n’ajoute aucune entrée.',
    attachments: { text: 'le texte collé', pdf: 'le PDF joint', docx: 'le document Word joint', image: 'l’image jointe' },
    source: 'Utilise exclusivement [SOURCE] comme source du contenu. Si la source manque, est illisible ou insuffisante, demande des précisions et attends.',
    count: 'Exactement [COUNT] entrées au total.',
    check: 'Vérifie en interne le contenu, le nombre d’entrées et le format. Si les consignes sont incompatibles, demande des précisions avant de modifier ou d’omettre des entrées.',
    delivery: 'Crée un fichier UTF-8 téléchargeable nommé « [FILE] ». Inclus uniquement les lignes à importer, sans délimiteurs de bloc de code ni commentaires. Si tu ne peux pas créer de fichier, fournis uniquement son contenu intégral dans un seul bloc de code à copier.',
  },
  español: {
    role: 'Eres docente. Prepara en español material para mi clase.',
    level: 'Adapta el vocabulario y la complejidad al nivel [CEFR] del MCER.',
    topic: 'Tema',
    mapTitle: 'El tema central va en la primera línea del archivo Markdown. Escribe exactamente',
    focus: 'Grupo y objetivo',
    list: 'Usa cada una de las siguientes [COUNT] entradas una sola vez con la grafía original. No sustituyas ni añadas entradas.',
    attachments: { text: 'el texto pegado', pdf: 'el PDF adjunto', docx: 'el documento de Word adjunto', image: 'la imagen adjunta' },
    source: 'Usa exclusivamente [SOURCE] como fuente del contenido. Si falta, es ilegible o insuficiente, pide aclaraciones y espera.',
    count: 'Exactamente [COUNT] entradas en total.',
    check: 'Comprueba internamente el contenido, la cantidad y el formato. Si las instrucciones son incompatibles, pregunta antes de modificar u omitir entradas.',
    delivery: 'Crea un archivo UTF-8 descargable llamado «[FILE]». Incluye solo las líneas que se van a importar, sin delimitadores de bloques de código ni comentarios. Si no puedes crear archivos, devuelve únicamente el contenido completo en un solo bloque de código que se pueda copiar.',
  },
};

export function markdownPrompt(
  editor: MarkdownEditor, config: MarkdownConfig, task: string, rules: string[]
): string {
  const { targetLanguage, source, cefr, focus } = config;
  const { file } = MARKDOWN_TARGETS[editor];
  const copy = instructions[targetLanguage];
  const parts = [copy.role, task];
  if (cefr) parts.push(fill(copy.level, { CEFR: cefr }));
  if (focus?.trim()) parts.push(copy.focus + ': ' + focus.trim());
  if (source.kind === 'list') {
    parts.push('', fill(copy.list, { COUNT: String(source.entries.length) }),
      ...source.entries.map(entry => '- ' + entry));
  } else {
    if (source.kind === 'topic') {
      const topic = source.topic.trim();
      parts.push('', editor === 'mindmap'
        ? copy.mapTitle + ':\n# ' + topic
        : copy.topic + ': ' + topic);
    } else {
      parts.push('', fill(copy.source, { SOURCE: copy.attachments[source.kind] }));
    }
    if (source.count) parts.push(fill(copy.count, { COUNT: String(source.count) }));
  }
  return [...parts, '', ...rules, copy.check, '', fill(copy.delivery, { FILE: file })].join('\n');
}
