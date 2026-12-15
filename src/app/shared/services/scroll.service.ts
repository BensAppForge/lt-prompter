import { afterNextRender, inject, Injectable, Injector } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ScrollService {
  private readonly injector = inject(Injector);

  /** Wait for Angular to create the target and use its CSS scroll margin. */
  reveal(target: () => HTMLElement | undefined): void {
    afterNextRender(() => {
      const element = target();
      if (!element?.isConnected) return;
      element.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    }, { injector: this.injector });
  }
}
