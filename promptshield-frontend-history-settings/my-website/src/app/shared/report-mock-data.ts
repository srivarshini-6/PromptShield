export interface ReportSummaryData {
  totalEvents: number;
  threatsDetected: number;
  threatsBlocked: number;
  dataMasked: number;
  requestsAllowed: number;
  protectionRate: number;
  automationTriggered: number;
  warningsIssued: number;
}

export interface RiskLevelData {
  low: number;
  medium: number;
  high: number;
  critical: number;
}

export interface PolicyIncidentData {
  label: string;
  value: number;
}

export interface IntelligenceFindings {
  mostCommonThreat: string;
  topRiskyDestination: string;
  automationIncidents: number;
}

export const MOCK_REPORT_SUMMARY: ReportSummaryData = {
  totalEvents: 75,
  threatsDetected: 53,
  threatsBlocked: 35,
  dataMasked: 15,
  requestsAllowed: 24,
  protectionRate: 96,
  automationTriggered: 34,
  warningsIssued: 1
};

export const MOCK_RISK_LEVELS: RiskLevelData = {
  low: 24,
  medium: 15,
  high: 14,
  critical: 22
};

export const MOCK_POLICY_INCIDENTS: PolicyIncidentData[] = [
  { label: 'CREDENTIAL PROTECTION', value: 23 },
  { label: 'PERSONAL DATA PROTECTION', value: 16 },
  { label: 'SOURCE CODE PROTECTION', value: 9 },
  { label: 'CONFIDENTIAL INFORMATION PROTECTION', value: 5 }
];

export const MOCK_INTELLIGENCE_FINDINGS: IntelligenceFindings = {
  mostCommonThreat: 'EMAIL ADDRESS',
  topRiskyDestination: 'chat.openai.com',
  automationIncidents: 34
};
