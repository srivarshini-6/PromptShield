import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IntelligenceFindings } from '../../shared/report-mock-data';

@Component({
  selector: 'app-intelligence-findings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="findings">
      <div class="findings__row">
        <span class="findings__label">MOST COMMON THREAT</span>
        <span class="findings__value"><span class="findings__cursor">&gt;</span> {{ findings.mostCommonThreat }}</span>
      </div>
      <div class="findings__row">
        <span class="findings__label">TOP RISKY DESTINATION</span>
        <span class="findings__value"><span class="findings__cursor">&gt;</span> {{ findings.topRiskyDestination }}</span>
      </div>
      <div class="findings__row">
        <span class="findings__label">AUTOMATION INCIDENTS</span>
        <span class="findings__value"><span class="findings__cursor">&gt;</span> {{ findings.automationIncidents }} TRIGGERED</span>
      </div>
      <div class="findings__status">
        <span class="findings__status-dot"></span> STATUS: INTELLIGENCE ANALYSIS COMPLETE
      </div>
    </div>
  `,
  styles: [`
    .findings {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .findings__row {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-bottom: 14px;
      border-bottom: 1px solid rgba(0, 195, 255, 0.16);
    }
    .findings__label {
      font-family: var(--ps-font-head);
      font-size: 0.58rem;
      letter-spacing: 1px;
      color: var(--ps-dim);
    }
    .findings__value {
      font-family: var(--ps-font-head);
      font-size: 0.85rem;
      letter-spacing: 1px;
      color: var(--ps-white);
      text-shadow: 0 0 6px var(--ps-glow);
    }
    .findings__cursor {
      color: var(--ps-cyan);
      margin-right: 4px;
    }
    .findings__status {
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: var(--ps-font-head);
      font-size: 0.58rem;
      letter-spacing: 1px;
      color: var(--ps-green);
      padding-top: 2px;
    }
    .findings__status-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--ps-green);
      box-shadow: 0 0 6px var(--ps-green), 0 0 12px var(--ps-green);
    }
    @media (max-width: 600px) {
      .findings__value { font-size: 0.7rem; }
    }
  `]
})
export class IntelligenceFindingsComponent {
  @Input() findings!: IntelligenceFindings;
}
