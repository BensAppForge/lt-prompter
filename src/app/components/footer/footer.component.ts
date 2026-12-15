import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CURRENT_VERSION } from '../../services/version.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, DatePipe, MatIconModule],
  template: `
    <footer class="app-footer">
      <div class="links">
        <a href="mailto:a.bentivoglio@akg-schwabach.de?subject=LT-Prompter%20Supportanfrage">Support</a>
        <a routerLink="/privacy">Datenschutz</a>
        <a routerLink="/about">Impressum</a>
      </div>
      <a routerLink="/changelog" class="version-link">
        <mat-icon>history</mat-icon>
        Version {{ version.versionNumber }}
        <span> · {{ version.releaseDate | date:'dd.MM.yyyy':'UTC' }}</span>
      </a>
    </footer>
  `,
  styles: [`
    .app-footer, .links, .version-link {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
    }
    .app-footer {
      max-width: var(--shell-width);
      margin: auto;
      box-sizing: border-box;
      padding: 16px var(--gutter);
      justify-content: space-between;
      color: var(--text-secondary);
      font-size: 0.875rem;
    }
    .links { gap: clamp(12px, 2vw, 26px); }
    a { color: inherit; padding: 14px 0; }
    a:hover { color: var(--primary-color); }
    .version-link { gap: 5px; }
    mat-icon { font-size: 18px; width: 18px; height: 18px; }
    @media (max-width: 620px) {
      .app-footer { flex-direction: column; font-size: 0.825rem; }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  readonly version = CURRENT_VERSION;
}
