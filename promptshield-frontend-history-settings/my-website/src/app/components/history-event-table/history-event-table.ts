import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HistoryEvent } from '../../shared/history-mock-data';
import { RiskBadgeComponent } from '../risk-badge/risk-badge';
import { ActionBadgeComponent } from '../action-badge/action-badge';
import { DestinationTypeBadgeComponent } from '../destination-type-badge/destination-type-badge';
import { ScoreMeterComponent } from '../score-meter/score-meter';

@Component({
  selector: 'app-history-event-table',
  standalone: true,
  imports: [CommonModule, RiskBadgeComponent, ActionBadgeComponent, DestinationTypeBadgeComponent, ScoreMeterComponent],
  templateUrl: './history-event-table.html',
  styleUrl: './history-event-table.css'
})
export class HistoryEventTableComponent {
  @Input() events: HistoryEvent[] = [];
  @Output() rowSelected = new EventEmitter<HistoryEvent>();
}
