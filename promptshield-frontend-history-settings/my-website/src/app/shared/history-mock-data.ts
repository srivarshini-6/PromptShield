export type HistoryRisk = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type HistoryAction = 'BLOCK' | 'MASK' | 'WARN' | 'ALLOW';
export type HistoryDestinationType = 'EXTERNAL_AI' | 'INTERNAL' | 'UNTRUSTED' | 'APPROVED';

export interface HistoryEvent {
  eventId: string;
  date: string;
  time: string;
  destination: string;
  destinationType: HistoryDestinationType;
  threatType: string;
  risk: HistoryRisk;
  score: number;
  action: HistoryAction;
  policy: string;
  auto: 'TRIGGERED' | '—';
}

export const PAGE_SIZE = 12;
export const TOTAL_EVENTS = 75;
export const TOTAL_PAGES = Math.ceil(TOTAL_EVENTS / PAGE_SIZE);

// Exact Page 2 data supplied by the spec — must not be altered.
export const HISTORY_PAGE_2: HistoryEvent[] = [
  { eventId: 'EVT-013', date: 'Aug 21', time: '02:00 PM', destination: 'internal.company.com', destinationType: 'INTERNAL', threatType: 'DATABASE URL', risk: 'HIGH', score: 58, action: 'MASK', policy: 'Source Code Protection', auto: '—' },
  { eventId: 'EVT-014', date: 'Aug 21', time: '03:30 PM', destination: 'unknown-site.com', destinationType: 'UNTRUSTED', threatType: 'CONFIDENTIAL INFO', risk: 'HIGH', score: 75, action: 'BLOCK', policy: 'Confidential Information Protection', auto: 'TRIGGERED' },
  { eventId: 'EVT-015', date: 'Aug 21', time: '11:10 AM', destination: 'perplexity.ai', destinationType: 'EXTERNAL_AI', threatType: 'API KEY', risk: 'CRITICAL', score: 95, action: 'BLOCK', policy: 'Credential Protection', auto: 'TRIGGERED' },
  { eventId: 'EVT-016', date: 'Aug 21', time: '08:30 AM', destination: 'chat.openai.com', destinationType: 'EXTERNAL_AI', threatType: 'SAFE', risk: 'LOW', score: 4, action: 'ALLOW', policy: 'Default Allow', auto: '—' },
  { eventId: 'EVT-017', date: 'Aug 21', time: '01:00 PM', destination: 'claude.ai', destinationType: 'EXTERNAL_AI', threatType: 'SAFE', risk: 'LOW', score: 6, action: 'ALLOW', policy: 'Default Allow', auto: '—' },
  { eventId: 'EVT-018', date: 'Aug 21', time: '04:45 PM', destination: 'gemini.google.com', destinationType: 'EXTERNAL_AI', threatType: 'EMAIL ADDRESS', risk: 'MEDIUM', score: 44, action: 'MASK', policy: 'Personal Data Protection', auto: '—' },
  { eventId: 'EVT-019', date: 'Aug 20', time: '09:00 AM', destination: 'chat.openai.com', destinationType: 'EXTERNAL_AI', threatType: 'ACCESS TOKEN', risk: 'CRITICAL', score: 92, action: 'BLOCK', policy: 'Credential Protection', auto: 'TRIGGERED' },
  { eventId: 'EVT-020', date: 'Aug 20', time: '10:20 AM', destination: 'gemini.google.com', destinationType: 'EXTERNAL_AI', threatType: 'SAFE', risk: 'LOW', score: 5, action: 'ALLOW', policy: 'Default Allow', auto: '—' },
  { eventId: 'EVT-021', date: 'Aug 20', time: '11:40 AM', destination: 'claude.ai', destinationType: 'EXTERNAL_AI', threatType: 'PHONE NUMBER', risk: 'MEDIUM', score: 41, action: 'MASK', policy: 'Personal Data Protection', auto: '—' },
  { eventId: 'EVT-022', date: 'Aug 20', time: '02:10 PM', destination: 'unknown-analytics.io', destinationType: 'UNTRUSTED', threatType: 'CONFIDENTIAL INFO', risk: 'HIGH', score: 76, action: 'BLOCK', policy: 'Confidential Information Protection', auto: 'TRIGGERED' },
  { eventId: 'EVT-023', date: 'Aug 20', time: '03:55 PM', destination: 'chat.openai.com', destinationType: 'EXTERNAL_AI', threatType: 'PASSWORD', risk: 'CRITICAL', score: 94, action: 'BLOCK', policy: 'Credential Protection', auto: 'TRIGGERED' },
  { eventId: 'EVT-024', date: 'Aug 20', time: '04:30 PM', destination: 'jira.acme.com', destinationType: 'APPROVED', threatType: 'SAFE', risk: 'LOW', score: 5, action: 'ALLOW', policy: 'Default Allow', auto: '—' }
];

const DESTINATIONS: Array<{ destination: string; destinationType: HistoryDestinationType }> = [
  { destination: 'chat.openai.com', destinationType: 'EXTERNAL_AI' },
  { destination: 'claude.ai', destinationType: 'EXTERNAL_AI' },
  { destination: 'gemini.google.com', destinationType: 'EXTERNAL_AI' },
  { destination: 'perplexity.ai', destinationType: 'EXTERNAL_AI' },
  { destination: 'internal.company.com', destinationType: 'INTERNAL' },
  { destination: 'wiki.internal.net', destinationType: 'INTERNAL' },
  { destination: 'jira.acme.com', destinationType: 'APPROVED' },
  { destination: 'slack.com', destinationType: 'APPROVED' },
  { destination: 'unknown-site.com', destinationType: 'UNTRUSTED' },
  { destination: 'unknown-analytics.io', destinationType: 'UNTRUSTED' }
];

interface ThreatProfile {
  threatType: string;
  risk: HistoryRisk;
  scoreRange: [number, number];
  action: HistoryAction;
  policy: string;
  auto: 'TRIGGERED' | '—';
}

const THREAT_PROFILES: ThreatProfile[] = [
  { threatType: 'SAFE', risk: 'LOW', scoreRange: [2, 10], action: 'ALLOW', policy: 'Default Allow', auto: '—' },
  { threatType: 'EMAIL ADDRESS', risk: 'MEDIUM', scoreRange: [35, 48], action: 'MASK', policy: 'Personal Data Protection', auto: '—' },
  { threatType: 'PHONE NUMBER', risk: 'MEDIUM', scoreRange: [35, 48], action: 'MASK', policy: 'Personal Data Protection', auto: '—' },
  { threatType: 'DATABASE URL', risk: 'HIGH', scoreRange: [55, 65], action: 'MASK', policy: 'Source Code Protection', auto: '—' },
  { threatType: 'SOURCE CODE SECRET', risk: 'HIGH', scoreRange: [60, 70], action: 'MASK', policy: 'Source Code Protection', auto: '—' },
  { threatType: 'CONFIDENTIAL INFO', risk: 'HIGH', scoreRange: [70, 80], action: 'BLOCK', policy: 'Confidential Information Protection', auto: 'TRIGGERED' },
  { threatType: 'JWT TOKEN', risk: 'CRITICAL', scoreRange: [85, 96], action: 'BLOCK', policy: 'Credential Protection', auto: 'TRIGGERED' },
  { threatType: 'API KEY', risk: 'CRITICAL', scoreRange: [88, 97], action: 'BLOCK', policy: 'Credential Protection', auto: 'TRIGGERED' },
  { threatType: 'PRIVATE KEY', risk: 'CRITICAL', scoreRange: [90, 98], action: 'BLOCK', policy: 'Credential Protection', auto: 'TRIGGERED' },
  { threatType: 'AWS CREDENTIAL', risk: 'CRITICAL', scoreRange: [90, 99], action: 'BLOCK', policy: 'Credential Protection', auto: 'TRIGGERED' },
  { threatType: 'PASSWORD', risk: 'CRITICAL', scoreRange: [88, 96], action: 'BLOCK', policy: 'Credential Protection', auto: 'TRIGGERED' },
  { threatType: 'ACCESS TOKEN', risk: 'CRITICAL', scoreRange: [88, 96], action: 'BLOCK', policy: 'Credential Protection', auto: 'TRIGGERED' }
];

const TIMES = ['08:15 AM', '09:05 AM', '10:20 AM', '11:40 AM', '12:30 PM', '01:15 PM', '02:45 PM', '03:30 PM', '04:10 PM', '05:00 PM'];
const DATES = ['Aug 22', 'Aug 21', 'Aug 20', 'Aug 19', 'Aug 18', 'Aug 17', 'Aug 16', 'Aug 15'];

// Deterministic pseudo-random generator for reproducible mock data across renders.
function seededPick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function buildGeneratedEvent(index: number): HistoryEvent {
  const dest = seededPick(DESTINATIONS, index * 7 + 3);
  const profile = seededPick(THREAT_PROFILES, index * 5 + 1);
  const [min, max] = profile.scoreRange;
  const score = min + ((index * 13) % (max - min + 1));
  const num = String(76 - index).padStart(3, '0');
  return {
    eventId: `EVT-${String(index + 1).padStart(3, '0')}`,
    date: seededPick(DATES, index * 3),
    time: seededPick(TIMES, index * 9 + 2),
    destination: dest.destination,
    destinationType: dest.destinationType,
    threatType: profile.threatType,
    risk: profile.risk,
    score,
    action: profile.action,
    policy: profile.policy,
    auto: profile.auto
  };
}

/**
 * Builds the full 75-event archive. Page 2 (events 13-24, index 12-23) is
 * fixed to the exact supplied dataset; every other page is filled with
 * deterministic mock data ready to be swapped for a real API response.
 */
export function buildHistoryEvents(): HistoryEvent[] {
  const events: HistoryEvent[] = [];
  for (let i = 0; i < TOTAL_EVENTS; i++) {
    const pageStart = 12; // index of EVT-013
    if (i >= pageStart && i < pageStart + HISTORY_PAGE_2.length) {
      events.push(HISTORY_PAGE_2[i - pageStart]);
    } else {
      events.push(buildGeneratedEvent(i));
    }
  }
  return events;
}

export const RISK_FILTER_OPTIONS = ['ALL RISK', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
export const ACTION_FILTER_OPTIONS = ['ALL ACTIONS', 'ALLOW', 'MASK', 'WARN', 'BLOCK'];
export const THREAT_FILTER_OPTIONS = [
  'ALL THREATS', 'API KEY', 'PRIVATE KEY', 'AWS CREDENTIAL', 'JWT TOKEN', 'PASSWORD',
  'EMAIL ADDRESS', 'PHONE NUMBER', 'SAFE', 'DATABASE URL', 'SOURCE CODE SECRET',
  'CONFIDENTIAL INFO', 'ACCESS TOKEN'
];
export const DESTINATION_FILTER_OPTIONS = ['ALL DESTINATIONS', 'EXTERNAL_AI', 'INTERNAL', 'UNTRUSTED', 'APPROVED'];
