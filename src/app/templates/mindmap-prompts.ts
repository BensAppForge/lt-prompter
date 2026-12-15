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
    format: 'Beginne die Markdown-Datei mit einer einzigen Titelzeile „# Titel“. Schreibe jeden Hauptast als „## Hauptast“ und darunter jeden Eintrag in einer eigenen Zeile als „- Eintrag“. Zähle nur die Einträge und ordne jeden genau einem Ast zu. Vermeide leere Äste, weitere Überschriften, Tabellen, Fließtexte und Mermaid-Diagramme.',
  },
  English: {
    vocabulary: 'Create a vocabulary mind map for learners. Group words by meaning. For words you select, use dictionary forms and include articles where appropriate.',
    subject: 'Create a mind map explaining a subject. Organise key concepts and relationships accurately. Distinguish facts from opinions and present contested viewpoints fairly.',
    translations: 'Append a short German translation to each entry on the same line in parentheses.',
    branches: 'Use only these main branches with their exact labels in this order',
    auto: 'Choose a few distinct main branches with short labels.',
    format: 'Write Markdown starting with one “# Title” line. Use “## Branch” for each main branch and “- Entry” on its own line below it for each entry. Count only entries. Assign each to exactly one branch. No empty branches, further headings, tables, paragraphs or Mermaid diagrams.',
  },
  italiano: {
    vocabulary: 'Crea una mappa mentale per imparare il lessico. Raggruppa le parole per significato. Per le parole scelte da te usa la forma di dizionario e l’articolo appropriato per i nomi.',
    subject: 'Crea una mappa mentale per spiegare un argomento. Organizza con precisione concetti chiave e relazioni. Distingui fatti e opinioni e presenta in modo equo le diverse posizioni controverse.',
    translations: 'Dopo ogni voce aggiungi una breve traduzione tedesca tra parentesi sulla stessa riga.',
    branches: 'Usa esclusivamente questi rami principali con i nomi esatti e nell’ordine indicato',
    auto: 'Scegli pochi rami principali ben distinti con titoli brevi.',
    format: 'Scrivi in Markdown con una sola riga iniziale “# Titolo”, poi “## Ramo” per ogni ramo principale e sotto una riga “- Voce” per ogni voce. Conta solo le voci e assegna ciascuna a un solo ramo. Evita rami vuoti, altri titoli, tabelle, paragrafi e diagrammi Mermaid.',
  },
  français: {
    vocabulary: 'Crée une carte mentale pour apprendre le vocabulaire. Regroupe les mots par sens. Pour les mots que tu choisis, utilise la forme du dictionnaire et l’article approprié pour les noms.',
    subject: 'Crée une carte mentale pour expliquer un sujet. Organise les notions clés et leurs liens avec précision. Distingue faits et opinions et présente équitablement les points de vue controversés.',
    translations: 'Ajoute une courte traduction allemande entre parenthèses sur la même ligne après chaque entrée.',
    branches: 'Utilise uniquement ces branches principales avec leurs intitulés exacts dans cet ordre',
    auto: 'Choisis quelques branches principales distinctes aux intitulés courts.',
    format: 'Écris en Markdown avec une seule ligne initiale « # Titre », puis « ## Branche » pour chaque branche principale et dessous une ligne « - Entrée » par entrée. Compte uniquement les entrées et attribue chacune à une seule branche. Évite les branches vides, les autres titres, les tableaux, les paragraphes et les diagrammes Mermaid.',
  },
  español: {
    vocabulary: 'Crea un mapa mental para aprender vocabulario. Agrupa las palabras por significado. Para las que elijas, usa la forma del diccionario y el artículo adecuado para los sustantivos.',
    subject: 'Crea un mapa mental para explicar un tema. Organiza los conceptos clave y sus relaciones con precisión. Distingue hechos y opiniones y presenta de forma equilibrada las posturas controvertidas.',
    translations: 'Añade una breve traducción al alemán entre paréntesis en la misma línea después de cada entrada.',
    branches: 'Usa exclusivamente estas ramas principales con los nombres exactos y en este orden',
    auto: 'Elige pocas ramas principales bien diferenciadas con títulos breves.',
    format: 'Escribe Markdown con una sola línea inicial «# Título», luego «## Rama» por cada rama principal y debajo una línea «- Entrada» por entrada. Cuenta solo las entradas y asigna cada una a una sola rama. Evita ramas vacías, otros encabezados, tablas, párrafos y diagramas Mermaid.',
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
