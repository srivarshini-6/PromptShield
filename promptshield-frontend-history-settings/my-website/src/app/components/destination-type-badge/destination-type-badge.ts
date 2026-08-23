import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-destination-type-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="dest-badge" [class]="'dest-badge--' + type.toLowerCase()">{{ type }}</span>`,
  styles: [`
    .dest-badge {
      display: inline-block;
      padding: 3px 10px;
      font-family: var(--ps-font-head);
      font-size: 0.48rem;
      letter-spacing: 0.8px;
      border: 1px solid currentColor;
      border-radius: 2px;
      text-shadow: 0 0 6px currentColor;
      white-space: nowrap;
    }
    .dest-badge--external_ai { color: var(--ps-blue); background: rgba(0, 160, 255, 0.1); }
    .dest-badge--internal { color: var(--ps-cyan); background: rgba(0, 229, 255, 0.1); }
    .dest-badge--untrusted { color: var(--ps-red); background: rgba(255, 59, 78, 0.1); }
    .dest-badge--approved { color: var(--ps-green); background: rgba(51, 255, 140, 0.1); }
  `]
})
export class DestinationTypeBadgeComponent {
  @Input() type: 'EXTERNAL_AI' | 'INTERNAL' | 'UNTRUSTED' | 'APPROVED' = 'INTERNAL';
}
