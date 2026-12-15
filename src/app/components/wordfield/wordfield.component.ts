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
import { MatInputModule } from '@angular/material/input';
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
import { OutputFormat } from '../../models/output-format.model';
import {
  WordfieldPromptConfig,
  WordfieldSourceType,
  WORDFIELD_SOURCE_TYPES,
  WordfieldOutputType,
  WORDFIELD_OUTPUT_TYPES,
} from '../../models/wordfield.model';
import { LanguageFieldsComponent } from '../shared/language-fields.component';
import { PromptResultComponent } from '../shared/prompt-result.component';
import { PromptTemplateService } from '../../services/prompt-template.service';
import {
  BaseExerciseComponent,
  SaveToLibraryData,
} from '../shared/base-exercise.component';
import { OutputFormatFieldComponent } from '../shared/output-format-field/output-format-field.component';

@Component({
  selector: 'app-wordfield',
  standalone: true,
  imports: [
    LanguageFieldsComponent,
    PromptResultComponent,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatCheckboxModule,
    MatSliderModule,
    MatSlideToggleModule,
    MatSnackBarModule,
    MatDialogModule,
    ReactiveFormsModule,
    OutputFormatFieldComponent,
  ],
  templateUrl: './wordfield.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WordfieldComponent extends BaseExerciseComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly promptService = inject(PromptTemplateService);

  form: FormGroup;

  readonly sourceTypes = WORDFIELD_SOURCE_TYPES;
  readonly outputTypes = WORDFIELD_OUTPUT_TYPES;

  // Optional explicit number of word-field entries
  readonly specifyWordCount = signal(false);
  readonly wordCount = signal(20);

  // German translations for source types
  private readonly sourceTypeTranslations: Record<WordfieldSourceType, string> =
    {
      topic: 'Thema (ohne Quelle)',
      image: 'Bild',
      docx: 'Word-Dokument',
      pdf: 'PDF-Dokument',
      'copied-text': 'Kopierter Text',
    };

  // German translations for output types
  private readonly outputTypeTranslations: Record<WordfieldOutputType, string> =
    {
      table: 'Tabelle',
      markdown: 'Markdown für Mind-Mapping',
    };

  constructor() {
    super();
    this.form = this.fb.group({
      targetLanguage: ['', Validators.required],
      cefr: ['', Validators.required],
      sourceType: ['', Validators.required],
      outputType: ['', Validators.required],
      topic: [''],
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
      specifyWordCount: this.specifyWordCount(),
      wordCount: this.wordCount(),
    };
  }

  private applyEditorState(state: Record<string, unknown>): void {
    this.form.patchValue((state['form'] ?? {}) as Record<string, unknown>);
    this.specifyWordCount.set(!!state['specifyWordCount']);
    if (typeof state['wordCount'] === 'number') {
      this.wordCount.set(state['wordCount']);
    }
  }

  /**
   * Markdown for a mind-mapping app is meant to be copied or imported as
   * text, so a Word/PDF file is only offered for the table.
   */
  offersFileForCurrentOutput(): boolean {
    return this.form.controls['outputType'].value !== 'markdown';
  }

  protected override effectiveOutputFormat(): OutputFormat {
    return this.offersFileForCurrentOutput() ? this.outputFormat() : 'chat';
  }

  /** Without a source the teacher describes the word field in a text field. */
  usesTopic(): boolean {
    return this.form.controls['sourceType'].value === 'topic';
  }

  private topicText(): string {
    const topic = this.form.controls['topic'].value;
    return typeof topic === 'string' ? topic.replace(/\s+/g, ' ').trim() : '';
  }

  canSubmit(): boolean {
    return this.form.valid && (!this.usesTopic() || !!this.topicText());
  }

  onSubmit(): void {
    if (this.canSubmit()) {
      const formValue = this.form.getRawValue();
      const config: WordfieldPromptConfig = {
        targetLanguage: formValue.targetLanguage!,
        cefr: formValue.cefr!,
        sourceType: formValue.sourceType!,
        outputType: formValue.outputType!,
        topic: this.usesTopic() ? this.topicText() : undefined,
        wordCount: this.specifyWordCount() ? this.wordCount() : undefined,
      };

      this.commitGeneratedPrompt(
        this.promptService.generateWordfieldPrompt(config),
        this.buildSaveData()
      );
    }
  }


  getSourceTypeTranslation(type: WordfieldSourceType): string {
    return this.sourceTypeTranslations[type] || type;
  }

  getOutputTypeTranslation(type: WordfieldOutputType): string {
    return this.outputTypeTranslations[type] || type;
  }

  private buildSaveData(): SaveToLibraryData {
    const formValue = this.form.getRawValue();
    const output = this.getOutputTypeTranslation(formValue.outputType);
    const language = formValue.targetLanguage;
    const topic = this.topicText();
    const fromTopic = this.usesTopic();
    const source = this.getSourceTypeTranslation(formValue.sourceType);
    // Keep the card title short even for a long description
    const shortTopic = topic.length > 60 ? topic.slice(0, 57) + '…' : topic;
    return {
      category: 'wordfield',
      editorConfig: { route: '/wordfield', state: this.captureEditorState() },
      targetLanguage: formValue.targetLanguage,
      cefr: formValue.cefr,
      name: fromTopic
        ? `Wortfeld - ${shortTopic} (${output})`
        : `Wortfeld - ${source} (${output})`,
      description: fromTopic
        ? `Wortfeld für ${language} (${formValue.cefr}) zum Thema „${topic}“, Ausgabe als ${output}`
        : `Wortfeld für ${language} (${formValue.cefr}) basierend auf ${source}, Ausgabe als ${output}`,
      tags: ['wordfield', formValue.sourceType, formValue.outputType],
    };
  }
}
