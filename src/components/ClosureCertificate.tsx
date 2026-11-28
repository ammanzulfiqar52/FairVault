import { Badge, HashChip, Icon } from '@/src/components/ui';
import { RULES } from '@/src/lib/constants';
import { getCaseMetrics } from '@/src/lib/escrow';
import { fmt, fmtFull } from '@/src/lib/format';
import type { EscrowCase } from '@/src/types/fairvault';

export function ClosureCertificate({ c }: { c: EscrowCase }) {
  const mt = getCaseMetrics(c);
  const z = c.closure;
  if (!z) return null;

  const signers = Array.from(new Set(c.milestones.flatMap((m) => m.signers)));

  return (
    <section
      aria-label="Case Closure Certificate"
      className="pop overflow-hidden rounded-2xl border-2 border-emerald-300 bg-white"
    >
      <div className="flex flex-wrap items-center gap-4 bg-emerald-50 px-5 py-5">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-white">
          <Icon n="award" size={28} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
            FairVault · {c.id}
          </div>
          <h3 className="font-display text-2xl font-semibold leading-tight">
            Case Closure Certificate
          </h3>
          <div className="text-sm text-slate-600">
            {c.title} · {c.owner}
          </div>
        </div>
        <Badge tone="emerald" icon="circleCheck" cls="text-[13px]">
          Closed
        </Badge>
      </div>

      <div className="space-y-5 p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 p-3">
            <div className="text-xs text-slate-500">Total raised</div>
            <div className="font-display text-xl font-semibold tnum">{fmt(c.raised)}</div>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
            <div className="text-xs text-emerald-700">Disbursed</div>
            <div className="font-display text-xl font-semibold tnum text-emerald-800">
              {fmt(mt.released)}
            </div>
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3">
            <div className="text-xs text-indigo-700">Returned balance</div>
            <div className="font-display text-xl font-semibold tnum text-indigo-800">
              {fmt(mt.returned)}
            </div>
            <div className="text-[11px] text-indigo-700">{RULES[c.rule].short}</div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <th className="py-2 pr-3 font-medium">Milestone</th>
                <th className="py-2 pr-3 font-medium">Outcome</th>
                <th className="py-2 pr-3 text-right font-medium">Amount</th>
                <th className="py-2 font-medium">Proof hash</th>
              </tr>
            </thead>
            <tbody>
              {c.milestones.map((m, i) => (
                <tr key={i} className="border-b border-slate-100 last:border-0">
                  <td className="py-2.5 pr-3 font-medium">{m.label}</td>
                  <td className="py-2.5 pr-3">
                    <Badge tone={m.status === 'released' ? 'emerald' : 'slate'}>
                      {m.status === 'released' ? 'Released' : 'Settled'}
                    </Badge>
                  </td>
                  <td className="py-2.5 pr-3 text-right tnum">{fmt(m.amount)}</td>
                  <td className="py-2.5">
                    {m.proof ? (
                      <HashChip hash={m.proof} tone="emerald" />
                    ) : (
                      <span className="text-xs text-slate-400">none · returned</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
          <div>
            <div className="text-xs text-slate-500">Closed on</div>
            <div className="font-medium">{fmtFull(z.at)}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Verifier sign-offs</div>
            <div className="font-medium">{signers.join(', ') || '—'}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Sealed in block #{z.block}</div>
            <HashChip hash={z.hash} tone="indigo" icon="box" />
          </div>
        </div>
      </div>
    </section>
  );
}
