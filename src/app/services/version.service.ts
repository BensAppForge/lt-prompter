import { Injectable, signal } from '@angular/core';
import { Version } from '../models/version.model';

// When releasing, move the previous entry to changelog/history.ts.
export const CURRENT_VERSION: Version = {
  id: 28,
  versionNumber: '1.12.0',
  releaseDate: new Date('2026-12-15'),
  shortDescription: 'Mindmaps für BAF Maps und Worträtsel für Puzzle Maker',
  longDescription: `
    • Mit dem neuen Mindmap-Editor strukturieren Sie Wortschatz oder Sachthemen. Sie können Hauptäste vorgeben und Vokabeln um deutsche Übersetzungen ergänzen.
    • Der neue Editor für Worträtsel erstellt Prompts für Kreuzworträtsel und Wortsuchrätsel. Wählen Sie Umschreibungen, deutsche Übersetzungen oder für die Wortsuche eine reine Wortliste.
    • Beide Editoren unterstützen ein Thema, eigene Einträge oder eine Quelle im KI-Tool. Deutsch ist als zusätzliche Zielsprache verfügbar, die Wahl des Sprachniveaus ist optional.
    • Die Prompts fordern eine .md-Datei an. Hinweise zum Import und Links zu den beiden kostenlosen Apps finden Sie direkt im jeweiligen Editor und in der Hilfe.
    • Beide Promptarten können Sie in der Bibliothek speichern, filtern und wieder im Editor öffnen.
  `.trim(),
};

@Injectable({ providedIn: 'root' })
export class VersionService {
  private readonly versionKey = 'lt-prompter-version';
  readonly hasUpdate = signal(false);
  readonly updateMessage = signal('');

  constructor() {
    try {
      const current = CURRENT_VERSION.versionNumber;
      const previous = localStorage.getItem(this.versionKey);
      if (previous === current) return;
      if (previous && previous.localeCompare(current, 'en', { numeric: true }) < 0) {
        this.hasUpdate.set(true);
        this.updateMessage.set(`Aktualisiert auf Version ${current}`);
      }
      localStorage.setItem(this.versionKey, current);
    } catch {
      // The version notice is optional when browser storage is unavailable.
    }
  }
}
