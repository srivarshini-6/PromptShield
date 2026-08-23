import { Component, OnInit, PLATFORM_ID, Inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DashboardShellComponent } from '../../components/dashboard-shell/dashboard-shell';
import { SystemStatusBarComponent } from '../../components/system-status-bar/system-status-bar';
import { HudBoxComponent } from '../../components/hud-box/hud-box';
import { RetroButtonComponent } from '../../components/retro-button/retro-button';
import { RetroTabsComponent, RetroTabOption } from '../../components/retro-tabs/retro-tabs';
import { RetroToggleComponent } from '../../components/retro-toggle/retro-toggle';
import { SettingsRowComponent } from '../../components/settings-row/settings-row';
import { LockedSettingPanelComponent } from '../../components/locked-setting-panel/locked-setting-panel';
import { StatusIndicatorComponent } from '../../components/status-indicator/status-indicator';
import { AutomationWorkflowComponent, WorkflowStep } from '../../components/automation-workflow/automation-workflow';
import { PrivacyGuaranteeComponent } from '../../components/privacy-guarantee/privacy-guarantee';
import { ResetSettingsModalComponent } from '../../components/reset-settings-modal/reset-settings-modal';
import { cloneSettings, DEFAULT_SETTINGS, PromptShieldSettings } from '../../shared/settings-mock-data';
import { ApiService } from '../../shared/api.service';

type SaveState = 'saved' | 'unsaved' | 'saving';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    DashboardShellComponent,
    SystemStatusBarComponent,
    HudBoxComponent,
    RetroButtonComponent,
    RetroTabsComponent,
    RetroToggleComponent,
    SettingsRowComponent,
    LockedSettingPanelComponent,
    StatusIndicatorComponent,
    AutomationWorkflowComponent,
    PrivacyGuaranteeComponent,
    ResetSettingsModalComponent
  ],
  templateUrl: './settings.html',
  styleUrl: './settings.css'
})
export class SettingsComponent implements OnInit {
  settings: PromptShieldSettings = cloneSettings(DEFAULT_SETTINGS);

  saveState: SaveState = 'saved';
  showResetModal = false;
  savingLines: string[] = [];

  isConnected = false;

  constructor(
    private apiService: ApiService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    // Subscribe to Socket.IO connection status
    this.apiService.isConnected.subscribe((connected) => {
      this.isConnected = connected;
    });

    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('promptshield_settings');
      if (saved) {
        try {
          this.settings = JSON.parse(saved);
        } catch (e) {
          console.error('Failed to parse saved settings:', e);
        }
      }
    }
  }

  readonly protectionModeOptions: RetroTabOption[] = [
    { value: 'STRICT', label: 'STRICT' },
    { value: 'STANDARD', label: 'STANDARD' },
    { value: 'MONITORING', label: 'MONITORING' }
  ];

  readonly retentionOptions: RetroTabOption[] = [
    { value: '30 DAYS', label: '30 DAYS' },
    { value: '60 DAYS', label: '60 DAYS' },
    { value: '90 DAYS', label: '90 DAYS' },
    { value: '180 DAYS', label: '180 DAYS' },
    { value: '1 YEAR', label: '1 YEAR' }
  ];

  readonly themeOptions: RetroTabOption[] = [
    { value: 'DARK_CYBERSECURITY', label: 'DARK (CYBERSECURITY)' },
    { value: 'DARK_NAVY', label: 'DARK (NAVY)' },
    { value: 'DARK_SLATE', label: 'DARK (SLATE)' },
    { value: 'SYSTEM_DEFAULT', label: 'SYSTEM DEFAULT' }
  ];

  readonly reportFormatOptions: RetroTabOption[] = [
    { value: 'CSV', label: 'CSV' },
    { value: 'PDF', label: 'PDF' },
    { value: 'JSON', label: 'JSON' }
  ];

  readonly dateRangeOptions: RetroTabOption[] = [
    { value: 'TODAY', label: 'TODAY' },
    { value: 'LAST 7 DAYS', label: 'LAST 7 DAYS' },
    { value: 'LAST 30 DAYS', label: 'LAST 30 DAYS' },
    { value: 'LAST 90 DAYS', label: 'LAST 90 DAYS' }
  ];

  readonly riskThresholdOptions: RetroTabOption[] = [
    { value: 'MEDIUM', label: 'MEDIUM' },
    { value: 'HIGH', label: 'HIGH' },
    { value: 'CRITICAL', label: 'CRITICAL' }
  ];

  readonly automationSteps: WorkflowStep[] = [
    { label: 'DETECT & ANALYZE SENSITIVE DATA' },
    { label: 'RISK ENGINE CALCULATES SCORE' },
    { label: 'POLICY ENGINE DECIDES ACTION' },
    { label: 'PRIVACY-SAFE EVENT CREATED', sublabel: 'RAW CONTENT = DISCARDED' },
    { label: 'SCORE \u2265 HIGH ?', sublabel: 'YES \u2192 viaSocket WEBHOOK TRIGGERED' },
    { label: 'ALERT SENT + INCIDENT LOGGED' }
  ];

  markDirty(): void {
    this.saveState = 'unsaved';
  }

  onProtectionModeChange(mode: string): void {
    this.settings.generalSettings.defaultProtectionMode = mode as any;
    this.markDirty();
  }

  onRetentionChange(value: string): void {
    this.settings.privacySettings.auditLogRetention = value as any;
    this.markDirty();
  }

  onThemeChange(value: string): void {
    this.settings.appearanceSettings.themePreference = value as any;
    this.markDirty();
  }

  onReportFormatChange(value: string): void {
    this.settings.reportSettings.defaultReportFormat = value as any;
    this.markDirty();
  }

  onDateRangeChange(value: string): void {
    this.settings.reportSettings.defaultDateRange = value as any;
    this.markDirty();
  }

  onRiskThresholdChange(value: string): void {
    this.settings.automationSettings.automationRiskThreshold = value as any;
    this.markDirty();
  }

  saveSettings(): void {
    this.saveState = 'saving';
    this.savingLines = [
      '> SAVING SYSTEM CONFIGURATION...',
      '> VALIDATING SECURITY PARAMETERS...',
      '> SETTINGS UPDATED SUCCESSFULLY.'
    ];
    window.setTimeout(() => {
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('promptshield_settings', JSON.stringify(this.settings));
      }
      this.saveState = 'saved';
    }, 900);
  }

  openResetModal(): void {
    this.showResetModal = true;
  }

  cancelReset(): void {
    this.showResetModal = false;
  }

  confirmReset(): void {
    this.settings = cloneSettings(DEFAULT_SETTINGS);
    this.showResetModal = false;
    this.saveState = 'unsaved';
  }
}
