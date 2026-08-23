import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomainStatus } from '../../shared/domain-mock-data';

@Component({
  selector: 'app-domain-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="dom-status" [class]="'dom-status--' + toneClass">
      <span class="dom-status__dot"></span>
      {{ status }}
    </span>
  `,
  styles: [`
    .dom-status {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: var(--ps-font-head);
      font-size: 0.6rem;
      letter-spacing: 1px;
      text-shadow: 0 0 6px currentColor;
      white-space: nowrap;
    }
    .dom-status__dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: currentColor;
      box-shadow: 0 0 6px currentColor, 0 0 12px currentColor;
      flex-shrink: 0;
    }
    .dom-status--active { color: var(--ps-cyan); }
    .dom-status--monitoring { color: var(--ps-yellow); }
    .dom-status--unprotected { color: var(--ps-red); }
  `]
})
export class DomainStatusBadgeComponent {
  @Input() status: DomainStatus = 'PROTECTION ACTIVE';

  get toneClass(): string {
    if (this.status === 'PROTECTION ACTIVE') return 'active';
    if (this.status === 'MONITORING') return 'monitoring';
    return 'unprotected';
  }
}
