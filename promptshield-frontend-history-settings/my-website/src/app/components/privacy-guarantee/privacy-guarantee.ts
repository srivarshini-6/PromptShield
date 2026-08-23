import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WebhookFlowComponent } from '../webhook-flow/webhook-flow';

@Component({
  selector: 'app-privacy-guarantee',
  standalone: true,
  imports: [CommonModule, WebhookFlowComponent],
  template: `
    <div class="privacy-guarantee">
      <span class="privacy-guarantee__title">PRIVACY GUARANTEE &gt;&gt;&gt; 🔒</span>
      <p class="privacy-guarantee__desc">{{ description }}</p>
      <app-webhook-flow [steps]="flowSteps"></app-webhook-flow>
      <div class="privacy-guarantee__pills">
        <span class="privacy-guarantee__pill" *ngFor="let item of guaranteeItems">{{ item }}</span>
      </div>
    </div>
  `,
  styles: [`
    .privacy-guarantee {
      display: flex;
      flex-direction: column;
      gap: 14px;
      border-top: 1px solid rgba(0, 195, 255, 0.2);
      padding-top: 20px;
      margin-top: 6px;
    }
    .privacy-guarantee__title {
      font-family: var(--ps-font-head);
      font-size: 0.65rem;
      letter-spacing: 1px;
      color: var(--ps-cyan);
      text-shadow: 0 0 6px var(--ps-glow);
    }
    .privacy-guarantee__desc {
      font-family: var(--ps-font-mono);
      font-size: 0.95rem;
      color: var(--ps-dim);
      line-height: 1.5;
      margin: 0;
    }
    .privacy-guarantee__pills {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 4px;
    }
    .privacy-guarantee__pill {
      font-family: var(--ps-font-head);
      font-size: 0.55rem;
      letter-spacing: 1px;
      color: var(--ps-green);
      border: 1px solid rgba(51, 255, 140, 0.4);
      background: rgba(51, 255, 140, 0.06);
      padding: 6px 10px;
      border-radius: 2px;
      text-shadow: 0 0 6px rgba(51, 255, 140, 0.5);
    }
  `]
})
export class PrivacyGuaranteeComponent {
  @Input() description =
    'viaSocket webhooks only receive privacy-safe metadata. Raw prompts, credentials, and personal data are never sent.';
  @Input() flowSteps: string[] = [
    'DETECTED CONTENT',
    'SECURITY ANALYSIS',
    'SENSITIVE CONTENT REMOVED',
    'PRIVACY-SAFE METADATA',
    'viaSocket WEBHOOK'
  ];
  @Input() guaranteeItems: string[] = [
    'NO RAW PROMPTS',
    'NO PASSWORDS',
    'NO API KEYS',
    'NO PERSONAL DATA'
  ];
}
