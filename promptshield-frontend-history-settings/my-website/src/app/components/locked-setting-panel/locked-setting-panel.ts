import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-locked-setting-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="locked-panel">
      <div class="locked-panel__head">
        <span class="locked-panel__title">{{ title }}</span>
        <span class="locked-panel__badge">🔒 {{ statusLabel }}</span>
      </div>
      <p class="locked-panel__desc">{{ description }}</p>
      <div class="locked-panel__footnote">
        <span class="locked-panel__cursor">&gt;</span> {{ footnote }}
      </div>
    </div>
  `,
  styles: [`
    .locked-panel {
      border: 1px dashed var(--ps-faint);
      background: rgba(255, 59, 78, 0.04);
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .locked-panel__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .locked-panel__title {
      font-family: var(--ps-font-head);
      font-size: 0.68rem;
      letter-spacing: 1px;
      color: var(--ps-white);
    }
    .locked-panel__badge {
      font-family: var(--ps-font-head);
      font-size: 0.58rem;
      letter-spacing: 1px;
      color: var(--ps-red);
      text-shadow: 0 0 6px rgba(255, 59, 78, 0.6);
      border: 1px solid var(--ps-red);
      background: rgba(255, 59, 78, 0.1);
      padding: 5px 10px;
      border-radius: 2px;
      white-space: nowrap;
    }
    .locked-panel__desc {
      font-family: var(--ps-font-mono);
      font-size: 0.95rem;
      color: var(--ps-dim);
      line-height: 1.5;
      margin: 0;
    }
    .locked-panel__footnote {
      font-family: var(--ps-font-head);
      font-size: 0.52rem;
      letter-spacing: 1px;
      color: var(--ps-faint);
    }
    .locked-panel__cursor {
      color: var(--ps-red);
    }
    @media (max-width: 600px) {
      .locked-panel__title { font-size: 0.58rem; }
    }
  `]
})
export class LockedSettingPanelComponent {
  @Input() title = 'LOCKED SETTING';
  @Input() statusLabel = 'DISABLED';
  @Input() description = '';
  @Input() footnote = 'SYSTEM LEVEL PROTECTION — NOT CONFIGURABLE';
}
