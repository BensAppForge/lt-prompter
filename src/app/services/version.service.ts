import { Injectable, signal } from '@angular/core';
import { Version } from '../models/version.model';

// When releasing, move the previous entry to changelog/history.ts.
export const CURRENT_VERSION: Version = {
  id: 27,
  versionNumber: '1.11.0',
  releaseDate: new Date('2026-12-15'),
  shortDescription: 'Lernziele, Infinitive und mehr Platz zum Schreiben',
  longDescription: `
    • Grammatik und Textverständnis bieten eine Auswahl für Lernziel und Lesefokus. Die Prompts berücksichtigen das gewählte Sprachniveau und verlangen eine Prüfung der Aufgaben und Lösungen.
    • Bei Grammatikübungen können Sie zu jedem Phänomen Infinitive vorgeben. Sie erscheinen in Klammern direkt nach der jeweiligen Lücke.
    • Arbeitsblätter erhalten Vorgaben für doppelten Zeilenabstand und zwei Unterstriche je Lösungszeichen. In Tabellen bleibt das Antwortfeld leer.
    • Die letzte Eingabe bei Vokabeln und Grammatik wird auch ohne Eingabetaste übernommen. Gespeicherte Prompts behalten ihren ursprünglichen Text.
    • Überarbeitete Startseite, übersichtlichere Formulare und verbesserte Bedienung der Bibliothek auf kleinen Bildschirmen.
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
