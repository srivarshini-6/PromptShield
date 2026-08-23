import { Component } from '@angular/core';

import { CommonModule } from '@angular/common';

import { FormsModule } from '@angular/forms';

import { finalize } from 'rxjs';

import { ApiService } from '../../shared/api.service';

import { DashboardShellComponent } from '../../components/dashboard-shell/dashboard-shell';

import { HudBoxComponent } from '../../components/hud-box/hud-box';

import { StatusIndicatorComponent } from '../../components/status-indicator/status-indicator';

import { MetricDisplayComponent } from '../../components/metric-display/metric-display';

import { TrendChartComponent } from '../../components/trend-chart/trend-chart';

import { BarChartComponent, BarItem } from '../../components/bar-chart/bar-chart';

import { DonutChartComponent } from '../../components/donut-chart/donut-chart';

import { ActivityBarChartComponent } from '../../components/activity-bar-chart/activity-bar-chart';

import { DestinationLeaderboardComponent } from '../../components/destination-leaderboard/destination-leaderboard';

import { ProgressBarComponent } from '../../components/progress-bar/progress-bar';
import { ExtensionEventService } from '../../shared/extension-event.service';
import { ExtensionEvent } from '../../shared/extension-event.model';

import {
  MOCK_SECURITY_INTELLIGENCE,
  MOCK_THREAT_TREND,
  MOCK_ACTION_TREND,
  MOCK_HIGH_RISK_TREND,
  MOCK_PEAK_ACTIVITY_HOURS,
  PEAK_ACTIVITY_HOUR_LABEL,
  MOCK_THREAT_TYPE_DISTRIBUTION,
  MOCK_POLICY_INCIDENTS,
  MOCK_TOP_RISKY_DESTINATIONS,
  MOCK_RISK_BREAKDOWN
} from '../../shared/analytics-mock-data';


@Component({

  selector: 'app-analytics',

  standalone: true,

  imports: [

    CommonModule,

    FormsModule,

    DashboardShellComponent,

    HudBoxComponent,

    StatusIndicatorComponent,

    MetricDisplayComponent,

    TrendChartComponent,

    BarChartComponent,

    DonutChartComponent,

    ActivityBarChartComponent,

    DestinationLeaderboardComponent,

    ProgressBarComponent

  ],

  templateUrl: './analytics.html',

  styleUrl: './analytics.css'

})


export class AnalyticsComponent {
  extensionEvents: ExtensionEvent[] = [];
extensionEventLoading = false;
extensionEventError = '';

  constructor(
  private apiService: ApiService,
  private extensionEventService: ExtensionEventService
) {}
loadExtensionEvents(): void {

  this.extensionEventLoading = true;
  this.extensionEventError = '';

  this.extensionEventService.getEvents().subscribe({

    next: (response) => {
      this.extensionEvents = response.events || [];
      this.extensionEventLoading = false;

      console.log(
        'PromptShield extension events:',
        this.extensionEvents
      );
    },

    error: (error) => {
      console.error(
        'Failed to load extension events:',
        error
      );

      this.extensionEventError =
        'Unable to load extension security events.';

      this.extensionEventLoading = false;
    }

  });
}
ngOnInit(): void {
  this.loadExtensionEvents();
}


  // ================================
  // ANALYTICS DATA
  // ================================

  readonly intelligence = MOCK_SECURITY_INTELLIGENCE;

  readonly threatTrend = MOCK_THREAT_TREND;

  readonly actionTrend = MOCK_ACTION_TREND;

  readonly highRiskTrend = MOCK_HIGH_RISK_TREND;

  readonly peakActivityHours = MOCK_PEAK_ACTIVITY_HOURS;

  readonly peakActivityHourLabel = PEAK_ACTIVITY_HOUR_LABEL;

  readonly threatTypeDistribution = MOCK_THREAT_TYPE_DISTRIBUTION;

  readonly policyIncidents = MOCK_POLICY_INCIDENTS;

  readonly topRiskyDestinations = MOCK_TOP_RISKY_DESTINATIONS;

  readonly riskBreakdown = MOCK_RISK_BREAKDOWN;


  readonly riskBreakdownItems: BarItem[] = [

    {
      label: 'LOW',
      value: MOCK_RISK_BREAKDOWN.low,
      color: 'var(--ps-cyan)'
    },

    {
      label: 'MEDIUM',
      value: MOCK_RISK_BREAKDOWN.medium,
      color: 'var(--ps-yellow)'
    },

    {
      label: 'HIGH',
      value: MOCK_RISK_BREAKDOWN.high,
      color: 'var(--ps-orange)'
    },

    {
      label: 'CRITICAL',
      value: MOCK_RISK_BREAKDOWN.critical,
      color: 'var(--ps-red)'
    }

  ];


  // ================================
  // LIVE SECURITY CHECK
  // ================================

  securityText = '';
  private originalSecurityText = '';

  destinationDomain = 'chat.openai.com';

  destinationType = 'external_ai';

  isChecking = false;

  securityCheckResult: any = null;

  securityCheckError = '';


  // ================================
  // MASK SENSITIVE TEXT IN REAL TIME
  // ================================

  maskSensitiveText(): void {

  // Preserve what the user actually typed
  this.originalSecurityText = this.securityText;

  let displayText = this.originalSecurityText;

  // API keys such as sk-...
  displayText = displayText.replace(
    /\b(sk-[a-zA-Z0-9_-]{8,})\b/g,
    (match: string) => {
      const visible = match.substring(0, 8);
      return visible + '*'.repeat(
        Math.max(match.length - 8, 0)
      );
    }
  );

  // Generic API key formats
  displayText = displayText.replace(
    /(\bapi[_-]?key\s*[:=]\s*)([^\s,.;]+)/gi,
    (_match: string, label: string, value: string) => {

      const visible = value.substring(
        0,
        Math.min(4, value.length)
      );

      return (
        label +
        visible +
        '*'.repeat(
          Math.max(value.length - visible.length, 0)
        )
      );
    }
  );

  // Password
  displayText = displayText.replace(
    /(\b(password|passwd|pwd)\s*[:=]\s*)([^\s,.;]+)/gi,
    (_match: string, prefix: string, _label: string, value: string) => {

      return prefix + '*'.repeat(value.length);
    }
  );

  // AWS access key
  displayText = displayText.replace(
    /\b(AKIA[0-9A-Z]{8,})\b/g,
    (match: string) => {

      const visible = match.substring(0, 8);

      return (
        visible +
        '*'.repeat(
          Math.max(match.length - visible.length, 0)
        )
      );
    }
  );

  // Bearer token
  displayText = displayText.replace(
    /(\bBearer\s+)([A-Za-z0-9._-]+)/gi,
    (_match: string, prefix: string, value: string) => {

      const visible = value.substring(0, 4);

      return (
        prefix +
        visible +
        '*'.repeat(
          Math.max(value.length - visible.length, 0)
        )
      );
    }
  );

  // Display masked text
  this.securityText = displayText;
}


  // ================================
  // SEND TEXT TO BACKEND
  // ================================

  sendSecurityCheck(): void {

    if (!this.securityText.trim()) {
      return;
    }


    this.isChecking = true;

    this.securityCheckResult = null;

    this.securityCheckError = '';


    this.apiService
      .detectSensitiveData(
       this.originalSecurityText || this.securityText,
        this.destinationDomain,
        this.destinationType
      )
      .pipe(

        finalize(() => {
          this.isChecking = false;
        })

      )
      .subscribe({

        next: (result) => {

          console.log(
            'Security analysis result:',
            result
          );

          this.securityCheckResult = {

            risk:
              result.risk_level ||
              result.risk ||
              'UNKNOWN',

            action:
              result.action ||
              'UNKNOWN',

            policy:
              result.policy ||
              'No Policy Triggered',

            message:
              result.safe_summary ||
              result.message ||
              'Analysis completed successfully.'

          };

        },


        error: (error) => {

          console.error(
            'Security analysis failed:',
            error
          );

          this.securityCheckError =
            'Unable to connect to the PromptShield security engine.';

        }

      });

  }

}