import { Fragment } from 'react';
import { Badge, HashChip, Icon } from '@/src/components/ui';
import { curIdx, getStageView } from '@/src/lib/escrow';
import { fmt, initials } from '@/src/lib/format';
import type { EscrowCase } from '@/src/types/fairvault';

export function MilestoneTracker({ c }: { c: EscrowCase }) {
  const cur = curIdx(c);

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-stretch md:gap-2">
      {c.milestones.map((m, i) => {
        const sv = getStageView(c, i);
        const isCur = i === cur && c.status !== 'Closed' && c.status !== 'Funding';
        const disputed = c.status === 'Disputed' && isCur;

        return (
          <Fragment key={i}>
            <div
              className={`min-w-0 flex-1 rounded-2xl border bg-white p-4 ${
                disputed
                  ? 'border-red-300 ring-4 ring-red-50'
                  : isCur
                    ? 'border-indigo-300 ring-4 ring-indigo-50'
                    : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Stage {i + 1}
                  </div>
                  <div className="text-sm font-semibold leading-tight">{m.label}</div>
                </div>
                <Badge tone={sv.tone} icon={sv.icon}>
                  {sv.label}
                </Badge>
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-2xl font-semibold tnum">{fmt(m.amount)}</span>
                <span className="text-sm text-slate-500 tnum">{m.pct}%</span>
              </div>

              <div className="mt-3 flex min-h-[26px] flex-wrap items-center gap-1.5">
                {m.proof ? (
                  <HashChip hash={m.proof} tone={m.status === 'released' ? 'emerald' : 'indigo'} />
                ) : (
                  <span className="text-xs text-slate-400">
                    {m.status === 'settled' ? 'Settled, no proof needed' : 'No proof yet'}
                  </span>
                )}
                {m.block !== null && (
                  <HashChip hash={`Block #${m.block}`} tone="emerald" icon="box" />
                )}
              </div>

              <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                {m.status === 'settled' ? (
                  <span className="text-xs text-slate-500">Returned, not released</span>
                ) : (
                  <>
                    <div className="flex -space-x-1.5">
                      {[0, 1].map((k) => {
                        const nm = m.signers[k];
                        return (
                          <span
                            key={k}
                            title={nm || 'Awaiting signature'}
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ring-2 ring-white ${
                              nm ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {nm ? initials(nm) : '?'}
                          </span>
                        );
                      })}
                    </div>
                    <span className="text-xs font-medium text-slate-600">
                      {m.signers.length} of 2 Verifiers Signed
                    </span>
                  </>
                )}
              </div>
            </div>

            {i < 2 && (
              <div className="hidden items-center text-slate-300 md:flex">
                <Icon n="arrowRight" size={18} />
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
