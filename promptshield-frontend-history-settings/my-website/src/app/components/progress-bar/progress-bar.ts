import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ProgressVariant = 'protect' | 'threat';

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="pbar">
      <div class="pbar__head">
        <span class="pbar__label">{{ label }}</span>
        <span class="pbar__value">{{ percent }}%</span>
      </div>
      <div class="pbar__track">
        <div
          class="pbar__fill"
          [class.pbar__fill--threat]="variant === 'threat'"
          [style.width.%]="percent"
        ></div>
        <div class="pbar__ticks"></div>
      </div>
    </div>
  `,
  styles: [`
    .pbar {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .pbar__head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-family: var(--ps-font-head);
    }
    .pbar__label {
      font-size: 0.8rem;
      color: var(--ps-white);
      letter-spacing: 1.2px;
    }
    .pbar__value {
      font-size: 0.9rem;
      color: var(--ps-cyan);
      text-shadow: 0 0 6px var(--ps-glow);
    }
    .pbar__track {
      position: relative;
      height: 24px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--ps-blue-dim);
      overflow: hidden;
    }
    .pbar__fill {
      height: 100%;
      background: repeating-linear-gradient(
        90deg,
        var(--ps-cyan) 0px,
        var(--ps-cyan) 6px,
        rgba(0, 195, 255, 0.55) 6px,
        rgba(0, 195, 255, 0.55) 9px
      );
      box-shadow: 0 0 10px var(--ps-glow);
      transition: width 0.6s ease;
    }
    .pbar__fill--threat {
      background: repeating-linear-gradient(
        90deg,
        var(--ps-orange) 0px,
        var(--ps-orange) 6px,
        rgba(255, 90, 60, 0.55) 6px,
        rgba(255, 90, 60, 0.55) 9px
      );
      box-shadow: 0 0 10px rgba(255, 130, 60, 0.5);
    }
    .pbar__ticks {
      position: absolute;
      inset: 0;
      background: repeating-linear-gradient(
        90deg,
        transparent 0px,
        transparent 9px,
        rgba(0, 0, 0, 0.55) 9px,
        rgba(0, 0, 0, 0.55) 10px
      );
      pointer-events: none;
    }
  `]
})
export class ProgressBarComponent {
  @Input() label = 'METRIC';
  @Input() percent = 0;
  @Input() variant: ProgressVariant = 'protect';
}
