import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { buildDonutArcs, DonutArc, DonutSegment } from '../../shared/donut-utils';

@Component({
  selector: 'app-donut-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="donut-wrap">
      <svg viewBox="0 0 160 160" class="donut-svg">
        <circle cx="80" cy="80" [attr.r]="radius" class="donut-track"></circle>
        <circle
          *ngFor="let arc of arcs"
          cx="80" cy="80" [attr.r]="radius"
          class="donut-arc"
          [attr.stroke]="arc.color"
          [attr.stroke-dasharray]="arc.dashArray"
          [attr.stroke-dashoffset]="arc.dashOffset"
        ></circle>
        <text x="80" y="76" text-anchor="middle" class="donut-total">{{ centerValue }}</text>
        <text x="80" y="94" text-anchor="middle" class="donut-total-label">{{ centerLabel }}</text>
      </svg>

      <ul class="donut-legend">
        <li *ngFor="let arc of arcs" [style.color]="arc.color">
          <span class="legend-dot" [style.background]="arc.color"></span>
          <span class="legend-label">{{ arc.label }}</span>
          <span class="legend-value">{{ arc.value }}%</span>
        </li>
      </ul>
    </div>
  `,
  styles: [`
    .donut-wrap {
      display: flex;
      align-items: center;
      gap: 32px;
      flex-wrap: wrap;
    }
    .donut-svg {
      width: 200px;
      height: 200px;
      flex-shrink: 0;
      transform: rotate(-90deg);
      filter: drop-shadow(0 0 6px rgba(0, 195, 255, 0.25));
    }
    .donut-track {
      fill: none;
      stroke: rgba(255, 255, 255, 0.08);
      stroke-width: 16;
    }
    .donut-arc {
      fill: none;
      stroke-width: 16;
      stroke-linecap: butt;
      transition: stroke-dasharray 0.6s ease;
    }
    .donut-total {
      transform: rotate(90deg);
      transform-origin: 80px 80px;
      font-family: var(--ps-font-head);
      font-size: 1.3rem;
      fill: var(--ps-white);
    }
    .donut-total-label {
      transform: rotate(90deg);
      transform-origin: 80px 80px;
      font-family: var(--ps-font-head);
      font-size: 0.5rem;
      fill: var(--ps-dim);
      letter-spacing: 1px;
    }
    .donut-legend {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 14px;
      font-family: var(--ps-font-head);
      font-size: 0.72rem;
      flex: 1;
      min-width: 220px;
    }
    .donut-legend li {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .legend-dot {
      width: 11px;
      height: 11px;
      flex-shrink: 0;
      box-shadow: 0 0 6px currentColor;
    }
    .legend-label {
      flex: 1;
      color: var(--ps-white);
      letter-spacing: 0.8px;
    }
    .legend-value {
      color: inherit;
      text-shadow: 0 0 6px currentColor;
    }
  `]
})
export class DonutChartComponent implements OnChanges {
  @Input() segments: DonutSegment[] = [];
  @Input() centerValue = '';
  @Input() centerLabel = '';

  readonly radius = 64;
  arcs: DonutArc[] = [];

  ngOnChanges(): void {
    this.arcs = buildDonutArcs(this.segments, this.radius);
  }
}
