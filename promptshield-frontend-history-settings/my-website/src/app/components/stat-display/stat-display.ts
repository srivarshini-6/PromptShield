import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-display',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stat" [style.color]="color">
      <span class="stat__value">{{ paddedValue }}</span>
      <span class="stat__label">{{ label }}</span>
    </div>
  `,
  styles: [`
    .stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 22px 12px;
      flex: 1;
      min-width: 120px;
    }
    .stat__value {
      font-family: var(--ps-font-head);
      font-size: 2.8rem;
      color: inherit;
      text-shadow: 0 0 10px currentColor, 0 0 22px currentColor;
      letter-spacing: 1px;
    }
    .stat__label {
      font-family: var(--ps-font-head);
      font-size: 0.75rem;
      color: var(--ps-dim);
      letter-spacing: 1.2px;
      text-align: center;
    }
    @media (max-width: 700px) {
      .stat__value { font-size: 2rem; }
      .stat__label { font-size: 0.6rem; }
    }
  `]
})
export class StatDisplayComponent {
  @Input() label = 'STAT';
  @Input() value = 0;
  @Input() color = 'var(--ps-cyan)';
  @Input() padLength = 3;

  get paddedValue(): string {
    return String(this.value).padStart(this.padLength, '0');
  }
}
