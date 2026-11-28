import { Badge, HashChip, Icon } from '@/src/components/ui';
import { TONES, TX_STYLE } from '@/src/lib/constants';
import { txText } from '@/src/lib/escrow';
import { fmtTime } from '@/src/lib/format';
import type {
  Block,
  BlockCheck,
  EscrowCase,
  LedgerNode,
  NetworkSummary,
} from '@/src/types/fairvault';

export function BlockchainLedger({
  c,
  nodes,
  res,
  net,
  canon,
  onTamper,
  onRestore,
}: {
  c: EscrowCase;
  nodes: LedgerNode[];
  res: BlockCheck[][] | null;
  net: NetworkSummary;
  canon: Block[];
  onTamper: (blockIndex: number) => void;
  onRestore: () => void;
}) {
  const rows = canon
    .filter((b) => b.txs.some((t) => t.data && t.data.caseId === c.id))
    .slice()
    .reverse();

  const bad = net.ready && !net.healthy;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold">Public record on the blockchain</h3>
          <p className="max-w-xl text-xs text-slate-500">
            Every action is mined into a block. Three independent nodes keep a copy, so no single
            party can rewrite history. Try Simulate Tamper to watch an edited record get caught.
          </p>
        </div>

        {!net.ready ? (
          <Badge tone="slate" icon="clock">
            Checking nodes…
          </Badge>
        ) : !bad ? (
          <Badge tone="emerald" icon="shieldCheck" cls="text-[13px]">
            Chain Integrity: Verified
          </Badge>
        ) : (
          <span className="pulse-red inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-[13px] font-semibold text-red-700 ring-1 ring-inset ring-red-300">
            <Icon n="shieldAlert" size={15} />
            Tamper Detected: Hash Mismatch
          </span>
        )}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {nodes.map((n, i) => {
          const ok = net.ready && Boolean(net.nodeOk?.[i]);
          const checking = !net.ready;
          const firstBad = net.firstBad?.[i];
          return (
            <div
              key={n.name}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 ${
                checking
                  ? 'border-slate-200'
                  : ok
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : 'border-red-200 bg-red-50'
              }`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  checking
                    ? 'bg-slate-100 text-slate-500'
                    : ok
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-red-700'
                }`}
              >
                <Icon n="server" size={16} />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold leading-tight">{n.name}</div>
                <div
                  className={`text-xs ${
                    checking ? 'text-slate-500' : ok ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {checking
                    ? 'Checking…'
                    : ok
                      ? `In sync · ${n.chain.length} blocks`
                      : `Invalid at block #${firstBad}`}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {bad && (
        <div className="mt-3 rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {net.agree} of {nodes.length} nodes still agree, so the honest chain wins and escrow state
          is read from it. Restore the record to resync the bad node.
        </div>
      )}

      <ol className="scroll-thin mt-4 max-h-[26rem] space-y-2 overflow-y-auto pr-1">
        {rows.map((b) => {
          const tx = b.txs[0];
          const st = TX_STYLE[tx.type];
          const anyBad = net.ready && Boolean(res?.some((r) => r[b.index] && !r[b.index].ok));

          return (
            <li
              key={b.index}
              className={`rounded-xl border p-3 ${
                anyBad ? 'border-red-200 bg-red-50' : 'border-slate-100 bg-slate-50/60'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ${
                    TONES[anyBad ? 'red' : st.tone]
                  }`}
                >
                  <Icon n={anyBad ? 'shieldAlert' : st.icon} size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium leading-snug">{txText(tx)}</div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {tx.actor} · {fmtTime(b.ts)}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200">
                      <Icon n="box" size={11} />
                      Block #{b.index}
                    </span>
                    <HashChip hash={b.hash} tone={anyBad ? 'red' : 'slate'} />
                    <span
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400"
                      title={b.prev}
                    >
                      <Icon n="link" size={11} />#{b.index - 1}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">nonce {b.nonce}</span>
                    <span
                      className="ml-1 inline-flex items-center gap-1"
                      title="Each dot is one node's check of this block"
                    >
                      {nodes.map((n, i) => {
                        const r = res && res[i][b.index];
                        return (
                          <span
                            key={i}
                            title={
                              n.name + (r ? (r.ok ? ': valid' : ': hash mismatch') : '')
                            }
                            className={`h-2 w-2 rounded-full ${
                              !r ? 'bg-slate-300' : r.ok ? 'bg-emerald-500' : 'bg-red-500'
                            }`}
                          />
                        );
                      })}
                    </span>
                  </div>
                </div>

                {anyBad ? (
                  <button
                    type="button"
                    onClick={onRestore}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                  >
                    <Icon n="rotate" size={13} />
                    Restore Record
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onTamper(b.index)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    <Icon n="alert" size={13} />
                    Simulate Tamper
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
