import { Injectable, inject } from '@angular/core';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { Observable, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { LibraryPrompt, PromptCategory } from '../models/library.model';
import { MaterialLanguage, CEFRLevel } from '../models/preferences.model';

export interface SearchQuery {
  category?: PromptCategory | null;
  targetLanguage?: MaterialLanguage | null;
  cefr?: CEFRLevel | null;
  collection?: string | null;
  searchTerm?: string;
}

@Injectable({
  providedIn: 'root',
})
export class LibraryService {
  private readonly db = inject(NgxIndexedDBService);
  private readonly storeName = 'library';

  addPrompt(
    prompt: Omit<LibraryPrompt, 'id' | 'createdAt' | 'updatedAt' | 'lastUsed'>
  ): Observable<LibraryPrompt> {
    const now = new Date();
    const newPrompt: Omit<LibraryPrompt, 'id'> = {
      ...prompt,
      createdAt: now,
      updatedAt: now,
      lastUsed: now,
    };

    // ngx-indexed-db returns the inserted row, including its generated key.
    return this.db.add(this.storeName, newPrompt);
  }

  updatePrompt(prompt: LibraryPrompt): Observable<LibraryPrompt> {
    return this.db.update(this.storeName, {
      ...prompt,
      updatedAt: new Date(),
    });
  }

  deletePrompt(id: LibraryPrompt['id']): Observable<void> {
    // delete() also reads back the entire store before the library refreshes.
    return this.db.deleteByKey(this.storeName, id).pipe(map(() => undefined));
  }

  getPrompt(id: LibraryPrompt['id']): Observable<LibraryPrompt | null> {
    return this.db.getByKey<LibraryPrompt | undefined>(this.storeName, id).pipe(
      switchMap(prompt => {
        if (!prompt) return of(null);
        // A failed timestamp update should not hide a readable prompt.
        return this.db.update(this.storeName, { ...prompt, lastUsed: new Date() }).pipe(
          catchError(() => of(prompt))
        );
      })
    );
  }

  getAllPrompts(): Observable<LibraryPrompt[]> {
    return this.db.getAll<LibraryPrompt>(this.storeName);
  }

  /** Distinct collection names across all saved prompts, sorted. */
  getCollections(): Observable<string[]> {
    return this.getAllPrompts().pipe(map(prompts => this.collectionNames(prompts)));
  }

  collectionNames(prompts: LibraryPrompt[]): string[] {
    const names = prompts
      .map(prompt => prompt.collection)
      .filter((name): name is string => typeof name === 'string' && !!name.trim());
    return [...new Set(names)].sort((a, b) => a.localeCompare(b, 'de'));
  }

  searchPrompts(query: SearchQuery): Observable<LibraryPrompt[]> {
    return this.getAllPrompts().pipe(
      map((prompts) => this.filterPrompts(prompts, query))
    );
  }

  /** Applies a search query to an already loaded list of prompts. */
  filterPrompts(prompts: LibraryPrompt[], query: SearchQuery): LibraryPrompt[] {
    return prompts.filter((prompt) => {
      const matchesCategory =
        !query.category || prompt.category === query.category;
      const matchesLanguage =
        !query.targetLanguage ||
        prompt.targetLanguage === query.targetLanguage;
      const matchesCefr = !query.cefr || prompt.cefr === query.cefr;
      const matchesCollection =
        !query.collection || prompt.collection === query.collection;
      const matchesSearch =
        !query.searchTerm || this.matchesSearchTerm(prompt, query.searchTerm);

      return (
        matchesCategory &&
        matchesLanguage &&
        matchesCefr &&
        matchesCollection &&
        matchesSearch
      );
    });
  }

  private matchesSearchTerm(
    prompt: LibraryPrompt,
    searchTerm: string
  ): boolean {
    // Entries imported by older versions were not validated, so a field may
    // hold something other than a string — never let that break the search.
    const searchLower = searchTerm.toLowerCase();
    const contains = (value: unknown): boolean =>
      typeof value === 'string' && value.toLowerCase().includes(searchLower);
    return (
      contains(prompt.name) ||
      contains(prompt.description) ||
      (Array.isArray(prompt.tags) && prompt.tags.some(contains))
    );
  }
}
