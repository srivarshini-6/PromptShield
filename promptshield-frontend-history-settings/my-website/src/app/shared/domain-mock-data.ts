export type DomainStatus = string;

export type ProtectionMode = string;


export interface ActionSummary {

  blocked: number;

  masked: number;

  allowed: number;

}


export interface DomainData {

  id: number | string;

  name: string;

  url: string;

  icon: string;

  type: string;

  status: DomainStatus;

  protectionMode: ProtectionMode;

  appliedPolicy: string;

  events: number;

  lastActivity: string;

  actionSummary: ActionSummary;

}


export interface DomainPolicyOption {

  label: string;

  value: string;

}


export const DOMAIN_POLICY_OPTIONS: DomainPolicyOption[] = [

  {
    label: 'Strict',
    value: 'STRICT'
  },

  {
    label: 'Standard',
    value: 'STANDARD'
  },

  {
    label: 'Monitoring',
    value: 'MONITORING'
  },

  {
    label: 'Unprotected',
    value: 'UNPROTECTED'
  }

];


export const MOCK_DOMAINS: DomainData[] = [

  {
    id: 1,

    name: 'ChatGPT',

    url: 'chat.openai.com',

    icon: '🤖',

    type: 'External AI',

    status: 'PROTECTION ACTIVE',

    protectionMode: 'STRICT',

    appliedPolicy: 'Strict Data Protection',

    events: 24,

    lastActivity: '2 minutes ago',

    actionSummary: {
      blocked: 12,
      masked: 8,
      allowed: 4
    }
  },


  {
    id: 2,

    name: 'Google Gemini',

    url: 'gemini.google.com',

    icon: '✦',

    type: 'External AI',

    status: 'PROTECTION ACTIVE',

    protectionMode: 'STANDARD',

    appliedPolicy: 'Standard AI Protection',

    events: 18,

    lastActivity: '10 minutes ago',

    actionSummary: {
      blocked: 6,
      masked: 7,
      allowed: 5
    }
  },


  {
    id: 3,

    name: 'Claude',

    url: 'claude.ai',

    icon: '✺',

    type: 'External AI',

    status: 'MONITORING',

    protectionMode: 'MONITORING',

    appliedPolicy: 'Monitoring Policy',

    events: 12,

    lastActivity: '25 minutes ago',

    actionSummary: {
      blocked: 0,
      masked: 3,
      allowed: 9
    }
  },


  {
    id: 4,

    name: 'Gmail',

    url: 'mail.google.com',

    icon: '✉',

    type: 'Email',

    status: 'PROTECTION ACTIVE',

    protectionMode: 'STANDARD',

    appliedPolicy: 'Email Data Protection',

    events: 31,

    lastActivity: '5 minutes ago',

    actionSummary: {
      blocked: 15,
      masked: 10,
      allowed: 6
    }
  },


  {
    id: 5,

    name: 'Google Drive',

    url: 'drive.google.com',

    icon: '📁',

    type: 'Cloud Storage',

    status: 'UNPROTECTED',

    protectionMode: 'UNPROTECTED',

    appliedPolicy: 'No Policy Applied',

    events: 5,

    lastActivity: '1 hour ago',

    actionSummary: {
      blocked: 0,
      masked: 0,
      allowed: 5
    }
  }

];