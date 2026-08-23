import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WebhookEvent } from '../../shared/mock-data';

@Component({
  selector: 'app-webhook-log',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './webhook-log.html',
  styleUrl: './webhook-log.css'
})
export class WebhookLogComponent {
  @Input() events: WebhookEvent[] = [];

  statusClass(status: string): string {
    return 'badge badge--status-' + status.toLowerCase();
  }

  actionClass(action: string): string {
    return 'badge badge--action-' + action.toLowerCase();
  }

  scoreClass(score: number): string {
    if (score >= 90) return 'score score--critical';
    if (score >= 70) return 'score score--high';
    if (score >= 40) return 'score score--medium';
    return 'score score--low';
  }
}
