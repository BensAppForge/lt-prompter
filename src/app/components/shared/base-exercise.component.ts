import {
  computed,
  DestroyRef,
  Directive,
  inject,
  signal,
} from '@angular/core';
import { EMPTY, finalize, switchMap } from 'rxjs';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { CEFRLevel, MaterialLanguage } from '../../models/preferences.model';
import {
  isOutputFormat,
  OutputFormat,
} from '../../models/output-format.model';
import { appendOutputFormat } from '../../templates/output-format-prompts';
import {
  EditorConfig,
  PromptCategory,
} from '../../models/library.model';
import { LibraryService } from '../../services/library.service';
import { LanguageService } from '../../services/language.service';
import { SettingsService } from '../../services/settings.service';
import { SaveToLibraryDialogComponent } from './save-to-library-dialog/save-to-library-dialog.component';

/** Library metadata for a generated prompt. */
export interface SaveToLibraryData {
  category: PromptCategory;
  targetLanguage: MaterialLanguage;
  cefr: CEFRLevel | null;
  name: string;
  description: string;
  tags: string[];
  editorConfig?: EditorConfig;
}

/**
 * Base class for all exercise prompt-generator components.
 * Owns generation metadata, preferences and the library save workflow.
 *
 * Usage: extend this in each exercise component and use @Directive
 * (Angular requires the decorator for DI in base classes).
 */
@Directive()
export abstract class BaseExerciseComponent {
  // --- Injected services ---
  protected readonly destroyRef = inject(DestroyRef);
  protected readonly router = inject(Router);
  protected readonly dialog = inject(MatDialog);
  protected readonly snackBar = inject(MatSnackBar);
  protected readonly libraryService = inject(LibraryService);
  protected readonly languageService = inject(LanguageService);
  protected readonly settingsService = inject(SettingsService);

  readonly result = signal<{ text: string; lang: string } | null>(null);
  readonly generatedPrompt = computed(() => this.result()?.text ?? '');
  readonly savedText = signal<string | null>(null);
  readonly saving = signal(false);

  /**
   * Whether this editor shows the "Ausgabe als Datei" control. Editors whose
   * prompt has its own output (Korrektur page, persona chat) turn it off.
   */
  protected readonly offersFileOutput: boolean = true;

  /** File format the prompt should ask the AI tool for ("Ausgabe als Datei"). */
  readonly outputFormat = signal<OutputFormat>(
    this.settingsService.getSettings()().defaultOutputFormat
  );

  /** Library metadata captured when the displayed prompt was generated. */
  private saveData: SaveToLibraryData | null = null;

  /**
   * Editor state passed along when a saved prompt is opened from the library
   * ("Im Editor öffnen"). Returns null on a normal navigation.
   */
  protected consumeEditorConfig(): Record<string, unknown> | null {
    const navState =
      this.router.getCurrentNavigation()?.extras?.state ?? history.state;
    const config = (navState as Record<string, unknown> | undefined)?.[
      'editorConfig'
    ] as EditorConfig | undefined;
    const state = config?.state ?? null;
    if (state) {
      // Prompts saved before the option existed were generated without it
      const saved = state['outputFormat'];
      this.outputFormat.set(isOutputFormat(saved) ? saved : 'chat');
    }
    return state;
  }

  /**
   * The output format that applies to the prompt being generated. Override
   * where a file only makes sense for some settings.
   */
  protected effectiveOutputFormat(): OutputFormat {
    return this.offersFileOutput ? this.outputFormat() : 'chat';
  }

  /**
   * Prefill the form's targetLanguage/cefr controls with the defaults from
   * the settings page. Call once after building the form.
   */
  protected applyDefaultPreferences(form: {
    patchValue(value: Record<string, unknown>): void;
  }): void {
    const settings = this.settingsService.getSettings()();
    const patch: Record<string, unknown> = {};
    if (settings.defaultTargetLanguage) {
      patch['targetLanguage'] = settings.defaultTargetLanguage;
    }
    if (settings.defaultCefr) {
      patch['cefr'] = settings.defaultCefr;
    }
    if (Object.keys(patch).length) {
      form.patchValue(patch);
    }
  }

  // --- Navigation ---
  navigateToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  // --- Language ---
  getLanguageCode(language: MaterialLanguage | null | undefined): string {
    return this.languageService.getSpellcheckCode(language);
  }

  displayLanguage(lang: MaterialLanguage): string {
    return this.languageService.displayLanguage(lang);
  }

  /**
   * Commit a freshly generated prompt: discards any previous edit and
   * re-enables saving, so regeneration never shows stale edited text.
   *
   * `saveData` is the library metadata for exactly this prompt. It is
   * captured here rather than read from the form when saving, because the
   * form can be changed afterwards without regenerating — the saved entry
   * would then describe settings the prompt was never generated with.
   *
   * The file-output instruction ("Ausgabe als Datei") is appended here, so
   * every editor that offers the control gets it without further wiring.
   */
  protected commitGeneratedPrompt(
    prompt: string,
    saveData: SaveToLibraryData
  ): void {
    const editorConfig =
      saveData.editorConfig && this.offersFileOutput
        ? {
            ...saveData.editorConfig,
            state: {
              ...saveData.editorConfig.state,
              outputFormat: this.outputFormat(),
            },
          }
        : saveData.editorConfig;
    this.saveData = { ...saveData, editorConfig };
    this.result.set({
      text: saveData.targetLanguage === 'Deutsch' ? prompt :
        appendOutputFormat(prompt, saveData.targetLanguage, this.effectiveOutputFormat()),
      lang: this.getLanguageCode(saveData.targetLanguage),
    });
    this.savedText.set(null);
  }

  saveToLibrary(content = this.generatedPrompt()): void {
    const data = this.saveData;
    if (!data || this.saving() || !content.trim()) return;
    this.saving.set(true);
    this.libraryService.getCollections().pipe(
      switchMap(collections => this.dialog.open(SaveToLibraryDialogComponent, {
        width: '600px',
        maxWidth: '94vw',
        data: { ...data, tags: [...data.tags], content, collections },
      }).afterClosed()),
      switchMap(result => result ? this.libraryService.addPrompt({
        ...data,
        content,
        name: result.name,
        description: result.description,
        tags: result.tags ?? [],
        collection: result.collection,
      }) : EMPTY),
      finalize(() => this.saving.set(false)),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: () => {
        if (this.saveData === data) this.savedText.set(content);
        this.snackBar.open('Prompt in Bibliothek gespeichert', 'Schließen', { duration: 3000 });
      },
      error: () => this.snackBar.open('Fehler beim Speichern des Prompts', 'Schließen', {
        duration: 3000,
      }),
    });
  }
}
