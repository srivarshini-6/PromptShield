import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-webhook-flow',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flow">
      <ng-container *ngFor="let step of steps; let last = last">
        <span class="flow__step">{{ step }}</span>
        <span class="flow__arrow" *ngIf="!last">&rarr;</span>
      </ng-container>
    </div>
  `,
  styles: [`
    .flow {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      font-family: var(--ps-font-head);
      font-size: 0.55rem;
      letter-spacing: 1px;
    }
    .flow__step {
      color: var(--ps-white);
      border: 1px solid var(--ps-blue-dim);
      background: rgba(0, 195, 255, 0.06);
      padding: 8px 10px;
      border-radius: 3px;
      text-shadow: 0 0 6px var(--ps-glow);
      white-space: nowrap;
    }
    .flow__arrow {
      color: var(--ps-cyan);
      text-shadow: 0 0 6px var(--ps-glow);
      flex-shrink: 0;
    }
    @media (max-width: 700px) {
      .flow { font-size: 0.48rem; }
      .flow__step { padding: 6px 8px; }
    }
  `]
})
export class WebhookFlowComponent {
  @Input() steps: string[] = [];
}
