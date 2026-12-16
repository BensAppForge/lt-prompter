import { MindmapPromptConfig } from '../models/markdown.model';
import { MaterialLanguage } from '../models/preferences.model';
import { markdownPrompt } from './markdown-prompts';

interface MapInstructions {
  vocabulary: string;
  subject: string;
  translations: string;
  branches: string;
  auto: string;
  format: string;
}

const instructions: Record<MaterialLanguage, MapInstructions> = {
  Deutsch: {
    vocabulary: 'Erstelle eine Mindmap zum Lernen von Wortschatz. Gruppiere die Wörter nach ihrer Bedeutung. Wähle bei frei gewählten Wörtern die Grundform und bei Nomen den passenden Artikel.',
    subject: 'Erstelle eine Mindmap, die ein Sachthema erklärt. Ordne zentrale Begriffe und Zusammenhänge fachlich korrekt. Unterscheide belegbare Fakten von Positionen und stelle kontroverse Sichtweisen fair dar.',
    translations: '',
    branches: 'Verwende genau diese Hauptäste mit den angegebenen Bezeichnungen in dieser Reihenfolge',
    auto: 'Bilde wenige klar unterscheidbare Hauptäste mit kurzen Bezeichnungen.',
    format: 'Prüfe die fertige Markdown-Datei. Nur die erste Zeile beginnt mit genau einer Raute und einem Leerzeichen („# “), gefolgt vom zentralen Thema. Kein Vorspann, kein Dateiname als Titel, keine Wiederholung des Themas als Ast. Zeile 2 beginnt mit „## “ und benennt den ersten Hauptast. Schreibe jeden Hauptast als „## Hauptast“ und darunter mindestens einen Eintrag, jeweils als „- Eintrag“ auf einer eigenen Zeile. Zähle nur die Einträge und ordne jeden genau einem Ast zu. Keine weiteren Überschriften, Tabellen, Fließtexte oder Mermaid-Diagramme.',
  },
  English: {
    vocabulary: 'Create a vocabulary mind map for learners. Group words by meaning. For words you select, use dictionary forms and include articles where appropriate.',
    subject: 'Create a mind map explaining a subject. Organise key concepts and relationships accurately. Distinguish facts from opinions and present contested viewpoints fairly.',
    translations: 'Append a short German translation to each entry on the same line in parentheses.',
    branches: 'Use only these main branches with their exact labels in this order',
    auto: 'Choose a few distinct main branches with short labels.',
    format: 'Check the final Markdown file. Only the first line starts with a single hash and a space (“# ”) followed by the central topic. No preamble or filename heading. Never repeat the topic as a branch. Line 2 starts with “## ” and names the first branch. Use “## Branch” for each main branch with at least one “- Entry” on its own line below it. Count only entries. Assign each to exactly one branch. No other headings, tables, paragraphs or Mermaid diagrams.',
  },
  italiano: {
    vocabulary: 'Crea una mappa mentale per imparare il lessico. Raggruppa le parole per significato. Per le parole scelte da te usa la forma di dizionario e l’articolo appropriato per i nomi.',
    subject: 'Crea una mappa mentale per spiegare un argomento. Organizza con precisione concetti chiave e relazioni. Distingui fatti e opinioni e presenta in modo equo le diverse posizioni controverse.',
    translations: 'Dopo ogni voce aggiungi una breve traduzione tedesca tra parentesi sulla stessa riga.',
    branches: 'Usa esclusivamente questi rami principali con i nomi esatti e nell’ordine indicato',
    auto: 'Scegli pochi rami principali ben distinti con titoli brevi.',
    format: 'Controlla il file Markdown finale. Solo la prima riga deve iniziare con un singolo cancelletto e uno spazio (“# ”), seguiti dal tema centrale. Non aggiungere premesse o il nome del file come titolo. Non ripetere il tema come ramo. La seconda riga deve iniziare con “## ” e indicare il primo ramo. Scrivi “## Ramo” per ogni ramo principale e sotto almeno una voce, ciascuna su una riga “- Voce”. Conta solo le voci e assegna ciascuna a un solo ramo. Evita altri titoli, tabelle, paragrafi e diagrammi Mermaid.',
  },
  français: {
    vocabulary: 'Crée une carte mentale pour apprendre le vocabulaire. Regroupe les mots par sens. Pour les mots que tu choisis, utilise la forme du dictionnaire et l’article approprié pour les noms.',
    subject: 'Crée une carte mentale pour expliquer un sujet. Organise les notions clés et leurs liens avec précision. Distingue faits et opinions et présente équitablement les points de vue controversés.',
    translations: 'Ajoute une courte traduction allemande entre parenthèses sur la même ligne après chaque entrée.',
    branches: 'Utilise uniquement ces branches principales avec leurs intitulés exacts dans cet ordre',
    auto: 'Choisis quelques branches principales distinctes aux intitulés courts.',
    format: 'Vérifie le fichier Markdown final. Seule la première ligne commence par un seul croisillon et une espace (« # »), suivis du sujet central. Ne mets ni préambule ni nom de fichier en titre. Ne répète pas le sujet comme branche. La deuxième ligne commence par « ## » et nomme la première branche. Écris « ## Branche » pour chaque branche principale, puis au moins une entrée, chacune sur une ligne « - Entrée ». Compte uniquement les entrées et attribue chacune à une seule branche. Évite les autres titres, les tableaux, les paragraphes et les diagrammes Mermaid.',
  },
  español: {
    vocabulary: 'Crea un mapa mental para aprender vocabulario. Agrupa las palabras por significado. Para las que elijas, usa la forma del diccionario y el artículo adecuado para los sustantivos.',
    subject: 'Crea un mapa mental para explicar un tema. Organiza los conceptos clave y sus relaciones con precisión. Distingue hechos y opiniones y presenta de forma equilibrada las posturas controvertidas.',
    translations: 'Añade una breve traducción al alemán entre paréntesis en la misma línea después de cada entrada.',
    branches: 'Usa exclusivamente estas ramas principales con los nombres exactos y en este orden',
    auto: 'Elige pocas ramas principales bien diferenciadas con títulos breves.',
    format: 'Comprueba el archivo Markdown final. Solo la primera línea empieza por una única almohadilla y un espacio («# »), seguidos del tema central. No añadas introducciones ni uses el nombre del archivo como título. No repitas el tema como rama. La segunda línea empieza por «## » e indica la primera rama. Escribe «## Rama» para cada rama principal y debajo al menos una entrada, cada una en una línea «- Entrada». Cuenta solo las entradas y asigna cada una a una sola rama. Evita otros encabezados, tablas, párrafos y diagramas Mermaid.',
  },
};

export function buildMindmapPrompt(config: MindmapPromptConfig): string {
  const copy = instructions[config.targetLanguage];
  const rules = [config.branches.length
    ? copy.branches + ':\n' + config.branches.map(name => '## ' + name).join('\n')
    : copy.auto];
  if (config.mode === 'vocabulary' && config.translations && copy.translations) {
    rules.push(copy.translations);
  }
  rules.push(copy.format);
  return markdownPrompt('mindmap', config, copy[config.mode], rules);
}
