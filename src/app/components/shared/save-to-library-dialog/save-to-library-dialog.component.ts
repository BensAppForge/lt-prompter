import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { LanguageService } from '../../../services/language.service';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import {
  ReactiveFormsModule,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import { MatChipInputEvent } from '@angular/material/chips';
import {
  LibraryPrompt,
  PROMPT_CATEGORY_LABELS,
  PromptCategory,
} from '../../../models/library.model';
import { Language, CEFRLevel } from '../../../models/preferences.model';

export interface SaveToLibraryDialogData {
  category: PromptCategory;
  targetLanguage: Language;
  cefr: CEFRLevel;
  content: string;
  name?: string;
  description?: string;
  tags?: string[];
  /** Preselected collection name. */
  collection?: string;
  /** Existing collection names for the autocomplete. */
  collections?: string[];
}

@Component({
  selector: 'app-save-to-library-dialog',
  standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatChipsModule,
    MatIconModule,
    ReactiveFormsModule,
  ],
  template: `
    <h2 mat-dialog-title>
      In Bibliothek speichern
    </h2>
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <mat-dialog-content>
        <div class="form-fields">
          <mat-form-field subscriptSizing="dynamic" appearance="outline" class="full-width">
            <mat-label>Name</mat-label>
            <input
              matInput
              formControlName="name"
              placeholder="Geben Sie einen Namen ein"
            />
            @if (form.controls.name.invalid) {
              <mat-error>Name ist erforderlich</mat-error>
            }
          </mat-form-field>

          <mat-form-field subscriptSizing="dynamic" appearance="outline" class="full-width">
            <mat-label>Beschreibung</mat-label>
            <textarea
              matInput
              formControlName="description"
              rows="3"
              placeholder="Beschreiben Sie den Prompt"
            ></textarea>
          </mat-form-field>

          <mat-form-field subscriptSizing="dynamic" appearance="outline" class="full-width">
            <mat-label>Sammlung (optional)</mat-label>
            <input
              matInput
              formControlName="collection"
              placeholder="z.B. Klasse 8b, Unit 3 …"
              [matAutocomplete]="collectionAuto"
            />
            <mat-autocomplete #collectionAuto="matAutocomplete">
              @for (option of filteredCollections(); track option) {
                <mat-option [value]="option">{{ option }}</mat-option>
              }
            </mat-autocomplete>
            <mat-hint>Zum Beispiel nach Klasse oder Unterrichtseinheit</mat-hint>
          </mat-form-field>

          <mat-form-field subscriptSizing="dynamic" appearance="outline" class="full-width">
            <mat-label>Tags</mat-label>
            <mat-chip-grid aria-label="Tags" #chipGrid>
              @for (tag of tags; track $index) {
                <mat-chip-row (removed)="removeTag(tag)">
                  {{ tag }}
                  <button type="button" matChipRemove [attr.aria-label]="tag + ' entfernen'">
                    <mat-icon>cancel</mat-icon>
                  </button>
                </mat-chip-row>
              }
            </mat-chip-grid>
            <input
              placeholder="Tag hinzufügen"
              [matChipInputFor]="chipGrid"
              (matChipInputTokenEnd)="addTag($event)"
            />
          </mat-form-field>

          <p class="details">
            {{ getCategoryLabel(data.category) }} · {{ language.displayLanguage(data.targetLanguage) }} · {{ data.cefr }}
          </p>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="onCancel()">Abbrechen</button>
        <button
          mat-raised-button
          color="primary"
          type="submit"
          [disabled]="!form.valid"
          class="save-button"
        >
          Speichern
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [
    `
      .form-fields {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .full-width {
        width: 100%;
      }

      .details {
        margin: 0;
        font-size: 0.9rem;
        color: var(--text-secondary);
      }

      mat-dialog-content {
        max-height: 60vh;
        overflow-y: auto;
      }

      mat-dialog-actions {
        padding: 12px 16px;
        margin: 0;

        .save-button {
          margin-left: 8px;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SaveToLibraryDialogComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly dialogRef = inject(MatDialogRef<SaveToLibraryDialogComponent>);
  readonly language = inject(LanguageService);
  readonly data = inject<SaveToLibraryDialogData>(MAT_DIALOG_DATA);

  tags: string[] = [];
  form = this.fb.group({
    name: [this.data.name || '', [Validators.required, Validators.pattern(/\S/)]],
    description: [this.data.description || ''],
    collection: [this.data.collection || ''],
  });

  constructor() {
    this.tags = this.data.tags || [];
  }

  filteredCollections(): string[] {
    const value = (this.form.get('collection')?.value || '').toLowerCase();
    return (this.data.collections ?? []).filter((c) =>
      c.toLowerCase().includes(value)
    );
  }

  onSubmit(): void {
    if (this.form.valid) {
      const collection = this.form.get('collection')?.value?.trim();
      const result: Partial<LibraryPrompt> = {
        name: this.form.controls.name.value.trim(),
        description: this.form.get('description')?.value ?? undefined,
        tags: this.tags,
        collection: collection || undefined,
      };
      this.dialogRef.close(result);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  addTag(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();

    if (value) {
      if (!this.tags.includes(value)) this.tags.push(value);
      event.chipInput!.clear();
    }
  }

  removeTag(tag: string): void {
    const index = this.tags.indexOf(tag);
    if (index >= 0) {
      this.tags.splice(index, 1);
    }
  }

  getCategoryLabel(category: PromptCategory): string {
    return PROMPT_CATEGORY_LABELS[category] || category;
  }
}
