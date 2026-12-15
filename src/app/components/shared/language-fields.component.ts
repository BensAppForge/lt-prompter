import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ControlContainer, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { CEFR_LEVELS, LANGUAGES } from '../../models/preferences.model';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-language-fields',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatSelectModule],
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-form-field appearance="outline" subscriptSizing="dynamic">
      <mat-label>Zielsprache</mat-label>
      <mat-select formControlName="targetLanguage" required>
        @for (lang of languages; track lang) {
          <mat-option [value]="lang">{{ language.displayLanguage(lang) }}</mat-option>
        }
      </mat-select>
      <mat-error>Bitte wählen Sie eine Zielsprache aus.</mat-error>
    </mat-form-field>
    <mat-form-field appearance="outline" subscriptSizing="dynamic">
      <mat-label>CEFR-Niveau</mat-label>
      <mat-select formControlName="cefr" required>
        @for (level of levels; track level) {
          <mat-option [value]="level">{{ level }}</mat-option>
        }
      </mat-select>
      <mat-error>Bitte wählen Sie ein Niveau aus.</mat-error>
    </mat-form-field>
  `,
  styles: [`
    :host {
      display: grid;
      gap: 16px;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 168px), 1fr));
      margin-bottom: 24px;
    }
  `],
})
export class LanguageFieldsComponent {
  readonly language = inject(LanguageService);
  readonly languages = LANGUAGES;
  readonly levels = CEFR_LEVELS;
}
