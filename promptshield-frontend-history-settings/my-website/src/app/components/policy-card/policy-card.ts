import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HudBoxComponent } from '../hud-box/hud-box';
import { StatusIndicatorComponent } from '../status-indicator/status-indicator';
import { PolicyBadgeComponent } from '../policy-badge/policy-badge';
import { RetroButtonComponent } from '../retro-button/retro-button';
import { PolicyData } from '../../shared/policy-mock-data';

@Component({
  selector: 'app-policy-card',
  standalone: true,
  imports: [CommonModule, HudBoxComponent, StatusIndicatorComponent, PolicyBadgeComponent, RetroButtonComponent],
  template: `
    <app-hud-box [title]="policy.title" deco="" class="policy-card">
      <div hud-actions>
        <app-status-indicator label="ACTIVE" tone="active"></app-status-indicator>
      </div>

      <p class="policy-card__desc">{{ policy.description }}</p>

      <div class="policy-card__meta">
        <div class="policy-card__meta-cell">
          <span class="policy-card__meta-label">DEFAULT ACTION</span>
          <span class="policy-card__meta-value">
            <span class="policy-card__cursor">&gt;</span> {{ policy.defaultAction }}
          </span>
        </div>
        <div class="policy-card__meta-cell">
          <span class="policy-card__meta-label">RISK LEVEL</span>
          <app-policy-badge [risk]="policy.riskLevel"></app-policy-badge>
        </div>
        <div class="policy-card__meta-cell">
          <span class="policy-card__meta-label">EVENTS TRIGGERED</span>
          <span class="policy-card__meta-value policy-card__meta-value--events">{{ paddedEvents }}</span>
        </div>
      </div>

      <div class="policy-card__actions">
        <app-retro-button variant="ghost" (pressed)="details.emit()">DETAILS</app-retro-button>
        <app-retro-button variant="primary" (pressed)="configure.emit()">CONFIGURE</app-retro-button>
      </div>
    </app-hud-box>
  `,
  styles: [`
    .policy-card { display: block; }

    .policy-card__desc {
      font-family: var(--ps-font-mono);
      font-size: 1rem;
      line-height: 1.5;
      color: var(--ps-dim);
      margin: 0 0 22px;
    }

    .policy-card__meta {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
      padding: 16px 0;
      border-top: 1px solid rgba(0, 195, 255, 0.18);
      border-bottom: 1px solid rgba(0, 195, 255, 0.18);
      margin-bottom: 22px;
    }

    .policy-card__meta-cell {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .policy-card__meta-label {
      font-family: var(--ps-font-head);
      font-size: 0.55rem;
      letter-spacing: 1px;
      color: var(--ps-dim);
    }

    .policy-card__meta-value {
      font-family: var(--ps-font-head);
      font-size: 0.75rem;
      letter-spacing: 1px;
      color: var(--ps-white);
    }

    .policy-card__meta-value--events {
      color: var(--ps-cyan);
      text-shadow: 0 0 8px var(--ps-glow);
    }

    .policy-card__cursor {
      color: var(--ps-cyan);
    }

    .policy-card__actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }

    @media (max-width: 700px) {
      .policy-card__meta {
        grid-template-columns: 1fr;
        gap: 12px;
      }
      .policy-card__actions {
        justify-content: stretch;
      }
      .policy-card__actions app-retro-button {
        flex: 1;
      }
    }
  `]
})
export class PolicyCardComponent {
  @Input() policy!: PolicyData;
  @Output() details = new EventEmitter<void>();
  @Output() configure = new EventEmitter<void>();

  get paddedEvents(): string {
    return this.policy.eventsTriggered.toString().padStart(3, '0');
  }
}
