import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatusIndicatorComponent } from '../status-indicator/status-indicator';
import { PolicyBadgeComponent } from '../policy-badge/policy-badge';
import { RetroButtonComponent } from '../retro-button/retro-button';
import { PolicyData } from '../../shared/policy-mock-data';

@Component({
  selector: 'app-policy-detail-modal',
  standalone: true,
  imports: [CommonModule, StatusIndicatorComponent, PolicyBadgeComponent, RetroButtonComponent],
  template: `
    <div class="modal-backdrop" (click)="close.emit()">
      <div class="modal-panel" (click)="$event.stopPropagation()">
        <span class="modal-panel__corner modal-panel__corner--tl"></span>
        <span class="modal-panel__corner modal-panel__corner--tr"></span>
        <span class="modal-panel__corner modal-panel__corner--bl"></span>
        <span class="modal-panel__corner modal-panel__corner--br"></span>

        <header class="modal-panel__header">
          <span class="modal-panel__title">
            <span class="modal-panel__bracket">◈</span> {{ policy.title }} // DETAILS &gt;&gt;&gt;
          </span>
        </header>

        <div class="modal-panel__body">
          <div class="modal-row">
            <span class="modal-row__label">STATUS</span>
            <app-status-indicator label="ACTIVE" tone="active"></app-status-indicator>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">DEFAULT ACTION</span>
            <span class="modal-row__value">&gt; {{ policy.defaultAction }}</span>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">RISK LEVEL</span>
            <app-policy-badge [risk]="policy.riskLevel"></app-policy-badge>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">EVENTS TRIGGERED</span>
            <span class="modal-row__value modal-row__value--cyan">{{ policy.eventsTriggered }}</span>
          </div>

          <div class="modal-section">
            <span class="modal-section__title">PROTECTS:</span>
            <ul class="modal-list">
              <li *ngFor="let item of policy.protects">
                <span class="modal-list__cursor">&gt;</span> {{ item }}
              </li>
            </ul>
          </div>

          <div class="modal-section">
            <span class="modal-section__title">DESTINATION RULE:</span>
            <p class="modal-rule">
              {{ policy.destinationLabel }} <span class="modal-rule__arrow">&rarr;</span> {{ policy.destinationAction }}
            </p>
          </div>
        </div>

        <footer class="modal-panel__footer">
          <app-retro-button variant="ghost" (pressed)="close.emit()">CLOSE</app-retro-button>
        </footer>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 100;
      background: rgba(0, 4, 8, 0.82);
      backdrop-filter: blur(2px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      animation: modal-fade-in 0.15s ease;
    }
    @keyframes modal-fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .modal-panel {
      position: relative;
      width: 100%;
      max-width: 560px;
      max-height: 88vh;
      overflow-y: auto;
      background: linear-gradient(180deg, rgba(0, 195, 255, 0.06), rgba(0, 0, 0, 0.5)), var(--ps-bg-panel);
      border: 2px solid var(--ps-cyan);
      border-radius: var(--ps-radius);
      box-shadow: 0 0 24px rgba(0, 195, 255, 0.35), inset 0 0 30px rgba(0, 195, 255, 0.06);
    }

    .modal-panel__corner {
      position: absolute;
      width: 8px;
      height: 8px;
      border: 2px solid var(--ps-cyan);
      opacity: 0.8;
      pointer-events: none;
    }
    .modal-panel__corner--tl { top: -2px; left: -2px; border-right: none; border-bottom: none; }
    .modal-panel__corner--tr { top: -2px; right: -2px; border-left: none; border-bottom: none; }
    .modal-panel__corner--bl { bottom: -2px; left: -2px; border-right: none; border-top: none; }
    .modal-panel__corner--br { bottom: -2px; right: -2px; border-left: none; border-top: none; }

    .modal-panel__header {
      padding: 20px 26px;
      border-bottom: 1px solid rgba(0, 195, 255, 0.3);
      background: rgba(0, 195, 255, 0.06);
    }

    .modal-panel__title {
      font-family: var(--ps-font-head);
      font-size: 0.8rem;
      letter-spacing: 1.4px;
      color: var(--ps-white);
      text-shadow: 0 0 8px var(--ps-glow);
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .modal-panel__bracket { color: var(--ps-cyan); }

    .modal-panel__body {
      padding: 26px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .modal-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .modal-row__label {
      font-family: var(--ps-font-head);
      font-size: 0.6rem;
      letter-spacing: 1px;
      color: var(--ps-dim);
    }
    .modal-row__value {
      font-family: var(--ps-font-head);
      font-size: 0.7rem;
      letter-spacing: 1px;
      color: var(--ps-white);
    }
    .modal-row__value--cyan {
      color: var(--ps-cyan);
      text-shadow: 0 0 8px var(--ps-glow);
    }

    .modal-section {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 6px;
    }
    .modal-section__title {
      font-family: var(--ps-font-head);
      font-size: 0.65rem;
      letter-spacing: 1px;
      color: var(--ps-cyan);
      text-shadow: 0 0 6px var(--ps-glow);
    }

    .modal-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-family: var(--ps-font-mono);
      font-size: 1rem;
      color: var(--ps-white);
    }
    .modal-list__cursor {
      color: var(--ps-cyan);
      margin-right: 6px;
    }

    .modal-rule {
      font-family: var(--ps-font-mono);
      font-size: 1rem;
      color: var(--ps-dim);
      margin: 0;
    }
    .modal-rule__arrow {
      color: var(--ps-cyan);
      margin: 0 4px;
    }

    .modal-panel__footer {
      padding: 18px 26px 24px;
      display: flex;
      justify-content: center;
      border-top: 1px solid rgba(0, 195, 255, 0.15);
    }

    @media (max-width: 600px) {
      .modal-panel__title { font-size: 0.65rem; }
      .modal-panel__body { padding: 18px; }
    }
  `]
})
export class PolicyDetailModalComponent {
  @Input() policy!: PolicyData;
  @Output() close = new EventEmitter<void>();
}
