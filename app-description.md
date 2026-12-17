# LT Prompter für den Unterricht

Mit LT Prompter formulieren Sie Arbeitsaufträge für ein KI-Tool. Sie wählen die Zielsprache, das Sprachniveau und die gewünschten Aufgaben. Die App erstellt daraus einen Prompt, den Sie vor dem Kopieren bearbeiten können.

## Vom Unterrichtsziel zum Prompt

| Editor | Was Sie festlegen |
| --- | --- |
| Vokabelübung | Eigene Wortliste oder Datei als Grundlage, Übungstypen und Kontext |
| Grammatikübung | Grammatische Phänomene mit eigenen Infinitivlisten, Kontext und Lernziel |
| Textverständnis | Mindestens zwei Aufgabentypen, auf Wunsch mit genauer Anzahl und einem Fokus auf globales, selektives oder detailliertes Lesen |
| Übung klonen | Vorlage für eine neue Übungsvariante und bei Bedarf eine andere Aufgabenzahl |
| Wortfelder | Thema oder Quelle und Darstellung als Tabelle oder Mindmap in Markdown |
| Korrektur | Ausführliche Korrektur oder eine reduzierte Übungsseite mit Hinweisen für Lernende |
| Persona-Chat | Gesprächsrolle, Themen, Gesprächsziel, Reaktion auf andere Sprachen und Abschluss |
| Mindmap | Wortschatz oder Sachthema, gewünschte Hauptäste und Einträge für BAF Maps |
| Worträtsel | Kreuzworträtsel oder Wortsuchrätsel, Wörter und Hinweise für Puzzle Maker |

1. Öffnen Sie einen Editor und wählen Sie Englisch, Französisch, Italienisch oder Spanisch sowie das CEFR-Niveau. Für Mindmaps und Rätsel ist auch Deutsch verfügbar und das Niveau optional. Unter **Einstellungen** können Sie Vorgaben für neue Prompts speichern.
2. Füllen Sie die Felder aus und wählen Sie **Prompt generieren**. Prüfen Sie den Text und passen Sie ihn bei Bedarf über **Bearbeiten** an.
3. Wählen Sie **Kopieren** und fügen Sie den Prompt in Ihr KI-Tool ein. Hängen Sie dort die ausgewählte Quelldatei an oder ergänzen Sie den Ausgangstext. Die Dateiauswahl in LT Prompter beschreibt der KI, welche Quelle sie erwarten soll.
4. Prüfen Sie das Ergebnis vor dem Einsatz im Unterricht. Falls der Editor **Ausgabe als Datei** anbietet, können Sie eine Word-Datei, ein PDF oder beides anfordern. Die Dateierstellung hängt vom verwendeten KI-Tool ab.

Die Felder **Lernziel** und **Lesefokus** sind optional. In der Voreinstellung richtet sich das Lernziel nach den gewählten grammatischen Phänomenen. Beim Lesen kombiniert die KI passende Leseziele. Für Vokabeln, Grammatik, Textverständnis und das Klonen enthält der Prompt außerdem Hinweise zum ausgewählten Niveau und zur Prüfung der Aufgaben auf Eindeutigkeit.

Nach dem Hinzufügen eines Phänomens können Sie unter **Infinitive** die gewünschten Verben angeben. Trennen Sie die Einträge durch Kommas oder Zeilenumbrüche. Zu jedem Eintrag entsteht eine Lücke mit dem Infinitiv direkt dahinter in Klammern. Das Feld **Hinweis für die KI** ist für Ihre Anweisungen bestimmt. Wählen Sie mehr Beispiele als Einträge, beginnt die Liste wieder von vorn.

Auf Arbeitsblättern sind für handschriftliche Antworten doppelter Zeilenabstand (2,0) und zwei Unterstriche pro Zeichen der einzusetzenden Lösung vorgesehen. In Tabellen dient der Zellrahmen als Schreiblinie. Im Lösungsteil fordert der Prompt für jede Antwort Fettdruck und grüne Schrift (#008000). Manche Chats unterstützen keine Schriftfarben.

## Persona-Chat

Die Persona antwortet immer in der Zielsprache. Schreiben Lernende in einer anderen Sprache, kann sie die Frage beantworten, zusätzlich freundlich an die Zielsprache erinnern oder ausschließlich den angezeigten Standardsatz verwenden. Die freundliche Erinnerung ist voreingestellt. Das Stopp-Wort und die Hilfe bei ernsten Problemen haben Vorrang.

## Markdown-Dateien für zwei kostenlose Apps

Für beide Editoren können Sie ein Thema, eine eigene Liste oder eine Quelle im KI-Tool wählen. Das KI-Tool soll eine Datei liefern. Gibt es einen Codeblock aus, kopieren Sie nur den Inhalt.

Unter dem fertigen Prompt und in der Bibliothek führt das App-Symbol direkt zur passenden App. Beim Kopieren wird nur der Prompt übernommen.

- In [BAF Maps](https://baf-maps.netlify.app/) wählen Sie **Datei importieren** für `mindmap.md` oder **Markdown einfügen**. Die Mindmap können Sie bearbeiten und als PDF oder Bild teilen. Für ein Sachthema wie Gewaltenteilung lassen sich die Hauptäste Legislative, Exekutive und Judikative vorgeben.
  Das zentrale Thema ist die einzige Überschrift mit einer Raute, etwa `# Gewaltenteilung`. Darauf folgen die Hauptäste mit zwei Rauten. Lassen Sie einen zusätzlichen Dateititel wie `# mindmap` beim Einfügen weg.
- Öffnen Sie in [Puzzle Maker](https://puzzmaker.netlify.app/) ein neues Rätsel der gewählten Art und ziehen Sie `puzzle.md` hinein. Alternativ nutzen Sie **Liste einfügen**. Mit **Erstellen** erzeugen Sie das Gitter zum Ausdrucken oder zum Spielen im Browser.

## Prompts wiederverwenden

Über **Speichern** legen Sie einen Prompt mit einem Namen in der Bibliothek ab. Mit Tags und Sammlungen wie „Klasse 8b“ finden Sie ihn später leichter wieder.

- **Anzeigen** öffnet den gespeicherten Wortlaut einschließlich Ihrer Textänderungen.
- **Im Editor öffnen** stellt die Einstellungen der ursprünglichen Generierung wieder her, sofern sie mitgespeichert wurden. Wenn Sie neu generieren, werden manuelle Änderungen am Wortlaut nicht übernommen.

Die Bibliothek bleibt im jeweiligen Browser auf diesem Gerät. Sichern Sie sie vor einem Gerätewechsel oder dem Löschen von Browserdaten mit **Exportieren**. Über **Importieren** lesen Sie die JSON-Datei wieder ein. Bereits vorhandene Einträge werden übersprungen.

Nach dem ersten vollständigen Laden und Zwischenspeichern der App können Sie auch offline Prompts entwerfen und die Bibliothek nutzen. Für die Verarbeitung im KI-Tool gelten dessen eigene Voraussetzungen.
