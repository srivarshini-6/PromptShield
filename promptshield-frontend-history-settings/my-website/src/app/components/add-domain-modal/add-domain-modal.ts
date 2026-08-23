import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RetroButtonComponent } from '../retro-button/retro-button';
import { DOMAIN_POLICY_OPTIONS, DomainData, DomainStatus, ProtectionMode } from '../../shared/domain-mock-data';

@Component({
  selector: 'app-add-domain-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, RetroButtonComponent],
  template: `
    <div class="modal-backdrop" (click)="close.emit()">
      <div class="modal-panel" (click)="$event.stopPropagation()">
        <span class="modal-panel__corner modal-panel__corner--tl"></span>
        <span class="modal-panel__corner modal-panel__corner--tr"></span>
        <span class="modal-panel__corner modal-panel__corner--bl"></span>
        <span class="modal-panel__corner modal-panel__corner--br"></span>

        <header class="modal-panel__header">
          <span class="modal-panel__title">
            <span class="modal-panel__bracket">◈</span> ADD NEW PROTECTED DOMAIN
          </span>
        </header>

        <div class="modal-panel__body">
          <div class="cfg-section">
            <span class="cfg-section__title">DOMAIN NAME:</span>
            <input class="cfg-input" type="text" placeholder="e.g. Notion AI" [(ngModel)]="name" />
          </div>

          <div class="cfg-section">
            <span class="cfg-section__title">DOMAIN URL:</span>
            <input class="cfg-input" type="text" placeholder="e.g. notion.so" [(ngModel)]="url" />
          </div>

          <div class="cfg-section">
            <span class="cfg-section__title">PROTECTION STATUS:</span>
            <div class="cfg-optionlist">
              <button
                type="button"
                class="cfg-option"
                *ngFor="let opt of statusOptions"
                [class.cfg-option--selected]="opt === status"
                (click)="status = opt"
              >
                <span class="cfg-option__cursor">{{ opt === status ? '>' : '' }}</span>
                {{ opt }}
              </button>
            </div>
          </div>

          <div class="cfg-section">
            <span class="cfg-section__title">PROTECTION MODE:</span>
            <div class="cfg-optionlist">
              <button
                type="button"
                class="cfg-option"
                *ngFor="let opt of modeOptions"
                [class.cfg-option--selected]="opt === mode"
                (click)="mode = opt"
              >
                <span class="cfg-option__cursor">{{ opt === mode ? '>' : '' }}</span>
                {{ opt }}
              </button>
            </div>
          </div>

          <div class="cfg-section">
            <span class="cfg-section__title">APPLIED POLICY:</span>
            <div class="cfg-optionlist">
              <button
                type="button"
                class="cfg-option"
                *ngFor="let opt of policyOptions"
                [class.cfg-option--selected]="opt === policy"
                (click)="policy = opt"
              >
                <span class="cfg-option__cursor">{{ opt === policy ? '>' : '' }}</span>
                {{ opt }}
              </button>
            </div>
          </div>
        </div>

        <footer class="modal-panel__footer">
          <app-retro-button variant="ghost" (pressed)="close.emit()">CANCEL</app-retro-button>
          <app-retro-button variant="primary" [disabled]="!isValid" (pressed)="add()">ADD DOMAIN</app-retro-button>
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
      gap: 22px;
    }

    .cfg-section {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .cfg-section__title {
      font-family: var(--ps-font-head);
      font-size: 0.62rem;
      letter-spacing: 1px;
      color: var(--ps-cyan);
      text-shadow: 0 0 6px var(--ps-glow);
    }

    .cfg-input {
      font-family: var(--ps-font-mono);
      font-size: 1rem;
      color: var(--ps-white);
      background: rgba(0, 0, 0, 0.4);
      border: 1px solid rgba(0, 195, 255, 0.3);
      border-radius: 3px;
      padding: 10px 12px;
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .cfg-input::placeholder {
      color: var(--ps-faint);
    }
    .cfg-input:focus {
      border-color: var(--ps-cyan);
      box-shadow: 0 0 8px rgba(0, 195, 255, 0.3);
    }

    .cfg-optionlist {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .cfg-option {
      display: flex;
      align-items: center;
      gap: 8px;
      background: transparent;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 3px;
      padding: 10px 12px;
      cursor: pointer;
      text-align: left;
      font-family: var(--ps-font-head);
      font-size: 0.62rem;
      letter-spacing: 1px;
      color: var(--ps-dim);
      transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
    }
    .cfg-option:hover {
      border-color: var(--ps-blue-dim);
      color: var(--ps-white);
    }
    .cfg-option--selected {
      border-color: var(--ps-cyan);
      color: var(--ps-white);
      background: rgba(0, 195, 255, 0.08);
      text-shadow: 0 0 6px var(--ps-glow);
    }
    .cfg-option__cursor {
      color: var(--ps-cyan);
      width: 10px;
      display: inline-block;
      flex-shrink: 0;
    }

    .modal-panel__footer {
      padding: 18px 26px 24px;
      display: flex;
      justify-content: center;
      gap: 12px;
      border-top: 1px solid rgba(0, 195, 255, 0.15);
    }

    @media (max-width: 600px) {
      .modal-panel__title { font-size: 0.6rem; }
      .modal-panel__body { padding: 18px; }
    }
  `]
})
export class AddDomainModalComponent {
  @Output() close = new EventEmitter<void>();
  @Output() add_ = new EventEmitter<DomainData>();

  readonly statusOptions: DomainStatus[] = ['PROTECTION ACTIVE', 'MONITORING'];
  readonly modeOptions: ProtectionMode[] = ['STRICT', 'STANDARD', 'MONITORING'];
  readonly policyOptions = DOMAIN_POLICY_OPTIONS;

  name = '';
  url = '';
  status: DomainStatus = 'PROTECTION ACTIVE';
  mode: ProtectionMode = 'STRICT';
  policy = DOMAIN_POLICY_OPTIONS[0];

  get isValid(): boolean {
    return this.name.trim().length > 0 && this.url.trim().length > 0;
  }

  add(): void {
    if (!this.isValid) return;
    this.add_.emit({
      id: this.url.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      icon: '🌐',
      name: this.name.trim(),
      url: this.url.trim(),
      type: 'External AI',
      status: this.status,
      protectionMode: this.mode,
      appliedPolicy: this.policy.value,
      events: 0,
      lastActivity: 'No activity yet',
      actionSummary: { blocked: 0, masked: 0, allowed: 0 }
    });
    this.close.emit();
  }
}
