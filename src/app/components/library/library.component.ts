import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  ReactiveFormsModule,
  NonNullableFormBuilder,
} from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, finalize, forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { ClipboardService } from '../../services/clipboard.service';
import { LanguageService } from '../../services/language.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LibraryService, SearchQuery } from '../../services/library.service';
import {
  ImportablePrompt,
  parseLibraryImport,
  promptFingerprint,
} from '../../services/library-import';
import {
  LibraryPrompt,
  PROMPT_CATEGORIES,
  PROMPT_CATEGORY_LABELS,
  PromptCategory,
} from '../../models/library.model';
import {
  CEFR_LEVELS,
  CEFRLevel,
  MATERIAL_LANGUAGES,
  MaterialLanguage,
} from '../../models/preferences.model';
import { ScrollService } from '../../shared/services/scroll.service';
import { ConfirmDialogComponent } from '../shared/confirm-dialog/confirm-dialog.component';
import { MarkdownLinkComponent } from '../shared/markdown-link.component';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDialogModule,
    MatSnackBarModule,
    MatTooltipModule,
    MarkdownLinkComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './library.component.html',
  styleUrls: ['./library.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LibraryComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly libraryService = inject(LibraryService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  readonly clipboardService = inject(ClipboardService);
  private readonly languageService = inject(LanguageService);
  private readonly router = inject(Router);
  private readonly scrollService = inject(ScrollService);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('promptViewer', { read: ElementRef })
  promptViewer?: ElementRef<HTMLElement>;

  searchForm = this.fb.group({
    category: this.fb.control<PromptCategory | null>(null),
    targetLanguage: this.fb.control<MaterialLanguage | null>(null),
    cefr: this.fb.control<CEFRLevel | null>(null),
    collection: this.fb.control<string | null>(null),
    searchTerm: this.fb.control(''),
  });
  readonly categories = PROMPT_CATEGORIES;
  readonly languages = MATERIAL_LANGUAGES;
  readonly cefrLevels = CEFR_LEVELS;
  private readonly prompts = signal<LibraryPrompt[]>([]);
  readonly hasEntries = computed(() => this.prompts().length > 0);
  private readonly query = signal<SearchQuery>({});
  private readonly selectedId = signal<LibraryPrompt['id'] | null>(null);
  readonly selectedPrompt = computed(() => {
    const id = this.selectedId();
    return id === null ? null : this.prompts().find(prompt => prompt.id === id) ?? null;
  });
  readonly filteredPrompts = computed(() =>
    this.libraryService.filterPrompts(this.prompts(), this.query())
  );
  readonly collections = computed(() => this.libraryService.collectionNames(this.prompts()));
  readonly isEditMode = signal(false);
  readonly saving = signal(false);
  readonly draft = this.fb.control('');

  ngOnInit(): void {
    this.refresh();
  }

  // Refresh after switching tabs, without replacing an open draft.
  @HostListener('document:visibilitychange')
  onVisibilityChange(): void {
    if (!document.hidden && !this.isEditMode()) this.refresh();
  }

  private refresh(): void {
    this.libraryService.getAllPrompts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: prompts => {
          this.prompts.set(prompts);
          // Deleting the last item in a collection also removes its filter option.
          const collection = this.searchForm.controls.collection;
          if (collection.value && !this.collections().includes(collection.value)) {
            collection.reset();
          }
          const active = this.query().collection;
          if (active && !this.collections().includes(active)) {
            this.query.update(query => ({ ...query, collection: null }));
          }
        },
        error: () => this.snackBar.open('Fehler beim Laden der Prompts', 'Schließen', {
          duration: 3000,
        }),
      });
  }

  onSearch(): void {
    const values = this.searchForm.getRawValue();
    this.query.set({ ...values, searchTerm: values.searchTerm.trim() });
  }

  resetSearch(): void {
    this.searchForm.reset();
    this.onSearch();
  }

  viewPrompt(prompt: LibraryPrompt): void {
    this.finishEditing().subscribe(proceed => {
      if (!proceed) return;
      this.selectedId.set(prompt.id);
      this.scrollService.reveal(() => this.promptViewer?.nativeElement);
    });
  }

  /** Download the whole library as a JSON backup file. */
  exportLibrary(): void {
    this.libraryService
      .getAllPrompts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: () => this.snackBar.open('Fehler beim Exportieren der Bibliothek', 'Schließen', { duration: 3000 }),
        next: prompts => {
          if (!prompts.length) {
            this.snackBar.open('Keine Prompts zum Exportieren vorhanden', 'Schließen', {
              duration: 3000,
            });
            return;
          }
          const payload = {
            app: 'lt-prompter',
            type: 'library-export',
            version: 1,
            exportedAt: new Date().toISOString(),
            prompts,
          };
          const blob = new Blob([JSON.stringify(payload, null, 2)], {
            type: 'application/json',
          });
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.download = `lt-prompter-bibliothek-${new Date()
            .toISOString()
            .slice(0, 10)}.json`;
          anchor.click();
          URL.revokeObjectURL(url);
          this.snackBar.open(
            `${prompts.length} Prompts exportiert`,
            'Schließen',
            { duration: 3000 }
          );
        },
      });
  }

  onImportFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    file
      .text()
      .then((text) => this.importLibrary(text))
      .catch(() => {
        this.snackBar.open('Die Datei konnte nicht gelesen werden', 'Schließen', {
          duration: 3000,
        });
      });
  }

  private importLibrary(text: string): void {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      this.snackBar.open('Ungültige Datei: kein gültiges JSON', 'Schließen', {
        duration: 3000,
      });
      return;
    }
    const { prompts: candidates, invalidCount } = parseLibraryImport(parsed);
    if (!candidates.length) {
      this.snackBar.open(
        'Keine gültigen Prompts in der Datei gefunden',
        'Schließen',
        { duration: 3000 }
      );
      return;
    }

    // Skip prompts that are already in the library (and repeats within the
    // file), so re-importing a backup does not duplicate everything.
    this.libraryService
      .getAllPrompts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (existing) => {
          const known = new Set(existing.map(promptFingerprint));
          const fresh = candidates.filter((prompt) => {
            const fingerprint = promptFingerprint(prompt);
            if (known.has(fingerprint)) return false;
            known.add(fingerprint);
            return true;
          });
          const duplicateCount = candidates.length - fresh.length;

          if (!fresh.length) {
            this.snackBar.open(
              'Alle Prompts aus der Datei sind bereits in Ihrer Bibliothek vorhanden',
              'Schließen',
              { duration: 4000 }
            );
            return;
          }
          this.confirmImport(fresh, duplicateCount, invalidCount);
        },
        error: (error: unknown) => this.reportImportError(error),
      });
  }

  private confirmImport(
    prompts: ImportablePrompt[],
    duplicateCount: number,
    invalidCount: number
  ): void {
    const skipped = [
      duplicateCount ? `${duplicateCount} bereits vorhanden` : '',
      invalidCount ? `${invalidCount} ungültig` : '',
    ].filter(Boolean);
    const skippedNote = skipped.length
      ? ` Übersprungen: ${skipped.join(', ')}.`
      : '';

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Bibliothek importieren?',
        message: `${prompts.length} neue Prompt(s) gefunden. Sie werden zusätzlich zu Ihrer bestehenden Bibliothek angelegt.${skippedNote}`,
        confirmText: 'Importieren',
        cancelText: 'Abbrechen',
      },
    });
    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((confirmed) => {
        if (!confirmed) return;
        forkJoin(prompts.map((p) => this.libraryService.addPrompt(p)))
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: () => {
              this.snackBar.open(
                `${prompts.length} Prompts importiert`,
                'Schließen',
                { duration: 3000 }
              );
              this.refresh();
            },
            error: (error: unknown) => {
              this.reportImportError(error);
              // Some prompts may have been written before the failure
              this.refresh();
            },
          });
      });
  }

  private reportImportError(error: unknown): void {
    console.error('Error importing prompts:', error);
    this.snackBar.open('Fehler beim Importieren der Prompts', 'Schließen', {
      duration: 3000,
    });
  }

  /** Reopen the prompt's saved editor configuration for regeneration. */
  openInEditor(prompt: LibraryPrompt): void {
    if (!prompt.editorConfig) return;
    this.router.navigate([prompt.editorConfig.route], {
      state: { editorConfig: prompt.editorConfig },
    });
  }

  closePrompt(): void {
    this.finishEditing().subscribe(proceed => {
      if (proceed) this.selectedId.set(null);
    });
  }

  toggleEditMode(): void {
    if (this.isEditMode()) {
      this.finishEditing().subscribe();
      return;
    }
    this.draft.setValue(this.selectedPrompt()?.content ?? '');
    this.isEditMode.set(true);
  }

  /** Don't leave a dirty draft until the choice and any write have completed.
   * Dismissing the dialog with Escape/backdrop keeps the draft open. */
  finishEditing(): Observable<boolean> {
    if (this.saving()) return of(false);
    const prompt = this.selectedPrompt();
    if (!this.isEditMode() || !prompt || this.draft.value === prompt.content) {
      this.isEditMode.set(false);
      return of(true);
    }

    const content = this.draft.value;
    const dialog = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Änderungen speichern?',
        message: 'Möchten Sie die Änderungen am Prompt speichern?',
        confirmText: 'Speichern',
        cancelText: 'Verwerfen',
      },
    });
    return dialog.afterClosed().pipe(
      switchMap(result => {
        if (result !== true) return of(result === false);
        if (!content.trim()) {
          this.snackBar.open('Der Prompt darf nicht leer sein.', 'Schließen', { duration: 3000 });
          return of(false);
        }
        this.saving.set(true);
        return this.libraryService.updatePrompt({ ...prompt, content }).pipe(
          map(updated => {
            this.prompts.update(items => items.map(item => item.id === updated.id ? updated : item));
            this.snackBar.open('Prompt aktualisiert', 'Schließen', { duration: 3000 });
            return true;
          }),
          catchError(() => {
            this.snackBar.open('Fehler beim Speichern. Ihre Änderungen bleiben im Editor.', 'Schließen', {
              duration: 4000,
            });
            return of(false);
          }),
          finalize(() => this.saving.set(false)),
        );
      }),
      tap(proceed => {
        if (proceed) this.isEditMode.set(false);
      }),
      takeUntilDestroyed(this.destroyRef),
    );
  }

  getLanguageCode(language: MaterialLanguage | null | undefined): string {
    return this.languageService.getSpellcheckCode(language);
  }

  displayLanguage(language: MaterialLanguage): string {
    return this.languageService.displayLanguage(language);
  }

  deletePrompt(prompt: LibraryPrompt): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Prompt löschen',
        message: 'Möchten Sie diesen Prompt wirklich löschen?',
        confirmText: 'Löschen',
        cancelText: 'Abbrechen',
      },
    });

    dialogRef.afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result) {
          this.libraryService.deletePrompt(prompt.id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: () => {
                this.refresh();
                if (this.selectedPrompt()?.id === prompt.id) {
                  this.isEditMode.set(false);
                  this.selectedId.set(null);
                }
                this.snackBar.open('Prompt gelöscht', 'Schließen', {
                  duration: 3000,
                });
              },
              error: (error: unknown) => {
                console.error('Error deleting prompt:', error);
                this.snackBar.open('Fehler beim Löschen des Prompts', 'Schließen', {
                  duration: 3000,
                });
              },
            });
        }
      });
  }

  getCategoryLabel(category: PromptCategory | undefined): string {
    if (!category) return 'Unbekannt';
    // Entries stored by older versions may carry an unknown category
    return PROMPT_CATEGORY_LABELS[category] ?? 'Unbekannt';
  }

  navigateToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
