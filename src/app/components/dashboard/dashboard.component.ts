import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { EDITOR_ROUTES } from '../../models/library.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatCardModule, MatIconModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  readonly cards = [
    {
      title: 'Vokabelübung',
      icon: 'style',
      color: 'indigo',
      route: EDITOR_ROUTES.vocabulary,
      description: 'Wörter aus einer Liste oder Datei mit sechs Übungstypen trainieren.',
    },
    {
      title: 'Grammatikübung',
      icon: 'rule',
      color: 'teal',
      route: EDITOR_ROUTES.grammar,
      description: 'Grammatische Strukturen im Text oder im Dialog üben.',
    },
    {
      title: 'Textverständnis',
      icon: 'menu_book',
      color: 'orange',
      route: EDITOR_ROUTES.comprehension,
      description: 'Fragen und Aufgaben zu einem Lesetext kombinieren.',
    },
    {
      title: 'Übung klonen',
      icon: 'content_copy',
      color: 'purple',
      route: EDITOR_ROUTES.clone,
      description: 'Eine vorhandene Übung als Vorlage für eine neue Variante nutzen.',
    },
    {
      title: 'Wortfelder',
      icon: 'account_tree',
      color: 'blue',
      route: EDITOR_ROUTES.wordfield,
      description: 'Wortschatz zu einem Thema als Tabelle oder Mindmap aufbereiten.',
    },
    {
      title: 'Korrektur',
      icon: 'spellcheck',
      color: 'rose',
      route: EDITOR_ROUTES.korrektur,
      description: 'Schülertexte korrigieren oder Tipps zum Selbstverbessern geben.',
    },
    {
      title: 'Persona-Chat',
      icon: 'forum',
      color: 'green',
      route: EDITOR_ROUTES.persona,
      description: 'Ihre Klasse mit einer Figur in der Zielsprache ins Gespräch bringen.',
    },
    {
      title: 'Mindmap',
      icon: 'hub',
      color: 'teal',
      route: EDITOR_ROUTES.mindmap,
      description: 'Wortschatz und Sachthemen für BAF Maps gliedern.',
    },
    {
      title: 'Worträtsel',
      icon: 'grid_on',
      color: 'purple',
      route: EDITOR_ROUTES.puzzle,
      description: 'Kreuzworträtsel und Wortsuchrätsel für Puzzle Maker vorbereiten.',
    },
    {
      title: 'Bibliothek',
      icon: 'local_library',
      color: 'library',
      route: '/library',
      description: 'Gespeicherte Prompts öffnen, anpassen und in Sammlungen organisieren.',
    },
  ] as const;
}
