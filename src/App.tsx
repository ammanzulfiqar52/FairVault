import { useEffect, useMemo, useRef, useState } from 'react';
import { BlockchainLedger } from '@/src/components/BlockchainLedger';
import { CaseCard } from '@/src/components/CaseCard';
import { ClosureCertificate } from '@/src/components/ClosureCertificate';
import { CaseSummary, EscrowBudget } from '@/src/components/EscrowSummary';
import { Hero } from '@/src/components/Hero';
import { MilestoneTracker } from '@/src/components/MilestoneTracker';
import { AskHelpModal, DonateModal, SignInModal } from '@/src/components/Modals';
import { NextActionPanel, type NextActionHandlers } from '@/src/components/NextActionPanel';
import { Badge, Button, Icon, StatCard } from '@/src/components/ui';
import { mine, sha256, summarizeNetwork, useChainChecks } from '@/src/lib/blockchain';
import { ROLE_TILE, TAMPER_NODE } from '@/src/lib/constants';
import { caseTone, curIdx, getCaseMetrics, isFinal, replayChain } from '@/src/lib/escrow';
import { fmt, initials, sum } from '@/src/lib/format';
import { seedNodes } from '@/src/lib/seed';
import { loadUser, saveUser } from '@/src/lib/storage';
import type {
  LedgerNode,
  ModalState,
  ToastState,
  Transaction,
  UnusedRuleKey,
  User,
  UserRole,
} from '@/src/types/fairvault';

const TOAST_TONES = {
  emerald: 'bg-emerald-600',
  indigo: 'bg-indigo-600',
  red: 'bg-red-600',
} as const;

export default function App() {
  const [nodes, setNodes] = useState<LedgerNode[] | null>(null);
  const [selId, setSelId] = useState('FV-1042');
  const [user, setUser] = useState<User | null>(loadUser);
  const [modal, setModal] = useState<ModalState>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const busyRef = useRef(false);

  useEffect(() => {
    seedNodes().then(setNodes);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const res = useChainChecks(nodes);
  const net = useMemo(() => summarizeNetwork(nodes, res), [nodes, res]);
  const canon = nodes ? nodes[net.canonIdx].chain : null;
  const cases = useMemo(() => (canon ? replayChain(canon) : []), [canon]);

  if (!nodes || !canon) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
        <Icon n="box" size={16} cls="mr-2" />
        Mining the genesis blocks…
      </div>
    );
  }

  const sel = cases.find((c) => c.id === selId) || cases[0];
  const role = user ? user.role : null;

  const kpi = {
    funded: sum(cases, (c) => c.raised),
    locked: sum(cases, (c) => getCaseMetrics(c).locked),
    released: sum(cases, (c) => getCaseMetrics(c).released),
    closed: cases.filter((c) => c.status === 'Closed').length,
  };

  const flash = (msg: string, tone: ToastState['tone'] = 'emerald') =>
    setToast({ msg, tone, k: Date.now() });

  const openSignIn = (r: UserRole) => setModal({ type: 'signin', role: r });

  const toWorkspace = () =>
    setTimeout(() => {
      const el = document.getElementById('workspace');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);

  // Every action becomes a transaction mined into a block and broadcast to all nodes
  const post = async (tx: Transaction, msg: string, tone: ToastState['tone'] = 'emerald') => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const block = await mine(canon[canon.length - 1], [tx], Date.now());
      setNodes((ns) => (ns ? ns.map((n) => ({ ...n, chain: [...n.chain, block] })) : ns));
      flash(`${msg} · Block #${block.index} mined`, tone);
    } catch (err) {
      console.error(err);
      flash('Something went wrong. Try again.', 'red');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const signIn = (u: User) => {
    setUser(u);
    saveUser(u);
    setModal(null);
    flash(`Signed in as ${u.name}`, 'indigo');
  };

  const signOut = () => {
    setUser(null);
    saveUser(null);
    flash('Signed out', 'indigo');
  };

  const i = sel ? curIdx(sel) : -1;
  const me = user ? user.name : '';

  const on: NextActionHandlers = {
    signin: () => openSignIn('Donor'),
    donate: () => setModal({ type: 'donate', caseId: sel.id }),
    proof: async (note) => {
      const ts = Date.now();
      const proof = await sha256(`${sel.id}|S${i + 1}|${note}|${ts}`);
      return post(
        { type: 'PROOF', actor: me, data: { caseId: sel.id, stage: i + 1, note, proof } },
        'Proof hashed and recorded',
        'indigo'
      );
    },
    approve: () => {
      const m = sel.milestones[i];
      if (!m) return;
      if (m.signers.includes(me)) {
        flash('You already signed. A second verifier must sign.', 'red');
        return;
      }
      const releasing = m.signers.length === 1;
      return post(
        { type: 'SIGN', actor: me, data: { caseId: sel.id, stage: i + 1, signer: me } },
        releasing ? `Stage released, ${fmt(m.amount)} paid out` : 'Signature recorded',
        releasing ? 'emerald' : 'indigo'
      );
    },
    flag: () =>
      post(
        { type: 'DISPUTE', actor: me, data: { caseId: sel.id, stage: i + 1 } },
        'Escrow frozen',
        'red'
      ),
    resolve: () =>
      post(
        { type: 'RESOLVE', actor: me, data: { caseId: sel.id, stage: i + 1 } },
        'Dispute resolved',
        'indigo'
      ),
    settle: () =>
      post(
        {
          type: 'SETTLE',
          actor: me,
          data: {
            caseId: sel.id,
            amount: sum(
              sel.milestones.filter((m) => !isFinal(m)),
              (m) => m.amount
            ),
          },
        },
        'Remaining balance settled',
        'indigo'
      ),
    close: () =>
      post(
        { type: 'CLOSE', actor: me, data: { caseId: sel.id, by: role } },
        'Case closed and sealed',
        'emerald'
      ),
  };

  const donate = (f: { caseId: string; amount: number }) => {
    setModal(null);
    setSelId(f.caseId);
    return post(
      { type: 'DONATE', actor: me, data: { caseId: f.caseId, donor: me, amount: f.amount } },
      `${fmt(f.amount)} donated and locked in escrow`,
      'emerald'
    ).then(toWorkspace);
  };

  const ask = (f: {
    title: string;
    total: number;
    pct: number[];
    labels: string[];
    rule: UnusedRuleKey;
  }) => {
    const amounts = f.pct.map((p) => Math.round((f.total * p) / 100));
    amounts[2] = f.total - amounts[0] - amounts[1];
    const id = `FV-${Math.max(...cases.map((c) => Number(c.id.slice(3)))) + 1}`;
    setModal(null);
    setSelId(id);
    return post(
      {
        type: 'CREATE',
        actor: me,
        data: {
          caseId: id,
          title: f.title,
          total: f.total,
          pct: f.pct,
          labels: f.labels,
          rule: f.rule,
          owner: me,
          amounts,
        },
      },
      'Request posted for donors to fund',
      'indigo'
    ).then(toWorkspace);
  };

  // Simulate an attacker editing one block on the recipient's node
  const tamper = (idx: number) =>
    setNodes((ns) =>
      ns
        ? ns.map((n, k) =>
            k !== TAMPER_NODE
              ? n
              : {
                  ...n,
                  chain: n.chain.map((b) => {
                    if (b.index !== idx) return b;
                    const tx = b.txs[0];
                    if (tx.type === 'DONATE') {
                      return {
                        ...b,
                        txs: [{ ...tx, data: { ...tx.data, amount: tx.data.amount + 90000 } }],
                      };
                    }
                    if (tx.type === 'SETTLE') {
                      return {
                        ...b,
                        txs: [{ ...tx, data: { ...tx.data, amount: tx.data.amount + 90000 } }],
                      };
                    }
                    if (tx.type === 'CREATE') {
                      return {
                        ...b,
                        txs: [{ ...tx, data: { ...tx.data, total: tx.data.total + 90000 } }],
                      };
                    }
                    return {
                      ...b,
                      txs: [{ ...tx, data: { ...tx.data, edited: true } } as Transaction],
                    };
                  }),
                }
          )
        : ns
    );

  const restore = () =>
    setNodes((ns) =>
      ns
        ? ns.map((n, k) =>
            net.ready && net.nodeOk && !net.nodeOk[k] ? { ...n, chain: canon } : n
          )
        : ns
    );

  const fundingCases = cases.filter((c) => c.status === 'Funding');

  return (
    <>
      <div className="shell">
        <div className="mx-auto max-w-4xl py-5 sm:py-6" style={{ paddingBlock: '20px' }}>
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Icon n="shieldCheck" size={24} />
              </span>
              <div className="font-display text-xl font-bold">FairVault</div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {user ? (
                <>
                  <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-sm">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                      {initials(user.name)}
                    </span>
                    <span className="font-medium">{user.name}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500">{ROLE_TILE[user.role].t}</span>
                  </span>
                  {user.role === 'Donor' && (
                    <Button
                      icon="heart"
                      onClick={() =>
                        setModal({
                          type: 'donate',
                          caseId: sel.status === 'Funding' ? sel.id : null,
                        })
                      }
                    >
                      Donate
                    </Button>
                  )}
                  {user.role === 'Recipient' && (
                    <Button icon="plus" onClick={() => setModal({ type: 'ask' })}>
                      Ask for help
                    </Button>
                  )}
                  <Button tone="ghost" icon="logout" onClick={signOut}>
                    Sign out
                  </Button>
                </>
              ) : (
                <Button icon="user" onClick={() => openSignIn('Donor')}>
                  Sign in
                </Button>
              )}
            </div>
          </header>

          <Hero
            user={user}
            onSignIn={openSignIn}
            onDonate={() =>
              setModal({
                type: 'donate',
                caseId: sel.status === 'Funding' ? sel.id : null,
              })
            }
            onAsk={() => setModal({ type: 'ask' })}
          />

          <h2 className="mt-6 font-display text-lg font-semibold">All donations at a glance</h2>
          <section className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Summary">
            <StatCard label="Total Funded" value={fmt(kpi.funded)} color="text-slate-900" />
            <StatCard label="Locked in Escrow" value={fmt(kpi.locked)} color="text-indigo-600" />
            <StatCard
              label="Released to Date"
              value={fmt(kpi.released)}
              color="text-emerald-600"
            />
            <StatCard label="Closed Cases" value={kpi.closed} color="text-slate-900" />
          </section>

          <nav aria-label="Cases" className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {cases.map((c) => (
              <CaseCard
                key={c.id}
                c={c}
                active={c.id === sel.id}
                onClick={() => setSelId(c.id)}
              />
            ))}
          </nav>

          <main key={sel.id} id="workspace" className="pop mt-5 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-2xl font-semibold">{sel.title}</h2>
              <Badge
                tone={caseTone(sel.status)}
                icon={
                  sel.status === 'Closed'
                    ? 'circleCheck'
                    : sel.status === 'Disputed'
                      ? 'flag'
                      : 'clock'
                }
              >
                {sel.status === 'Funding' ? 'Raising funds' : sel.status}
              </Badge>
            </div>

            <CaseSummary c={sel} />
            <EscrowBudget c={sel} />
            <MilestoneTracker c={sel} />

            {sel.status === 'Closed' ? (
              <ClosureCertificate c={sel} />
            ) : (
              <NextActionPanel
                key={`${sel.id}${i}${sel.status}${role}${me}`}
                c={sel}
                role={role}
                me={me}
                setRole={openSignIn}
                busy={busy}
                on={on}
              />
            )}

            <BlockchainLedger
              c={sel}
              nodes={nodes}
              res={res}
              net={net}
              canon={canon}
              onTamper={tamper}
              onRestore={restore}
            />
          </main>
        </div>
      </div>

      {modal?.type === 'signin' && (
        <SignInModal
          initialRole={modal.role}
          onClose={() => setModal(null)}
          onSignIn={signIn}
        />
      )}
      {modal?.type === 'donate' && (
        <DonateModal
          projects={fundingCases}
          initialId={modal.caseId}
          onClose={() => setModal(null)}
          onDonate={donate}
          busy={busy}
        />
      )}
      {modal?.type === 'ask' && (
        <AskHelpModal onClose={() => setModal(null)} onCreate={ask} busy={busy} />
      )}

      {toast && (
        <div
          key={toast.k}
          role="status"
          className={`pop fixed left-1/2 z-[60] max-w-[92vw] -translate-x-1/2 rounded-full px-4 py-2.5 text-center text-sm font-semibold text-white ${TOAST_TONES[toast.tone]}`}
          style={{ bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))' }}
        >
          {toast.msg}
        </div>
      )}
    </>
  );
}
