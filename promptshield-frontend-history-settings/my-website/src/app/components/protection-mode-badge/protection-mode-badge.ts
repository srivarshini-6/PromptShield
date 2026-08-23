import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProtectionMode } from '../../shared/domain-mock-data';

@Component({
  selector: 'app-protection-mode-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="mode-badge" [class]="'mode-badge--' + mode.toLowerCase()">{{ mode }}</span>
  `,
  styles: [`
    .mode-badge {
      display: inline-block;
      font-family: var(--ps-font-head);
      font-size: 0.58rem;
      letter-spacing: 1px;
      padding: 4px 8px;
      border-radius: 3px;
      border: 1px solid currentColor;
      background: rgba(0, 0, 0, 0.3);
      text-shadow: 0 0 6px currentColor;
      white-space: nowrap;
    }
    .mode-badge--strict { color: var(--ps-cyan); box-shadow: 0 0 8px rgba(0, 195, 255, 0.25); }
    .mode-badge--standard { color: var(--ps-blue); box-shadow: 0 0 8px rgba(0, 160, 255, 0.2); }
    .mode-badge--monitoring { color: var(--ps-yellow); box-shadow: 0 0 8px rgba(255, 216, 61, 0.2); }
  `]
})
export class ProtectionModeBadgeComponent {
  @Input() mode: ProtectionMode = 'STANDARD';
}
