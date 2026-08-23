import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ActivityBarItem {
  label: string;
  value: number;
}

@Component({
  selector: 'app-activity-bar-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="abar">
      <div class="abar__plot">
        <div
          class="abar__col"
          *ngFor="let item of items"
          [class.abar__col--peak]="item.label === peakLabel"
        >
          <span class="abar__value">{{ item.value }}</span>
          <div class="abar__track">
            <div class="abar__fill" [style.height.%]="pct(item.value)"></div>
            <div class="abar__ticks"></div>
          </div>
          <span class="abar__label">{{ item.label }}</span>
        </div>
      </div>
      <p class="abar__peak-note" *ngIf="peakLabel">
        <span class="abar__cursor">&gt;</span> PEAK ACTIVITY: {{ peakLabel }}
      </p>
    </div>
  `,
  styles: [`
    .abar {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .abar__plot {
      display: flex;
      align-items: flex-end;
      gap: 10px;
      overflow-x: auto;
      padding-bottom: 4px;
    }
    .abar__col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      flex: 1;
      min-width: 46px;
    }
    .abar__value {
      font-family: var(--ps-font-head);
      font-size: 0.6rem;
      color: var(--ps-dim);
    }
    .abar__track {
      position: relative;
      width: 100%;
      max-width: 30px;
      height: 140px;
      display: flex;
      align-items: flex-end;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--ps-blue-dim);
      overflow: hidden;
    }
    .abar__fill {
      width: 100%;
      background: var(--ps-cyan);
      box-shadow: 0 0 8px var(--ps-glow);
      transition: height 0.6s ease;
    }
    .abar__ticks {
      position: absolute;
      inset: 0;
      background: repeating-linear-gradient(
        0deg,
        transparent 0px,
        transparent 9px,
        rgba(0, 0, 0, 0.55) 9px,
        rgba(0, 0, 0, 0.55) 10px
      );
      pointer-events: none;
    }
    .abar__label {
      font-family: var(--ps-font-mono);
      font-size: 0.75rem;
      color: var(--ps-dim);
      white-space: nowrap;
    }
    .abar__col--peak .abar__fill {
      background: var(--ps-white);
      box-shadow: 0 0 14px var(--ps-cyan), 0 0 26px var(--ps-glow);
    }
    .abar__col--peak .abar__label,
    .abar__col--peak .abar__value {
      color: var(--ps-cyan);
      text-shadow: 0 0 8px var(--ps-glow);
    }
    .abar__peak-note {
      margin: 0;
      font-family: var(--ps-font-head);
      font-size: 0.7rem;
      letter-spacing: 1px;
      color: var(--ps-cyan);
      text-shadow: 0 0 8px var(--ps-glow);
    }
    .abar__cursor {
      color: var(--ps-white);
    }
    @media (max-width: 600px) {
      .abar__label, .abar__value { font-size: 0.55rem; }
      .abar__track { height: 100px; }
    }
  `]
})
export class ActivityBarChartComponent {
  @Input() items: ActivityBarItem[] = [];
  @Input() peakLabel = '';

  pct(value: number): number {
    const max = Math.max(1, ...this.items.map((i) => i.value));
    return (value / max) * 100;
  }
}
