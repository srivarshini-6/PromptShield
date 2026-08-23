import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type RetroButtonVariant = 'primary' | 'ghost' | 'danger';

@Component({
  selector: 'app-retro-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      type="button"
      class="retro-btn"
      [class]="'retro-btn--' + variant"
      [disabled]="disabled"
      (click)="pressed.emit()"
    >
      <span class="retro-btn__bracket">[</span>
      <span class="retro-btn__label"><ng-content></ng-content></span>
      <span class="retro-btn__bracket">]</span>
    </button>
  `,
  styles: [`
    .retro-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-family: var(--ps-font-head);
      font-size: 0.6rem;
      letter-spacing: 1.2px;
      color: var(--ps-white);
      background: rgba(0, 195, 255, 0.08);
      border: 1px solid var(--ps-cyan);
      border-radius: 3px;
      padding: 10px 14px;
      cursor: pointer;
      text-shadow: 0 0 6px var(--ps-glow);
      transition: background 0.15s ease, box-shadow 0.15s ease, transform 0.08s ease, border-color 0.15s ease;
    }
    .retro-btn__bracket {
      color: var(--ps-cyan);
      opacity: 0.8;
    }
    .retro-btn:hover:not(:disabled) {
      background: rgba(0, 195, 255, 0.22);
      box-shadow: 0 0 14px rgba(0, 195, 255, 0.4);
    }
    .retro-btn:active:not(:disabled) {
      transform: scale(0.96);
    }
    .retro-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    .retro-btn--ghost {
      background: transparent;
      border-color: var(--ps-faint);
    }
    .retro-btn--ghost .retro-btn__bracket {
      color: var(--ps-dim);
    }
    .retro-btn--ghost:hover:not(:disabled) {
      border-color: var(--ps-blue-dim);
      background: rgba(0, 195, 255, 0.08);
    }
    .retro-btn--danger {
      border-color: var(--ps-red);
      background: rgba(255, 59, 78, 0.08);
      text-shadow: 0 0 6px rgba(255, 59, 78, 0.6);
    }
    .retro-btn--danger .retro-btn__bracket {
      color: var(--ps-red);
    }
    .retro-btn--danger:hover:not(:disabled) {
      background: rgba(255, 59, 78, 0.2);
      box-shadow: 0 0 14px rgba(255, 59, 78, 0.35);
    }
    @media (max-width: 600px) {
      .retro-btn { font-size: 0.55rem; padding: 9px 11px; }
    }
  `]
})
export class RetroButtonComponent {
  @Input() variant: RetroButtonVariant = 'primary';
  @Input() disabled = false;
  @Output() pressed = new EventEmitter<void>();
}
