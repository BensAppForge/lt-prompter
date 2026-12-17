import { Injectable, signal } from '@angular/core';
import { Version } from '../models/version.model';

// When releasing, move the previous entry to changelog/history.ts.
export const CURRENT_VERSION: Version = {
  id: 30,
  versionNumber: '1.13.0',
  releaseDate: new Date('2026-12-17'),
  shortDescription: 'Sprachwahl im Persona-Chat und grüne Lösungen',
  longDescription: `
    • Die Persona antwortet immer in der Zielsprache. Bei Nachrichten in einer anderen Sprache kann sie normal antworten, zusätzlich freundlich an die Zielsprache erinnern oder nur einen festen Satz zurückgeben.
    • Der Editor zeigt den Standardsatz in der gewählten Sprache an. Die Bibliothek merkt sich Ihre Auswahl. Für ältere Einträge bleibt die freundliche Erinnerung voreingestellt.
    • Neue Arbeitsblatt-Prompts verlangen für jede Lösung Fettdruck und grüne Schrift. Bereits gespeicherte Texte bleiben unverändert.
    • Auf der Startseite finden Sie die Bibliothek jetzt am Ende der Übersicht.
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
