import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomainData } from '../../shared/domain-mock-data';
import { DomainStatusBadgeComponent } from '../domain-status-badge/domain-status-badge';
import { ProtectionModeBadgeComponent } from '../protection-mode-badge/protection-mode-badge';
import { RetroButtonComponent } from '../retro-button/retro-button';

@Component({
  selector: 'app-domain-details-modal',
  standalone: true,
  imports: [CommonModule, DomainStatusBadgeComponent, ProtectionModeBadgeComponent, RetroButtonComponent],
  template: `
    <div class="modal-backdrop" (click)="close.emit()">
      <div class="modal-panel" (click)="$event.stopPropagation()">
        <span class="modal-panel__corner modal-panel__corner--tl"></span>
        <span class="modal-panel__corner modal-panel__corner--tr"></span>
        <span class="modal-panel__corner modal-panel__corner--bl"></span>
        <span class="modal-panel__corner modal-panel__corner--br"></span>

        <header class="modal-panel__header">
          <span class="modal-panel__title">
            <span class="modal-panel__bracket">◈</span> {{ domain.name.toUpperCase() }} // DESTINATION DETAILS
          </span>
        </header>

        <div class="modal-panel__body">
          <div class="modal-row">
            <span class="modal-row__label">DOMAIN</span>
            <span class="modal-row__value">{{ domain.url }}</span>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">STATUS</span>
            <app-domain-status-badge [status]="domain.status"></app-domain-status-badge>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">PROTECTION MODE</span>
            <app-protection-mode-badge [mode]="domain.protectionMode"></app-protection-mode-badge>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">APPLIED POLICY</span>
            <span class="modal-row__value">{{ domain.appliedPolicy }}</span>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">THREAT EVENTS</span>
            <span class="modal-row__value modal-row__value--cyan">{{ domain.events }}</span>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">LAST ACTIVITY</span>
            <span class="modal-row__value">{{ domain.lastActivity }}</span>
          </div>

          <div class="modal-section">
            <span class="modal-section__title">RECENT ACTION SUMMARY:</span>
            <div class="action-summary">
              <div class="action-summary__cell action-summary__cell--blocked">
                <span class="action-summary__value">{{ domain.actionSummary.blocked }}</span>
                <span class="action-summary__label">BLOCKED</span>
              </div>
              <div class="action-summary__cell action-summary__cell--masked">
                <span class="action-summary__value">{{ domain.actionSummary.masked }}</span>
                <span class="action-summary__label">MASKED</span>
              </div>
              <div class="action-summary__cell action-summary__cell--allowed">
                <span class="action-summary__value">{{ domain.actionSummary.allowed }}</span>
                <span class="action-summary__label">ALLOWED</span>
              </div>
            </div>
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
      font-size: 0.75rem;
      letter-spacing: 1.2px;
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
      text-align: right;
    }
    .modal-row__value--cyan {
      color: var(--ps-cyan);
      text-shadow: 0 0 8px var(--ps-glow);
    }

    .modal-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 6px;
    }
    .modal-section__title {
      font-family: var(--ps-font-head);
      font-size: 0.65rem;
      letter-spacing: 1px;
      color: var(--ps-cyan);
      text-shadow: 0 0 6px var(--ps-glow);
    }

    .action-summary {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
    }
    .action-summary__cell {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 14px 8px;
      border: 1px solid rgba(0, 195, 255, 0.18);
      border-radius: 3px;
      background: rgba(0, 195, 255, 0.03);
    }
    .action-summary__value {
      font-family: var(--ps-font-head);
      font-size: 1.4rem;
      text-shadow: 0 0 10px currentColor;
    }
    .action-summary__label {
      font-family: var(--ps-font-head);
      font-size: 0.55rem;
      letter-spacing: 1px;
      color: var(--ps-dim);
    }
    .action-summary__cell--blocked .action-summary__value { color: var(--ps-red); }
    .action-summary__cell--masked .action-summary__value { color: var(--ps-yellow); }
    .action-summary__cell--allowed .action-summary__value { color: var(--ps-green); }

    .modal-panel__footer {
      padding: 18px 26px 24px;
      display: flex;
      justify-content: center;
      border-top: 1px solid rgba(0, 195, 255, 0.15);
    }

    @media (max-width: 600px) {
      .modal-panel__title { font-size: 0.6rem; }
      .modal-panel__body { padding: 18px; }
    }
  `]
})
export class DomainDetailsModalComponent {
  @Input() domain!: DomainData;
  @Output() close = new EventEmitter<void>();
}
