import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-action-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="action-badge" [class]="'action-badge--' + action.toLowerCase()">{{ action }}</span>`,
  styles: [`
    .action-badge {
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
    .action-badge--allow { color: var(--ps-green); background: rgba(51, 255, 140, 0.1); }
    .action-badge--mask { color: var(--ps-cyan); background: rgba(0, 229, 255, 0.1); }
    .action-badge--warn { color: var(--ps-yellow); background: rgba(255, 216, 61, 0.1); }
    .action-badge--block { color: var(--ps-red); background: rgba(255, 59, 78, 0.1); }
  `]
})
export class ActionBadgeComponent {
  @Input() action: 'ALLOW' | 'MASK' | 'WARN' | 'BLOCK' = 'ALLOW';
}
