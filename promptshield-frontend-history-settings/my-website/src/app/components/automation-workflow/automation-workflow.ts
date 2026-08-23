import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface WorkflowStep {
  label: string;
  sublabel?: string;
}

@Component({
  selector: 'app-automation-workflow',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="workflow">
      <ng-container *ngFor="let step of steps; let i = index; let last = last">
        <div class="workflow__step">
          <span class="workflow__index">[{{ pad(i + 1) }}]</span>
          <span class="workflow__label-group">
            <span class="workflow__label">{{ step.label }}</span>
            <span class="workflow__sublabel" *ngIf="step.sublabel">{{ step.sublabel }}</span>
          </span>
        </div>
        <span class="workflow__arrow" *ngIf="!last">&darr;</span>
      </ng-container>
      <div class="workflow__status" *ngIf="statusLabel">
        <span class="workflow__status-dot"></span> STATUS: {{ statusLabel }}
      </div>
    </div>
  `,
  styles: [`
    .workflow {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
      border: 1px solid rgba(0, 195, 255, 0.2);
      background: rgba(0, 0, 0, 0.35);
      padding: 20px;
    }
    .workflow__step {
      display: flex;
      align-items: baseline;
      gap: 10px;
    }
    .workflow__index {
      font-family: var(--ps-font-head);
      font-size: 0.6rem;
      color: var(--ps-cyan);
      text-shadow: 0 0 6px var(--ps-glow);
      flex-shrink: 0;
    }
    .workflow__label-group {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .workflow__label {
      font-family: var(--ps-font-head);
      font-size: 0.62rem;
      letter-spacing: 0.6px;
      color: var(--ps-white);
    }
    .workflow__sublabel {
      font-family: var(--ps-font-mono);
      font-size: 0.85rem;
      color: var(--ps-dim);
    }
    .workflow__arrow {
      margin-left: 4px;
      color: var(--ps-cyan);
      text-shadow: 0 0 6px var(--ps-glow);
    }
    .workflow__status {
      margin-top: 10px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: var(--ps-font-head);
      font-size: 0.6rem;
      letter-spacing: 1px;
      color: var(--ps-green);
      text-shadow: 0 0 6px var(--ps-green);
    }
    .workflow__status-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--ps-green);
      box-shadow: 0 0 6px var(--ps-green), 0 0 12px var(--ps-green);
    }
    @media (max-width: 600px) {
      .workflow__label { font-size: 0.55rem; }
      .workflow__index { font-size: 0.55rem; }
    }
  `]
})
export class AutomationWorkflowComponent {
  @Input() steps: WorkflowStep[] = [];
  @Input() statusLabel = '';

  pad(n: number): string {
    return String(n).padStart(2, '0');
  }
}
