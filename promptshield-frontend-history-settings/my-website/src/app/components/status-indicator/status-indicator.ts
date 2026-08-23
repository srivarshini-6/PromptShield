import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type StatusTone = 'online' | 'active' | 'warn' | 'offline';

@Component({
  selector: 'app-status-indicator',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="ps-status" [class]="'ps-status--' + tone">
      <span class="ps-status__dot"></span>
      <span class="ps-status__label">{{ label }}</span>
    </span>
  `,
  styles: [`
    .ps-status {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: var(--ps-font-head);
      font-size: 0.6rem;
      letter-spacing: 1px;
      white-space: nowrap;
    }
    .ps-status__dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: inline-block;
      box-shadow: 0 0 6px currentColor, 0 0 12px currentColor;
      animation: ps-pulse 1.6s ease-in-out infinite;
    }
    @keyframes ps-pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    .ps-status--online { color: var(--ps-green); }
    .ps-status--active { color: var(--ps-cyan); }
    .ps-status--warn { color: var(--ps-yellow); }
    .ps-status--offline { color: var(--ps-red); }
    .ps-status__label { color: var(--ps-white); }
  `]
})
export class StatusIndicatorComponent {
  @Input() label = 'SYSTEM ONLINE';
  @Input() tone: StatusTone = 'online';
}
