import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Clipboard } from '@angular/cdk/clipboard';

@Injectable({
  providedIn: 'root',
})
export class ClipboardService {
  private readonly clipboard = inject(Clipboard);

  private readonly snackBar = inject(MatSnackBar);

  async copyWithFeedback(text: string): Promise<void> {
    const success = await this.copy(text);
    this.snackBar.open(
      success ? 'In die Zwischenablage kopiert' : 'Fehler beim Kopieren',
      'Schließen',
      { duration: 2500 }
    );
  }

  /**
   * Copies text to clipboard using the native API with CDK fallback.
   * Returns true on success, false on failure.
   */
  async copy(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      return this.clipboard.copy(text);
    } catch {
      return this.clipboard.copy(text);
    }
  }
}
