import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RetroTabsComponent, RetroTabOption } from '../retro-tabs/retro-tabs';
import { RetroButtonComponent } from '../retro-button/retro-button';
import {
  ACTION_FILTER_OPTIONS,
  DESTINATION_FILTER_OPTIONS,
  RISK_FILTER_OPTIONS,
  THREAT_FILTER_OPTIONS
} from '../../shared/history-mock-data';

export interface HistoryFilterState {
  risk: string;
  action: string;
  threat: string;
  destination: string;
}

function toOptions(values: string[]): RetroTabOption[] {
  return values.map((v) => ({ value: v, label: v }));
}

@Component({
  selector: 'app-history-filters',
  standalone: true,
  imports: [CommonModule, RetroTabsComponent, RetroButtonComponent],
  templateUrl: './history-filters.html',
  styleUrl: './history-filters.css'
})
export class HistoryFiltersComponent {
  @Input() filters: HistoryFilterState = { risk: 'ALL RISK', action: 'ALL ACTIONS', threat: 'ALL THREATS', destination: 'ALL DESTINATIONS' };
  @Input() matchCount = 0;
  @Output() filtersChange = new EventEmitter<HistoryFilterState>();
  @Output() reset = new EventEmitter<void>();

  readonly riskOptions = toOptions(RISK_FILTER_OPTIONS);
  readonly actionOptions = toOptions(ACTION_FILTER_OPTIONS);
  readonly threatOptions = toOptions(THREAT_FILTER_OPTIONS);
  readonly destinationOptions = toOptions(DESTINATION_FILTER_OPTIONS);

  update(key: keyof HistoryFilterState, value: string): void {
    this.filters = { ...this.filters, [key]: value };
    this.filtersChange.emit(this.filters);
  }
}
