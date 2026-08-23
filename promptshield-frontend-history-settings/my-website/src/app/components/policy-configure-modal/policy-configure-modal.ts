import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RetroButtonComponent } from '../retro-button/retro-button';
import { PolicyData } from '../../shared/policy-mock-data';
import { ActionType } from '../../shared/mock-data';

interface DetectionOption {
  label: string;
  checked: boolean;
}

@Component({
  selector: 'app-policy-configure-modal',
  standalone: true,
  imports: [CommonModule, RetroButtonComponent],
  template: `
    <div class="modal-backdrop" (click)="close.emit()">
      <div class="modal-panel" (click)="$event.stopPropagation()">
        <span class="modal-panel__corner modal-panel__corner--tl"></span>
        <span class="modal-panel__corner modal-panel__corner--tr"></span>
        <span class="modal-panel__corner modal-panel__corner--bl"></span>
        <span class="modal-panel__corner modal-panel__corner--br"></span>

        <header class="modal-panel__header">
          <span class="modal-panel__title">
            <span class="modal-panel__bracket">◈</span> {{ policy.title }} // CONFIGURATION
          </span>
        </header>

        <div class="modal-panel__body">
          <div class="cfg-section">
            <span class="cfg-section__title">DETECTION:</span>
            <div class="cfg-checklist">
              <button
                type="button"
                class="cfg-check"
                *ngFor="let opt of detectionOptions"
                (click)="toggleDetection(opt)"
              >
                <span class="cfg-check__box" [class.cfg-check__box--on]="opt.checked">{{ opt.checked ? '\u2713' : '' }}</span>
                <span class="cfg-check__label">{{ opt.label }}</span>
              </button>
            </div>
          </div>

          <div class="cfg-section">
            <span class="cfg-section__title">DEFAULT ACTION:</span>
            <div class="cfg-optionlist">
              <button
                type="button"
                class="cfg-option"
                *ngFor="let action of policy.actionOptions"
                [class.cfg-option--selected]="action === selectedAction"
                (click)="selectedAction = action"
              >
                <span class="cfg-option__cursor">{{ action === selectedAction ? '>' : '' }}</span>
                {{ action }}
              </button>
            </div>
          </div>

          <div class="cfg-section">
            <span class="cfg-section__title">RISK LEVEL:</span>
            <div class="cfg-static">&gt; {{ policy.riskLevel }}</div>
          </div>

          <div class="cfg-section">
            <span class="cfg-section__title">DESTINATION:</span>
            <div class="cfg-optionlist">
              <button
                type="button"
                class="cfg-option"
                *ngFor="let dest of policy.destinationOptions"
                [class.cfg-option--selected]="dest === selectedDestination"
                (click)="selectedDestination = dest"
              >
                <span class="cfg-option__cursor">{{ dest === selectedDestination ? '>' : '' }}</span>
                {{ dest }}
              </button>
            </div>
          </div>
        </div>

        <footer class="modal-panel__footer">
          <app-retro-button variant="ghost" (pressed)="close.emit()">CANCEL</app-retro-button>
          <app-retro-button variant="primary" (pressed)="save()">SAVE POLICY</app-retro-button>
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
      font-size: 0.78rem;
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
      gap: 24px;
    }

    .cfg-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .cfg-section__title {
      font-family: var(--ps-font-head);
      font-size: 0.65rem;
      letter-spacing: 1px;
      color: var(--ps-cyan);
      text-shadow: 0 0 6px var(--ps-glow);
    }

    .cfg-checklist {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    .cfg-check {
      display: flex;
      align-items: center;
      gap: 10px;
      background: transparent;
      border: 1px solid rgba(0, 195, 255, 0.25);
      border-radius: 3px;
      padding: 9px 10px;
      cursor: pointer;
      text-align: left;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .cfg-check:hover {
      border-color: var(--ps-cyan);
      background: rgba(0, 195, 255, 0.06);
    }
    .cfg-check__box {
      flex-shrink: 0;
      width: 16px;
      height: 16px;
      border: 1px solid var(--ps-blue-dim);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.7rem;
      color: var(--ps-cyan);
      background: rgba(0, 0, 0, 0.4);
    }
    .cfg-check__box--on {
      border-color: var(--ps-cyan);
      box-shadow: 0 0 8px var(--ps-glow);
    }
    .cfg-check__label {
      font-family: var(--ps-font-mono);
      font-size: 0.95rem;
      color: var(--ps-white);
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
      font-size: 0.65rem;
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
    }

    .cfg-static {
      font-family: var(--ps-font-head);
      font-size: 0.7rem;
      letter-spacing: 1px;
      color: var(--ps-white);
      padding: 10px 12px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 3px;
      background: rgba(255, 255, 255, 0.02);
    }

    .modal-panel__footer {
      padding: 18px 26px 24px;
      display: flex;
      justify-content: center;
      gap: 12px;
      border-top: 1px solid rgba(0, 195, 255, 0.15);
    }

    @media (max-width: 600px) {
      .modal-panel__title { font-size: 0.62rem; }
      .modal-panel__body { padding: 18px; }
      .cfg-checklist { grid-template-columns: 1fr; }
    }
  `]
})
export class PolicyConfigureModalComponent implements OnChanges {
  @Input() policy!: PolicyData;
  @Output() close = new EventEmitter<void>();
  @Output() save_ = new EventEmitter<{ detection: string[]; action: ActionType; destination: string }>();

  detectionOptions: DetectionOption[] = [];
  selectedAction: ActionType = 'BLOCK';
  selectedDestination = '';

  ngOnChanges(): void {
    if (this.policy) {
      this.detectionOptions = this.policy.protects.map((label) => ({ label, checked: true }));
      this.selectedAction = this.policy.defaultAction;
      this.selectedDestination = this.policy.destinationOptions[0];
    }
  }

  toggleDetection(opt: DetectionOption): void {
    opt.checked = !opt.checked;
  }

  save(): void {
    this.save_.emit({
      detection: this.detectionOptions.filter((o) => o.checked).map((o) => o.label),
      action: this.selectedAction,
      destination: this.selectedDestination
    });
    this.close.emit();
  }
}
