import { Routes } from '@angular/router';
import type { LibraryComponent } from './components/library/library.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./components/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent
      ),
  },
  {
    path: 'vocabulary',
    loadComponent: () =>
      import('./components/vocabulary/vocabulary.component').then(
        (m) => m.VocabularyComponent
      ),
  },
  {
    path: 'grammar',
    loadComponent: () =>
      import('./components/grammar-con/grammar-con.component').then(
        (m) => m.GrammarConComponent
      ),
  },
  {
    path: 'comprehension',
    loadComponent: () =>
      import('./components/comprehension/comprehension.component').then(
        (m) => m.ComprehensionComponent
      ),
  },
  {
    path: 'changelog',
    loadComponent: () =>
      import('./components/changelog/changelog.component').then(
        (c) => c.ChangelogComponent
      ),
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./components/settings/settings.component').then(
        (m) => m.SettingsComponent
      ),
  },
  {
    path: 'privacy',
    loadComponent: () =>
      import('./components/privacy/privacy.component').then(
        (m) => m.PrivacyComponent
      ),
  },
  {
    path: 'about',
    loadComponent: () =>
      import('./components/about/about.component').then(
        (m) => m.AboutComponent
      ),
  },
  {
    path: 'clone',
    loadComponent: () =>
      import('./components/clone/clone.component').then(
        (m) => m.CloneComponent
      ),
  },
  {
    path: 'wordfield',
    loadComponent: () =>
      import('./components/wordfield/wordfield.component').then(
        (m) => m.WordfieldComponent
      ),
  },
  {
    path: 'korrektur',
    loadComponent: () =>
      import('./components/korrektur/korrektur.component').then(
        (m) => m.KorrekturComponent
      ),
  },
  {
    path: 'persona',
    loadComponent: () =>
      import('./components/persona/persona.component').then(
        (m) => m.PersonaComponent
      ),
  },
  {
    path: 'mindmap',
    data: { editor: 'mindmap' },
    loadComponent: () => import('./components/markdown-editor/markdown-editor.component')
      .then(m => m.MarkdownEditorComponent),
  },
  {
    path: 'puzzle',
    data: { editor: 'puzzle' },
    loadComponent: () => import('./components/markdown-editor/markdown-editor.component')
      .then(m => m.MarkdownEditorComponent),
  },
  {
    path: 'help',
    loadComponent: () =>
      import('./components/help/help.component').then((m) => m.HelpComponent),
  },
  {
    path: 'library',
    canDeactivate: [(component: LibraryComponent) => component.finishEditing()],
    loadComponent: () =>
      import('./components/library/library.component').then(
        (m) => m.LibraryComponent
      ),
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
