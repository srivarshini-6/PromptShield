import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-risk-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="risk-badge" [class]="'risk-badge--' + risk.toLowerCase()">{{ risk }}</span>`,
  styles: [`
    .risk-badge {
      display: inline-block;
      padding: 3px 10px;
      font-family: var(--ps-font-head);
      font-size: 0.5rem;
      letter-spacing: 1px;
      border: 1px solid currentColor;
      border-radius: 2px;
      text-shadow: 0 0 6px currentColor;
      white-space: nowrap;
    }
    .risk-badge--low { color: var(--ps-green); background: rgba(51, 255, 140, 0.1); }
    .risk-badge--medium { color: var(--ps-yellow); background: rgba(255, 216, 61, 0.1); }
    .risk-badge--high { color: var(--ps-orange); background: rgba(255, 157, 46, 0.1); }
    .risk-badge--critical { color: var(--ps-red); background: rgba(255, 59, 78, 0.1); }
  `]
})
export class RiskBadgeComponent {
  @Input() risk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
}
