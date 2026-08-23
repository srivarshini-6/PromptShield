import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardShellComponent } from '../../components/dashboard-shell/dashboard-shell';
import { SystemStatusBarComponent } from '../../components/system-status-bar/system-status-bar';
import { HudBoxComponent } from '../../components/hud-box/hud-box';
import { WebhookFlowComponent } from '../../components/webhook-flow/webhook-flow';
import { HistoryFiltersComponent, HistoryFilterState } from '../../components/history-filters/history-filters';
import { HistoryEventTableComponent } from '../../components/history-event-table/history-event-table';
import { HistoryPaginationComponent } from '../../components/history-pagination/history-pagination';
import { EventDetailsModalComponent } from '../../components/event-details-modal/event-details-modal';
import { HistoryEvent, PAGE_SIZE } from '../../shared/history-mock-data';
import { ApiService } from '../../shared/api.service';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [
    CommonModule,
    DashboardShellComponent,
    SystemStatusBarComponent,
    HudBoxComponent,
    WebhookFlowComponent,
    HistoryFiltersComponent,
    HistoryEventTableComponent,
    HistoryPaginationComponent,
    EventDetailsModalComponent
  ],
  templateUrl: './history.html',
  styleUrl: './history.css'
})
export class HistoryComponent implements OnInit {
  allEvents: HistoryEvent[] = [];
  totalPages = 1;

  filters: HistoryFilterState = {
    risk: 'ALL RISK',
    action: 'ALL ACTIONS',
    threat: 'ALL THREATS',
    destination: 'ALL DESTINATIONS'
  };

  currentPage = 2;
  selectedEvent: HistoryEvent | null = null;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.apiService.getEvents().subscribe({
      next: (dbEvents) => {
        // Map database events to the HistoryEvent format
        this.allEvents = dbEvents.map(e => this.mapDbEvent(e));
        this.totalPages = Math.ceil(this.allEvents.length / PAGE_SIZE);
      },
      error: (err) => {
        console.error('Failed to load history events:', err);
      }
    });
  }

  private mapDbEvent(dbEvent: any): HistoryEvent {
    const meta = dbEvent.event_metadata || {};
    
    let dateStr = 'Aug 22';
    let timeStr = '12:00 PM';
    try {
      if (dbEvent.created_at) {
        const dt = new Date(dbEvent.created_at);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        dateStr = `${months[dt.getMonth()]} ${dt.getDate()}`;
        
        let hours = dt.getHours();
        const minutes = String(dt.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        timeStr = `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
      }
    } catch (e) {
      console.error('Error parsing date:', e);
    }

    const threatType = meta.original_threat || dbEvent.data_type.toUpperCase().replace('_', ' ');
    const risk = (meta.original_risk || dbEvent.risk_level.toUpperCase()) as any;
    const action = (meta.original_action || dbEvent.action.toUpperCase()) as any;
    
    let defaultPolicy = 'Default Allow';
    if (dbEvent.data_type.includes('credential') || dbEvent.data_type.includes('key') || dbEvent.data_type.includes('token')) {
      defaultPolicy = 'Credential Protection';
    } else if (dbEvent.data_type.includes('card') || dbEvent.data_type.includes('email') || dbEvent.data_type.includes('phone')) {
      defaultPolicy = 'Personal Data Protection';
    } else if (dbEvent.data_type.includes('private') || dbEvent.data_type.includes('code')) {
      defaultPolicy = 'Source Code Protection';
    } else if (dbEvent.data_type.includes('confidential')) {
      defaultPolicy = 'Confidential Information Protection';
    }
    const policy = meta.original_policy || defaultPolicy;
    
    let score = meta.original_score;
    if (score === undefined) {
      if (risk === 'CRITICAL') score = 95;
      else if (risk === 'HIGH') score = 75;
      else if (risk === 'MEDIUM') score = 44;
      else score = 5;
    }
    
    const auto = meta.original_auto || (action === 'BLOCK' ? 'TRIGGERED' : '—');

    return {
      eventId: `EVT-${String(dbEvent.id).padStart(3, '0')}`,
      date: dateStr,
      time: timeStr,
      destination: dbEvent.destination_domain,
      destinationType: (dbEvent.destination_type || 'unknown').toUpperCase() as any,
      threatType,
      risk,
      score,
      action,
      policy,
      auto
    };
  }

  get filteredEvents(): HistoryEvent[] {
    return this.allEvents.filter((e) => {
      if (this.filters.risk !== 'ALL RISK' && e.risk !== this.filters.risk) return false;
      if (this.filters.action !== 'ALL ACTIONS' && e.action !== this.filters.action) return false;
      if (this.filters.threat !== 'ALL THREATS' && e.threatType !== this.filters.threat) return false;
      if (this.filters.destination !== 'ALL DESTINATIONS' && e.destinationType !== this.filters.destination) return false;
      return true;
    });
  }

  get pagedEvents(): HistoryEvent[] {
    const filtered = this.filteredEvents;
    const isDefaultFilter =
      this.filters.risk === 'ALL RISK' &&
      this.filters.action === 'ALL ACTIONS' &&
      this.filters.threat === 'ALL THREATS' &&
      this.filters.destination === 'ALL DESTINATIONS';

    if (isDefaultFilter) {
      const start = (this.currentPage - 1) * PAGE_SIZE;
      return filtered.slice(start, start + PAGE_SIZE);
    }
    return filtered;
  }

  get effectiveTotalPages(): number {
    const isDefaultFilter =
      this.filters.risk === 'ALL RISK' &&
      this.filters.action === 'ALL ACTIONS' &&
      this.filters.threat === 'ALL THREATS' &&
      this.filters.destination === 'ALL DESTINATIONS';
    return isDefaultFilter ? this.totalPages : 1;
  }

  get effectiveCurrentPage(): number {
    const isDefaultFilter =
      this.filters.risk === 'ALL RISK' &&
      this.filters.action === 'ALL ACTIONS' &&
      this.filters.threat === 'ALL THREATS' &&
      this.filters.destination === 'ALL DESTINATIONS';
    return isDefaultFilter ? this.currentPage : 1;
  }

  onFiltersChange(filters: HistoryFilterState): void {
    this.filters = filters;
  }

  resetFilters(): void {
    this.filters = { risk: 'ALL RISK', action: 'ALL ACTIONS', threat: 'ALL THREATS', destination: 'ALL DESTINATIONS' };
    this.currentPage = 1;
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }

  openDetails(event: HistoryEvent): void {
    this.selectedEvent = event;
  }

  closeDetails(): void {
    this.selectedEvent = null;
  }
}

