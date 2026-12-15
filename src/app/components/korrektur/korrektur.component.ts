import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';

import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {
  NonNullableFormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  KorrekturAudience,
  KorrekturHintLanguage,
  KorrekturSourceType,
  KorrekturPromptConfig,
  KORREKTUR_AUDIENCES,
  KORREKTUR_CRITERIA_SOURCE_TYPES,
  KORREKTUR_FOCUS_LIMITS,
  KORREKTUR_HINT_LANGUAGES,
} from '../../models/korrektur.model';
import { LanguageFieldsComponent } from '../shared/language-fields.component';
import { PromptResultComponent } from '../shared/prompt-result.component';
import { PromptTemplateService } from '../../services/prompt-template.service';
import {
  BaseExerciseComponent,
  SaveToLibraryData,
} from '../shared/base-exercise.component';

@Component({
  selector: 'app-korrektur',
  standalone: true,
  imports: [
    LanguageFieldsComponent,
    PromptResultComponent,
    MatButtonModule,
    MatButtonToggleModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatSliderModule,
    MatSnackBarModule,
    MatDialogModule,
    MatCheckboxModule,
    ReactiveFormsModule,
  ],
  templateUrl: './korrektur.component.html',
  styleUrls: ['./korrektur.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KorrekturComponent extends BaseExerciseComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly promptService = inject(PromptTemplateService);

  // The prompt builds its own HTML page with a PDF export
  protected override readonly offersFileOutput = false;

  form: FormGroup;
  readonly sourceTypes: KorrekturSourceType[] = [
    'copied-text',
    'pdf',
    'screenshot',
  ];
  readonly criteriaSourceTypes = KORREKTUR_CRITERIA_SOURCE_TYPES;
  readonly audiences = KORREKTUR_AUDIENCES;
  readonly hintLanguages = KORREKTUR_HINT_LANGUAGES;
  readonly focusLimits = KORREKTUR_FOCUS_LIMITS;

  /** Learner page: how many error points it shows. */
  readonly focusPoints = signal<number>(KORREKTUR_FOCUS_LIMITS.default);

  private readonly sourceTypeLabels: Record<KorrekturSourceType, string> = {
    'copied-text': 'Kopierter Text',
    pdf: 'PDF',
    screenshot: 'Screenshot',
  };

  constructor() {
    super();
    this.form = this.fb.group({
      targetLanguage: ['', Validators.required],
      cefr: ['', Validators.required],
      sourceType: ['', Validators.required],
      audience: ['teacher' as KorrekturAudience],
      revealOnTap: [true],
      hintLanguage: ['target' as KorrekturHintLanguage],
      includeFeedback: [false],
      providesCriteria: [false],
      criteriaSourceType: [''],
    });
    const editorState = this.consumeEditorConfig();
    if (editorState) {
      this.applyEditorState(editorState);
    } else {
      this.applyDefaultPreferences(this.form);
    }
  }

  private captureEditorState(): Record<string, unknown> {
    return { form: this.form.getRawValue(), focusPoints: this.focusPoints() };
  }

  private applyEditorState(state: Record<string, unknown>): void {
    this.form.patchValue((state['form'] ?? {}) as Record<string, unknown>);
    // Prompts saved before the learner page existed have none of these
    const { audience, hintLanguage, revealOnTap } = this.form.getRawValue();
    if (!this.audiences.some((option) => option.value === audience)) {
      this.form.patchValue({ audience: 'teacher' });
    }
    if (!this.hintLanguages.some((option) => option.value === hintLanguage)) {
      this.form.patchValue({ hintLanguage: 'target' });
    }
    if (typeof revealOnTap !== 'boolean') {
      this.form.patchValue({ revealOnTap: true });
    }
    const points = state['focusPoints'];
    if (
      typeof points === 'number' &&
      Number.isInteger(points) &&
      points >= KORREKTUR_FOCUS_LIMITS.min &&
      points <= KORREKTUR_FOCUS_LIMITS.max
    ) {
      this.focusPoints.set(points);
    }
  }

  isLearnerMode(): boolean {
    return this.form.controls['audience'].value === 'learner';
  }

  audienceHint(): string {
    const audience = this.form.controls['audience'].value;
    return this.audiences.find((a) => a.value === audience)?.hint ?? '';
  }

  canSubmit(): boolean {
    const { includeFeedback, providesCriteria, criteriaSourceType } =
      this.form.getRawValue();
    return (
      this.form.valid &&
      (!includeFeedback || !providesCriteria || !!criteriaSourceType)
    );
  }

  onSubmit(): void {
    if (this.canSubmit()) {
      const formValue = this.form.getRawValue();
      const config: KorrekturPromptConfig = {
        targetLanguage: formValue.targetLanguage!,
        cefr: formValue.cefr!,
        sourceType: formValue.sourceType!,
        includeFeedback: formValue.includeFeedback,
        criteriaSourceType:
          formValue.includeFeedback && formValue.providesCriteria
            ? formValue.criteriaSourceType || undefined
            : undefined,
        audience: formValue.audience,
        ...(this.isLearnerMode()
          ? {
              focusPoints: this.focusPoints(),
              revealOnTap: formValue.revealOnTap,
              hintLanguage: formValue.hintLanguage,
            }
          : {}),
      };

      this.commitGeneratedPrompt(
        this.promptService.generateKorrekturPrompt(config),
        this.buildSaveData()
      );
    }
  }

  private buildSaveData(): SaveToLibraryData {
    const formValue = this.form.getRawValue();
    const sourceLabel =
      this.sourceTypeLabels[formValue.sourceType as KorrekturSourceType] ??
      formValue.sourceType;
    const feedbackSuffix = formValue.includeFeedback
      ? ' mit schriftlichem Feedback zu Struktur und Inhalt'
      : '';
    const learner = this.isLearnerMode();
    return {
      category: 'korrektur',
      editorConfig: { route: '/korrektur', state: this.captureEditorState() },
      targetLanguage: formValue.targetLanguage,
      cefr: formValue.cefr,
      name: learner
        ? `Korrektur für Lernende - ${formValue.cefr}`
        : `Korrektur - ${formValue.cefr}`,
      description: learner
        ? `Korrekturprompt für Lernende, ${formValue.targetLanguage} (${formValue.cefr}), ${this.focusPoints()} Fehlerschwerpunkte, basierend auf ${sourceLabel}${feedbackSuffix}`
        : `Korrekturprompt für ${formValue.targetLanguage} (${formValue.cefr}) basierend auf ${sourceLabel}${feedbackSuffix}`,
      tags: learner
        ? ['korrektur', formValue.sourceType, 'Lernende']
        : ['korrektur', formValue.sourceType],
    };
  }
}
