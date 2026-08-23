import { RiskLevel, ActionType } from './mock-data';

export interface PolicyData {
  id: string;
  title: string;
  eventsTriggered: number;
  description: string;
  defaultAction: ActionType;
  riskLevel: RiskLevel;
  protects: string[];
  destinationLabel: string;
  destinationAction: ActionType;
  actionOptions: ActionType[];
  destinationOptions: string[];
}

export const MOCK_POLICIES: PolicyData[] = [
  {
    id: 'credential-protection',
    title: 'CREDENTIAL PROTECTION',
    eventsTriggered: 23,
    description:
      'Prevents leakage of passwords, API keys, tokens, private keys, and cloud credentials to any external destination.',
    defaultAction: 'BLOCK',
    riskLevel: 'CRITICAL',
    protects: ['PASSWORDS', 'API KEYS', 'ACCESS TOKENS', 'JWT TOKENS', 'PRIVATE KEYS', 'CLOUD CREDENTIALS'],
    destinationLabel: 'EXTERNAL DESTINATION',
    destinationAction: 'BLOCK',
    actionOptions: ['BLOCK', 'MASK', 'WARN', 'ALLOW'],
    destinationOptions: ['ANY EXTERNAL DESTINATION', 'UNKNOWN DOMAINS ONLY', 'NON-APPROVED VENDORS']
  },
  {
    id: 'personal-data-protection',
    title: 'PERSONAL DATA PROTECTION',
    eventsTriggered: 16,
    description:
      'Detects and masks personal information including emails, phone numbers, and personal identifiers before they leave the organization.',
    defaultAction: 'MASK',
    riskLevel: 'MEDIUM',
    protects: ['EMAIL ADDRESSES', 'PHONE NUMBERS', 'PERSONAL IDENTIFIERS', 'HOME ADDRESSES', 'NAMES + DOB'],
    destinationLabel: 'EXTERNAL DESTINATION',
    destinationAction: 'MASK',
    actionOptions: ['BLOCK', 'MASK', 'WARN', 'ALLOW'],
    destinationOptions: ['ANY EXTERNAL DESTINATION', 'UNKNOWN DOMAINS ONLY', 'NON-APPROVED VENDORS']
  },
  {
    id: 'source-code-protection',
    title: 'SOURCE CODE PROTECTION',
    eventsTriggered: 9,
    description:
      'Identifies hardcoded secrets, database URLs, environment variables, and cloud credentials embedded in source code.',
    defaultAction: 'BLOCK',
    riskLevel: 'HIGH',
    protects: ['HARDCODED SECRETS', 'DATABASE URLS', 'ENV VARIABLES', 'CLOUD CREDENTIALS', 'INTERNAL REPO PATHS'],
    destinationLabel: 'EXTERNAL DESTINATION',
    destinationAction: 'BLOCK',
    actionOptions: ['BLOCK', 'MASK', 'WARN', 'ALLOW'],
    destinationOptions: ['ANY EXTERNAL DESTINATION', 'UNKNOWN DOMAINS ONLY', 'NON-APPROVED VENDORS']
  },
  {
    id: 'confidential-information-protection',
    title: 'CONFIDENTIAL INFORMATION PROTECTION',
    eventsTriggered: 5,
    description:
      'Prevents internal documents, project plans, and confidential business information from being shared with unauthorized destinations.',
    defaultAction: 'BLOCK',
    riskLevel: 'HIGH',
    protects: ['INTERNAL DOCUMENTS', 'PROJECT PLANS', 'BUSINESS STRATEGY', 'FINANCIAL RECORDS', 'M&A MATERIAL'],
    destinationLabel: 'UNAUTHORIZED DESTINATION',
    destinationAction: 'BLOCK',
    actionOptions: ['BLOCK', 'MASK', 'WARN', 'ALLOW'],
    destinationOptions: ['ANY EXTERNAL DESTINATION', 'UNKNOWN DOMAINS ONLY', 'NON-APPROVED VENDORS']
  }
];
