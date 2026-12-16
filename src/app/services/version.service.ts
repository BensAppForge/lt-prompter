import { Injectable, signal } from '@angular/core';
import { Version } from '../models/version.model';

// When releasing, move the previous entry to changelog/history.ts.
export const CURRENT_VERSION: Version = {
  id: 29,
  versionNumber: '1.12.1',
  releaseDate: new Date('2026-12-16'),
  shortDescription: 'Direkt zu BAF Maps und Puzzle Maker',
  longDescription: `
    • Unter dem fertigen Prompt öffnen Sie die passende App über ihr Symbol und ihren Namen. Den Link finden Sie auch in der Bibliothek.
    • Neue Prompts für Mindmaps und Worträtsel enthalten die genauen Formatvorgaben ohne App-Namen und Webadresse. Bereits gespeicherte Texte bleiben unverändert.
    • Bei Mindmaps gibt der Prompt das eingegebene Thema als einzige Hauptüberschrift vor, damit es beim Import in der Mitte steht.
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
