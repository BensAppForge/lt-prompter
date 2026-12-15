import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ClipboardService } from '../../services/clipboard.service';
import { ScrollService } from '../../shared/services/scroll.service';

@Component({
  selector: 'app-prompt-result',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="prompt-container" aria-label="Generierter Prompt">
      <div class="prompt-controls">
        <h2>Ihr Prompt</h2>
        <button mat-button class="edit-button" (click)="editing.set(!editing())"
          [disabled]="editing() && !draft.value.trim()"
          [attr.aria-label]="editing() ? 'Bearbeitungsmodus deaktivieren' : 'Bearbeitungsmodus aktivieren'">
          <mat-icon>{{ editing() ? 'done' : 'edit' }}</mat-icon>
          {{ editing() ? 'Fertig' : 'Bearbeiten' }}
        </button>
        <button mat-button class="save-button" [disabled]="saving || !draft.value.trim() || savedText === draft.value"
          aria-label="In Bibliothek speichern" (click)="save.emit(draft.value)">
          <mat-icon>{{ savedText === draft.value ? 'check' : 'library_add' }}</mat-icon>
          {{ savedText === draft.value ? 'Gespeichert' : 'Speichern' }}
        </button>
        <button mat-raised-button color="primary" class="copy-button" [disabled]="!draft.value.trim()"
          aria-label="Prompt in die Zwischenablage kopieren" (click)="clipboard.copyWithFeedback(draft.value)">
          <mat-icon>content_copy</mat-icon>Kopieren
        </button>
      </div>
      @if (editing()) {
        <textarea class="prompt-editor" [formControl]="draft" rows="14" [attr.lang]="lang"
          spellcheck="true" aria-label="Prompt bearbeiten"></textarea>
        @if (!draft.value.trim()) {
          <p role="alert">Der Prompt darf nicht leer sein.</p>
        }
      } @else {
        <pre tabindex="0" [attr.lang]="lang">{{ draft.value }}</pre>
      }
    </section>
  `,
  styleUrl: './prompt-result.component.scss',
})
export class PromptResultComponent {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly scroll = inject(ScrollService);
  readonly clipboard = inject(ClipboardService);
  readonly editing = signal(false);
  readonly draft = new FormControl('', { nonNullable: true });
  readonly save = output<string>();
  @Input() savedText: string | null = null;
  @Input() saving = false;
  lang = '';

  // A new generation is a distinct result, even if its text is unchanged.
  @Input({ required: true }) set result(value: { text: string; lang: string }) {
    this.lang = value.lang;
    this.draft.reset(value.text);
    this.editing.set(false);
    this.scroll.reveal(() => this.host.nativeElement);
  }
}
