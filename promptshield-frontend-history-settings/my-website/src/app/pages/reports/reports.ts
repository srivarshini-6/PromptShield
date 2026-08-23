import { Component } from '@angular/core';

import { CommonModule } from '@angular/common';

import { DashboardShellComponent } from '../../components/dashboard-shell/dashboard-shell';

import { SystemStatusBarComponent } from '../../components/system-status-bar/system-status-bar';

import { HudBoxComponent } from '../../components/hud-box/hud-box';

import { RetroButtonComponent } from '../../components/retro-button/retro-button';

import { MetricDisplayComponent } from '../../components/metric-display/metric-display';

import { ProgressBarComponent } from '../../components/progress-bar/progress-bar';

import { BarChartComponent, BarItem } from '../../components/bar-chart/bar-chart';

import { ReportConfigComponent } from '../../components/report-config/report-config';

import { IntelligenceFindingsComponent } from '../../components/intelligence-findings/intelligence-findings';

import {
  MOCK_INTELLIGENCE_FINDINGS,
  MOCK_POLICY_INCIDENTS,
  MOCK_REPORT_SUMMARY,
  MOCK_RISK_LEVELS
} from '../../shared/report-mock-data';


@Component({
  selector: 'app-reports',

  standalone: true,

  imports: [
    CommonModule,
    DashboardShellComponent,
    SystemStatusBarComponent,
    HudBoxComponent,
    RetroButtonComponent,
    MetricDisplayComponent,
    ProgressBarComponent,
    BarChartComponent,
    ReportConfigComponent,
    IntelligenceFindingsComponent
  ],

  templateUrl: './reports.html',
  styleUrl: './reports.css'
})


export class ReportsComponent {

  readonly summary = MOCK_REPORT_SUMMARY;

  readonly riskLevels = MOCK_RISK_LEVELS;

  readonly findings = MOCK_INTELLIGENCE_FINDINGS;


  readonly riskItems: BarItem[] = [
    {
      label: 'LOW RISK',
      value: MOCK_RISK_LEVELS.low,
      color: 'var(--ps-cyan)'
    },

    {
      label: 'MEDIUM RISK',
      value: MOCK_RISK_LEVELS.medium,
      color: 'var(--ps-yellow)'
    },

    {
      label: 'HIGH RISK',
      value: MOCK_RISK_LEVELS.high,
      color: 'var(--ps-orange)'
    },

    {
      label: 'CRITICAL RISK',
      value: MOCK_RISK_LEVELS.critical,
      color: 'var(--ps-red)'
    }
  ];


  readonly policyIncidentItems: BarItem[] =
    MOCK_POLICY_INCIDENTS.map((p) => ({
      label: p.label,
      value: p.value,
      color: 'var(--ps-cyan)'
    }));


  reportGenerated = false;

  generatedAt = '';

  periodLabel = 'LAST 30 DAYS';


  onReportGenerated(period: string): void {

    this.reportGenerated = true;

    this.periodLabel = period;

    this.generatedAt =
      new Date().toLocaleString('en-US');
  }


  // ==========================================================
  // REAL CSV DOWNLOAD
  // ==========================================================

  downloadCsv(): void {

    const rows: string[][] = [

      ['PROMPTSHIELD SECURITY REPORT'],

      ['Period', this.periodLabel],

      ['Generated', this.generatedAt],

      ['Classification', 'INTERNAL USE ONLY'],

      [],

      ['SECURITY EVENT SUMMARY'],

      ['Total Events', String(this.summary.totalEvents)],

      ['Threats Detected', String(this.summary.threatsDetected)],

      ['Threats Blocked', String(this.summary.threatsBlocked)],

      ['Data Masked', String(this.summary.dataMasked)],

      ['Requests Allowed', String(this.summary.requestsAllowed)],

      ['Automation Triggered', String(this.summary.automationTriggered)],

      ['Warnings Issued', String(this.summary.warningsIssued)],

      ['Protection Rate', `${this.summary.protectionRate}%`],

      [],

      ['RISK LEVEL SUMMARY'],

      ['Low Risk', String(MOCK_RISK_LEVELS.low)],

      ['Medium Risk', String(MOCK_RISK_LEVELS.medium)],

      ['High Risk', String(MOCK_RISK_LEVELS.high)],

      ['Critical Risk', String(MOCK_RISK_LEVELS.critical)],

      [],

      ['POLICY-WISE INCIDENTS']

    ];


    for (const policy of MOCK_POLICY_INCIDENTS) {

      rows.push([
        policy.label,
        String(policy.value)
      ]);

    }


    rows.push([]);

    rows.push([
      'PRIVACY',
      'Raw prompts, credentials, personal data, and sensitive content are not included.'
    ]);


    const csv = rows
      .map(row =>
        row
          .map(value =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(',')
      )
      .join('\r\n');


    const blob = new Blob(
      [csv],
      {
        type: 'text/csv;charset=utf-8;'
      }
    );


    const url =
      URL.createObjectURL(blob);


    const link =
      document.createElement('a');


    link.href = url;

    link.download =
      `PromptShield_Report_${this.getFileTimestamp()}.csv`;


    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }


  // ==========================================================
  // PDF DOWNLOAD
  // Browser print dialog → Save as PDF
  // ==========================================================

  downloadPdf(): void {

    window.print();
  }


  // ==========================================================
  // FILE NAME TIMESTAMP
  // ==========================================================

  private getFileTimestamp(): string {

    const now = new Date();

    const year =
      now.getFullYear();

    const month =
      String(now.getMonth() + 1)
        .padStart(2, '0');

    const day =
      String(now.getDate())
        .padStart(2, '0');

    const hour =
      String(now.getHours())
        .padStart(2, '0');

    const minute =
      String(now.getMinutes())
        .padStart(2, '0');

    const second =
      String(now.getSeconds())
        .padStart(2, '0');


    return `${year}-${month}-${day}_${hour}-${minute}-${second}`;
  }

}