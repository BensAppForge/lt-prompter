import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { RouterModule } from '@angular/router';
import { SettingsService, ThemePreference } from '../../services/settings.service';
import { LanguageService } from '../../services/language.service';
import { CEFR_LEVELS, LANGUAGES, CEFRLevel, Language } from '../../models/preferences.model';
import { OUTPUT_FORMATS, OutputFormat } from '../../models/output-format.model';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatRadioModule,
    MatFormFieldModule,
    MatSelectModule,
    RouterModule
  ],
  template: `
    <div class="page-container">
      <div class="back-button-container">
        <button mat-icon-button routerLink="/dashboard" aria-label="Zurück zum Dashboard">
          <mat-icon>arrow_back</mat-icon>
        </button>
      </div>

      <mat-card class="settings-container">
        <mat-card-header>
          <mat-card-title role="heading" aria-level="1">Einstellungen</mat-card-title>
          <mat-card-subtitle>Passen Sie das Erscheinungsbild und weitere Optionen an</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <section class="settings-section">
            <h2>Erscheinungsbild</h2>
            <div class="theme-options">
              <mat-radio-group aria-label="Erscheinungsbild"
                [value]="settingsService.getSettings()().themePreference"
                (change)="onThemeChange($event.value)"
                class="theme-radio-group"
              >
                <mat-radio-button [value]="ThemePreference.Light" class="theme-option">
                  <div class="theme-option-content">
                    <mat-icon>light_mode</mat-icon>
                    <div class="theme-option-text">
                      <div class="theme-option-title">Hell</div>
                      <div class="theme-option-description">Helles Design für gute Lesbarkeit bei Tageslicht</div>
                    </div>
                  </div>
                </mat-radio-button>

                <mat-radio-button [value]="ThemePreference.Dark" class="theme-option">
                  <div class="theme-option-content">
                    <mat-icon>dark_mode</mat-icon>
                    <div class="theme-option-text">
                      <div class="theme-option-title">Dunkel</div>
                      <div class="theme-option-description">Dunkles Design für ermüdungsfreies Arbeiten</div>
                    </div>
                  </div>
                </mat-radio-button>

                <mat-radio-button [value]="ThemePreference.System" class="theme-option">
                  <div class="theme-option-content">
                    <mat-icon>settings_suggest</mat-icon>
                    <div class="theme-option-text">
                      <div class="theme-option-title">Systemeinstellung</div>
                      <div class="theme-option-description">Folgt automatisch der Einstellung Ihres Betriebssystems</div>
                    </div>
                  </div>
                </mat-radio-button>
              </mat-radio-group>
            </div>
          </section>

          <section class="settings-section">
            <h2>Standardwerte für neue Prompts</h2>
            <p class="section-description">
              Diese Werte werden in allen Übungseditoren vorausgefüllt und können dort
              jederzeit geändert werden.
            </p>
            <div class="defaults-row">
              <mat-form-field appearance="outline" subscriptSizing="dynamic" floatLabel="always">
                <mat-label>Standard-Zielsprache</mat-label>
                <mat-select placeholder="Keine Vorgabe"
                  [value]="settingsService.getSettings()().defaultTargetLanguage"
                  (selectionChange)="onDefaultLanguageChange($event.value)">
                  <mat-option [value]="null">Keine Vorgabe</mat-option>
                  @for (lang of languages; track lang) {
                    <mat-option [value]="lang">{{ displayLanguage(lang) }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline" subscriptSizing="dynamic" floatLabel="always">
                <mat-label>Standard-Niveau (CEFR)</mat-label>
                <mat-select placeholder="Keine Vorgabe"
                  [value]="settingsService.getSettings()().defaultCefr"
                  (selectionChange)="onDefaultCefrChange($event.value)">
                  <mat-option [value]="null">Keine Vorgabe</mat-option>
                  @for (level of cefrLevels; track level) {
                    <mat-option [value]="level">{{ level }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="output-format-default">
                <mat-label>Standard-Ausgabe als Datei</mat-label>
                <mat-select
                  [value]="settingsService.getSettings()().defaultOutputFormat"
                  (selectionChange)="onDefaultOutputFormatChange($event.value)">
                  @for (format of outputFormats; track format.value) {
                    <mat-option [value]="format.value">{{ format.label }}</mat-option>
                  }
                </mat-select>
                <mat-hint>
                  Lässt die Prompts eine fertige Word- oder PDF-Datei anfordern. Nicht jedes
                  KI-Tool kann Dateien erstellen.
                </mat-hint>
              </mat-form-field>
            </div>
          </section>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .settings-section {
      margin: 0 0 24px;

      h2 {
        color: var(--text-color);
        font-size: 1.1rem;
        margin-bottom: 16px;
      }
    }

    .theme-radio-group {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .theme-option {
      margin: 0;
      
      ::ng-deep .mdc-form-field {
        width: 100%;
      }
    }

    .theme-option-content {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 0;
      
      .mat-icon {
        color: var(--text-secondary);
      }
    }

    .theme-option-text {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .theme-option-title {
      color: var(--text-color);
      font-weight: 500;
    }

    .theme-option-description {
      color: var(--text-secondary);
      font-size: 0.9rem;
    }

    .section-description {
      color: var(--text-secondary);
      font-size: 0.9rem;
      margin: 0 0 16px;
    }

    .defaults-row {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;

      mat-form-field {
        flex: 1;
        min-width: min(220px, 100%);
      }

      .output-format-default {
        flex-basis: 100%;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  settingsService = inject(SettingsService);
  private readonly languageService = inject(LanguageService);
  ThemePreference = ThemePreference;

  readonly languages = LANGUAGES;
  readonly cefrLevels = CEFR_LEVELS;
  readonly outputFormats = OUTPUT_FORMATS;

  displayLanguage(language: Language): string {
    return this.languageService.displayLanguage(language);
  }

  onThemeChange(preference: ThemePreference) {
    this.settingsService.updateThemePreference(preference);
  }

  onDefaultLanguageChange(language: Language | null) {
    this.settingsService.updateDefaultTargetLanguage(language);
  }

  onDefaultCefrChange(cefr: CEFRLevel | null) {
    this.settingsService.updateDefaultCefr(cefr);
  }

  onDefaultOutputFormatChange(format: OutputFormat) {
    this.settingsService.updateDefaultOutputFormat(format);
  }
}
