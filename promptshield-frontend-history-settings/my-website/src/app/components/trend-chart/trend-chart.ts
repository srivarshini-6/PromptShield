import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TrendSeries {
  label: string;
  color: string;
  values: number[];
}

interface TrendPoint {
  x: number;
  y: number;
}

interface TrendPath {
  label: string;
  color: string;
  points: string;
  dots: TrendPoint[];
}

@Component({
  selector: 'app-trend-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="trend">
      <ul class="trend__legend" *ngIf="series.length > 1">
        <li *ngFor="let s of series" [style.color]="s.color">
          <span class="trend__dot" [style.background]="s.color"></span>{{ s.label }}
        </li>
      </ul>

      <svg viewBox="0 0 600 220" class="trend__svg" preserveAspectRatio="none">
        <line
          *ngFor="let gy of gridLinesY"
          [attr.x1]="marginLeft" [attr.x2]="600 - marginRight"
          [attr.y1]="gy" [attr.y2]="gy"
          class="trend__grid"
        ></line>
        <line
          *ngFor="let gx of gridLinesX"
          [attr.x1]="gx" [attr.x2]="gx"
          [attr.y1]="top" [attr.y2]="bottom"
          class="trend__grid trend__grid--v"
        ></line>

        <polyline
          *ngFor="let path of paths"
          [attr.points]="path.points"
          [attr.stroke]="path.color"
          class="trend__line"
        ></polyline>

        <g *ngFor="let path of paths">
          <circle
            *ngFor="let pt of path.dots"
            [attr.cx]="pt.x" [attr.cy]="pt.y" r="3"
            [attr.fill]="path.color"
            class="trend__point"
          ></circle>
        </g>
      </svg>

      <div class="trend__labels">
        <span *ngFor="let l of labels">{{ l }}</span>
      </div>
    </div>
  `,
  styles: [`
    .trend {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .trend__legend {
      list-style: none;
      display: flex;
      gap: 22px;
      margin: 0;
      padding: 0;
      font-family: var(--ps-font-head);
      font-size: 0.65rem;
      letter-spacing: 1px;
    }
    .trend__legend li {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--ps-white);
    }
    .trend__dot {
      width: 10px;
      height: 10px;
      flex-shrink: 0;
      box-shadow: 0 0 6px currentColor;
    }
    .trend__svg {
      width: 100%;
      height: 220px;
      overflow: visible;
    }
    .trend__grid {
      stroke: rgba(0, 195, 255, 0.12);
      stroke-width: 1;
    }
    .trend__grid--v {
      stroke: rgba(0, 195, 255, 0.08);
    }
    .trend__line {
      fill: none;
      stroke-width: 2.5;
      filter: drop-shadow(0 0 4px currentColor);
    }
    .trend__point {
      filter: drop-shadow(0 0 3px currentColor);
    }
    .trend__labels {
      display: flex;
      justify-content: space-between;
      font-family: var(--ps-font-mono);
      font-size: 0.85rem;
      color: var(--ps-dim);
      padding-left: 40px;
    }
    @media (max-width: 700px) {
      .trend__labels { font-size: 0.7rem; padding-left: 30px; }
      .trend__legend { font-size: 0.55rem; }
    }
  `]
})
export class TrendChartComponent implements OnChanges {
  @Input() series: TrendSeries[] = [];
  @Input() labels: string[] = [];

  readonly marginLeft = 10;
  readonly marginRight = 10;
  readonly top = 10;
  readonly bottom = 200;
  readonly gridLinesY = [10, 57.5, 105, 152.5, 200];

  gridLinesX: number[] = [];
  paths: TrendPath[] = [];

  ngOnChanges(): void {
    const width = 600;
    const plotWidth = width - this.marginLeft - this.marginRight;

    const allValues = this.series.flatMap((s) => s.values);
    const max = Math.max(1, ...allValues) * 1.15;

    this.paths = this.series.map((s) => {
      const n = s.values.length;
      const dots: TrendPoint[] = s.values.map((v, i) => {
        const x = this.marginLeft + (n > 1 ? (i / (n - 1)) * plotWidth : 0);
        const y = this.bottom - (v / max) * (this.bottom - this.top);
        return { x, y };
      });
      return {
        label: s.label,
        color: s.color,
        points: dots.map((d) => `${d.x},${d.y}`).join(' '),
        dots
      };
    });

    const tickCount = this.labels.length;
    this.gridLinesX = this.labels.map((_, i) =>
      this.marginLeft + (tickCount > 1 ? (i / (tickCount - 1)) * plotWidth : 0)
    );
  }
}
