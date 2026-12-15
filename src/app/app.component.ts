import { ChangeDetectionStrategy, Component, inject, effect } from '@angular/core';

import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { VersionNotificationComponent } from './components/version-notification/version-notification.component';
import { FooterComponent } from './components/footer/footer.component';
import { SettingsService, ThemePreference } from './services/settings.service';
import { PwaUpdateService } from './services/pwa-update.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    VersionNotificationComponent,
    FooterComponent
  ],
  template: `
    <header>
      <mat-toolbar class="app-toolbar">
        <a class="brand" routerLink="/dashboard" aria-label="LT Prompter – Startseite">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path fill="var(--brand-detail)" d="M17 13h16a6 6 0 0 1 6 6v10a6 6 0 0 1-5 6v4l-7-4H17a6 6 0 0 1-6-6V19a6 6 0 0 1 6-6Z"/>
            <path fill="var(--brand)" stroke="var(--surface-color)" stroke-width="2" d="M8 2h16a7 7 0 0 1 7 7v11a7 7 0 0 1-7 7H14l-9 6v-7a7 7 0 0 1-4-6V9a7 7 0 0 1 7-7Z"/>
            <path d="M10 12h12m-12 6h7" stroke="white" stroke-width="3" stroke-linecap="round"/>
          </svg>
          <span class="app-title">LT Prompter</span>
        </a>
        <nav aria-label="Navigation">
          <a mat-button routerLink="/help" routerLinkActive="active" ariaCurrentWhenActive="page" aria-label="Hilfe">
            <mat-icon>help_outline</mat-icon><span>Hilfe</span>
          </a>
          <a mat-button routerLink="/settings" routerLinkActive="active" ariaCurrentWhenActive="page" aria-label="Einstellungen">
            <mat-icon>settings</mat-icon><span>Einstellungen</span>
          </a>
          <button mat-icon-button (click)="toggleTheme()"
            [attr.aria-label]="isDarkMode() ? 'Zum hellen Design wechseln' : 'Zum dunklen Design wechseln'">
            <mat-icon>{{ isDarkMode() ? 'light_mode' : 'dark_mode' }}</mat-icon>
          </button>
        </nav>
      </mat-toolbar>
    </header>

    <main>
      <app-version-notification />
      <router-outlet />
    </main>
    <app-footer />
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      min-height: 100dvh;
    }
    main { flex: 1; }
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: var(--surface-color);
      border-bottom: 1px solid var(--border-color);
    }
    .app-toolbar {
      margin: 0 auto;
      max-width: var(--shell-width);
      height: 72px;
      padding: 0 var(--gutter);
      justify-content: space-between;
      background: transparent;
      color: var(--text-color);
    }
    .brand, nav {
      display: flex;
      align-items: center;
      gap: 10px;
      color: inherit;
    }
    .brand {
      font-size: 1.4rem;
      font-weight: 700;
      letter-spacing: -0.045em;
      text-decoration: none;
    }
    nav {
      gap: 6px;
      color: var(--text-secondary);
      a { color: inherit; letter-spacing: normal; font-size: 0.96rem; }
      a.active { color: var(--primary-color); background: var(--selected-item-background); }
      a mat-icon { font-size: 21px; width: 21px; height: 21px; }
      button { margin-left: 8px; }
    }
    @media (max-width: 640px) {
      .app-toolbar { height: 60px; }
      .brand { gap: 6px; font-size: 1.13rem; }
      svg { width: 32px; }
      nav {
        gap: 0;
        margin-right: -6px;
        a span { display: none; }
        a, button { margin: 0; min-width: 44px; padding: 0; }
        a mat-icon { margin: 0; }
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private settingsService = inject(SettingsService);
  private pwaUpdateService = inject(PwaUpdateService);

  // Reactive to both the stored preference and OS theme changes
  readonly isDarkMode = this.settingsService.isDarkMode;

  constructor() {
    // Single writer of the theme class; runs on startup and on every change
    effect(() => {
      document.body.classList.toggle('dark-theme', this.isDarkMode());
    });

    // Initialize PWA update monitoring
    this.pwaUpdateService.initialize();
  }

  toggleTheme() {
    // Toggling from the toolbar pins an explicit light/dark preference;
    // "System" can be restored on the settings page
    const newPreference = this.isDarkMode() ? ThemePreference.Light : ThemePreference.Dark;
    this.settingsService.updateThemePreference(newPreference);
  }
}
