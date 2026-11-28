import { mine, sha256 } from '@/src/lib/blockchain';
import { NODE_NAMES } from '@/src/lib/constants';
import type { Block, LedgerNode, Transaction, UnusedRuleKey } from '@/src/types/fairvault';

export async function seedNodes(): Promise<LedgerNode[]> {
  const now = Date.now();
  const D = 864e5;
  const H = 36e5;
  const A = 'Amina Raza';
  const B = 'Daniel Okoro';
  const SARA = 'Sara Khan';
  const OMAR = 'Omar Siddiqui';
  const HINA = 'Hina Malik';

  const entries: Array<{ ts: number; tx: Transaction }> = [];
  const push = (ts: number, tx: Transaction) => entries.push({ ts, tx });

  const ph = (cid: string, st: number, note: string, ts: number) =>
    sha256(`${cid}|S${st}|${note}|${ts}`);

  const amounts = (total: number, pct: number[]) => {
    const a = [Math.round((total * pct[0]) / 100), Math.round((total * pct[1]) / 100)];
    a.push(total - a[0] - a[1]);
    return a;
  };

  const sign2 = (id: string, st: number, ts: number) => {
    push(ts + 2 * H, { type: 'SIGN', actor: A, data: { caseId: id, stage: st, signer: A } });
    push(ts + 6 * H, { type: 'SIGN', actor: B, data: { caseId: id, stage: st, signer: B } });
  };

  const create = (
    ts: number,
    id: string,
    owner: string,
    title: string,
    total: number,
    pct: number[],
    rule: UnusedRuleKey,
    labels: string[]
  ) =>
    push(ts, {
      type: 'CREATE',
      actor: owner,
      data: { caseId: id, title, total, pct, rule, labels, owner, amounts: amounts(total, pct) },
    });

  const donate = (ts: number, id: string, donor: string, amount: number) =>
    push(ts, { type: 'DONATE', actor: donor, data: { caseId: id, donor, amount } });

  // Case 1: active, Stage 2 has one of two signatures
  let t = now - 12 * D;
  let id = 'FV-1042';
  create(t, id, 'Thar Water Trust', 'Thar Village Water Wells', 60000, [40, 40, 20], 'return', [
    'Site survey',
    'Pump installation',
    'Community handover',
  ]);
  donate(t + 3 * H, id, SARA, 40000);
  donate(t + 5 * H, id, OMAR, 20000);
  push(t + 2 * D, {
    type: 'PROOF',
    actor: 'Thar Water Trust',
    data: {
      caseId: id,
      stage: 1,
      note: 'borehole-survey-report.pdf',
      proof: await ph(id, 1, 'borehole-survey-report.pdf', t + 2 * D),
    },
  });
  sign2(id, 1, t + 2 * D);
  push(t + 8 * D, {
    type: 'PROOF',
    actor: 'Thar Water Trust',
    data: {
      caseId: id,
      stage: 2,
      note: 'pump-installation-photos.zip',
      proof: await ph(id, 2, 'pump-installation-photos.zip', t + 8 * D),
    },
  });
  push(t + 8 * D + 2 * H, {
    type: 'SIGN',
    actor: A,
    data: { caseId: id, stage: 2, signer: A },
  });

  // Case 2: disputed on Stage 2
  t = now - 20 * D;
  id = 'FV-1043';
  create(t, id, 'Hope Girls School', 'Girls’ School Laptop Lab', 25000, [30, 50, 20], 'rollover', [
    'Laptop order',
    'Delivery to school',
    'Teacher training',
  ]);
  donate(t + 3 * H, id, HINA, 25000);
  push(t + 3 * D, {
    type: 'PROOF',
    actor: 'Hope Girls School',
    data: {
      caseId: id,
      stage: 1,
      note: 'laptop-order-confirmation.pdf',
      proof: await ph(id, 1, 'laptop-order-confirmation.pdf', t + 3 * D),
    },
  });
  sign2(id, 1, t + 3 * D);
  push(t + 14 * D, {
    type: 'PROOF',
    actor: 'Hope Girls School',
    data: {
      caseId: id,
      stage: 2,
      note: 'laptop-delivery-invoice.pdf',
      proof: await ph(id, 2, 'laptop-delivery-invoice.pdf', t + 14 * D),
    },
  });
  push(t + 14 * D + 5 * H, {
    type: 'DISPUTE',
    actor: B,
    data: { caseId: id, stage: 2 },
  });

  // Case 3: closed, Stage 3 settled and returned
  t = now - 45 * D;
  id = 'FV-1039';
  create(t, id, 'Relief Aid Pakistan', 'Flood Shelter Kits', 40000, [50, 30, 20], 'return', [
    'Kit purchase',
    'Distribution',
    'Final reporting',
  ]);
  donate(t + 3 * H, id, SARA, 25000);
  donate(t + 5 * H, id, OMAR, 15000);
  push(t + 4 * D, {
    type: 'PROOF',
    actor: 'Relief Aid Pakistan',
    data: {
      caseId: id,
      stage: 1,
      note: 'shelter-kit-purchase-orders.pdf',
      proof: await ph(id, 1, 'shelter-kit-purchase-orders.pdf', t + 4 * D),
    },
  });
  sign2(id, 1, t + 4 * D);
  push(t + 16 * D, {
    type: 'PROOF',
    actor: 'Relief Aid Pakistan',
    data: {
      caseId: id,
      stage: 2,
      note: 'distribution-register-signed.pdf',
      proof: await ph(id, 2, 'distribution-register-signed.pdf', t + 16 * D),
    },
  });
  sign2(id, 2, t + 16 * D);
  push(t + 24 * D, {
    type: 'SETTLE',
    actor: SARA,
    data: { caseId: id, amount: 8000 },
  });
  push(t + 24 * D + H, {
    type: 'CLOSE',
    actor: SARA,
    data: { caseId: id, by: 'Donor' },
  });

  // Case 4: still raising funds, open for donations
  t = now - 3 * D;
  id = 'FV-1044';
  create(t, id, 'Rural Health Collective', 'Village Clinic Solar Power', 30000, [40, 40, 20], 'return', [
    'Panel purchase',
    'Installation',
    'Clinic power-on',
  ]);
  donate(t + 4 * H, id, OMAR, 8000);
  donate(t + 30 * H, id, HINA, 4000);

  entries.sort((a, b) => a.ts - b.ts);
  const chain: Block[] = [await mine(null, [], now - 50 * D)];
  for (const entry of entries) {
    chain.push(await mine(chain[chain.length - 1], [entry.tx], entry.ts));
  }

  return NODE_NAMES.map((name) => ({ name, chain: [...chain] }));
}
