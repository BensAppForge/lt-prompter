import { TestBed } from '@angular/core/testing';
import { SettingsService, ThemePreference } from './settings.service';

describe('SettingsService', () => {
  const key = 'lt-prompter-settings';
  afterEach(() => localStorage.removeItem(key));

  it('ignores invalid defaults while preserving valid settings', () => {
    localStorage.setItem(key, JSON.stringify({
      themePreference: 'dark', defaultTargetLanguage: 'invalid',
      defaultCefr: 'B9', defaultOutputFormat: 'pdf',
    }));
    const settings = TestBed.inject(SettingsService).getSettings()();
    expect(settings).toEqual({
      themePreference: ThemePreference.Dark, defaultTargetLanguage: null,
      defaultCefr: null, defaultOutputFormat: 'pdf',
    });
  });
});
