import { Language } from '../models/preferences.model';

// Keep handwriting rules separate from the task-specific answer keys and file delivery.
interface WorksheetGuidance {
  writing: string;
  gaps: string;
}

const guidance: Record<Language, WorksheetGuidance> = {
  English: {
    writing: 'For print, use A4 and Aptos (Arial if unavailable). Start without fields for level, class, name or date. Italicize the task instructions. Use double line spacing (2.0) wherever students write by hand. Leave answer cells in tables empty, with the cell border as the writing line and no underscores.',
    gaps: 'For each fill-in gap outside tables, determine the correct answer first. Use exactly two underscores (_) per character of the missing answer, including internal spaces and apostrophes. Exclude cues and surrounding punctuation. For example, “went” takes 8 underscores (________). Check each length privately before delivering.',
  },
  français: {
    writing: 'Pour l’impression, utilisez le format A4 et la police Aptos (à défaut, Arial). Ne prévoyez pas de champs pour le niveau, la classe, le nom ou la date en tête de page. Mettez les consignes en italique. Utilisez un interligne double (2,0) partout où les élèves écrivent à la main. Dans les tableaux, laissez les cases de réponse vides, sans traits de soulignement. Leur bordure sert de ligne d’écriture.',
    gaps: 'Pour chaque trou hors tableau, déterminez d’abord la bonne réponse. Prévoyez exactement deux traits de soulignement (_) par caractère de la réponse manquante, espaces internes et apostrophes compris. Excluez les indices et la ponctuation environnante. Par exemple, « vont » donne 8 traits (________). Vérifiez chaque longueur sans afficher le calcul.',
  },
  español: {
    writing: 'Para la impresión, usa papel A4 y la fuente Aptos (Arial si no está disponible). Omite los campos de nivel, clase, nombre y fecha al principio. Escribe las instrucciones en cursiva. Usa interlineado doble (2,0) donde el alumnado escriba a mano. Deja vacías las celdas de respuesta de las tablas, sin guiones bajos. El borde sirve de línea para escribir.',
    gaps: 'Para cada hueco fuera de las tablas, determina primero la respuesta correcta. Usa exactamente dos guiones bajos (_) por carácter de la respuesta que falta, incluidos los espacios internos y los apóstrofos. Excluye las pistas y la puntuación que rodea el hueco. Por ejemplo, «sale» requiere 8 guiones bajos (________). Verifica cada longitud sin mostrar el cálculo.',
  },
  italiano: {
    writing: 'Per la stampa usa il formato A4 e il carattere Aptos (Arial se non disponibile). Ometti i campi per livello, classe, nome e data all’inizio. Scrivi le consegne in corsivo. Imposta l’interlinea doppia (2,0) ovunque gli studenti scrivano a mano. Nelle tabelle lascia vuote le celle per le risposte, senza trattini bassi. Il bordo serve da riga per scrivere.',
    gaps: 'Per ogni spazio da completare fuori dalle tabelle, determina prima la risposta corretta. Usa esattamente due trattini bassi (_) per ogni carattere della risposta mancante, inclusi gli spazi interni e gli apostrofi. Escludi gli aiuti e la punteggiatura circostante. Per esempio, “vado” richiede 8 trattini bassi (________). Verifica ogni lunghezza senza mostrare il calcolo.',
  },
};

export function worksheetGuidance(language: Language, hasGaps: boolean): string {
  const { writing, gaps } = guidance[language];
  return hasGaps ? writing + '\n' + gaps : writing;
}
