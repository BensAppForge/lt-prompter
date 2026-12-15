import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';

import {
  FormArray,
  FormControl,
  ReactiveFormsModule,
  Validators,
  NonNullableFormBuilder,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSliderModule } from '@angular/material/slider';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { Language, CEFRLevel } from '../../models/preferences.model';
import {
  VocabularyPromptConfig,
  VocabularyExerciseType,
  VocabularyInputMode,
  VocabularySourceType,
  VOCABULARY_EXERCISE_TYPES,
  VOCABULARY_SOURCE_TYPES,
} from '../../models/vocabulary.model';
import { LanguageFieldsComponent } from '../shared/language-fields.component';
import { PromptResultComponent } from '../shared/prompt-result.component';
import { PromptTemplateService } from '../../services/prompt-template.service';
import {
  BaseExerciseComponent,
  SaveToLibraryData,
} from '../shared/base-exercise.component';
import { OutputFormatFieldComponent } from '../shared/output-format-field/output-format-field.component';

@Component({
  selector: 'app-vocabulary',
  standalone: true,
  imports: [
    LanguageFieldsComponent,
    PromptResultComponent,
    ReactiveFormsModule,
    OutputFormatFieldComponent,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSliderModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
    MatChipsModule,
    MatSlideToggleModule,
    MatCheckboxModule,
    MatSnackBarModule,
    MatDialogModule,
  ],
  templateUrl: './vocabulary.component.html',
  styleUrls: ['./vocabulary.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VocabularyComponent extends BaseExerciseComponent {
  private readonly promptTemplateService = inject(PromptTemplateService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly separatorKeysCodes = [ENTER, COMMA] as const;
  readonly pendingWord = this.fb.control('');

  readonly form = this.fb.group({
    targetLanguage: this.fb.control<Language | null>(null, Validators.required),
    cefr: this.fb.control<CEFRLevel | null>(null, Validators.required),
    exerciseTypes: this.fb.control<VocabularyExerciseType[]>([], [
      Validators.required,
      Validators.minLength(1),
    ]),
    words: this.fb.array<string>(
      [],
      [Validators.required, Validators.minLength(1)]
    ),
    situationalContext: this.fb.control(''),
    situationalContextIsDialog: this.fb.control(false),
  });

  readonly exerciseTypes = VOCABULARY_EXERCISE_TYPES;
  readonly sourceTypes = VOCABULARY_SOURCE_TYPES;

  constructor() {
    super();
    const editorState = this.consumeEditorConfig();
    if (editorState) {
      this.applyEditorState(editorState);
    } else {
      this.applyDefaultPreferences(this.form);
    }
  }

  private captureEditorState(): Record<string, unknown> {
    return {
      form: this.form.getRawValue(),
      inputMode: this.inputMode(),
      sourceType: this.sourceType(),
      specifyCounts: this.specifyCounts(),
      itemCounts: this.itemCounts(),
    };
  }

  private applyEditorState(state: Record<string, unknown>): void {
    if (state['inputMode']) {
      this.onInputModeChange(state['inputMode'] as VocabularyInputMode);
    }
    if (state['sourceType']) {
      this.sourceType.set(state['sourceType'] as VocabularySourceType);
    }
    const f = (state['form'] ?? {}) as Record<string, unknown>;
    // The state may come from an imported file, so don't trust its shape
    const savedWords = Array.isArray(f['words']) ? f['words'] : [];
    const savedTypes = Array.isArray(f['exerciseTypes'])
      ? f['exerciseTypes']
      : [];
    this.words.clear();
    savedWords
      .filter((word): word is string => typeof word === 'string')
      .forEach((word) => this.words.push(this.fb.control(word)));
    this.form.patchValue({
      targetLanguage: (f['targetLanguage'] as Language) ?? null,
      cefr: (f['cefr'] as CEFRLevel) ?? null,
      exerciseTypes: savedTypes.filter(
        (type): type is VocabularyExerciseType =>
          this.exerciseTypes.some((t) => t.value === type)
      ),
      situationalContext: (f['situationalContext'] as string) ?? '',
      situationalContextIsDialog: !!f['situationalContextIsDialog'],
    });
    this.specifyCounts.set(!!state['specifyCounts']);
    this.itemCounts.set(
      (state['itemCounts'] as Partial<
        Record<VocabularyExerciseType, number>
      >) ?? {}
    );
  }

  readonly inputMode = signal<VocabularyInputMode>('manual');
  readonly sourceType = signal<VocabularySourceType | null>(null);

  // Optional per-exercise-type item counts
  readonly DEFAULT_ITEM_COUNT = 4;
  readonly specifyCounts = signal(false);
  readonly itemCounts = signal<Partial<Record<VocabularyExerciseType, number>>>({});

  /** Selected types that can take an explicit count: all in file mode; in
   * manual mode only those whose count isn't dictated by the word list. */
  countableSelectedTypes(): typeof VOCABULARY_EXERCISE_TYPES {
    const selected = this.selectedExerciseTypes;
    return this.exerciseTypes.filter(
      (t) =>
        selected.includes(t.value) &&
        (this.inputMode() === 'file' || !t.countBoundToWords)
    );
  }

  /** True when the hint about word-list-bound types should be shown. */
  hasWordBoundSelection(): boolean {
    return (
      this.inputMode() === 'manual' &&
      this.exerciseTypes.some(
        (t) => t.countBoundToWords && this.selectedExerciseTypes.includes(t.value)
      )
    );
  }

  getCount(type: VocabularyExerciseType): number {
    return this.itemCounts()[type] ?? this.DEFAULT_ITEM_COUNT;
  }

  onCountChange(type: VocabularyExerciseType, value: number): void {
    this.itemCounts.update((counts) => ({ ...counts, [type]: value }));
  }

  /** True when every selected type has a slider, so the total/ratio summary
   * is meaningful (file mode, or manual mode without word-bound types). */
  allSelectedTypesCountable(): boolean {
    const selectedCount = this.selectedExerciseTypes.length;
    return (
      selectedCount > 0 &&
      this.countableSelectedTypes().length === selectedCount
    );
  }

  /** Live summary like "Gesamt: 8 Aufgaben · Verhältnis 25 % : 75 %". */
  countSummary(): string {
    const types = this.countableSelectedTypes();
    const total = types.reduce((sum, t) => sum + this.getCount(t.value), 0);
    if (types.length < 2) {
      return `Gesamt: ${total} Aufgaben`;
    }
    const ratio = types
      .map((t) => `${Math.round((this.getCount(t.value) / total) * 100)} %`)
      .join(' : ');
    return `Gesamt: ${total} Aufgaben · Verhältnis ${ratio}`;
  }

  canSubmit(): boolean {
    const { targetLanguage, cefr, exerciseTypes } = this.form.controls;
    if (!targetLanguage.valid || !cefr.valid || !exerciseTypes.valid) return false;
    return this.inputMode() === 'manual'
      ? this.words.valid || !!this.pendingWord.value.trim()
      : this.sourceType() !== null;
  }

  get selectedExerciseTypes(): VocabularyExerciseType[] {
    return this.form.get('exerciseTypes')?.value || [];
  }

  get hasGapFillingSelected(): boolean {
    return this.selectedExerciseTypes.includes('gap-filling');
  }

  /** Selected types that can be embedded in a situational context (running
   * text or sentences); matching, categorization and odd-one-out cannot. */
  private contextCapableSelectedTypes(): typeof VOCABULARY_EXERCISE_TYPES {
    const selected = this.selectedExerciseTypes;
    return this.exerciseTypes.filter(
      (t) => t.supportsContext && selected.includes(t.value)
    );
  }

  /** The context field is hidden once the selection contains only types
   * without a context — the prompt would ignore it. */
  showContextField(): boolean {
    return (
      this.selectedExerciseTypes.length === 0 ||
      this.contextCapableSelectedTypes().length > 0
    );
  }

  contextHint(): string {
    const capable = this.contextCapableSelectedTypes();
    const autoHint =
      'Falls nicht angegeben, wird automatisch ein passender Kontext generiert';
    if (
      capable.length === 0 ||
      capable.length === this.selectedExerciseTypes.length
    ) {
      return autoHint;
    }
    return `Gilt nur für: ${capable.map((t) => t.label).join(', ')}. ${autoHint}`;
  }

  isExerciseTypeSelected(type: VocabularyExerciseType): boolean {
    return this.selectedExerciseTypes.includes(type);
  }

  onExerciseTypeChange(event: { checked: boolean }, type: VocabularyExerciseType): void {
    this.form.controls.exerciseTypes.markAsDirty();
    const currentTypes = this.selectedExerciseTypes;
    if (event.checked && !currentTypes.includes(type)) {
      this.form.patchValue({
        exerciseTypes: [...currentTypes, type],
      });
    } else if (!event.checked && currentTypes.includes(type)) {
      this.form.patchValue({
        exerciseTypes: currentTypes.filter(t => t !== type),
      });
      if (type === 'gap-filling') {
        this.form.patchValue({ situationalContextIsDialog: false });
      }
    }
  }

  get words(): FormArray<FormControl<string>> {
    return this.form.get('words') as FormArray<FormControl<string>>;
  }

  addWordFromInput(): void {
    const value = this.pendingWord.value.trim();
    if (value) {
      this.words.push(this.fb.control(value));
    }
    this.pendingWord.reset();
  }

  /** Pasted word lists (comma-, semicolon-, tab- or newline-separated, e.g.
   * from a textbook PDF or spreadsheet) are split into individual chips. */
  onWordsPaste(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text') ?? '';
    if (!/[,;\t\n]/.test(text)) {
      return; // single word: keep default paste behaviour
    }
    event.preventDefault();
    // Pasting a list should not erase a partially populated input. Replace
    // selected text, keeping any other entries on either side of the paste.
    const input = event.target as HTMLInputElement;
    const before = input.value.slice(0, input.selectionStart ?? input.value.length);
    const after = input.value.slice(input.selectionEnd ?? input.value.length);
    [before, text, after].join('\n')
      .split(/[,;\t\n]+/)
      .map((word) => word.trim())
      .filter(Boolean)
      .forEach((word) => this.words.push(this.fb.control(word)));
    this.pendingWord.reset();
  }

  removeWord(index: number): void {
    this.words.removeAt(index);
  }

  onInputModeChange(mode: VocabularyInputMode): void {
    this.inputMode.set(mode);
    if (mode === 'manual') {
      this.sourceType.set(null);
      this.words.setValidators([Validators.required, Validators.minLength(1)]);
    } else {
      this.words.clearValidators();
    }
    this.words.updateValueAndValidity();
  }

  onSourceTypeChange(type: VocabularySourceType): void {
    this.sourceType.set(type);
  }

  onSubmit(): void {
    if (!this.canSubmit()) return;

    const mode = this.inputMode();
    if (mode === 'manual') this.addWordFromInput();
    const formValue = this.form.getRawValue();

    const config: VocabularyPromptConfig = {
      targetLanguage: formValue.targetLanguage!,
      cefr: formValue.cefr!,
      numberOfWords: mode === 'manual' ? formValue.words.length : 0,
      exerciseTypes: formValue.exerciseTypes!,
      wordList: mode === 'manual'
        ? formValue.words.map((word) => ({ word }))
        : [],
      situationalContext: formValue.situationalContext,
      isDialog: formValue.situationalContextIsDialog,
      inputMode: mode,
      sourceType: mode === 'file' ? this.sourceType() ?? undefined : undefined,
      itemCounts: this.specifyCounts()
        ? Object.fromEntries(
            this.countableSelectedTypes().map((t) => [
              t.value,
              this.getCount(t.value),
            ])
          )
        : undefined,
    };

    this.commitGeneratedPrompt(
      this.promptTemplateService.generateVocabularyPrompt(config),
      this.buildSaveData()
    );
  }

  private buildSaveData(): SaveToLibraryData {
    const formValue = this.form.getRawValue();
    const mode = this.inputMode();
    const sourceLabel = mode === 'manual'
      ? formValue.words.join(', ')
      : this.sourceTypes.find(s => s.value === this.sourceType())?.label ?? 'Datei';

    const tags = mode === 'manual'
      ? formValue.words
      : [this.sourceType() ?? 'file'];

    const types = formValue.exerciseTypes.map(value =>
      this.exerciseTypes.find(type => type.value === value)?.label
    ).join(', ');
    const description = `${this.displayLanguage(formValue.targetLanguage!)} (${formValue.cefr}) · ${types} · ${sourceLabel}`;

    return {
      category: 'vocabulary',
      editorConfig: { route: '/vocabulary', state: this.captureEditorState() },
      targetLanguage: formValue.targetLanguage!,
      cefr: formValue.cefr!,
      name: `Vokabelübung - ${sourceLabel}`,
      description,
      tags,
    };
  }
}
