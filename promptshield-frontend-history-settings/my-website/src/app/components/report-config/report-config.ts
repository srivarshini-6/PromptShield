import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RetroTabsComponent, RetroTabOption } from '../retro-tabs/retro-tabs';
import { RetroButtonComponent } from '../retro-button/retro-button';

@Component({
  selector: 'app-report-config',
  standalone: true,
  imports: [CommonModule, FormsModule, RetroTabsComponent, RetroButtonComponent],
  template: `
    <div class="report-config">
      <span class="report-config__label">SELECT PERIOD</span>

      <app-retro-tabs
        [options]="periodOptions"
        [selected]="period"
        (selectedChange)="period = $event"
      ></app-retro-tabs>

      <div class="report-config__custom" *ngIf="period === 'CUSTOM RANGE'">
        <div class="report-config__date-field">
          <span class="report-config__date-label">START DATE</span>
          <input class="report-config__date-input" type="date" [(ngModel)]="startDate" />
        </div>
        <div class="report-config__date-field">
          <span class="report-config__date-label">END DATE</span>
          <input class="report-config__date-input" type="date" [(ngModel)]="endDate" />
        </div>
      </div>

      <div class="report-config__generate">
        <app-retro-button variant="primary" [disabled]="generating" (pressed)="generate()">
          {{ generating ? 'GENERATING...' : 'GENERATE REPORT' }}
        </app-retro-button>
      </div>

      <div class="report-config__terminal" *ngIf="terminalLines.length">
        <p class="report-config__terminal-line" *ngFor="let line of terminalLines">
          <span class="report-config__terminal-cursor">&gt;</span> {{ line }}
        </p>
      </div>
    </div>
  `,
  styles: [`
    .report-config {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .report-config__label {
      font-family: var(--ps-font-head);
      font-size: 0.62rem;
      letter-spacing: 1.2px;
      color: var(--ps-cyan);
      text-shadow: 0 0 6px var(--ps-glow);
    }
    .report-config__custom {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      padding-top: 6px;
      border-top: 1px solid rgba(0, 195, 255, 0.14);
    }
    .report-config__date-field {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
      min-width: 160px;
    }
    .report-config__date-label {
      font-family: var(--ps-font-head);
      font-size: 0.55rem;
      letter-spacing: 1px;
      color: var(--ps-dim);
    }
    .report-config__date-input {
      font-family: var(--ps-font-mono);
      font-size: 0.95rem;
      color: var(--ps-white);
      background: rgba(0, 0, 0, 0.4);
      border: 1px solid rgba(0, 195, 255, 0.3);
      border-radius: 3px;
      padding: 9px 10px;
      outline: none;
      color-scheme: dark;
    }
    .report-config__date-input:focus {
      border-color: var(--ps-cyan);
      box-shadow: 0 0 8px rgba(0, 195, 255, 0.3);
    }
    .report-config__generate {
      display: flex;
      justify-content: center;
      padding-top: 4px;
    }
    .report-config__terminal {
      border-top: 1px solid rgba(0, 195, 255, 0.18);
      padding-top: 14px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .report-config__terminal-line {
      margin: 0;
      font-family: var(--ps-font-mono);
      font-size: 0.9rem;
      color: var(--ps-cyan);
      text-shadow: 0 0 4px var(--ps-glow);
    }
    .report-config__terminal-cursor {
      color: var(--ps-cyan);
      margin-right: 4px;
    }
  `]
})
export class ReportConfigComponent {
  @Output() generated = new EventEmitter<string>();

  readonly periodOptions: RetroTabOption[] = [
    { value: 'TODAY', label: 'TODAY' },
    { value: 'LAST 7 DAYS', label: 'LAST 7 DAYS' },
    { value: 'LAST 30 DAYS', label: 'LAST 30 DAYS' },
    { value: 'CUSTOM RANGE', label: 'CUSTOM RANGE' }
  ];

  period = 'LAST 30 DAYS';
  startDate = '';
  endDate = '';

  generating = false;
  terminalLines: string[] = [];

  private readonly sequence = [
    'COLLECTING SECURITY EVENTS...',
    'ANALYZING THREAT METADATA...',
    'CALCULATING PROTECTION RATE...',
    'BUILDING PRIVACY-SAFE REPORT...',
    'REPORT GENERATED SUCCESSFULLY.'
  ];

  generate(): void {
    if (this.generating) return;
    this.generating = true;
    this.terminalLines = [];

    this.sequence.forEach((line, i) => {
      setTimeout(() => {
        this.terminalLines = [...this.terminalLines, line];
        if (i === this.sequence.length - 1) {
          this.generating = false;
          this.generated.emit(this.period);
        }
      }, (i + 1) * 260);
    });
  }
}
