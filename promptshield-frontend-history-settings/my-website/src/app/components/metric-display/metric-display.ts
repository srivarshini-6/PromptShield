import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-metric-display',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="metric">
      <span class="metric__label">{{ label }}</span>
      <span
        class="metric__value"
        [class.metric__value--compact]="compact"
        [style.color]="color"
      >{{ value }}</span>
      <span class="metric__note">{{ note }}</span>
    </div>
  `,
  styles: [`
    .metric {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      gap: 10px;
      padding: 14px 10px;
      flex: 1;
      min-width: 160px;
      text-align: center;
    }
    .metric__label {
      font-family: var(--ps-font-head);
      font-size: 0.62rem;
      letter-spacing: 1.4px;
      color: var(--ps-cyan);
      text-shadow: 0 0 6px var(--ps-glow);
    }
    .metric__value {
      font-family: var(--ps-font-head);
      font-size: 1.9rem;
      color: var(--ps-white);
      text-shadow: 0 0 10px currentColor, 0 0 22px currentColor;
      letter-spacing: 1px;
      line-height: 1.3;
      word-break: break-word;
    }
    .metric__value--compact {
      font-size: 1.05rem;
      letter-spacing: 0.5px;
    }
    .metric__note {
      font-family: var(--ps-font-mono);
      font-size: 0.85rem;
      color: var(--ps-dim);
      letter-spacing: 0.3px;
    }
    @media (max-width: 700px) {
      .metric__value { font-size: 1.4rem; }
      .metric__value--compact { font-size: 0.85rem; }
      .metric__label { font-size: 0.55rem; }
      .metric__note { font-size: 0.75rem; }
    }
  `]
})
export class MetricDisplayComponent {
  @Input() label = 'METRIC';
  @Input() value: string | number = '--';
  @Input() note = '';
  @Input() color = 'var(--ps-cyan)';
  @Input() compact = false;
}
