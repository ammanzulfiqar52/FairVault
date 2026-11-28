import type { IconName, Tone, TransactionType, UnusedRuleKey, UserRole } from '@/src/types/fairvault';

export const GENESIS = '0'.repeat(64);
export const DIFF = '00'; // Proof-of-work: block hash must start with this prefix

export const NODE_NAMES = ['Donor node', 'Recipient node', 'Verifier node'] as const;
export const TAMPER_NODE = 1; // Recipient's node is the one an attacker edits in the simulation

export const RULES: Record<UnusedRuleKey, { label: string; short: string }> = {
  return: { label: 'Return unused balance to donors', short: 'Returned to donors' },
  rollover: { label: 'Roll unused balance into the next phase', short: 'Rolled into next phase' },
  charity: { label: 'Send unused balance to a partner relief fund', short: 'Sent to partner relief fund' },
};

export const ROLE_TILE: Record<UserRole, { icon: IconName; t: string; d: string }> = {
  Donor: {
    icon: 'heart',
    t: 'Donor',
    d: 'I want to fund a project and track where my money goes.',
  },
  Recipient: {
    icon: 'user',
    t: 'Needs help',
    d: 'I want to post a request and receive funds as I deliver.',
  },
  Verifier: {
    icon: 'shieldCheck',
    t: 'Verifier',
    d: 'I check the proof and sign to release payments.',
  },
};

export const SAMPLES: Record<UserRole, Array<{ name: string; email: string }>> = {
  Donor: [
    { name: 'Sara Khan', email: 'sara@example.com' },
    { name: 'Omar Siddiqui', email: 'omar@example.com' },
  ],
  Recipient: [{ name: 'Tariq Mehmood', email: 'tariq@example.com' }],
  Verifier: [
    { name: 'Amina Raza', email: 'amina@example.com' },
    { name: 'Daniel Okoro', email: 'daniel@example.com' },
  ],
};

export const TONES: Record<Tone, string> = {
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export const TX_STYLE: Record<TransactionType, { icon: IconName; tone: Tone }> = {
  CREATE: { icon: 'plus', tone: 'indigo' },
  DONATE: { icon: 'heart', tone: 'indigo' },
  PROOF: { icon: 'upload', tone: 'indigo' },
  SIGN: { icon: 'shieldCheck', tone: 'indigo' },
  DISPUTE: { icon: 'flag', tone: 'red' },
  RESOLVE: { icon: 'circleCheck', tone: 'indigo' },
  SETTLE: { icon: 'rotate', tone: 'slate' },
  CLOSE: { icon: 'award', tone: 'emerald' },
};

export const DEFAULT_STAGE_NAMES = ['Start', 'Midway', 'Completion'] as const;
