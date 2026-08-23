import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SecurityEvent } from '../../shared/mock-data';

@Component({
  selector: 'app-security-event-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './security-event-table.html',
  styleUrl: './security-event-table.css'
})
export class SecurityEventTableComponent {
  @Input() events: SecurityEvent[] = [];

  riskClass(risk: string): string {
    return 'badge badge--' + risk.toLowerCase();
  }

  actionClass(action: string): string {
    return 'badge badge--action-' + action.toLowerCase();
  }
}
