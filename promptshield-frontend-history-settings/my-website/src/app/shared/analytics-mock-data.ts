export interface SecurityIntelligence {
  protectionRate: number;
  protectionRateNote: string;
  mostCommonThreat: string;
  mostCommonThreatCount: number;
  mostTargeted: string;
  mostTargetedNote: string;
  peakActivityHour: string;
  peakActivityNote: string;
}

export const MOCK_SECURITY_INTELLIGENCE: SecurityIntelligence = {
  protectionRate: 96,
  protectionRateNote: 'Risky events handled',
  mostCommonThreat: 'EMAIL ADDRESS',
  mostCommonThreatCount: 10,
  mostTargeted: 'chat.openai.com',
  mostTargetedNote: 'Highest risk destination',
  peakActivityHour: '09:00',
  peakActivityNote: 'Highest event volume'
};

export interface TrendData {
  labels: string[];
  series: { label: string; color: string; values: number[] }[];
}

const TREND_LABELS = ['Jul 23', 'Jul 28', 'Aug 2', 'Aug 7', 'Aug 12', 'Aug 17'];

export const MOCK_THREAT_TREND: TrendData = {
  labels: TREND_LABELS,
  series: [
    {
      label: 'Allowed',
      color: 'var(--ps-cyan)',
      values: [12, 14, 15, 13, 16, 18, 19, 17, 20, 22, 21, 23, 25, 24, 26, 28, 27, 29, 31, 30, 32, 34, 33, 35, 37, 36]
    },
    {
      label: 'Threats',
      color: 'var(--ps-red)',
      values: [4, 5, 6, 5, 7, 8, 6, 9, 10, 8, 11, 9, 12, 14, 11, 13, 15, 12, 16, 18, 14, 17, 19, 16, 20, 18]
    }
  ]
};

export const MOCK_ACTION_TREND: TrendData = {
  labels: TREND_LABELS,
  series: [
    {
      label: 'Blocked',
      color: 'var(--ps-red)',
      values: [6, 7, 8, 7, 9, 10, 8, 11, 12, 10, 13, 11, 14, 16, 13, 15, 17, 14, 18, 20, 16, 19, 21, 18, 22, 20]
    },
    {
      label: 'Masked',
      color: 'var(--ps-cyan)',
      values: [3, 4, 3, 5, 4, 6, 5, 7, 6, 8, 7, 9, 8, 10, 9, 11, 10, 12, 11, 13, 12, 14, 13, 15, 14, 16]
    }
  ]
};

export const MOCK_HIGH_RISK_TREND: TrendData = {
  labels: TREND_LABELS,
  series: [
    {
      label: 'High-Risk Events',
      color: 'var(--ps-red)',
      values: [2, 3, 2, 4, 3, 5, 4, 6, 5, 7, 6, 8, 7, 9, 8, 10, 9, 11, 10, 12, 11, 13, 12, 14, 13, 15]
    }
  ]
};

export interface HourlyActivity {
  label: string;
  value: number;
}

export const MOCK_PEAK_ACTIVITY_HOURS: HourlyActivity[] = [
  { label: '00:00', value: 3 },
  { label: '02:00', value: 2 },
  { label: '04:00', value: 1 },
  { label: '06:00', value: 4 },
  { label: '08:00', value: 18 },
  { label: '10:00', value: 12 },
  { label: '12:00', value: 9 },
  { label: '14:00', value: 11 },
  { label: '16:00', value: 10 },
  { label: '18:00', value: 7 },
  { label: '20:00', value: 5 },
  { label: '22:00', value: 3 }
];

export const PEAK_ACTIVITY_HOUR_LABEL = '09:00';

export interface ThreatTypeItem {
  label: string;
  value: number;
}

export const MOCK_THREAT_TYPE_DISTRIBUTION: ThreatTypeItem[] = [
  { label: 'EMAIL ADDRESS', value: 10 },
  { label: 'API KEY', value: 6 },
  { label: 'PHONE NUMBER', value: 6 },
  { label: 'PASSWORD', value: 5 },
  { label: 'DATABASE URL', value: 5 },
  { label: 'CONFIDENTIAL INFO', value: 5 },
  { label: 'JWT TOKEN', value: 4 },
  { label: 'SOURCE CODE SECRET', value: 4 },
  { label: 'PRIVATE KEY', value: 3 },
  { label: 'AWS CREDENTIAL', value: 3 },
  { label: 'ACCESS TOKEN', value: 2 }
];

export interface PolicyIncident {
  label: string;
  value: number;
  color: string;
}

export const MOCK_POLICY_INCIDENTS: PolicyIncident[] = [
  { label: 'Confidential Information Protection', value: 43, color: 'var(--ps-blue)' },
  { label: 'Credential Protection', value: 30, color: 'var(--ps-cyan)' },
  { label: 'Personal Data Protection', value: 17, color: 'var(--ps-yellow)' },
  { label: 'Source Code Protection', value: 9, color: 'var(--ps-green)' }
];

export interface RiskyDestination {
  rank: number;
  destination: string;
  events: number;
}

export const MOCK_TOP_RISKY_DESTINATIONS: RiskyDestination[] = [
  { rank: 1, destination: 'chat.openai.com', events: 18 },
  { rank: 2, destination: 'gemini.google.com', events: 13 },
  { rank: 3, destination: 'claude.ai', events: 7 },
  { rank: 4, destination: 'perplexity.ai', events: 4 },
  { rank: 5, destination: 'internal.company.com', events: 3 }
];

export interface RiskBreakdown {
  low: number;
  medium: number;
  high: number;
  critical: number;
  protectionRate: number;
}

export const MOCK_RISK_BREAKDOWN: RiskBreakdown = {
  low: 24,
  medium: 15,
  high: 14,
  critical: 22,
  protectionRate: 96
};
