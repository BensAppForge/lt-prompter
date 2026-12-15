import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSliderModule } from '@angular/material/slider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { TextFieldModule } from '@angular/cdk/text-field';
import {
  NonNullableFormBuilder,
  FormGroup,
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LanguageFieldsComponent } from '../shared/language-fields.component';
import { PromptResultComponent } from '../shared/prompt-result.component';
import { PromptTemplateService } from '../../services/prompt-template.service';
import { GRAMMAR_GOALS, GrammarGoal, GrammarPromptConfig } from '../../models/grammar.model';
import {
  BaseExerciseComponent,
  SaveToLibraryData,
} from '../shared/base-exercise.component';
import { OutputFormatFieldComponent } from '../shared/output-format-field/output-format-field.component';
import { Language, CEFRLevel, LANGUAGES, CEFR_LEVELS } from '../../models/preferences.model';

interface PhenomenonForm {
  description: FormControl<string>;
  hint: FormControl<string>;
  infinitives: FormControl<string>;
}

@Component({
  selector: 'app-grammar-con',
  standalone: true,
  imports: [
    LanguageFieldsComponent,
    PromptResultComponent,
    ReactiveFormsModule,
    OutputFormatFieldComponent,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSliderModule,
    MatSlideToggleModule,
    MatDialogModule,
    MatSnackBarModule,
    TextFieldModule,
  ],
  templateUrl: './grammar-con.component.html',
  styleUrls: ['./grammar-con.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrammarConComponent extends BaseExerciseComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly promptService = inject(PromptTemplateService);

  readonly goals = GRAMMAR_GOALS;
  readonly draft = this.fb.group({ description: '', hint: '' });
  readonly phenomena = this.fb.array<FormGroup<PhenomenonForm>>([]);
  readonly form = this.fb.group({
    targetLanguage: this.fb.control<Language | null>(null, Validators.required),
    cefr: this.fb.control<CEFRLevel | null>(null, Validators.required),
    goal: this.fb.control<GrammarGoal>('auto'),
    phenomena: this.phenomena,
    situationalContext: '',
    situationalContextIsDialog: false,
  });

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
      specifyInstances: this.specifyInstances(),
      instancesPerPhenomenon: this.instancesPerPhenomenon(),
    };
  }

  private applyEditorState(state: Record<string, unknown>): void {
    const f = (state['form'] ?? {}) as Record<string, unknown>;
    // The state may come from an imported file, so don't trust its shape
    const savedPhenomena: unknown[] = Array.isArray(f['phenomena'])
      ? f['phenomena']
      : [];
    savedPhenomena.forEach((entry) => {
      const { description, hint, infinitives } = (entry ?? {}) as Record<string, unknown>;
      if (typeof description === 'string') {
        this.addPhenomenon(
          description,
          typeof hint === 'string' ? hint : '',
          typeof infinitives === 'string' ? infinitives : ''
        );
      }
    });
    this.form.patchValue({
      targetLanguage: LANGUAGES.find(l => l === f['targetLanguage']) ?? null,
      cefr: CEFR_LEVELS.find(l => l === f['cefr']) ?? null,
      goal: this.goals.find(g => g.value === f['goal'])?.value ?? 'auto',
      situationalContext: typeof f['situationalContext'] === 'string' ? f['situationalContext'] : '',
      situationalContextIsDialog: f['situationalContextIsDialog'] === true,
    });
    const count = state['instancesPerPhenomenon'];
    if (typeof count === 'number' && Number.isInteger(count) && count >= 2 && count <= 10) {
      this.instancesPerPhenomenon.set(count);
      this.specifyInstances.set(state['specifyInstances'] === true);
    }
  }

  // Optional exact number of instances per phenomenon
  readonly specifyInstances = signal(false);
  readonly instancesPerPhenomenon = signal(3);

  addPhenomenon(description: string, hint = '', infinitives = ''): void {
    const trimmedDescription = description.trim();
    if (!trimmedDescription) return;

    this.phenomena.push(
      this.fb.group({
        description: [trimmedDescription, Validators.required],
        hint: [hint.trim()],
        infinitives,
      })
    );
  }

  addDraft(event?: Event): void {
    event?.preventDefault();
    const { description, hint } = this.draft.getRawValue();
    if (!description.trim()) return;
    this.addPhenomenon(description, hint);
    this.draft.reset();
  }

  // Keep multi-word verbs, reflexive particles, apostrophes and deliberate repeats.
  parseInfinitives(text: string): string[] {
    return text.split(/[,;\t\r\n]+/).map(entry => entry.trim()).filter(Boolean);
  }

  canSubmit(): boolean {
    const { description, hint } = this.draft.getRawValue();
    if (!description.trim() && (hint.trim() || !this.phenomena.length)) return false;
    return this.form.valid && (!this.specifyInstances() || this.phenomena.controls.every(
      p => this.parseInfinitives(p.controls.infinitives.value).length <= this.instancesPerPhenomenon()
    ));
  }

  removePhenomenon(index: number): void {
    this.phenomena.removeAt(index);
    this.phenomena.markAsDirty();
  }

  onSubmit(): void {
    if (!this.canSubmit()) return;
    // Include a final typed phenomenon even if the teacher skipped “Hinzufügen”.
    this.addDraft();
    const formValue = this.form.getRawValue();
    const config: GrammarPromptConfig = {
      targetLanguage: formValue.targetLanguage!,
      cefr: formValue.cefr!,
      goal: formValue.goal,
      phenomena: formValue.phenomena.map(p => ({
        description: p.description,
        hint: p.hint || undefined,
        infinitives: this.parseInfinitives(p.infinitives),
      })),
      situationalContext: formValue.situationalContext,
      situationalContextIsDialog: formValue.situationalContextIsDialog,
      instancesPerPhenomenon: this.specifyInstances()
        ? this.instancesPerPhenomenon()
        : undefined,
    };

    const prompt = this.promptService.generateGrammarPrompt(config, config.targetLanguage);
    this.commitGeneratedPrompt(prompt, this.buildSaveData());
  }

  private buildSaveData(): SaveToLibraryData {
    const formValue = this.form.getRawValue();
    const phenomena = formValue.phenomena.map((p) => p.description).join(', ');

    return {
      category: 'grammar',
      editorConfig: { route: '/grammar', state: this.captureEditorState() },
      targetLanguage: formValue.targetLanguage!,
      cefr: formValue.cefr!,
      name: `Grammatik - ${phenomena}`,
      description: `Grammatikübung für ${formValue.targetLanguage} (${
        formValue.cefr
      }) mit Fokus auf: ${phenomena}${
        formValue.situationalContext
          ? `. Kontext: ${formValue.situationalContext}`
          : ''
      }`,
      tags: [
        'grammar',
        ...formValue.phenomena.map((p) => p.description.toLowerCase()),
      ],
    };
  }
}
