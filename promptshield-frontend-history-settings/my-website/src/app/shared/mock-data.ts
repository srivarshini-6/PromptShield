export type RiskLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type ActionType = 'BLOCK' | 'MASK' | 'ALLOW' | 'WARN';

export interface SecurityEvent {
  time: string;
  destination: string;
  threatType: string;
  risk: RiskLevel;
  action: ActionType;
  policy: string;
}

export interface OverviewStats {
  totalHistory: number;
  threatsDetected: number;
  threatsBlocked: number;
  dataMasked: number;
  requestsAllowed: number;
}

export interface RiskDistribution {
  critical: number;
  high: number;
  medium: number;
  low: number;
}

export interface ActionDistribution {
  allowed: number;
  blocked: number;
  masked: number;
  warned: number;
}

export interface DefenseMetrics {
  protectionRate: number;
  blockRate: number;
  maskRate: number;
  threatRatio: number;
}

export const MOCK_OVERVIEW_STATS: OverviewStats = {
  totalHistory: 75,
  threatsDetected: 53,
  threatsBlocked: 35,
  dataMasked: 15,
  requestsAllowed: 24
};

export const MOCK_RISK_DISTRIBUTION: RiskDistribution = {
  critical: 24,
  high: 15,
  medium: 9,
  low: 5
};

export const MOCK_ACTION_DISTRIBUTION: ActionDistribution = {
  allowed: 24,
  blocked: 35,
  masked: 15,
  warned: 6
};

export const MOCK_DEFENSE_METRICS: DefenseMetrics = {
  protectionRate: 96,
  blockRate: 47,
  maskRate: 20,
  threatRatio: 71
};

export type WebhookStatus = 'SENT' | 'PROCESSING' | 'DELIVERED' | 'FAILED';

export interface WebhookEvent {
  webhookId: string;
  time: string;
  threat: string;
  score: number;
  action: ActionType;
  destination: string;
  status: WebhookStatus;
}

export const WEBHOOK_FLOW_STEPS: string[] = [
  'PromptShield Detects',
  'Risk Engine',
  'BLOCK Decision',
  'Privacy-Safe Event',
  'viaSocket Webhook',
  'Alert Sent',
  'Incident Logged'
];

export const MOCK_WEBHOOK_EVENTS: WebhookEvent[] = [
  { webhookId: 'EVT-001', time: '09:14:00 AM', threat: 'API KEY', score: 96, action: 'BLOCK', destination: 'EXTERNAL AI', status: 'SENT' },
  { webhookId: 'EVT-002', time: '10:32:00 AM', threat: 'PRIVATE KEY', score: 98, action: 'BLOCK', destination: 'EXTERNAL AI', status: 'PROCESSING' },
  { webhookId: 'EVT-003', time: '11:05:00 AM', threat: 'AWS CREDENTIAL', score: 97, action: 'BLOCK', destination: 'EXTERNAL AI', status: 'DELIVERED' },
  { webhookId: 'EVT-004', time: '02:22:00 PM', threat: 'JWT TOKEN', score: 91, action: 'BLOCK', destination: 'EXTERNAL AI', status: 'DELIVERED' },
  { webhookId: 'EVT-005', time: '03:48:00 PM', threat: 'PASSWORD', score: 93, action: 'BLOCK', destination: 'EXTERNAL AI', status: 'DELIVERED' },
  { webhookId: 'EVT-011', time: '09:20:00 AM', threat: 'DATABASE URL', score: 78, action: 'BLOCK', destination: 'EXTERNAL AI', status: 'DELIVERED' },
  { webhookId: 'EVT-012', time: '10:45:00 AM', threat: 'SOURCE CODE SECRET', score: 72, action: 'BLOCK', destination: 'EXTERNAL AI', status: 'DELIVERED' }
];

export const MOCK_SECURITY_EVENTS: SecurityEvent[] = [
  { time: '09:14 AM', destination: 'chat.openai.com', threatType: 'API KEY', risk: 'CRITICAL', action: 'BLOCK', policy: 'Credential Protection' },
  { time: '10:32 AM', destination: 'gemini.google.com', threatType: 'PRIVATE KEY', risk: 'CRITICAL', action: 'BLOCK', policy: 'Credential Protection' },
  { time: '11:05 AM', destination: 'perplexity.ai', threatType: 'AWS CREDENTIAL', risk: 'CRITICAL', action: 'BLOCK', policy: 'Credential Protection' },
  { time: '02:22 PM', destination: 'claude.ai', threatType: 'JWT TOKEN', risk: 'CRITICAL', action: 'BLOCK', policy: 'Credential Protection' },
  { time: '03:48 PM', destination: 'chat.openai.com', threatType: 'PASSWORD', risk: 'CRITICAL', action: 'BLOCK', policy: 'Credential Protection' },
  { time: '08:55 AM', destination: 'gemini.google.com', threatType: 'EMAIL ADDRESS', risk: 'MEDIUM', action: 'MASK', policy: 'Personal Data Protection' }
];
