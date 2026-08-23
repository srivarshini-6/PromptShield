import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface BarItem {
  label: string;
  value: number;
  color?: string;
}

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="hbar-list">
      <div class="hbar-row" *ngFor="let item of items">
        <div class="hbar-row__head">
          <span class="hbar-row__label">{{ item.label }}</span>
          <span class="hbar-row__value" [style.color]="item.color || defaultColor">{{ item.value }}</span>
        </div>
        <div class="hbar-track">
          <div
            class="hbar-fill"
            [style.width.%]="pct(item.value)"
            [style.background]="item.color || defaultColor"
            [style.boxShadow]="'0 0 8px ' + (item.color || defaultColor)"
          ></div>
          <div class="hbar-ticks"></div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .hbar-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .hbar-row__head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-family: var(--ps-font-head);
      margin-bottom: 6px;
    }
    .hbar-row__label {
      font-size: 0.7rem;
      color: var(--ps-white);
      letter-spacing: 1px;
    }
    .hbar-row__value {
      font-size: 0.8rem;
      text-shadow: 0 0 6px currentColor;
    }
    .hbar-track {
      position: relative;
      height: 16px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--ps-blue-dim);
      overflow: hidden;
    }
    .hbar-fill {
      height: 100%;
      transition: width 0.6s ease;
    }
    .hbar-ticks {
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
    @media (max-width: 600px) {
      .hbar-row__label { font-size: 0.58rem; }
      .hbar-row__value { font-size: 0.65rem; }
    }
  `]
})
export class BarChartComponent {
  @Input() items: BarItem[] = [];
  @Input() defaultColor = 'var(--ps-cyan)';

  pct(value: number): number {
    const max = Math.max(1, ...this.items.map((i) => i.value));
    return (value / max) * 100;
  }
}
