export interface GeneralSettings {
  monitoringEnabled: boolean;
  defaultProtectionMode: 'STRICT' | 'STANDARD' | 'MONITORING';
}

export interface NotificationSettings {
  notificationsEnabled: boolean;
  highRiskAlerts: boolean;
  criticalThreatAlerts: boolean;
}

export interface PrivacySettings {
  auditLogRetention: '30 DAYS' | '60 DAYS' | '90 DAYS' | '180 DAYS' | '1 YEAR';
  privacySafeLogging: boolean;
  sensitivePayloadStorage: false;
}

export type ThemePreference = 'DARK_CYBERSECURITY' | 'DARK_NAVY' | 'DARK_SLATE' | 'SYSTEM_DEFAULT';

export interface AppearanceSettings {
  themePreference: ThemePreference;
}

export interface ReportSettings {
  defaultReportFormat: 'CSV' | 'PDF' | 'JSON';
  defaultDateRange: 'TODAY' | 'LAST 7 DAYS' | 'LAST 30 DAYS' | 'LAST 90 DAYS';
}

export interface AutomationSettings {
  viaSocketConnected: boolean;
  viaSocketAutomation: boolean;
  automationRiskThreshold: 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface PromptShieldSettings {
  generalSettings: GeneralSettings;
  notificationSettings: NotificationSettings;
  privacySettings: PrivacySettings;
  appearanceSettings: AppearanceSettings;
  reportSettings: ReportSettings;
  automationSettings: AutomationSettings;
}

export const DEFAULT_SETTINGS: PromptShieldSettings = {
  generalSettings: {
    monitoringEnabled: true,
    defaultProtectionMode: 'STRICT'
  },
  notificationSettings: {
    notificationsEnabled: true,
    highRiskAlerts: true,
    criticalThreatAlerts: true
  },
  privacySettings: {
    auditLogRetention: '90 DAYS',
    privacySafeLogging: true,
    sensitivePayloadStorage: false
  },
  appearanceSettings: {
    themePreference: 'DARK_CYBERSECURITY'
  },
  reportSettings: {
    defaultReportFormat: 'PDF',
    defaultDateRange: 'LAST 30 DAYS'
  },
  automationSettings: {
    viaSocketConnected: true,
    viaSocketAutomation: true,
    automationRiskThreshold: 'HIGH'
  }
};

export function cloneSettings(settings: PromptShieldSettings): PromptShieldSettings {
  return JSON.parse(JSON.stringify(settings));
}
