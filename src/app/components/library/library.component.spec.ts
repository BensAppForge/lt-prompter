import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { of, Subject, throwError } from 'rxjs';
import { LibraryPrompt } from '../../models/library.model';
import { LibraryService } from '../../services/library.service';
import { LibraryComponent } from './library.component';

describe('LibraryComponent', () => {
  const prompt: LibraryPrompt = {
    id: 1, category: 'grammar', targetLanguage: 'English', cefr: 'B1',
    name: 'Grammar', content: 'Original', collection: '8b',
    createdAt: new Date(), updatedAt: new Date(), lastUsed: new Date(),
  };
  let fixture: ComponentFixture<LibraryComponent>;
  let component: LibraryComponent;
  let service: LibraryService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LibraryComponent],
      providers: [
        provideRouter([]), provideNoopAnimations(),
        { provide: NgxIndexedDBService, useValue: {} },
      ],
    });
    service = TestBed.inject(LibraryService);
    spyOn(service, 'getAllPrompts').and.returnValue(of([prompt]));
    fixture = TestBed.createComponent(LibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const dialog = fixture.debugElement.injector.get(MatDialog);
    spyOn(dialog, 'open').and.returnValue({
      afterClosed: () => of(true),
    } as ReturnType<MatDialog['open']>);
  });

  it('filters submitted queries and resets without reloading IndexedDB', () => {
    component.searchForm.patchValue({ searchTerm: '  Grammar ', collection: '8b' });
    component.onSearch();
    expect(component.filteredPrompts()).toEqual([prompt]);
    component.searchForm.patchValue({ searchTerm: 'absent' });
    component.onSearch();
    expect(component.filteredPrompts()).toEqual([]);
    component.resetSearch();
    expect(component.filteredPrompts()).toEqual([prompt]);
    expect(service.getAllPrompts).toHaveBeenCalledTimes(1);
  });

  it('keeps the previous saved text and the editable draft when the write fails', () => {
    spyOn(service, 'updatePrompt').and.returnValue(throwError(() => new Error('No space')));
    component.viewPrompt(prompt);
    component.toggleEditMode();
    component.draft.setValue('Draft');
    component.toggleEditMode();
    expect(component.saving()).toBeFalse();
    expect(component.selectedPrompt()?.content).toBe('Original');
    expect(component.isEditMode()).toBeTrue();
    expect(component.draft.value).toBe('Draft');
  });

  it('waits for the write to finish and blocks repeated saves', () => {
    const write = new Subject<LibraryPrompt>();
    const update = spyOn(service, 'updatePrompt').and.returnValue(write);
    component.viewPrompt(prompt);
    component.toggleEditMode();
    component.draft.setValue('New');
    component.toggleEditMode();
    component.toggleEditMode();
    expect(update).toHaveBeenCalledTimes(1);
    expect(component.selectedPrompt()?.content).toBe('Original');
    write.next({ ...prompt, content: 'New' });
    write.complete();
    expect(component.isEditMode()).toBeFalse();
    expect(component.selectedPrompt()?.content).toBe('New');
    expect(component.filteredPrompts()[0].content).toBe('New');
  });
});
