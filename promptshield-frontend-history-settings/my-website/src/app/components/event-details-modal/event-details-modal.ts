import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HistoryEvent } from '../../shared/history-mock-data';
import { RiskBadgeComponent } from '../risk-badge/risk-badge';
import { ActionBadgeComponent } from '../action-badge/action-badge';
import { DestinationTypeBadgeComponent } from '../destination-type-badge/destination-type-badge';
import { RetroButtonComponent } from '../retro-button/retro-button';

@Component({
  selector: 'app-event-details-modal',
  standalone: true,
  imports: [CommonModule, RiskBadgeComponent, ActionBadgeComponent, DestinationTypeBadgeComponent, RetroButtonComponent],
  template: `
    <div class="modal-backdrop" (click)="close.emit()">
      <div class="modal-panel" (click)="$event.stopPropagation()">
        <span class="modal-panel__corner modal-panel__corner--tl"></span>
        <span class="modal-panel__corner modal-panel__corner--tr"></span>
        <span class="modal-panel__corner modal-panel__corner--bl"></span>
        <span class="modal-panel__corner modal-panel__corner--br"></span>

        <header class="modal-panel__header">
          <span class="modal-panel__title">
            <span class="modal-panel__bracket">◈</span> EVENT DETAILS // {{ event.eventId }}
          </span>
        </header>

        <div class="modal-panel__body">
          <div class="modal-row">
            <span class="modal-row__label">DATE / TIME</span>
            <span class="modal-row__value">{{ event.date }}, {{ event.time }}</span>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">DESTINATION</span>
            <span class="modal-row__value">{{ event.destination }}</span>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">DESTINATION TYPE</span>
            <app-destination-type-badge [type]="event.destinationType"></app-destination-type-badge>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">THREAT DETECTED</span>
            <span class="modal-row__value">{{ event.threatType }}</span>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">RISK LEVEL</span>
            <app-risk-badge [risk]="event.risk"></app-risk-badge>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">RISK SCORE</span>
            <span class="modal-row__value modal-row__value--cyan">{{ event.score }} / 100</span>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">ACTION TAKEN</span>
            <app-action-badge [action]="event.action"></app-action-badge>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">POLICY APPLIED</span>
            <span class="modal-row__value">{{ event.policy }}</span>
          </div>
          <div class="modal-row">
            <span class="modal-row__label">AUTOMATION</span>
            <span class="modal-row__value" [class.modal-row__value--cyan]="event.auto === 'TRIGGERED'">{{ event.auto }}</span>
          </div>

          <div class="modal-privacy">
            <p class="modal-privacy__line">RAW CONTENT: <strong>NOT STORED</strong></p>
            <p class="modal-privacy__line">PRIVACY STATUS: <strong>SAFE METADATA ONLY</strong></p>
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
      font-size: 0.72rem;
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
      font-size: 0.58rem;
      letter-spacing: 1px;
      color: var(--ps-dim);
    }
    .modal-row__value {
      font-family: var(--ps-font-head);
      font-size: 0.66rem;
      letter-spacing: 1px;
      color: var(--ps-white);
      text-align: right;
    }
    .modal-row__value--cyan {
      color: var(--ps-cyan);
      text-shadow: 0 0 8px var(--ps-glow);
    }
    .modal-privacy {
      margin-top: 6px;
      padding: 14px 16px;
      border: 1px dashed rgba(51, 255, 140, 0.4);
      background: rgba(51, 255, 140, 0.05);
    }
    .modal-privacy__line {
      margin: 0 0 6px;
      font-family: var(--ps-font-mono);
      font-size: 0.88rem;
      color: var(--ps-dim);
    }
    .modal-privacy__line:last-child { margin-bottom: 0; }
    .modal-privacy__line strong {
      color: var(--ps-green);
    }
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
export class EventDetailsModalComponent {
  @Input() event!: HistoryEvent;
  @Output() close = new EventEmitter<void>();
}
