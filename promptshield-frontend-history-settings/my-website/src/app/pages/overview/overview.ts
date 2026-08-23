import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { DashboardShellComponent } from '../../components/dashboard-shell/dashboard-shell';
import { HudBoxComponent } from '../../components/hud-box/hud-box';
import { StatDisplayComponent } from '../../components/stat-display/stat-display';
import { ProgressBarComponent } from '../../components/progress-bar/progress-bar';
import { RiskChartComponent } from '../../components/risk-chart/risk-chart';
import { ActionChartComponent } from '../../components/action-chart/action-chart';
import { SecurityEventTableComponent } from '../../components/security-event-table/security-event-table';
import { StatusIndicatorComponent } from '../../components/status-indicator/status-indicator';
import { WebhookFlowComponent } from '../../components/webhook-flow/webhook-flow';
import { WebhookLogComponent } from '../../components/webhook-log/webhook-log';

import { ApiService } from '../../shared/api.service';

import {
  MOCK_OVERVIEW_STATS,
  MOCK_RISK_DISTRIBUTION,
  MOCK_ACTION_DISTRIBUTION,
  MOCK_DEFENSE_METRICS,
  MOCK_SECURITY_EVENTS,
  MOCK_WEBHOOK_EVENTS,
  WEBHOOK_FLOW_STEPS,
  WebhookEvent,
  SecurityEvent
} from '../../shared/mock-data';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DashboardShellComponent,
    HudBoxComponent,
    StatDisplayComponent,
    ProgressBarComponent,
    RiskChartComponent,
    ActionChartComponent,
    SecurityEventTableComponent,
    StatusIndicatorComponent,
    WebhookFlowComponent,
    WebhookLogComponent
  ],
  templateUrl: './overview.html',
  styleUrl: './overview.css'
})
export class OverviewComponent implements OnInit {

  stats = MOCK_OVERVIEW_STATS;
  risk = MOCK_RISK_DISTRIBUTION;
  actions = MOCK_ACTION_DISTRIBUTION;
  defense = MOCK_DEFENSE_METRICS;
  events = MOCK_SECURITY_EVENTS;

  readonly flowSteps = WEBHOOK_FLOW_STEPS;

  webhookEvents: WebhookEvent[] = [...MOCK_WEBHOOK_EVENTS];
  isConnected = false;

  // LIVE SECURITY CHECK
  securityText = '';
  destinationDomain = 'chat.openai.com';
  destinationType = 'external_ai';

  private originalSecurityText = '';

  maskSensitiveText(): void {
  let text = this.securityText;

  // ============================
  // API KEY MASKING
  // ============================

  // OpenAI-style keys
  text = text.replace(
    /\b(sk-[a-zA-Z0-9_-]{4,})\b/g,
    (match: string) => {
      const prefix = match.substring(0, Math.min(8, match.length));
      const remaining = match.length - prefix.length;

      return prefix + '*'.repeat(remaining);
    }
  );

  // Generic API keys
  text = text.replace(
    /\b(api[_-]?key\s*[:=]?\s*)([a-zA-Z0-9_-]{4,})/gi,
    (_match: string, label: string, value: string) => {
      const visible = value.substring(0, Math.min(4, value.length));

      return label + visible + '*'.repeat(value.length - visible.length);
    }
  );

  // ============================
  // PASSWORD MASKING
  // ============================

  text = text.replace(
    /\b(password|passwd|pwd)\s*[:=]?\s*([^\s,.;]+)/gi,
    (_match: string, label: string, password: string) => {
      return label + ' ' + '*'.repeat(password.length);
    }
  );

  // ============================
  // TOKEN MASKING
  // ============================

  text = text.replace(
    /\b(token)\s*[:=]?\s*([^\s,.;]+)/gi,
    (_match: string, label: string, token: string) => {
      const visible = token.substring(0, Math.min(4, token.length));

      return label + ' ' + visible + '*'.repeat(token.length - visible.length);
    }
  );

  // ============================
  // PRIVATE KEY MASKING
  // ============================

  text = text.replace(
    /-----BEGIN[\s\S]*?PRIVATE KEY-----[\s\S]*?-----END[\s\S]*?PRIVATE KEY-----/g,
    '[PRIVATE KEY REDACTED BY SENTINELEDGE]'
  );

  this.securityText = text;
}

  isChecking = false;
  securityCheckResult: any = null;
  securityCheckError = '';

  // OTHER ANALYSIS VARIABLES
  userText = '';
  selectedDomain = 'external-ai.com';
  selectedDestinationType = 'external_ai';
  isAnalyzing = false;

  private simulatedCount = 0;

  private readonly simulatedThreats = [
    'SESSION TOKEN',
    'API KEY',
    'SSH KEY',
    'CLIENT SECRET',
    'CREDIT CARD'
  ];

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {

    // Socket.IO connection status
    this.apiService.isConnected.subscribe((connected) => {
      this.isConnected = connected;
    });

    // Load backend events
    this.loadEvents();
  }

  // =========================================================
  // LOAD EVENTS FROM BACKEND
  // =========================================================

  loadEvents(): void {

    this.apiService.getEvents().subscribe({

      next: (dbEvents) => {
        this.processEvents(dbEvents);
      },

      error: (err) => {
        console.error(
          'Failed to load events for overview:',
          err
        );
      }

    });
  }

  // =========================================================
  // PROCESS BACKEND EVENTS
  // =========================================================

  private processEvents(dbEvents: any[]): void {

    const mapped = dbEvents.map(
      e => this.mapDbEvent(e)
    );

    // Update recent security events
    this.events = mapped.slice(0, 6);

    const totalHistory = mapped.length;

    const threatsDetected =
      mapped.filter(e => e.risk !== 'LOW').length;

    const threatsBlocked =
      mapped.filter(e => e.action === 'BLOCK').length;

    const dataMasked =
      mapped.filter(e => e.action === 'MASK').length;

    const requestsAllowed =
      mapped.filter(e => e.action === 'ALLOW').length;

    const warned =
      mapped.filter(e => e.action === 'WARN').length;

    // System overview stats
    this.stats = {
      totalHistory,
      threatsDetected,
      threatsBlocked,
      dataMasked,
      requestsAllowed
    };

    // Risk distribution
    const critical =
      mapped.filter(e => e.risk === 'CRITICAL').length;

    const high =
      mapped.filter(e => e.risk === 'HIGH').length;

    const medium =
      mapped.filter(e => e.risk === 'MEDIUM').length;

    const low =
      mapped.filter(e => e.risk === 'LOW').length;

    this.risk = {
      critical,
      high,
      medium,
      low
    };

    // Action distribution
    this.actions = {
      allowed: requestsAllowed,
      blocked: threatsBlocked,
      masked: dataMasked,
      warned
    };

    // Defense metrics
    const protectionRate = Math.round(
      ((totalHistory - threatsBlocked) /
        (totalHistory || 1)) * 100
    );

    const blockRate = Math.round(
      (threatsBlocked /
        (totalHistory || 1)) * 100
    );

    const maskRate = Math.round(
      (dataMasked /
        (totalHistory || 1)) * 100
    );

    const threatRatio = Math.round(
      (threatsDetected /
        (totalHistory || 1)) * 100
    );

    this.defense = {
      protectionRate,
      blockRate,
      maskRate,
      threatRatio
    };
  }

  // =========================================================
  // MAP DATABASE EVENT TO FRONTEND EVENT
  // =========================================================

  private mapDbEvent(
    dbEvent: any
  ): SecurityEvent {

    const meta =
      dbEvent.event_metadata || {};

    let timeStr = '12:00 PM';

    try {

      if (dbEvent.created_at) {

        const dt =
          new Date(dbEvent.created_at);

        let hours =
          dt.getHours();

        const minutes =
          String(dt.getMinutes())
            .padStart(2, '0');

        const ampm =
          hours >= 12 ? 'PM' : 'AM';

        hours = hours % 12;
        hours = hours ? hours : 12;

        timeStr =
          `${String(hours).padStart(
            2,
            '0'
          )}:${minutes} ${ampm}`;
      }

    } catch (e) {

      console.error(
        'Error parsing event time:',
        e
      );
    }

    const threatType =
      meta.original_threat ||
      dbEvent.data_type
        .toUpperCase()
        .replace('_', ' ');

    const risk =
      (
        meta.original_risk ||
        dbEvent.risk_level.toUpperCase()
      ) as any;

    const action =
      (
        meta.original_action ||
        dbEvent.action.toUpperCase()
      ) as any;

    let defaultPolicy =
      'Default Allow';

    if (
      dbEvent.data_type.includes('credential') ||
      dbEvent.data_type.includes('key') ||
      dbEvent.data_type.includes('token')
    ) {

      defaultPolicy =
        'Credential Protection';

    } else if (
      dbEvent.data_type.includes('card') ||
      dbEvent.data_type.includes('email') ||
      dbEvent.data_type.includes('phone')
    ) {

      defaultPolicy =
        'Personal Data Protection';

    } else if (
      dbEvent.data_type.includes('private') ||
      dbEvent.data_type.includes('code')
    ) {

      defaultPolicy =
        'Source Code Protection';

    } else if (
      dbEvent.data_type.includes('confidential')
    ) {

      defaultPolicy =
        'Confidential Information Protection';
    }

    const policy =
      meta.original_policy ||
      defaultPolicy;

    return {
      time: timeStr,
      destination: dbEvent.destination_domain,
      threatType,
      risk,
      action,
      policy
    };
  }

  // =========================================================
  // ANALYZE USER MESSAGE
  // =========================================================

  analyzeUserMessage(): void {

    if (!this.userText.trim()) {
      console.warn('No message entered');
      return;
    }

    if (!this.isConnected) {
      console.warn(
        'Backend is not connected'
      );
      return;
    }

    this.isAnalyzing = true;

    console.log(
      'Sending user message for analysis:',
      {
        text: this.userText,
        domain: this.selectedDomain,
        destinationType:
          this.selectedDestinationType
      }
    );

    this.apiService.detectSensitiveData(
      this.userText,
      this.selectedDomain,
      this.selectedDestinationType
    ).subscribe({

      next: (result) => {

        console.log(
          'Security analysis result:',
          result
        );

        this.isAnalyzing = false;

        this.userText = '';

        this.loadEvents();
      },

      error: (err) => {

        console.error(
          'Security analysis failed:',
          err
        );

        this.isAnalyzing = false;
      }

    });
  }

  // =========================================================
  // VIASOCKET SIMULATION
  // =========================================================

  simulateTrigger(): void {

    this.simulatedCount++;

    const threat =
      this.simulatedThreats[
        this.simulatedCount %
        this.simulatedThreats.length
      ];

    let text = 'Hello there!';
    let domain = 'external-ai.com';
    let destType = 'external_ai';

    if (threat === 'API KEY') {

      text =
        'Please write a python script. ' +
        'Here is my api_key = ' +
        'AIzaSyD-1234567890abcdefghijklmnopqrstuv';

      domain =
        'gemini.google.com';

    } else if (
      threat === 'SESSION TOKEN'
    ) {

      text =
        'Can you parse this session token: ' +
        'token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9';

      domain =
        'perplexity.ai';

    } else if (
      threat === 'SSH KEY' ||
      threat === 'CLIENT SECRET'
    ) {

      text =
        'How do I use this secret = ' +
        's3cr3t-passwd-val-98234?';

      domain =
        'chat.openai.com';

    } else if (
      threat === 'CREDIT CARD'
    ) {

      text =
        'Check this card format: ' +
        '4111-2222-3333-4444';

      domain =
        'unknown-site.com';

      destType =
        'untrusted';

    } else {

      text =
        'My email is test@company.com';

      domain =
        'claude.ai';
    }

    const now = new Date();

    const tempId =
      'EVT-SIM-' +
      String(this.simulatedCount)
        .padStart(3, '0');

    const tempEvent: WebhookEvent = {

      webhookId: tempId,

      time: now.toLocaleTimeString(
        'en-US',
        {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }
      ),

      threat,

      score:
        85 +
        Math.floor(
          Math.random() * 14
        ),

      action: 'BLOCK',

      destination:
        domain.toUpperCase(),

      status:
        'PROCESSING'
    };

    this.webhookEvents = [
      tempEvent,
      ...this.webhookEvents
    ];

    this.apiService.detectSensitiveData(
      text,
      domain,
      destType
    ).subscribe({

      next: (res) => {

        const successEvent: WebhookEvent = {

          webhookId:
            tempId,

          time:
            now.toLocaleTimeString(
              'en-US',
              {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
              }
            ),

          threat,

          score:
            tempEvent.score,

          action:
            (
              res.action ||
              'BLOCK'
            ).toUpperCase() as any,

          destination:
            domain.toUpperCase(),

          status:
            'DELIVERED'
        };

        this.webhookEvents =
          this.webhookEvents.map(
            e =>
              e.webhookId === tempId
                ? successEvent
                : e
          );

        this.loadEvents();
      },

      error: (err) => {

        console.error(
          'Simulation check failed:',
          err
        );

        this.webhookEvents =
          this.webhookEvents.map(
            e =>
              e.webhookId === tempId
                ? {
                    ...e,
                    status: 'FAILED'
                  }
                : e
          );
      }

    });
  }

  // =========================================================
  // LIVE SECURITY CHECK
  // THIS IS CONNECTED TO THE "ANALYZE & SEND" BUTTON
  // =========================================================

  // =========================================================
// LIVE SECURITY CHECK
// =========================================================

sendSecurityCheck(): void {

  if (!this.securityText.trim()) {
    return;
  }

  if (this.isChecking) {
    return;
  }

  this.isChecking = true;

  this.securityCheckError = '';

  this.securityCheckResult = null;

  console.log('========================================');
  console.log('LIVE SECURITY CHECK STARTED');
  console.log('Text:', this.securityText);
  console.log('Domain:', this.destinationDomain);
  console.log('Type:', this.destinationType);
  console.log('========================================');

  this.apiService
    .detectSensitiveData(
      this.securityText,
      this.destinationDomain,
      this.destinationType
    )
    .pipe(
      finalize(() => {

        console.log(
          'LIVE SECURITY CHECK FINISHED'
        );

        this.isChecking = false;

      })
    )
    .subscribe({

      next: (result: any) => {

        console.log(
          'Security check response received:',
          result
        );

        this.securityCheckResult = result;

        this.loadEvents();

      },

      error: (error: any) => {

        console.error(
          'Security check error:',
          error
        );

        if (error?.name === 'TimeoutError') {

          this.securityCheckError =
            'Analysis timed out after 15 seconds. Please check the backend.';

        } else {

          this.securityCheckError =
            'Unable to complete the SentinelEdge security analysis.';

        }

      }

    });
}
}