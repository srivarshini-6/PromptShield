import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomainData } from '../../shared/domain-mock-data';
import { DomainStatusBadgeComponent } from '../domain-status-badge/domain-status-badge';
import { ProtectionModeBadgeComponent } from '../protection-mode-badge/protection-mode-badge';

@Component({
  selector: 'app-domain-card',
  standalone: true,
  imports: [CommonModule, DomainStatusBadgeComponent, ProtectionModeBadgeComponent],
  template: `
    <article
      class="dom-card"
      [class.dom-card--warn]="domain.status === 'UNPROTECTED'"
      (click)="selected.emit()"
    >
      <span class="dom-card__corner dom-card__corner--tl"></span>
      <span class="dom-card__corner dom-card__corner--tr"></span>
      <span class="dom-card__corner dom-card__corner--bl"></span>
      <span class="dom-card__corner dom-card__corner--br"></span>

      <header class="dom-card__head">
        <span class="dom-card__icon">{{ domain.icon }}</span>
        <div class="dom-card__title-wrap">
          <span class="dom-card__name">{{ domain.name }}</span>
          <span class="dom-card__url">{{ domain.url }}</span>
        </div>
        <span class="dom-card__warn-tag" *ngIf="domain.status === 'UNPROTECTED'">⚠ RISK</span>
      </header>

      <div class="dom-card__row">
        <span class="dom-card__label">STATUS</span>
        <app-domain-status-badge [status]="domain.status"></app-domain-status-badge>
      </div>

      <div class="dom-card__row">
        <span class="dom-card__label">PROTECTION MODE</span>
        <app-protection-mode-badge [mode]="domain.protectionMode"></app-protection-mode-badge>
      </div>

      <div class="dom-card__row">
        <span class="dom-card__label">APPLIED POLICY</span>
        <span class="dom-card__value">{{ domain.appliedPolicy }}</span>
      </div>

      <div class="dom-card__row">
        <span class="dom-card__label">EVENTS</span>
        <span class="dom-card__value dom-card__value--cyan">{{ paddedEvents }}</span>
      </div>

      <div class="dom-card__footer">
        <span class="dom-card__cursor">&gt;</span> LAST: {{ domain.lastActivity }}
      </div>
    </article>
  `,
  styles: [`
    .dom-card {
      position: relative;
      background: linear-gradient(180deg, rgba(0, 195, 255, 0.05), rgba(0, 0, 0, 0.4)), var(--ps-bg-panel);
      border: 2px solid var(--ps-blue-dim);
      border-radius: var(--ps-radius);
      box-shadow: 0 0 14px rgba(0, 195, 255, 0.14), inset 0 0 20px rgba(0, 195, 255, 0.04);
      padding: 20px 22px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.1s ease;
    }
    .dom-card:hover {
      border-color: var(--ps-cyan);
      box-shadow: 0 0 20px rgba(0, 195, 255, 0.3), inset 0 0 24px rgba(0, 195, 255, 0.08);
      transform: translateY(-2px);
    }
    .dom-card--warn {
      border-color: rgba(255, 59, 78, 0.5);
    }
    .dom-card--warn:hover {
      border-color: var(--ps-red);
      box-shadow: 0 0 20px rgba(255, 59, 78, 0.3);
    }

    .dom-card__corner {
      position: absolute;
      width: 7px;
      height: 7px;
      border: 2px solid var(--ps-cyan);
      opacity: 0.6;
      pointer-events: none;
    }
    .dom-card--warn .dom-card__corner { border-color: var(--ps-red); opacity: 0.7; }
    .dom-card__corner--tl { top: -2px; left: -2px; border-right: none; border-bottom: none; }
    .dom-card__corner--tr { top: -2px; right: -2px; border-left: none; border-bottom: none; }
    .dom-card__corner--bl { bottom: -2px; left: -2px; border-right: none; border-top: none; }
    .dom-card__corner--br { bottom: -2px; right: -2px; border-left: none; border-top: none; }

    .dom-card__head {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(0, 195, 255, 0.18);
    }
    .dom-card__icon {
      font-size: 1.6rem;
      line-height: 1;
      flex-shrink: 0;
    }
    .dom-card__title-wrap {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
      min-width: 0;
    }
    .dom-card__name {
      font-family: var(--ps-font-head);
      font-size: 0.75rem;
      letter-spacing: 1px;
      color: var(--ps-white);
      text-shadow: 0 0 8px var(--ps-glow);
    }
    .dom-card__url {
      font-family: var(--ps-font-mono);
      font-size: 0.9rem;
      color: var(--ps-dim);
      overflow-wrap: anywhere;
    }
    .dom-card__warn-tag {
      font-family: var(--ps-font-head);
      font-size: 0.55rem;
      color: var(--ps-red);
      text-shadow: 0 0 6px var(--ps-red);
      border: 1px solid var(--ps-red);
      padding: 4px 6px;
      border-radius: 3px;
      flex-shrink: 0;
      white-space: nowrap;
    }

    .dom-card__row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .dom-card__label {
      font-family: var(--ps-font-head);
      font-size: 0.55rem;
      letter-spacing: 1px;
      color: var(--ps-dim);
    }
    .dom-card__value {
      font-family: var(--ps-font-head);
      font-size: 0.68rem;
      letter-spacing: 0.5px;
      color: var(--ps-white);
      text-align: right;
    }
    .dom-card__value--cyan {
      color: var(--ps-cyan);
      text-shadow: 0 0 8px var(--ps-glow);
    }

    .dom-card__footer {
      margin-top: 4px;
      padding-top: 12px;
      border-top: 1px solid rgba(0, 195, 255, 0.14);
      font-family: var(--ps-font-mono);
      font-size: 0.85rem;
      color: var(--ps-dim);
    }
    .dom-card__cursor {
      color: var(--ps-cyan);
      margin-right: 4px;
    }

    @media (max-width: 600px) {
      .dom-card { padding: 16px 16px; }
      .dom-card__name { font-size: 0.65rem; }
    }
  `]
})
export class DomainCardComponent {
  @Input() domain!: DomainData;
  @Output() selected = new EventEmitter<void>();

  get paddedEvents(): string {
    return this.domain.events.toString().padStart(3, '0');
  }
}
