import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import { CEFR_LEVELS, CEFRLevel, LANGUAGES, Language } from '../models/preferences.model';
import { isOutputFormat, OutputFormat } from '../models/output-format.model';

export enum ThemePreference {
  Light = 'light',
  Dark = 'dark',
  System = 'system'
}

interface AppSettings {
  themePreference: ThemePreference;
  /** Prefilled as Zielsprache in all exercise editors; null = no default. */
  defaultTargetLanguage: Language | null;
  /** Prefilled as CEFR-Niveau in all exercise editors; null = no default. */
  defaultCefr: CEFRLevel | null;
  /** Preselected as "Ausgabe als Datei" in the exercise editors. */
  defaultOutputFormat: OutputFormat;
}

const DEFAULT_SETTINGS: AppSettings = {
  themePreference: ThemePreference.System,
  defaultTargetLanguage: null,
  defaultCefr: null,
  defaultOutputFormat: 'chat'
};

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private readonly STORAGE_KEY = 'lt-prompter-settings';
  private readonly settings = signal<AppSettings>(this.loadSettings());

  /** Tracks the OS color-scheme preference reactively. */
  private readonly media = window.matchMedia('(prefers-color-scheme: dark)');
  private readonly systemPrefersDark = signal(this.media.matches);

  /** Single source of truth for the effective theme. */
  readonly isDarkMode = computed(() => {
    const preference = this.settings().themePreference;
    if (preference === ThemePreference.System) {
      return this.systemPrefersDark();
    }
    return preference === ThemePreference.Dark;
  });

  constructor() {
    // Automatically save settings when they change
    effect(() => {
      this.saveSettings(this.settings());
    });

    const update = (event: MediaQueryListEvent) => this.systemPrefersDark.set(event.matches);
    this.media.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => this.media.removeEventListener('change', update));
  }

  private loadSettings(): AppSettings {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(stored);
      if (!parsed || typeof parsed !== 'object') return DEFAULT_SETTINGS;
      return {
        themePreference: Object.values(ThemePreference).includes(parsed.themePreference)
          ? parsed.themePreference : DEFAULT_SETTINGS.themePreference,
        defaultTargetLanguage: LANGUAGES.includes(parsed.defaultTargetLanguage)
          ? parsed.defaultTargetLanguage : null,
        defaultCefr: CEFR_LEVELS.includes(parsed.defaultCefr) ? parsed.defaultCefr : null,
        defaultOutputFormat: isOutputFormat(parsed.defaultOutputFormat)
          ? parsed.defaultOutputFormat : DEFAULT_SETTINGS.defaultOutputFormat,
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  private saveSettings(settings: AppSettings): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Settings still work in memory when the browser blocks storage.
    }
  }

  getSettings() {
    return this.settings;
  }

  updateThemePreference(preference: ThemePreference) {
    this.settings.update(current => ({
      ...current,
      themePreference: preference
    }));
  }

  updateDefaultTargetLanguage(language: Language | null) {
    this.settings.update(current => ({
      ...current,
      defaultTargetLanguage: language
    }));
  }

  updateDefaultCefr(cefr: CEFRLevel | null) {
    this.settings.update(current => ({
      ...current,
      defaultCefr: cefr
    }));
  }

  updateDefaultOutputFormat(format: OutputFormat) {
    this.settings.update(current => ({
      ...current,
      defaultOutputFormat: format
    }));
  }
}
