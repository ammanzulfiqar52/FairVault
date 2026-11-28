import { Icon, ProgressBar } from '@/src/components/ui';
import { RULES } from '@/src/lib/constants';
import { curIdx, getCaseMetrics } from '@/src/lib/escrow';
import { fmt } from '@/src/lib/format';
import type { EscrowCase, IconName } from '@/src/types/fairvault';

export function EscrowBudget({ c }: { c: EscrowCase }) {
  const mt = getCaseMetrics(c);
  const pc = (v: number) => (v / c.total) * 100;
  const funding = c.status === 'Funding';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-slate-500">
            {funding ? 'Funding goal' : 'Escrow budget'} · requested by {c.owner}
          </div>
          <div className="font-display text-3xl font-semibold tnum">{fmt(c.total)}</div>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm tnum">
          {!funding && (
            <div>
              <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Released <b className="text-emerald-700">{fmt(mt.released)}</b>
            </div>
          )}
          <div>
            <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-indigo-300" />
            {funding ? 'Raised, locked' : 'Locked'}{' '}
            <b className="text-indigo-700">{fmt(mt.locked)}</b>
          </div>
          {mt.returned > 0 && (
            <div>
              <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-slate-300" />
              Returned <b>{fmt(mt.returned)}</b>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4">
        <ProgressBar
          parts={[
            { pct: pc(mt.released), cls: 'bg-emerald-500' },
            { pct: pc(mt.returned), cls: 'bg-slate-300' },
            { pct: pc(mt.locked), cls: 'bg-indigo-300' },
          ]}
        />
      </div>

      <div className="mt-3 text-sm text-slate-500">
        Unused funds: <span className="font-medium text-slate-700">{RULES[c.rule].label}</span>
      </div>
    </div>
  );
}

const SUM_BOX = {
  emerald: 'border-emerald-200 bg-emerald-50',
  indigo: 'border-indigo-200 bg-indigo-50/60',
  red: 'border-red-200 bg-red-50',
} as const;

const SUM_DOT = {
  emerald: 'bg-emerald-500 text-white',
  indigo: 'bg-indigo-600 text-white',
  red: 'bg-red-500 text-white',
} as const;

const SUM_TXT = {
  emerald: 'text-emerald-800',
  indigo: 'text-indigo-800',
  red: 'text-red-800',
} as const;

export function CaseSummary({ c }: { c: EscrowCase }) {
  const mt = getCaseMetrics(c);
  const i = curIdx(c);
  const m = i >= 0 ? c.milestones[i] : null;

  let tone: keyof typeof SUM_BOX;
  let icon: IconName;
  let title: string;
  let text: string;

  if (c.status === 'Funding') {
    const n = new Set(c.donors.map((d) => d.name)).size;
    tone = 'indigo';
    icon = 'wallet';
    title = 'Raising funds';
    text =
      `${fmt(c.raised)} of ${fmt(c.total)} raised` +
      (n ? ` by ${n} donor${n > 1 ? 's' : ''}` : '') +
      '. Money stays locked in escrow. Nothing is paid out until the goal is reached and each milestone is verified.';
  } else if (c.status === 'Closed') {
    tone = 'emerald';
    icon = 'circleCheck';
    title = 'Complete: every dollar is accounted for';
    text =
      `${fmt(mt.released)} was delivered and verified` +
      (mt.returned > 0 ? `, and ${fmt(mt.returned)} was ${RULES[c.rule].short.toLowerCase()}.` : '.') +
      ' The final record is sealed on the chain.';
  } else if (c.status === 'Disputed' && m) {
    tone = 'red';
    icon = 'flag';
    title = 'Needs attention';
    text = `A verifier flagged “${m.label}”. Payments are frozen: ${fmt(mt.released)} released so far, ${fmt(mt.locked)} still locked in escrow.`;
  } else if (!m) {
    tone = 'indigo';
    icon = 'shieldCheck';
    title = 'Ready to close';
    text =
      'All milestones are done. Closing the case seals the record and issues the certificate.';
  } else {
    tone = 'indigo';
    icon = 'shieldCheck';
    title = 'On track';
    const nxt =
      m.status === 'awaiting'
        ? `“${m.label}” is waiting for verifier sign-off (${m.signers.length} of 2).`
        : `“${m.label}” is next, and the recipient must submit proof.`;
    text = `${fmt(mt.released)} has been delivered and verified. ${fmt(mt.locked)} stays locked until each milestone is proven. Next: ${nxt}`;
  }

  return (
    <div className={`flex items-start gap-3 rounded-2xl border p-4 ${SUM_BOX[tone]}`}>
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${SUM_DOT[tone]}`}
      >
        <Icon n={icon} size={20} />
      </span>
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
          Where the money is
        </div>
        <div className={`font-display text-lg font-semibold leading-snug ${SUM_TXT[tone]}`}>
          {title}
        </div>
        <div className="mt-0.5 text-sm text-slate-700">{text}</div>
      </div>
    </div>
  );
}
