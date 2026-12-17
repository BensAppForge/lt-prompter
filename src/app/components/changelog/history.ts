import { Version } from '../../models/version.model';

// Older releases are bundled only with the lazy-loaded changelog route.
export const HISTORY: readonly Version[] = [
  {
    id: 1,
    versionNumber: '0.5.0 - beta',
    releaseDate: new Date('2025-01-30'),
    shortDescription: 'Erste Version',
    longDescription: `
      • Erste Version der Anwendung
      • Grundlegende Funktionalität implementiert
    `.trim(),
  },
  {
    id: 2,
    versionNumber: '0.6.0 - beta',
    releaseDate: new Date('2025-01-31'),
    shortDescription: 'Updateinfo und Versionslog',
    longDescription: `
      • Benachrichtigung über neue Versionen
      • Versionshistorie hinzugefügt
      • Verbesserungen der Benutzeroberfläche
    `.trim(),
  },
  {
    id: 3,
    versionNumber: '0.7.0 - beta',
    releaseDate: new Date('2025-02-08'),
    shortDescription: 'Fehlerbehebung, Neue Features',
    longDescription: `
      • Neuer Editor zum Klonen bestehender Übungen
      • Fehlerbehebung bei der Rechtschreibprüfung in Eingabefeldern
      • Informationen zu Datenschutz und Impressum hinzugefügt
      • App icon hinzugefügt
      • Verbesserungen der Benutzeroberfläche: Light- und Darkmode Schalter
    `.trim(),
  },
  {
    id: 4,
    versionNumber: '0.7.1 - beta',
    releaseDate: new Date('2025-02-09'),
    shortDescription: 'Detailanpassungen',
    longDescription: `
      • Verbesserungen der Requirements für Prompts zum Klonen
    `.trim(),
  },
  {
    id: 5,
    versionNumber: '0.7.2 - beta',
    releaseDate: new Date('2025-02-22'),
    shortDescription: 'Fehlerbehebungen bei Prompts und UI',
    longDescription: `
      • Angabe der Textquellen wird nun in der Zielsprache angezeigt
      • Verbesserung der Benutzeroberfläche für mobile Geräte
    `.trim(),
  },
  {
    id: 6,
    versionNumber: '0.8 - beta',
    releaseDate: new Date('2025-02-23'),
    shortDescription: 'Bildschirm für Einstellungen und UI Verbesserungen',
    longDescription: `
      •Bildschirm für Einstellungen hinzugefügt
      • Verbesserung der Benutzeroberfläche für hell und dunkel Modus
    `.trim(),
  },
  {
    id: 7,
    versionNumber: '0.9 - beta',
    releaseDate: new Date('2025-02-24'),
    shortDescription: 'Wortfelder und Verbesserungen',
    longDescription: `
      • Neuer Promptgenerator für Wortfelder
      • Diverse Verbesserungen der Benutzeroberfläche
    `.trim(),
  },
  {
    id: 8,
    versionNumber: '1.0.0',
    releaseDate: new Date('2025-03-10'),
    shortDescription:
      'Fehlerbehebungen und Verbesserungen in der Nutzeroberfläche',
    longDescription: `
      • Erster Release
      • Fehlerbehebungen bei Hell- und Dunkelmodus
      • Kleinere Fehler bei der Prompterzeugung behoben
    `.trim(),
  },
  {
    id: 9,
    versionNumber: '1.0.1',
    releaseDate: new Date('2025-03-14'),
    shortDescription: 'Fehlerbehebungen in der Nutzeroberfläche',
    longDescription: `
      • Darstellung der Icons korrigiert
      • Fehlerbehebungen bei Hell- und Dunkelmodus
      • Kleinere Fehler bei der Prompterzeugung behoben
      • Bessere Anzeige des Prompts auf mobilen Geräten
    `.trim(),
  },
  {
    id: 10,
    versionNumber: '1.1.0',
    releaseDate: new Date('2025-03-24'),
    shortDescription: 'Neue Features und Verbesserungen',
    longDescription: `
      • Erzeugte Prompts können nun direkt im Editor bearbeitet werden
      • Prompts können in einer Bibliothek gespeichert und wiederverwendet werden
    `.trim(),
  },
  {
    id: 11,
    versionNumber: '1.2.0',
    releaseDate: new Date('2025-12-09'),
    shortDescription: 'Neuer Korrektur-Promptgenerator',
    longDescription: `
      • Neuer Promptgenerator für Textkorrektur mit Gemini Canvas
      • Visualisierung von Sprachfehlern (rot = Streichung, grün = Korrektur)
      • Kategorisierung nach Fehlertyp (Rechtschreibung, Grammatik, Vokabular, Zeichensetzung)
      • Anpassbare Korrekturstrenge basierend auf CEFR-Niveau
      • Druckoptimierte Ausgabe mit A4-Layout
      • Umschaltbare Ansicht: inline oder nebeneinander
    `.trim(),
  },
  {
    id: 12,
    versionNumber: '1.3.0',
    releaseDate: new Date('2025-12-10'),
    shortDescription: 'Verschiedene Vokabelübungstypen',
    longDescription: `
      • Neue Übungstypen für Vokabelübungen: Lückentext, Zuordnung, Multiple Choice, Wortbildung, Kategorisierung, Welches Wort passt nicht?
      • Kontextfeld wird nur bei passenden Übungstypen angezeigt
      • Dialogoption nur für Lückentext-Übungen verfügbar
      • Verbesserte Benutzerführung durch dynamische Beschreibungen
    `.trim(),
  },
  {
    id: 13,
    versionNumber: '1.3.1',
    releaseDate: new Date('2026-02-23'),
    shortDescription: 'Fehlerbehebung bei Übersetzungen in Vokabelübungen',
    longDescription: `
      • Fehlerbehebung: Deutsche Übungstyp-Bezeichnungen (z.B. "Lückentext", "Zuordnung") wurden in fremdsprachige Prompts eingefügt
      • Übungstyp-Bezeichnungen werden nun korrekt in der jeweiligen Zielsprache angezeigt
    `.trim(),
  },
  {
    id: 14,
    versionNumber: '1.4.0',
    releaseDate: new Date('2026-03-31'),
    shortDescription: 'Codequalität und Modernisierung',
    longDescription: `
      • Migration auf Angular 18 Built-in Control Flow (@if, @for)
      • OnPush Change Detection für alle Komponenten
      • Einheitliches Formular-Erscheinungsbild (Outline)
      • Verbesserte Zwischenablage-Funktionalität
      • Bereinigung ungenutzter Importe und toter Code
      • Fehlerbehebungen bei CSS-Variablen und Barrierefreiheit
    `.trim(),
  },
  {
    id: 15,
    versionNumber: '1.5.0',
    releaseDate: new Date('2026-05-04'),
    shortDescription: 'Vokabeln aus Datei extrahieren',
    longDescription: `
      • Vokabelübungen können nun auch aus einer Datei generiert werden
      • Unterstützte Formate: Screenshot/Bild, PDF, Word-Dokument
      • Text aus PDF und Word-Dokumenten wird direkt im Browser extrahiert und in den Prompt eingebettet
      • Bei Bildern wird die KI angewiesen, die Wörter aus dem angehängten Bild zu extrahieren
      • Neuer Umschalter zwischen manueller Eingabe und Datei-Upload
    `.trim(),
  },
  {
    id: 16,
    versionNumber: '1.5.1',
    releaseDate: new Date('2026-05-05'),
    shortDescription: 'Vokabeln aus Datei: vereinfachter Ablauf',
    longDescription: `
      • Datei-Upload in der App entfernt – die Datei wird wie bei den anderen Editoren direkt im KI-Tool an die Nachricht angehängt
      • Auswahl der Quelle (Screenshot, PDF, Word-Dokument) genügt; der generierte Prompt weist die KI an, die Vokabeln aus der angehängten Datei zu extrahieren
      • Schlankere App ohne lokale PDF-/DOCX-Textextraktion
    `.trim(),
  },
  {
    id: 17,
    versionNumber: '1.5.2',
    releaseDate: new Date('2026-05-07'),
    shortDescription: 'Darstellungsfehler bei Quellen-Symbolen behoben',
    longDescription: `
      • Symbole der Quellenauswahl (Bild, PDF, Word) werden nicht mehr abgeschnitten dargestellt
    `.trim(),
  },
  {
    id: 18,
    versionNumber: '1.5.3',
    releaseDate: new Date('2026-07-10'),
    shortDescription: 'Fehlerbehebungen bei Prompt-Erzeugung und Bibliothek',
    longDescription: `
      • Korrektur-Prompts enthalten jetzt das CEFR-Niveau auch im Abschnitt zur Korrekturstrenge (vorher stand dort ein Platzhalter)
      • Nach dem Bearbeiten eines Prompts zeigt "Prompt generieren" wieder den neu erzeugten Prompt statt der alten bearbeiteten Fassung
      • "Kopieren" und "In Bibliothek speichern" übernehmen im Bearbeitungsmodus jetzt den aktuellen Textstand
      • Vokabelübung: Nach dem Speichern in der Bibliothek kann ein neu generierter Prompt wieder gespeichert werden
      • Vokabelübung: Bei mehreren Übungstypen werden die angekündigten Anweisungen pro Übungstyp jetzt tatsächlich ausgegeben
      • Textverständnis: Hinweis "mindestens 2 Übungstypen" wird jetzt korrekt angezeigt
      • Bibliothek: Filter um Kategorie "Korrektur" sowie Niveaus C1+ und C2 ergänzt; Tooltips der Aktions-Buttons funktionieren wieder
    `.trim(),
  },
  {
    id: 19,
    versionNumber: '1.6.0',
    releaseDate: new Date('2026-07-10'),
    shortDescription:
      'Aufgabenanzahl pro Übungstyp und schriftliches Feedback bei Korrektur',
    longDescription: `
      • Vokabeln & Textverständnis: Neue optionale Einstellung, um die Anzahl der Aufgaben pro ausgewähltem Übungstyp per Schieberegler festzulegen (z.B. 4 Richtig-Falsch-Aussagen, 6 Multiple-Choice-Fragen)
      • Vokabeln: Bei manueller Eingabe richtet sich die Anzahl bei Lückentext, Zuordnung und Kategorisierung weiterhin nach der Wortliste; im Datei-Modus bestimmt der Regler, wie viele Wörter die KI aus dem Anhang verwendet
      • Korrektur: Neue Option für schriftliches Feedback zu Struktur und Inhalt – in der Zielsprache, an das CEFR-Niveau angepasst
      • Korrektur: Optional können Bewertungskriterien oder eine Musterlösung als Anhang (Screenshot, TXT, Word, PDF) angekündigt werden; das Feedback stützt sich dann auf diese Kriterien
    `.trim(),
  },
  {
    id: 20,
    versionNumber: '1.6.1',
    releaseDate: new Date('2026-07-10'),
    shortDescription: 'Hilfeseite aktualisiert',
    longDescription: `
      • Hilfe: Abschnitt zur Korrektur-Funktion ergänzt, inklusive schriftlichem Feedback und Kriterien-Anhang
      • Hilfe: Beschreibung von Textverständnis korrigiert (Richtig/Falsch, Multiple-Choice, Zuordnung, Lückentext-Zusammenfassung) und die neue Aufgabenanzahl-Option dokumentiert
      • Hilfe: Datei-Modus der Vokabelübung dokumentiert
    `.trim(),
  },
  {
    id: 21,
    versionNumber: '1.6.2',
    releaseDate: new Date('2026-07-10'),
    shortDescription:
      'Sprachliche Prompt-Korrekturen, bessere Bedienbarkeit, Aufräumarbeiten',
    longDescription: `
      • Prompts: Zahlreiche sprachliche Korrekturen in allen vier Zielsprachen – Artikel (z.B. "dell'italiano", "del español"), einheitliche Anrede, Tippfehler und vereinheitlichte Regeln (max. ein Loch pro Satz bei Lückentext-Zusammenfassungen)
      • Prompts: Übungstyp-Namen erscheinen als natürliche Begriffe statt technischer Kürzel; Wortfeld-Tabellen haben jetzt eine eindeutige Spaltenstruktur
      • Vokabeln: Die Dialogform gilt bei mehreren Übungstypen nur noch für den Lückentext
      • Design "Systemeinstellung" reagiert sofort auf Änderungen des Betriebssystem-Designs
      • Dashboard ist vollständig per Tastatur bedienbar
      • Grammatik: Enter im Phänomen-Feld fügt das Phänomen hinzu, statt das Formular abzusenden
      • Intern: Nicht genutzte Datenbank-Stores, Dienste und toter Code entfernt
    `.trim(),
  },
  {
    id: 22,
    versionNumber: '1.7.1',
    releaseDate: new Date('2026-07-12'),
    shortDescription:
      'Feinsteuerung der Übungen, einheitliche Sprachnamen und Detailverbesserungen',
    longDescription: `
      • Textverständnis & Vokabeln: Zusammenfassung unter den Aufgabenanzahl-Reglern zeigt Gesamtzahl und prozentuales Verhältnis der Übungstypen (z.B. "Gesamt: 8 Aufgaben · Verhältnis 25 % : 75 %")
      • Grammatik: Optional die Anzahl der Beispiele pro grammatischem Phänomen festlegen (statt der Standardvorgabe "3 bis 4")
      • Übung klonen: Optional eine eigene Aufgabenanzahl angeben – ohne Angabe behält die neue Übung die Länge der Vorlage
      • Wortfelder: Optional die Anzahl der Wörter im Wortfeld festlegen (10–40)
      • Neuer Hinweis, dass KI-Modelle sich in der Regel, aber nicht garantiert, exakt an die Anzahl-Vorgaben halten
      • Zielsprachen erscheinen überall einheitlich als "English, Español, Français, Italiano"
      • Bei einem Update erscheint nur noch eine Benachrichtigung statt bis zu drei, mit korrekter Formulierung und der Aktion "Was ist neu?"; keine irreführende Meldung mehr beim ersten Besuch
      • Änderungsprotokoll: Die neueste Version steht immer oben
    `.trim(),
  },
  {
    id: 23,
    versionNumber: '1.8.0',
    releaseDate: new Date('2026-07-12'),
    shortDescription:
      'Standardwerte, Sammlungen, Bibliothek-Backup und Wortlisten-Einfügen',
    longDescription: `
      • Einstellungen: Standard-Zielsprache und Standard-Niveau festlegen – sie werden in allen Übungseditoren vorausgefüllt
      • Bibliothek: Prompts lassen sich beim Speichern einer frei benennbaren Sammlung zuordnen (z.B. "Klasse 8b", "Unit 3") und danach filtern
      • Bibliothek: "Im Editor öffnen" lädt einen gespeicherten Prompt mit allen Einstellungen zurück in seinen Editor – anpassen und neu generieren statt nur kopieren
      • Bibliothek: Export als Datei und Import – für Backups, Gerätewechsel oder zum Teilen mit dem Kollegium
      • Vokabeln: Eingefügte Wortlisten (durch Kommas, Semikolons oder Zeilenumbrüche getrennt) werden automatisch in einzelne Wörter aufgeteilt
    `.trim(),
  },
  {
    id: 24,
    versionNumber: '1.9.0',
    releaseDate: new Date('2026-11-12'),
    shortDescription:
      'Persona-Chat, Ausgabe als Datei und Verbesserungen der Bibliothek',
    longDescription: `
      • Neu: Persona-Chat – erstellen Sie einen Prompt, mit dem ein KI-Chatbot in eine Rolle schlüpft (z.B. Leonardo da Vinci) und in der Zielsprache mit Ihren Lernenden spricht. Einstellbar sind Persona, Niveau, Themen, Rechercheziel, Gesprächsform, Antwortlänge und der Umgang mit Sprachfehlern
      • Persona-Chat: Regeln für einen sicheren Einsatz im Unterricht sind immer enthalten; Gesprächslänge, Abschluss mit Zusammenfassung oder Sprachfeedback und eigene Regeln lassen sich ergänzen
      • Neu: "Ausgabe als Datei" in den Editoren für Vokabeln, Grammatik, Textverständnis, Klonen und Wortfelder – der Prompt fordert auf Wunsch eine fertige Word-Datei, eine PDF-Datei oder beides an. Kann ein KI-Tool keine Dateien erstellen, bittet der Prompt ersatzweise um druckfertigen Text im Chat
      • Einstellungen: Standard für "Ausgabe als Datei" festlegen
      • Wortfelder: Das Feld "Ausgabeformat" heißt jetzt "Darstellung"
      • Bibliothek: Der Import prüft die Datei genauer und überspringt Prompts, die bereits vorhanden sind
      • Bibliothek: Gesetzte Filter bleiben nach dem Löschen, Bearbeiten oder Importieren erhalten; ein geöffneter Prompt wird direkt in den sichtbaren Bereich gescrollt
      • Vokabeln: Klarere Formulierungen im Prompt, wenn bei angehängter Datei eine feste Aufgabenanzahl gewählt ist oder der Kontext nur für einzelne Übungstypen gilt
      • Hilfe: Neue Abschnitte zu Persona-Chat und zur Ausgabe als Datei
    `.trim(),
  },
  {
    id: 25,
    versionNumber: '1.9.1',
    releaseDate: new Date('2026-11-12'),
    shortDescription: 'Persona-Chat: neu formulierte Prompts und neue Beispiele',
    longDescription: `
      • Persona-Chat: Die Prompts sind in allen vier Sprachen neu formuliert und neu gegliedert (Rolle, Gesprächsablauf, Sprache, Regeln)
      • Persona-Chat: Neue Beispiele im Formular, auf dem Dashboard und in der Hilfe
      • Bereits gespeicherte Persona-Chat-Prompts bleiben unverändert – öffnen Sie sie im Editor und generieren Sie sie neu, um die neue Fassung zu erhalten
      • Installierte Apps erhalten Aktualisierungen wieder zuverlässig
    `.trim(),
  },
  {
    id: 26,
    versionNumber: '1.10.0',
    releaseDate: new Date('2026-11-28'),
    shortDescription: 'Wortfeld zu einem Thema, Korrektur für Lernende, fokussierte Prompts',
    longDescription: `
      • Wortfelder: Neue Grundlage „Thema (ohne Quelle)" – Sie beschreiben das Wortfeld kurz in einem Textfeld, eine Quelle ist nicht nötig
      • Wortfelder: Der Prompt gibt der KI genau eine Darstellung vor (Tabelle mit vier festen Spalten oder Mindmap-Markdown im Codeblock) und regelt Auswahl, Grundform und Umfang der Einträge
      • Korrektur: Neue Einstellung „Für Lernende" – eine reduzierte Seite zum selbstständigen Üben mit wenigen Fehlerschwerpunkten (3–10), zuerst einem Tipp und der Lösung erst nach Antippen, zwei Stärken und einem Übungstipp, ohne Fehlerstatistik
      • Korrektur: Die Hinweise für Lernende erscheinen wahlweise in der Zielsprache oder auf Deutsch
      • Korrektur: Der Prompt ist nicht mehr auf Gemini zugeschnitten und funktioniert mit jedem KI-Tool, das HTML-Seiten als Vorschau anzeigt; andernfalls liefert die KI den HTML-Code
      • Persona-Chat: Eigenes Stopp-Wort oder eigener Stopp-Satz zum Beenden des Gesprächs
      • Fokussierte Prompts: Korrektur und Wortfelder enthalten nur noch die Vorgaben für das gewählte Niveau und die gewählte Darstellung statt aller Möglichkeiten
      • Grammatik: Hinweise zu einem Phänomen werden der KI als Anmerkung erklärt und nur erwähnt, wenn Sie welche eingeben
      • Bereits gespeicherte Prompts bleiben unverändert – öffnen Sie sie im Editor und generieren Sie sie neu, um die neue Fassung zu erhalten
    `.trim(),
  },
  {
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
  },
  {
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
  },
  {
    id: 29,
    versionNumber: '1.12.1',
    releaseDate: new Date('2026-12-16'),
    shortDescription: 'Direkt zu BAF Maps und Puzzle Maker',
    longDescription: `
      • Unter dem fertigen Prompt öffnen Sie die passende App über ihr Symbol und ihren Namen. Den Link finden Sie auch in der Bibliothek.
      • Neue Prompts für Mindmaps und Worträtsel enthalten die genauen Formatvorgaben ohne App-Namen und Webadresse. Bereits gespeicherte Texte bleiben unverändert.
      • Bei Mindmaps gibt der Prompt das eingegebene Thema als einzige Hauptüberschrift vor, damit es beim Import in der Mitte steht.
    `.trim(),
  },
];
