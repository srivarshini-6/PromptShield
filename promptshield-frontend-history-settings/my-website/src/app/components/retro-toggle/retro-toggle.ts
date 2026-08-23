import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-retro-toggle',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      type="button"
      class="retro-toggle"
      [class.retro-toggle--on]="on"
      [class.retro-toggle--locked]="locked"
      [disabled]="locked"
      (click)="flip()"
    >
      <span class="retro-toggle__track">
        <span class="retro-toggle__thumb"></span>
      </span>
      <span class="retro-toggle__state">
        <span class="retro-toggle__dot"></span>
        {{ on ? onLabel : offLabel }}
      </span>
    </button>
  `,
  styles: [`
    .retro-toggle {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: transparent;
      border: none;
      cursor: pointer;
      padding: 0;
    }
    .retro-toggle:disabled {
      cursor: not-allowed;
    }
    .retro-toggle__track {
      position: relative;
      width: 44px;
      height: 20px;
      border: 1px solid var(--ps-faint);
      background: rgba(255, 255, 255, 0.04);
      border-radius: 2px;
      transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
      flex-shrink: 0;
    }
    .retro-toggle__thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 14px;
      height: 14px;
      background: var(--ps-dim);
      transition: transform 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
    }
    .retro-toggle--on .retro-toggle__track {
      border-color: var(--ps-cyan);
      background: rgba(0, 195, 255, 0.12);
      box-shadow: 0 0 10px rgba(0, 195, 255, 0.3);
    }
    .retro-toggle--on .retro-toggle__thumb {
      transform: translateX(24px);
      background: var(--ps-cyan);
      box-shadow: 0 0 8px var(--ps-cyan);
    }
    .retro-toggle__state {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: var(--ps-font-head);
      font-size: 0.58rem;
      letter-spacing: 1px;
      color: var(--ps-dim);
      min-width: 56px;
    }
    .retro-toggle__dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--ps-dim);
      flex-shrink: 0;
    }
    .retro-toggle--on .retro-toggle__state {
      color: var(--ps-cyan);
      text-shadow: 0 0 6px var(--ps-glow);
    }
    .retro-toggle--on .retro-toggle__dot {
      background: var(--ps-cyan);
      box-shadow: 0 0 6px var(--ps-cyan);
    }
    .retro-toggle--locked {
      opacity: 0.5;
    }
    .retro-toggle--locked .retro-toggle__state {
      color: var(--ps-red);
    }
    .retro-toggle--locked .retro-toggle__dot {
      background: var(--ps-red);
    }
    @media (max-width: 600px) {
      .retro-toggle__state { font-size: 0.52rem; min-width: 48px; }
    }
  `]
})
export class RetroToggleComponent {
  @Input() on = false;
  @Input() locked = false;
  @Input() onLabel = 'ACTIVE';
  @Input() offLabel = 'DISABLED';
  @Output() onChange = new EventEmitter<boolean>();

  flip(): void {
    if (this.locked) return;
    this.on = !this.on;
    this.onChange.emit(this.on);
  }
}
