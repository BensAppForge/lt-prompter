import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MatDialog } from '@angular/material/dialog';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { of } from 'rxjs';

import { KorrekturComponent } from './korrektur.component';

describe('KorrekturComponent', () => {
  const SETTINGS_KEY = 'lt-prompter-settings';
  let component: KorrekturComponent;
  let fixture: ComponentFixture<KorrekturComponent>;

  const create = async (editorState?: Record<string, unknown>) => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ themePreference: 'light' })
    );
    if (editorState) {
      history.replaceState(
        { editorConfig: { route: '/korrektur', state: editorState } },
        ''
      );
    }
    await TestBed.configureTestingModule({
      imports: [KorrekturComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: NgxIndexedDBService, useValue: { getAll: () => of([]) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(KorrekturComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  const fillBasics = () =>
    component.form.patchValue({
      targetLanguage: 'English',
      cefr: 'B1',
      sourceType: 'copied-text',
    });

  afterEach(() => {
    localStorage.removeItem(SETTINGS_KEY);
    history.replaceState({}, '');
  });

  it('creates the full correction for the teacher by default', async () => {
    await create();
    fillBasics();
    expect(component.isLearnerMode()).toBeFalse();
    component.onSubmit();
    const prompt = component.generatedPrompt();
    expect(prompt).toContain('Total error count');
    expect(prompt).not.toContain('Show solution');
    expect(prompt).not.toContain('Gemini');
  });

  it('creates the reduced page with the chosen number of points for learners', async () => {
    await create();
    fillBasics();
    component.form.patchValue({ audience: 'learner', hintLanguage: 'german' });
    component.focusPoints.set(3);
    component.onSubmit();
    const prompt = component.generatedPrompt();
    expect(prompt).toContain('keep only the 3 most important points');
    expect(prompt).toContain('Each point has a "Show solution" button');
    expect(prompt).toContain('in German');
    expect(prompt).not.toContain('Total error count');
  });

  it('saves learner prompts under their own name with a restorable snapshot', async () => {
    await create();
    const dialog = fixture.debugElement.injector.get(MatDialog);
    const open = spyOn(dialog, 'open').and.returnValue({
      afterClosed: () => of(undefined),
    } as ReturnType<MatDialog['open']>);
    fillBasics();
    component.form.patchValue({ audience: 'learner' });
    component.focusPoints.set(7);
    component.onSubmit();
    component.saveToLibrary();

    const data = open.calls.mostRecent().args[1]?.data as {
      name: string;
      editorConfig: { state: { focusPoints: number; form: { audience: string } } };
    };
    expect(data.name).toBe('Korrektur für Lernende - B1');
    expect(data.editorConfig.state.focusPoints).toBe(7);
    expect(data.editorConfig.state.form.audience).toBe('learner');
  });

  it('opens prompts saved before the learner page as teacher prompts', async () => {
    await create({
      form: {
        targetLanguage: 'English',
        cefr: 'B1',
        sourceType: 'pdf',
        includeFeedback: true,
      },
    });
    expect(component.isLearnerMode()).toBeFalse();
    expect(component.focusPoints()).toBe(5);
    expect(component.form.getRawValue().revealOnTap).toBeTrue();
    expect(component.canSubmit()).toBeTrue();
  });

  it('ignores malformed learner settings in a saved snapshot', async () => {
    await create({
      form: {
        targetLanguage: 'English',
        cefr: 'B1',
        sourceType: 'pdf',
        audience: 'everyone',
        hintLanguage: 'klingon',
        revealOnTap: 'yes',
      },
      focusPoints: 99,
    });
    const value = component.form.getRawValue();
    expect(value.audience).toBe('teacher');
    expect(value.hintLanguage).toBe('target');
    expect(value.revealOnTap).toBeTrue();
    expect(component.focusPoints()).toBe(5);
  });
});
