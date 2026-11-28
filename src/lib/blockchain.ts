import { useEffect, useState } from 'react';
import { DIFF, GENESIS } from '@/src/lib/constants';
import type {
  Block,
  BlockCheck,
  LedgerNode,
  NetworkSummary,
  Transaction,
} from '@/src/types/fairvault';

const enc = new TextEncoder();

export async function sha256(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(input));
  return Array.from(new Uint8Array(buf))
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('');
}

export const headerOf = (b: Block): string =>
  `${b.index}|${b.ts}|${b.prev}|${b.merkle}|${b.nonce}`;

export async function mine(
  prev: Block | null,
  txs: Transaction[],
  ts: number
): Promise<Block> {
  const index = prev ? prev.index + 1 : 0;
  const prevHash = prev ? prev.hash : GENESIS;
  const merkle = await sha256(JSON.stringify(txs));
  let nonce = 0;
  let hash: string;
  for (;;) {
    hash = await sha256(`${index}|${ts}|${prevHash}|${merkle}|${nonce}`);
    if (hash.startsWith(DIFF)) break;
    nonce++;
  }
  return { index, ts, prev: prevHash, merkle, nonce, hash, txs };
}

export function useChainChecks(nodes: LedgerNode[] | null): BlockCheck[][] | null {
  const [out, setOut] = useState<{ nodes: LedgerNode[]; res: BlockCheck[][] } | null>(null);

  useEffect(() => {
    if (!nodes) return;
    let live = true;
    (async () => {
      const res: BlockCheck[][] = [];
      for (const node of nodes) {
        const row: BlockCheck[] = [];
        for (let i = 0; i < node.chain.length; i++) {
          const b = node.chain[i];
          const merkleOk = (await sha256(JSON.stringify(b.txs))) === b.merkle;
          const hashOk = (await sha256(headerOf(b))) === b.hash;
          const powOk = b.hash.startsWith(DIFF);
          const linkOk = i === 0 ? b.prev === GENESIS : b.prev === node.chain[i - 1].hash;
          row.push({ ok: merkleOk && hashOk && powOk && linkOk });
        }
        res.push(row);
      }
      if (live) setOut({ nodes, res });
    })();
    return () => {
      live = false;
    };
  }, [nodes]);

  return out && out.nodes === nodes ? out.res : null;
}

export function summarizeNetwork(
  nodes: LedgerNode[] | null,
  res: BlockCheck[][] | null
): NetworkSummary {
  if (!nodes || !res) return { ready: false, canonIdx: 0 };
  const nodeOk = res.map((row) => row.every((x) => x.ok));
  const firstBad = res.map((row) => row.findIndex((x) => !x.ok));
  const heads = nodes.map((n) => n.chain[n.chain.length - 1].hash);
  const counts: Record<string, number> = {};
  nodeOk.forEach((ok, i) => {
    if (ok) counts[heads[i]] = (counts[heads[i]] || 0) + 1;
  });
  const agree = Math.max(0, ...Object.values(counts));
  const canonIdx = Math.max(
    0,
    nodeOk.findIndex((ok, i) => ok && counts[heads[i]] === agree)
  );
  return {
    ready: true,
    canonIdx,
    nodeOk,
    firstBad,
    agree,
    healthy: agree === nodes.length,
  };
}
