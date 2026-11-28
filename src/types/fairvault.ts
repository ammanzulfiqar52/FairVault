export type UserRole = 'Donor' | 'Recipient' | 'Verifier';

export interface User {
  name: string;
  email: string;
  role: UserRole;
}

export type UnusedRuleKey = 'return' | 'rollover' | 'charity';

export type Tone = 'indigo' | 'emerald' | 'red' | 'slate';

export type IconName =
  | 'shieldCheck'
  | 'shieldAlert'
  | 'plus'
  | 'lock'
  | 'unlock'
  | 'check'
  | 'circleCheck'
  | 'alert'
  | 'flag'
  | 'upload'
  | 'hash'
  | 'wallet'
  | 'award'
  | 'x'
  | 'rotate'
  | 'link'
  | 'heart'
  | 'user'
  | 'clock'
  | 'arrowRight'
  | 'box'
  | 'server'
  | 'logout';

export type MilestoneStatus = 'locked' | 'pending' | 'awaiting' | 'released' | 'settled';

export interface Milestone {
  pct: number;
  amount: number;
  label: string;
  status: MilestoneStatus;
  note: string;
  proof: string;
  signers: string[];
  block: number | null;
}

export type CaseStatus = 'Funding' | 'Active' | 'Disputed' | 'Closed';

export interface CaseDonor {
  name: string;
  amount: number;
}

export interface CaseClosure {
  block: number;
  hash: string;
  at: number;
}

export interface EscrowCase {
  id: string;
  title: string;
  total: number;
  rule: UnusedRuleKey;
  owner: string;
  status: CaseStatus;
  raised: number;
  donors: CaseDonor[];
  milestones: Milestone[];
  closure?: CaseClosure;
}

export type TransactionType =
  | 'CREATE'
  | 'DONATE'
  | 'PROOF'
  | 'SIGN'
  | 'DISPUTE'
  | 'RESOLVE'
  | 'SETTLE'
  | 'CLOSE';

export interface CreateTxData {
  caseId: string;
  title: string;
  total: number;
  pct: number[];
  rule: UnusedRuleKey;
  labels: string[];
  owner: string;
  amounts: number[];
  edited?: boolean;
}

export interface DonateTxData {
  caseId: string;
  donor: string;
  amount: number;
  edited?: boolean;
}

export interface ProofTxData {
  caseId: string;
  stage: number;
  note: string;
  proof: string;
  edited?: boolean;
}

export interface SignTxData {
  caseId: string;
  stage: number;
  signer: string;
  edited?: boolean;
}

export interface DisputeTxData {
  caseId: string;
  stage: number;
  edited?: boolean;
}

export interface ResolveTxData {
  caseId: string;
  stage: number;
  edited?: boolean;
}

export interface SettleTxData {
  caseId: string;
  amount: number;
  edited?: boolean;
}

export interface CloseTxData {
  caseId: string;
  by: UserRole | null;
  edited?: boolean;
}

export type Transaction =
  | { type: 'CREATE'; actor: string; data: CreateTxData }
  | { type: 'DONATE'; actor: string; data: DonateTxData }
  | { type: 'PROOF'; actor: string; data: ProofTxData }
  | { type: 'SIGN'; actor: string; data: SignTxData }
  | { type: 'DISPUTE'; actor: string; data: DisputeTxData }
  | { type: 'RESOLVE'; actor: string; data: ResolveTxData }
  | { type: 'SETTLE'; actor: string; data: SettleTxData }
  | { type: 'CLOSE'; actor: string; data: CloseTxData };

export interface Block {
  index: number;
  ts: number;
  prev: string;
  merkle: string;
  nonce: number;
  hash: string;
  txs: Transaction[];
}

export interface LedgerNode {
  name: string;
  chain: Block[];
}

export interface BlockCheck {
  ok: boolean;
}

export interface NetworkSummary {
  ready: boolean;
  canonIdx: number;
  nodeOk?: boolean[];
  firstBad?: number[];
  agree?: number;
  healthy?: boolean;
}

export interface CaseMetrics {
  released: number;
  returned: number;
  locked: number;
  done: number;
}

export type ModalState =
  | { type: 'signin'; role: UserRole }
  | { type: 'donate'; caseId: string | null }
  | { type: 'ask' }
  | null;

export interface ToastState {
  msg: string;
  tone: Exclude<Tone, 'slate'>;
  k: number;
}
