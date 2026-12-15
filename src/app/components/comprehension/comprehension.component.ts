import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDialogModule } from '@angular/material/dialog';
import {
  NonNullableFormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import {
  ComprehensionExerciseType,
  ComprehensionSourceType,
  COMPREHENSION_EXERCISE_TYPES,
  READING_GOALS,
  ReadingGoal,
  SOURCE_TYPES,
  ComprehensionPromptConfig,
} from '../../models/comprehension.model';
import { LanguageFieldsComponent } from '../shared/language-fields.component';
import { PromptResultComponent } from '../shared/prompt-result.component';
import { PromptTemplateService } from '../../services/prompt-template.service';
import {
  BaseExerciseComponent,
  SaveToLibraryData,
} from '../shared/base-exercise.component';
import { OutputFormatFieldComponent } from '../shared/output-format-field/output-format-field.component';

@Component({
  selector: 'app-comprehension',
  standalone: true,
  imports: [
    LanguageFieldsComponent,
    PromptResultComponent,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatSliderModule,
    MatSlideToggleModule,
    ReactiveFormsModule,
    OutputFormatFieldComponent,
    MatDialogModule,
    MatSnackBarModule,
  ],
  templateUrl: './comprehension.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComprehensionComponent extends BaseExerciseComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly promptService = inject(PromptTemplateService);

  form: FormGroup;

  readonly exerciseTypes = COMPREHENSION_EXERCISE_TYPES;
  readonly goals = READING_GOALS;
  readonly sourceTypes = SOURCE_TYPES;

  // German translations for exercise types
  private readonly exerciseTypeTranslations: Record<
    ComprehensionExerciseType,
    string
  > = {
    'true-false': 'Richtig-Falsch-Aufgaben',
    'multiple-choice': 'Multiple-Choice-Fragen',
    matching: 'Zuordnungsaufgaben',
    'gapped-summary': 'Lückentext-Zusammenfassung',
  };

  // German translations for source types
  private readonly sourceTypeTranslations: Record<
    ComprehensionSourceType,
    string
  > = {
    docx: 'Word-Dokument',
    pdf: 'PDF-Dokument',
    screenshot: 'Screenshot',
    'copied-text': 'Kopierter Text',
  };

  constructor() {
    super();
    this.form = this.fb.group({
      targetLanguage: ['', Validators.required],
      cefr: ['', Validators.required],
      goal: this.fb.control<ReadingGoal>('mixed'),
      exercises: [[], [Validators.required, Validators.minLength(2)]],
      sourceType: ['', Validators.required],
      situationalContext: [''],
      situationalContextIsDialog: [false],
    });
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
      specifyCounts: this.specifyCounts(),
      itemCounts: this.itemCounts(),
    };
  }

  private applyEditorState(state: Record<string, unknown>): void {
    const form = (state['form'] ?? {}) as Record<string, unknown>;
    const exercises = Array.isArray(form['exercises'])
      ? form['exercises'].filter(type => this.exerciseTypes.includes(type))
      : [];
    const goal = this.goals.find(g => g.value === form['goal'])?.value ?? 'mixed';
    this.form.patchValue({ ...form, goal, exercises: [...new Set(exercises)] });
    this.specifyCounts.set(!!state['specifyCounts']);
    this.itemCounts.set(
      (state['itemCounts'] as Partial<
        Record<ComprehensionExerciseType, number>
      >) ?? {}
    );
  }

  isExerciseTypeSelected(type: ComprehensionExerciseType): boolean {
    const exercises = this.form.get('exercises')
      ?.value as ComprehensionExerciseType[];
    return exercises?.includes(type) ?? false;
  }

  // Optional per-exercise-type item counts
  readonly DEFAULT_ITEM_COUNT = 4;
  readonly specifyCounts = signal(false);
  readonly itemCounts = signal<
    Partial<Record<ComprehensionExerciseType, number>>
  >({});

  selectedExercises(): ComprehensionExerciseType[] {
    return (
      (this.form.get('exercises')?.value as ComprehensionExerciseType[]) || []
    );
  }

  getCount(type: ComprehensionExerciseType): number {
    return this.itemCounts()[type] ?? this.DEFAULT_ITEM_COUNT;
  }

  onCountChange(type: ComprehensionExerciseType, value: number): void {
    this.itemCounts.update((counts) => ({ ...counts, [type]: value }));
  }

  /** Live summary of the configured counts, e.g.
   * "Gesamt: 8 Aufgaben · Verhältnis 25 % : 75 %". */
  countSummary(): string {
    const types = this.selectedExercises();
    const total = types.reduce((sum, type) => sum + this.getCount(type), 0);
    if (types.length < 2) {
      return `Gesamt: ${total} Aufgaben`;
    }
    const ratio = types
      .map((type) => `${Math.round((this.getCount(type) / total) * 100)} %`)
      .join(' : ');
    return `Gesamt: ${total} Aufgaben · Verhältnis ${ratio}`;
  }

  onExerciseTypeChange(
    event: { checked: boolean },
    type: ComprehensionExerciseType
  ): void {
    this.form.get('exercises')?.markAsDirty();
    const exercises =
      (this.form.get('exercises')?.value as ComprehensionExerciseType[]) || [];

    if (event.checked && !exercises.includes(type)) {
      this.form.patchValue({
        exercises: [...exercises, type],
      });
    } else if (!event.checked && exercises.includes(type)) {
      this.form.patchValue({
        exercises: exercises.filter((t) => t !== type),
      });
    }
  }

  onSubmit(): void {
    if (this.form.valid) {
      const formValue = this.form.getRawValue();
      const config: ComprehensionPromptConfig = {
        targetLanguage: formValue.targetLanguage!,
        cefr: formValue.cefr!,
        exercises: formValue.exercises!,
        goal: formValue.goal,
        sourceType: formValue.sourceType!,
        situationalContext: formValue.situationalContext,
        isDialog: formValue.situationalContextIsDialog,
        itemCounts: this.specifyCounts()
          ? Object.fromEntries(
              this.selectedExercises().map((type) => [
                type,
                this.getCount(type),
              ])
            )
          : undefined,
      };

      this.commitGeneratedPrompt(
        this.promptService.generateComprehensionPrompt(config),
        this.buildSaveData()
      );
    }
  }

  getSourceTypeTranslation(type: ComprehensionSourceType): string {
    return this.sourceTypeTranslations[type] || type;
  }

  getExerciseTypeTranslation(type: ComprehensionExerciseType): string {
    return this.exerciseTypeTranslations[type] || type;
  }

  private buildSaveData(): SaveToLibraryData {
    const formValue = this.form.getRawValue();
    const exercises = formValue.exercises
      .map((ex: ComprehensionExerciseType) =>
        this.getExerciseTypeTranslation(ex)
      )
      .join(', ');

    return {
      category: 'comprehension',
      editorConfig: { route: '/comprehension', state: this.captureEditorState() },
      targetLanguage: formValue.targetLanguage,
      cefr: formValue.cefr,
      name: `Textverständnis - ${this.getSourceTypeTranslation(formValue.sourceType)}`,
      description: `Textverständnisübung für ${formValue.targetLanguage} (${formValue.cefr}) mit ${exercises}. Quelle: ${this.getSourceTypeTranslation(formValue.sourceType)}${formValue.situationalContext ? `. Kontext: ${formValue.situationalContext}` : ''}`,
      tags: ['comprehension', formValue.sourceType, ...formValue.exercises],
    };
  }
}
