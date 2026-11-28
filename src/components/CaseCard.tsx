import { Badge, ProgressBar } from '@/src/components/ui';
import { caseBar, caseTone, getCaseMetrics } from '@/src/lib/escrow';
import { fmt } from '@/src/lib/format';
import type { EscrowCase } from '@/src/types/fairvault';

export function CaseCard({
  c,
  active,
  onClick,
}: {
  c: EscrowCase;
  active: boolean;
  onClick: () => void;
}) {
  const mt = getCaseMetrics(c);
  const funding = c.status === 'Funding';
  const pct = funding
    ? Math.round((c.raised / c.total) * 100)
    : Math.round(((mt.released + mt.returned) / c.total) * 100);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`w-full rounded-2xl border bg-white p-4 text-left transition ${
        active
          ? 'border-indigo-400 ring-4 ring-indigo-100'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="font-display text-base font-semibold leading-snug">{c.title}</div>
        <Badge tone={caseTone(c.status)}>{funding ? 'Raising funds' : c.status}</Badge>
      </div>
      <div className="mt-3">
        <ProgressBar parts={[{ pct, cls: caseBar(c.status) }]} ht="h-2" />
      </div>
      <div className="mt-2 flex justify-between text-xs text-slate-500 tnum">
        <span>{funding ? `${fmt(c.raised)} raised` : `${mt.done} of 3 stages`}</span>
        <span>{funding ? `of ${fmt(c.total)}` : fmt(c.total)}</span>
      </div>
    </button>
  );
}
