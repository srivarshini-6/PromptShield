import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardShellComponent } from '../../components/dashboard-shell/dashboard-shell';
import { HudBoxComponent } from '../../components/hud-box/hud-box';
import { StatusIndicatorComponent } from '../../components/status-indicator/status-indicator';
import { ProgressBarComponent } from '../../components/progress-bar/progress-bar';
import { PolicyCardComponent } from '../../components/policy-card/policy-card';
import { PolicyDetailModalComponent } from '../../components/policy-detail-modal/policy-detail-modal';
import { PolicyConfigureModalComponent } from '../../components/policy-configure-modal/policy-configure-modal';
import { MOCK_POLICIES, PolicyData } from '../../shared/policy-mock-data';
import { ActionType } from '../../shared/mock-data';

@Component({
  selector: 'app-policy',
  standalone: true,
  imports: [
    CommonModule,
    DashboardShellComponent,
    HudBoxComponent,
    StatusIndicatorComponent,
    ProgressBarComponent,
    PolicyCardComponent,
    PolicyDetailModalComponent,
    PolicyConfigureModalComponent
  ],
  templateUrl: './policy.html',
  styleUrl: './policy.css'
})
export class PolicyComponent {
  readonly policies: PolicyData[] = MOCK_POLICIES;

  detailPolicy: PolicyData | null = null;
  configurePolicy: PolicyData | null = null;

  openDetails(policy: PolicyData): void {
    this.detailPolicy = policy;
  }

  openConfigure(policy: PolicyData): void {
    this.configurePolicy = policy;
  }

  onSaved(update: { detection: string[]; action: ActionType; destination: string }): void {
    if (!this.configurePolicy) return;
    const target = this.policies.find((p) => p.id === this.configurePolicy!.id);
    if (target) {
      target.defaultAction = update.action;
      target.destinationAction = update.action;
    }
  }
}
