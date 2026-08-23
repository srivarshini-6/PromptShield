import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RiskLevel } from '../../shared/mock-data';

@Component({
  selector: 'app-policy-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="risk-badge" [class]="'risk-badge--' + risk.toLowerCase()">
      {{ risk }}
    </span>
  `,
  styles: [`
    .risk-badge {
      display: inline-block;
      font-family: var(--ps-font-head);
      font-size: 0.6rem;
      letter-spacing: 1px;
      padding: 5px 9px;
      border-radius: 3px;
      border: 1px solid currentColor;
      background: rgba(0, 0, 0, 0.3);
      text-shadow: 0 0 6px currentColor;
      white-space: nowrap;
    }
    .risk-badge--critical { color: var(--ps-red); box-shadow: 0 0 10px rgba(255, 59, 78, 0.25); }
    .risk-badge--high { color: var(--ps-orange); box-shadow: 0 0 10px rgba(255, 157, 46, 0.22); }
    .risk-badge--medium { color: var(--ps-yellow); box-shadow: 0 0 10px rgba(255, 216, 61, 0.2); }
    .risk-badge--low { color: var(--ps-green); box-shadow: 0 0 10px rgba(51, 255, 140, 0.2); }
  `]
})
export class PolicyBadgeComponent {
  @Input() risk: RiskLevel = 'MEDIUM';
}
