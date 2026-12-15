import { Injectable } from '@angular/core';
import { MaterialLanguage } from '../models/preferences.model';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private readonly languageCodes: Record<MaterialLanguage, string> = {
    Deutsch: 'de',
    'English': 'en',
    'español': 'es',
    'français': 'fr',
    'italiano': 'it'
  };

  private readonly spellcheckCodes: Record<MaterialLanguage, string> = {
    Deutsch: 'de-DE',
    'English': 'en-GB',
    'français': 'fr-FR',
    'español': 'es-ES',
    'italiano': 'it-IT'
  };

  getLanguageCode(language: MaterialLanguage): string {
    return this.languageCodes[language] || 'en';
  }

  getSpellcheckCode(language: MaterialLanguage | null | undefined): string {
    if (!language) return 'en-GB';
    return this.spellcheckCodes[language] || 'en-GB';
  }

  displayLanguage(language: MaterialLanguage): string {
    return language.charAt(0).toUpperCase() + language.slice(1);
  }
}
