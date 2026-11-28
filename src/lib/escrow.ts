import { clip, fmt, sum } from '@/src/lib/format';
import type {
  Block,
  CaseMetrics,
  CaseStatus,
  EscrowCase,
  IconName,
  Milestone,
  Tone,
  Transaction,
} from '@/src/types/fairvault';

export const isFinal = (m: Milestone): boolean =>
  m.status === 'released' || m.status === 'settled';

export const curIdx = (c: Pick<EscrowCase, 'milestones'>): number =>
  c.milestones.findIndex((m) => !isFinal(m));

export function applyTx(cases: EscrowCase[], tx: Transaction, b: Block): EscrowCase[] {
  if (tx.type === 'CREATE') {
    const d = tx.data;
    return [
      ...cases,
      {
        id: d.caseId,
        title: d.title,
        total: d.total,
        rule: d.rule,
        owner: d.owner,
        status: 'Funding',
        raised: 0,
        donors: [],
        milestones: d.pct.map((p, i) => ({
          pct: p,
          amount: d.amounts[i],
          label: (d.labels || ['Start', 'Midway', 'Completion'])[i],
          status: 'locked',
          note: '',
          proof: '',
          signers: [],
          block: null,
        })),
      },
    ];
  }

  return cases.map((c) => {
    if (c.id !== tx.data.caseId) return c;
    const ms = c.milestones.map((m) => ({ ...m }));
    const i = curIdx({ milestones: ms });

    if (tx.type === 'DONATE') {
      const raised = c.raised + tx.data.amount;
      const full = raised >= c.total;
      if (full) ms[0].status = 'pending';
      return {
        ...c,
        raised,
        donors: [...c.donors, { name: tx.data.donor, amount: tx.data.amount }],
        status: full ? 'Active' : c.status,
        milestones: ms,
      };
    }

    if (tx.type === 'PROOF' && i !== -1) {
      ms[i] = {
        ...ms[i],
        status: 'awaiting',
        note: tx.data.note,
        proof: tx.data.proof,
        signers: [],
      };
      return { ...c, milestones: ms };
    }

    if (tx.type === 'SIGN' && i !== -1) {
      ms[i].signers = [...ms[i].signers, tx.data.signer];
      if (ms[i].signers.length >= 2) {
        ms[i].status = 'released';
        ms[i].block = b.index;
        if (ms[i + 1] && ms[i + 1].status === 'locked') {
          ms[i + 1].status = 'pending';
        }
      }
      return { ...c, milestones: ms };
    }

    if (tx.type === 'DISPUTE') {
      return { ...c, status: 'Disputed' };
    }

    if (tx.type === 'RESOLVE' && i !== -1) {
      ms[i].signers = [];
      return { ...c, status: 'Active', milestones: ms };
    }

    if (tx.type === 'SETTLE') {
      return {
        ...c,
        milestones: ms.map((m) =>
          isFinal(m) ? m : { ...m, status: 'settled', signers: [] }
        ),
      };
    }

    if (tx.type === 'CLOSE') {
      return {
        ...c,
        status: 'Closed',
        closure: { block: b.index, hash: b.hash, at: b.ts },
      };
    }

    return c;
  });
}

export const replayChain = (chain: Block[]): EscrowCase[] =>
  chain.reduce<EscrowCase[]>(
    (cases, b) => b.txs.reduce((state, tx) => applyTx(state, tx, b), cases),
    []
  );

export function txText(tx: Transaction): string {
  switch (tx.type) {
    case 'CREATE':
      return `Request posted · goal ${fmt(tx.data.total)} in 3 milestones`;
    case 'DONATE':
      return `${tx.data.donor} donated ${fmt(tx.data.amount)} · locked in escrow`;
    case 'PROOF':
      return `Stage ${tx.data.stage} proof submitted · ${clip(tx.data.note)}`;
    case 'SIGN':
      return `${tx.data.signer} signed Stage ${tx.data.stage}`;
    case 'DISPUTE':
      return `Stage ${tx.data.stage} flagged · escrow frozen`;
    case 'RESOLVE':
      return 'Dispute resolved · re-verification required';
    case 'SETTLE':
      return `Remaining stages settled · ${fmt(tx.data.amount)} returned`;
    case 'CLOSE':
      return 'Case closed and sealed';
  }
}

export const getCaseMetrics = (c: EscrowCase): CaseMetrics => {
  const released = sum(
    c.milestones.filter((m) => m.status === 'released'),
    (m) => m.amount
  );
  const returned = sum(
    c.milestones.filter((m) => m.status === 'settled'),
    (m) => m.amount
  );
  return {
    released,
    returned,
    locked: c.raised - released - returned,
    done: c.milestones.filter(isFinal).length,
  };
};

export function getStageView(
  c: EscrowCase,
  index: number
): { label: string; tone: Tone; icon: IconName } {
  const m = c.milestones[index];
  if (c.status === 'Disputed' && index === curIdx(c)) {
    return { label: 'Disputed', tone: 'red', icon: 'flag' };
  }
  switch (m.status) {
    case 'locked':
      return { label: 'Locked', tone: 'slate', icon: 'lock' };
    case 'pending':
      return { label: 'Awaiting Proof', tone: 'indigo', icon: 'clock' };
    case 'awaiting':
      return { label: 'Awaiting Verification', tone: 'indigo', icon: 'upload' };
    case 'released':
      return { label: 'Released', tone: 'emerald', icon: 'check' };
    case 'settled':
      return { label: 'Settled', tone: 'slate', icon: 'rotate' };
  }
}

export const caseTone = (s: CaseStatus): Tone =>
  s === 'Active' ? 'indigo' : s === 'Disputed' ? 'red' : s === 'Closed' ? 'emerald' : 'slate';

export const caseBar = (s: CaseStatus): string =>
  s === 'Active'
    ? 'bg-indigo-500'
    : s === 'Disputed'
      ? 'bg-red-500'
      : s === 'Closed'
        ? 'bg-emerald-500'
        : 'bg-indigo-300';
