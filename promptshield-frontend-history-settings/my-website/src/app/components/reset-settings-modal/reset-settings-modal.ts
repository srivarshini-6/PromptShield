import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RetroButtonComponent } from '../retro-button/retro-button';

@Component({
  selector: 'app-reset-settings-modal',
  standalone: true,
  imports: [CommonModule, RetroButtonComponent],
  template: `
    <div class="modal-backdrop" (click)="cancel.emit()">
      <div class="modal-panel" (click)="$event.stopPropagation()">
        <span class="modal-panel__corner modal-panel__corner--tl"></span>
        <span class="modal-panel__corner modal-panel__corner--tr"></span>
        <span class="modal-panel__corner modal-panel__corner--bl"></span>
        <span class="modal-panel__corner modal-panel__corner--br"></span>

        <header class="modal-panel__header">
          <span class="modal-panel__title"><span class="modal-panel__bracket">◈</span> CONFIRM RESET</span>
        </header>

        <div class="modal-panel__body">
          <p class="modal-panel__text">RESET SETTINGS TO DEFAULT?</p>
          <p class="modal-panel__subtext">
            &gt; This will restore all PromptShield configuration values to their original defaults.
          </p>
        </div>

        <footer class="modal-panel__footer">
          <app-retro-button variant="ghost" (pressed)="cancel.emit()">CANCEL</app-retro-button>
          <app-retro-button variant="danger" (pressed)="confirm.emit()">CONFIRM RESET</app-retro-button>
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
      max-width: 440px;
      background: linear-gradient(180deg, rgba(255, 59, 78, 0.06), rgba(0, 0, 0, 0.5)), var(--ps-bg-panel);
      border: 2px solid var(--ps-red);
      border-radius: var(--ps-radius);
      box-shadow: 0 0 24px rgba(255, 59, 78, 0.3), inset 0 0 30px rgba(255, 59, 78, 0.05);
    }
    .modal-panel__corner {
      position: absolute;
      width: 8px;
      height: 8px;
      border: 2px solid var(--ps-red);
      opacity: 0.8;
      pointer-events: none;
    }
    .modal-panel__corner--tl { top: -2px; left: -2px; border-right: none; border-bottom: none; }
    .modal-panel__corner--tr { top: -2px; right: -2px; border-left: none; border-bottom: none; }
    .modal-panel__corner--bl { bottom: -2px; left: -2px; border-right: none; border-top: none; }
    .modal-panel__corner--br { bottom: -2px; right: -2px; border-left: none; border-top: none; }
    .modal-panel__header {
      padding: 18px 24px;
      border-bottom: 1px solid rgba(255, 59, 78, 0.3);
      background: rgba(255, 59, 78, 0.06);
    }
    .modal-panel__title {
      font-family: var(--ps-font-head);
      font-size: 0.72rem;
      letter-spacing: 1.2px;
      color: var(--ps-white);
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .modal-panel__bracket { color: var(--ps-red); }
    .modal-panel__body {
      padding: 24px;
    }
    .modal-panel__text {
      font-family: var(--ps-font-head);
      font-size: 0.72rem;
      letter-spacing: 1px;
      color: var(--ps-white);
      margin: 0 0 12px;
    }
    .modal-panel__subtext {
      font-family: var(--ps-font-mono);
      font-size: 0.95rem;
      color: var(--ps-dim);
      margin: 0;
      line-height: 1.5;
    }
    .modal-panel__footer {
      padding: 16px 24px 22px;
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      border-top: 1px solid rgba(255, 59, 78, 0.15);
    }
    @media (max-width: 600px) {
      .modal-panel__footer { flex-direction: column-reverse; }
      .modal-panel__footer app-retro-button { width: 100%; }
    }
  `]
})
export class ResetSettingsModalComponent {
  @Output() cancel = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<void>();
}
