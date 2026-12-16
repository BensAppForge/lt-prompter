import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TextFieldModule } from '@angular/cdk/text-field';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import {
  ClueStyle, MapMode, MarkdownContent, MarkdownEditor, MarkdownSource,
  MARKDOWN_SOURCES, MARKDOWN_TARGETS, PuzzleType,
} from '../../models/markdown.model';
import { EDITOR_ROUTES } from '../../models/library.model';
import { CEFR_LEVELS, CEFRLevel, MATERIAL_LANGUAGES, MaterialLanguage } from '../../models/preferences.model';
import { PromptTemplateService } from '../../services/prompt-template.service';
import { BaseExerciseComponent } from '../shared/base-exercise.component';
import { LanguageFieldsComponent } from '../shared/language-fields.component';
import { MarkdownLinkComponent } from '../shared/markdown-link.component';
import { PromptResultComponent } from '../shared/prompt-result.component';

function splitLines(raw: string, separator: RegExp): string[] {
  return raw.split(separator).map(s => s.trim()).filter(Boolean);
}

@Component({
  selector: 'app-markdown-editor',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatButtonModule, MatButtonToggleModule, MatCardModule,
    MatFormFieldModule, MatIconModule, MatInputModule, MatSelectModule, MatSlideToggleModule,
    LanguageFieldsComponent, MarkdownLinkComponent, PromptResultComponent, TextFieldModule,
  ],
  templateUrl: './markdown-editor.component.html',
  styleUrl: './markdown-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MarkdownEditorComponent extends BaseExerciseComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly prompts = inject(PromptTemplateService);
  protected override readonly offersFileOutput = false;
  readonly editor: MarkdownEditor = inject(ActivatedRoute).snapshot.data['editor'];
  readonly isMap = this.editor === 'mindmap';
  readonly target = MARKDOWN_TARGETS[this.editor];
  readonly sources = MARKDOWN_SOURCES;

  readonly form = this.fb.group({
    targetLanguage: this.fb.control<MaterialLanguage | null>(null, Validators.required),
    cefr: this.fb.control<CEFRLevel | null>(null),
    sourceType: this.fb.control<MarkdownSource>('topic'),
    topic: '',
    list: '',
    count: this.fb.control<number | null>(null, [Validators.min(1), Validators.pattern(/^\d+$/)]),
    focus: '',
    mode: this.fb.control<MapMode>('vocabulary'),
    branches: '',
    translations: false,
    puzzleType: this.fb.control<PuzzleType>('crossword'),
    clues: this.fb.control<ClueStyle>('definition'),
  });
  readonly fields = this.form.controls;

  constructor() {
    super();
    const saved = this.consumeEditorConfig();
    if (saved) this.restore(saved['form']);
    else this.applyDefaultPreferences(this.form);
    this.fields.targetLanguage.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.syncClues());
  }

  private restore(raw: unknown): void {
    if (!raw || typeof raw !== 'object') return;
    const f = raw as Record<string, unknown>;
    const text = (key: string) => {
      const value = f[key];
      return typeof value === 'string' ? value : '';
    };
    const count = f['count'];
    this.form.patchValue({
      targetLanguage: MATERIAL_LANGUAGES.find(l => l === f['targetLanguage']) ?? null,
      cefr: CEFR_LEVELS.find(l => l === f['cefr']) ?? null,
      sourceType: this.sources.find(s => s.value === f['sourceType'])?.value ?? 'topic',
      topic: text('topic'),
      list: text('list'),
      count: typeof count === 'number' && Number.isSafeInteger(count) && count > 0 ? count : null,
      focus: text('focus'),
      mode: f['mode'] === 'subject' ? 'subject' : 'vocabulary',
      branches: text('branches'),
      translations: f['translations'] === true,
      puzzleType: f['puzzleType'] === 'wordsearch' ? 'wordsearch' : 'crossword',
      clues: f['clues'] === 'none' || f['clues'] === 'german' ? f['clues'] : 'definition',
    });
    this.syncClues();
  }

  syncClues(): void {
    const { targetLanguage, clues, puzzleType } = this.fields;
    if ((targetLanguage.value === 'Deutsch' && clues.value === 'german') ||
        (puzzleType.value === 'crossword' && clues.value === 'none')) {
      clues.setValue('definition');
    }
  }

  get entries(): string[] {
    return splitLines(this.fields.list.value, /[,;\t\r\n]+/);
  }

  get branches(): string[] {
    return splitLines(this.fields.branches.value, /[\r\n]+/);
  }

  get example(): string {
    const language = this.fields.targetLanguage.value ?? 'English';
    const examples = {
      English: ['Travel', 'At the station', 'train', 'Vehicle that runs on rails', 'Democracy', 'Parliament', 'Passes laws'],
      italiano: ['Viaggi', 'In stazione', 'treno', 'Mezzo che viaggia sui binari', 'Democrazia', 'Parlamento', 'Approva le leggi'],
      français: ['Voyages', 'À la gare', 'train', 'Véhicule qui roule sur des rails', 'Démocratie', 'Parlement', 'Vote les lois'],
      español: ['Viajes', 'En la estación', 'tren', 'Vehículo que circula por raíles', 'Democracia', 'Parlamento', 'Aprueba leyes'],
      Deutsch: ['Reisen', 'Am Bahnhof', 'Zug', 'Fahrzeug auf Schienen', 'Demokratie', 'Parlament', 'Beschließt Gesetze'],
    };
    const [title, branch, word, clue, subject, institution, action] = examples[language];
    if (!this.isMap) {
      if (this.fields.clues.value === 'none') return word;
      return word + ',' + (this.fields.clues.value === 'german' ? 'Zug' : clue);
    }
    if (this.fields.mode.value === 'subject') return '# ' + subject + '\n## ' + institution + '\n- ' + action;
    const gloss = this.fields.translations.value && language !== 'Deutsch' ? ' (Zug)' : '';
    return '# ' + title + '\n## ' + branch + '\n- ' + word + gloss;
  }

  get listIssue(): string {
    if (this.fields.sourceType.value !== 'list') return '';
    const entries = this.entries;
    if (!entries.length) return 'Bitte geben Sie mindestens einen Eintrag ein.';
    if (!this.isMap && entries.some(s => /["=:]|\s[-–—]\s/.test(s))) {
      return 'Geben Sie nur die Lösungswörter ein. Die KI ergänzt bei Bedarf die Hinweise.';
    }
    const keys = entries.map(s => {
      const key = s.normalize('NFC').toUpperCase();
      return this.isMap ? key : key.replace(/[\s\p{P}]/gu, '');
    });
    if (keys.some(key => !key)) return 'Bitte prüfen Sie die Schreibweise Ihrer Lösungswörter.';
    if (new Set(keys).size !== entries.length) {
      return this.isMap ? 'Bitte entfernen Sie doppelte Einträge.' :
        'Zwei Einträge ergeben dasselbe Lösungswort. Bitte prüfen Sie die Liste.';
    }
    return '';
  }

  get branchIssue(): string {
    if (!this.isMap) return '';
    const branches = this.branches;
    if (new Set(branches.map(s => s.toLowerCase())).size !== branches.length) {
      return 'Bitte vergeben Sie jeden Hauptast nur einmal.';
    }
    const count = this.fields.sourceType.value === 'list' ? this.entries.length : this.fields.count.value;
    return count && branches.length > count
      ? 'Für jeden Hauptast wird mindestens ein Eintrag benötigt.' : '';
  }

  canSubmit(): boolean {
    const { targetLanguage, sourceType, topic, count } = this.fields;
    if (targetLanguage.invalid || this.branchIssue) return false;
    if (sourceType.value === 'list') return !this.listIssue;
    return count.valid && (count.value === null || Number.isSafeInteger(count.value)) &&
      (sourceType.value !== 'topic' || !!topic.value.trim());
  }

  private content(): MarkdownContent {
    const { sourceType, topic, count } = this.fields;
    const kind = sourceType.value;
    if (kind === 'list') return { kind, entries: this.entries };
    if (kind === 'topic') return { kind, topic: topic.value.trim(), count: count.value ?? undefined };
    return { kind, count: count.value ?? undefined };
  }

  onSubmit(): void {
    this.syncClues();
    const v = this.form.getRawValue();
    if (!v.targetLanguage || !this.canSubmit()) return;
    const source = this.content();
    const common = { targetLanguage: v.targetLanguage, cefr: v.cefr, source, focus: v.focus };
    const translations = v.mode === 'vocabulary' && v.targetLanguage !== 'Deutsch' && v.translations;
    const prompt = this.isMap
      ? this.prompts.generateMindmapPrompt({ ...common, mode: v.mode, branches: this.branches, translations })
      : this.prompts.generatePuzzlePrompt({ ...common, puzzleType: v.puzzleType, clues: v.clues });

    // Keep only active inputs in the portable snapshot, including the original list formatting.
    const form = {
      targetLanguage: v.targetLanguage, cefr: v.cefr, sourceType: source.kind, focus: v.focus,
      ...(source.kind === 'list' ? { list: v.list } : { count: v.count }),
      ...(source.kind === 'topic' ? { topic: v.topic } : {}),
      ...(this.isMap ? { mode: v.mode, branches: v.branches, translations }
        : { puzzleType: v.puzzleType, clues: v.clues }),
    };
    const title = this.isMap ? 'Mindmap' :
      v.puzzleType === 'crossword' ? 'Kreuzworträtsel' : 'Wortsuchrätsel';
    const subject = source.kind === 'topic' ? source.topic :
      source.kind === 'list' ? source.entries.slice(0, 3).join(', ') :
        this.sources.find(s => s.value === source.kind)!.label;
    this.commitGeneratedPrompt(prompt, {
      category: this.editor,
      targetLanguage: v.targetLanguage,
      cefr: v.cefr,
      name: title + ' – ' + subject.slice(0, 80),
      description: [this.target.name, subject, v.focus.trim()].filter(Boolean).join(' · '),
      tags: [title, this.target.name],
      editorConfig: { route: EDITOR_ROUTES[this.editor], state: { form } },
    });
  }
}
