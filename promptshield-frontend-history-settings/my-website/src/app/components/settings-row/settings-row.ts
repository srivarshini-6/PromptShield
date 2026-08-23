import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-settings-row',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="setting-row" [class.setting-row--stacked]="stacked">
      <div class="setting-row__text">
        <span class="setting-row__label">{{ label }}</span>
        <span class="setting-row__desc" *ngIf="description">{{ description }}</span>
      </div>
      <div class="setting-row__control">
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .setting-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      padding: 16px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .setting-row:last-child {
      border-bottom: none;
      padding-bottom: 4px;
    }
    .setting-row--stacked {
      align-items: flex-start;
    }
    .setting-row__text {
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
      min-width: 0;
    }
    .setting-row__label {
      font-family: var(--ps-font-head);
      font-size: 0.68rem;
      letter-spacing: 1px;
      color: var(--ps-white);
    }
    .setting-row__desc {
      font-family: var(--ps-font-mono);
      font-size: 0.95rem;
      color: var(--ps-dim);
      line-height: 1.4;
    }
    .setting-row__control {
      flex-shrink: 0;
    }
    @media (max-width: 640px) {
      .setting-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }
      .setting-row__label { font-size: 0.6rem; }
      .setting-row__control { align-self: flex-start; }
    }
  `]
})
export class SettingsRowComponent {
  @Input() label = '';
  @Input() description = '';
  @Input() stacked = false;
}
