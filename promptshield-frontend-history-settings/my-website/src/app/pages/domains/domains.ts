import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardShellComponent } from '../../components/dashboard-shell/dashboard-shell';
import { SystemStatusBarComponent } from '../../components/system-status-bar/system-status-bar';
import { HudBoxComponent } from '../../components/hud-box/hud-box';
import { StatDisplayComponent } from '../../components/stat-display/stat-display';
import { RetroTabsComponent, RetroTabOption } from '../../components/retro-tabs/retro-tabs';
import { RetroButtonComponent } from '../../components/retro-button/retro-button';
import { DomainCardComponent } from '../../components/domain-card/domain-card';
import { DomainDetailsModalComponent } from '../../components/domain-details-modal/domain-details-modal';
import { AddDomainModalComponent } from '../../components/add-domain-modal/add-domain-modal';
import { DomainData, DomainStatus, MOCK_DOMAINS } from '../../shared/domain-mock-data';

type FilterValue = 'ALL' | DomainStatus;

@Component({
  selector: 'app-domains',
  standalone: true,
  imports: [
    CommonModule,
    DashboardShellComponent,
    SystemStatusBarComponent,
    HudBoxComponent,
    StatDisplayComponent,
    RetroTabsComponent,
    RetroButtonComponent,
    DomainCardComponent,
    DomainDetailsModalComponent,
    AddDomainModalComponent
  ],
  templateUrl: './domains.html',
  styleUrl: './domains.css'
})
export class DomainsComponent {
  domains: DomainData[] = [...MOCK_DOMAINS];

  readonly filterOptions: RetroTabOption[] = [
    { value: 'ALL', label: 'ALL' },
    { value: 'PROTECTION ACTIVE', label: 'PROTECTION ACTIVE' },
    { value: 'MONITORING', label: 'MONITORING' },
    { value: 'UNPROTECTED', label: 'UNPROTECTED' }
  ];

  activeFilter: FilterValue = 'ALL';

  detailDomain: DomainData | null = null;
  showAddModal = false;

  get activeCount(): number {
    return this.domains.filter((d) => d.status === 'PROTECTION ACTIVE').length;
  }

  get monitoringCount(): number {
    return this.domains.filter((d) => d.status === 'MONITORING').length;
  }

  get unprotectedCount(): number {
    return this.domains.filter((d) => d.status === 'UNPROTECTED').length;
  }

  get filteredDomains(): DomainData[] {
    if (this.activeFilter === 'ALL') return this.domains;
    return this.domains.filter((d) => d.status === this.activeFilter);
  }

  openDetails(domain: DomainData): void {
    this.detailDomain = domain;
  }

  onDomainAdded(domain: DomainData): void {
    this.domains = [domain, ...this.domains];
  }
}
