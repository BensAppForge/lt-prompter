import { PuzzlePromptConfig } from '../models/markdown.model';
import { MaterialLanguage } from '../models/preferences.model';
import { markdownPrompt } from './markdown-prompts';

interface PuzzleInstructions {
  crossword: string;
  wordsearch: string;
  definition: string;
  german: string;
  none: string;
  pairs: string;
  format: string;
}

const instructions: Record<MaterialLanguage, PuzzleInstructions> = {
  Deutsch: {
    crossword: 'Bereite eine Wortliste für ein Kreuzworträtsel vor. Wähle bei freier Auswahl Wörter mit gemeinsamen Buchstaben für gute Kreuzungen.',
    wordsearch: 'Bereite eine Wortliste für ein Wortsuchrätsel vor. Vermeide bei freier Auswahl Wörter, die vollständig in anderen Suchwörtern vorkommen.',
    definition: 'Schreibe pro Wort einen kurzen, eindeutigen Hinweis auf Deutsch. Verrate weder das Lösungswort noch seinen Wortstamm.',
    german: '',
    none: 'Nur ein Suchwort pro Zeile, ohne Hinweise oder Trennzeichen.',
    pairs: 'Jede Zeile enthält genau ein Paar im Format „Lösungswort,Hinweis“. Genau ein Komma trennt die beiden Felder. Verwende innerhalb der Felder keine Kommas, Anführungszeichen, Semikolons oder Tabulatoren.',
    format: 'Erhalte Akzente und Umlaute. Prüfe, dass die Lösungen auch ohne Leerzeichen und Satzzeichen eindeutig und verschieden sind. Die .md-Datei besteht aus reinen Textzeilen ohne Überschrift, Aufzählungszeichen, Nummern, Tabelle oder Rätselgitter.',
  },
  English: {
    crossword: 'Prepare a word list for a crossword. When selecting words, favour shared letters for intersections.',
    wordsearch: 'Prepare a word list for a word search. When selecting words, avoid words contained entirely in other answers.',
    definition: 'Write one short unambiguous English clue per answer. Do not reveal the answer or its word stem.',
    german: 'Use a precise German translation as the clue for each answer. Never include the answer in its clue.',
    none: 'One search word per line only, without clues or separators.',
    pairs: 'Use exactly one pair per line in the form “Answer,Clue”. Separate the fields with exactly one comma. No commas, quotation marks, semicolons or tabs inside either field.',
    format: 'Preserve accents. Verify that answers are distinct and unambiguous even without spaces and punctuation. The .md file contains plain text lines only, without a header, bullets, numbering, table or puzzle grid.',
  },
  italiano: {
    crossword: 'Prepara un elenco di parole per un cruciverba. Se scegli tu le parole, privilegia quelle con lettere in comune per gli incroci.',
    wordsearch: 'Prepara un elenco di parole per un crucipuzzle. Se scegli tu le parole, evita quelle interamente contenute in altre soluzioni.',
    definition: 'Scrivi per ogni parola una definizione breve e univoca in italiano. Non svelare la soluzione né la sua radice.',
    german: 'Usa come indizio una traduzione precisa in tedesco per ogni parola. Non includere la soluzione nell’indizio.',
    none: 'Una sola parola da cercare per riga, senza indizi né separatori.',
    pairs: 'Una sola coppia per riga nel formato “Soluzione,Indizio”. Separa i campi con una sola virgola. Evita virgole, virgolette, punti e virgola e tabulazioni nei campi.',
    format: 'Conserva gli accenti. Verifica che le soluzioni siano distinte e univoche anche senza spazi e punteggiatura. Il file .md contiene solo righe di testo semplice, senza intestazioni, elenchi puntati, numerazione, tabelle o griglie.',
  },
  français: {
    crossword: 'Prépare une liste pour une grille de mots croisés. Si tu choisis les mots, privilégie ceux qui ont des lettres communes pour les croisements.',
    wordsearch: 'Prépare une liste de mots mêlés. Si tu choisis les mots, évite ceux qui sont entièrement contenus dans d’autres réponses.',
    definition: 'Rédige un indice court et univoque en français par mot. Ne révèle ni la réponse ni son radical.',
    german: 'Utilise une traduction allemande précise comme indice pour chaque mot. Ne donne jamais la réponse dans l’indice.',
    none: 'Un seul mot à chercher par ligne, sans indice ni séparateur.',
    pairs: 'Une seule paire par ligne au format « Réponse,Indice ». Sépare les deux champs par une seule virgule. Évite les virgules, guillemets, points-virgules et tabulations dans les champs.',
    format: 'Conserve les accents. Vérifie que les réponses restent distinctes et univoques sans espaces ni ponctuation. Le fichier .md doit contenir uniquement des lignes de texte brut, sans en-tête, puces, numérotation, tableau ou grille.',
  },
  español: {
    crossword: 'Prepara una lista de palabras para un crucigrama. Si eliges las palabras, prioriza las que compartan letras para los cruces.',
    wordsearch: 'Prepara una lista para una sopa de letras. Si eliges las palabras, evita las que estén contenidas por completo en otras respuestas.',
    definition: 'Escribe una pista breve e inequívoca en español por palabra. No reveles la respuesta ni su raíz.',
    german: 'Usa una traducción precisa al alemán como pista para cada palabra. No incluyas la respuesta en la pista.',
    none: 'Una sola palabra por línea, sin pistas ni separadores.',
    pairs: 'Un solo par por línea con el formato «Respuesta,Pista». Separa los campos con una sola coma. Evita comas, comillas, puntos y coma y tabulaciones dentro de los campos.',
    format: 'Conserva las tildes y la ñ. Comprueba que las respuestas sigan siendo distintas e inequívocas sin espacios ni puntuación. El archivo .md contiene solo líneas de texto plano, sin encabezado, viñetas, numeración, tablas ni cuadrícula.',
  },
};

export function buildPuzzlePrompt(config: PuzzlePromptConfig): string {
  const copy = instructions[config.targetLanguage];
  const wordsOnly = config.puzzleType === 'wordsearch' && config.clues === 'none';
  const clue = config.clues === 'german' && copy.german ? copy.german : copy.definition;
  const rules = wordsOnly ? [copy.none] : [clue, copy.pairs];
  return markdownPrompt('puzzle', config, copy[config.puzzleType], [...rules, copy.format]);
}
