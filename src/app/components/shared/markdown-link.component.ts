import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MARKDOWN_TARGETS, MarkdownEditor } from '../../models/markdown.model';

@Component({
  selector: 'app-markdown-link',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let app = target();
    <a [href]="app.url + app.editorPath" target="_blank" rel="noopener noreferrer">
      <img [src]="app.icon" width="36" height="36" alt="">
      <span>
        <strong>{{ app.name }} öffnen</strong>
        @if (editor() === 'mindmap') {
          {{ app.file }} importieren oder Markdown einfügen.
        } @else {
          {{ app.file }} ins neue Rätsel ziehen oder die Liste einfügen.
        }
      </span>
      <mat-icon aria-hidden="true">open_in_new</mat-icon>
    </a>
  `,
  styles: [`
    :host { display: block; margin-top: 16px; }
    a {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border: 1px solid var(--library-border);
      border-radius: 12px;
      background: var(--library-background);
      text-decoration: none;
    }
    a:hover, a:focus-visible { border-color: var(--primary-color); }
    a:hover strong { text-decoration: underline; }
    img, mat-icon { flex: none; }
    span { color: var(--text-secondary); font-size: .9rem; line-height: 1.45; }
    strong { display: block; color: var(--primary-color); font-weight: 500; font-size: 1rem; }
    mat-icon { margin-left: auto; }
    @media (max-width: 420px) {
      a { gap: 8px; padding: 12px 10px; }
    }
  `],
})
export class MarkdownLinkComponent {
  readonly editor = input.required<MarkdownEditor>();
  readonly target = computed(() => MARKDOWN_TARGETS[this.editor()]);
}
