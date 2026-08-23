import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-score-meter',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="score-meter" [class]="'score-meter--' + tier">
      <span class="score-meter__value">{{ score }}</span>
      <span class="score-meter__bar">
        <span class="score-meter__fill" [style.width.%]="score"></span>
      </span>
    </span>
  `,
  styles: [`
    .score-meter {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .score-meter__value {
      font-family: var(--ps-font-head);
      font-size: 0.68rem;
      text-shadow: 0 0 6px currentColor;
      width: 26px;
      text-align: right;
    }
    .score-meter__bar {
      width: 44px;
      height: 6px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.12);
      overflow: hidden;
    }
    .score-meter__fill {
      display: block;
      height: 100%;
      background: currentColor;
      box-shadow: 0 0 6px currentColor;
    }
    .score-meter--low { color: var(--ps-green); }
    .score-meter--medium { color: var(--ps-yellow); }
    .score-meter--high { color: var(--ps-orange); }
    .score-meter--critical { color: var(--ps-red); }
  `]
})
export class ScoreMeterComponent {
  @Input() score = 0;

  get tier(): string {
    if (this.score >= 90) return 'critical';
    if (this.score >= 70) return 'high';
    if (this.score >= 40) return 'medium';
    return 'low';
  }
}
