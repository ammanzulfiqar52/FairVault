import { useState, type ReactNode } from 'react';
import { Button, Icon } from '@/src/components/ui';
import { ROLE_TILE, RULES } from '@/src/lib/constants';
import { curIdx } from '@/src/lib/escrow';
import { fmt } from '@/src/lib/format';
import type { EscrowCase, UserRole } from '@/src/types/fairvault';

function RoleHint({
  text,
  role,
  onSwitchRole,
}: {
  text: string;
  role: UserRole;
  onSwitchRole: (role: UserRole) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-sm text-slate-600">
        <Icon n="clock" size={16} cls="text-slate-400" />
        {text}
      </div>
      <button
        type="button"
        onClick={() => onSwitchRole(role)}
        className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50"
      >
        Sign in as {ROLE_TILE[role].t}
      </button>
    </div>
  );
}

export interface NextActionHandlers {
  signin: () => void;
  donate: () => void;
  proof: (note: string) => void;
  approve: () => void;
  flag: () => void;
  resolve: () => void;
  settle: () => void;
  close: () => void;
}

export function NextActionPanel({
  c,
  role,
  me,
  setRole,
  busy,
  on,
}: {
  c: EscrowCase;
  role: UserRole | null;
  me: string;
  setRole: (role: UserRole) => void;
  busy: boolean;
  on: NextActionHandlers;
}) {
  const [note, setNote] = useState('');
  const [confirm, setConfirm] = useState(false);

  const idx = curIdx(c);
  const m = idx >= 0 ? c.milestones[idx] : null;
  let body: ReactNode;

  if (!role) {
    body = (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-slate-600">
          You are browsing as a guest. Sign in to take part in this case as a donor, recipient or
          verifier.
        </div>
        <Button icon="user" onClick={on.signin}>
          Sign in
        </Button>
      </div>
    );
  } else if (c.status === 'Funding') {
    const need = c.total - c.raised;
    body =
      role === 'Donor' ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-600">
            This project still needs <b>{fmt(need)}</b>. Your donation is locked in escrow and only
            released as each milestone is verified.
          </div>
          <Button icon="heart" onClick={on.donate}>
            Donate
          </Button>
        </div>
      ) : (
        <RoleHint
          text={`Waiting for donors. ${fmt(need)} is still needed before work starts.`}
          role="Donor"
          onSwitchRole={setRole}
        />
      );
  } else if (!m) {
    body =
      role === 'Donor' || role === 'Verifier' ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-600">
            Every stage is done. Close the case to seal it on the chain and issue the certificate.
          </div>
          <Button tone="emerald" icon="award" disabled={busy} onClick={on.close}>
            Close Case
          </Button>
        </div>
      ) : (
        <RoleHint
          text="All stages are done. Waiting for a donor or a verifier to close the case."
          role="Donor"
          onSwitchRole={setRole}
        />
      );
  } else if (c.status === 'Disputed') {
    body =
      role === 'Verifier' ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-600">
            Stage {idx + 1} is frozen. Resolving reopens verification with fresh signatures.
          </div>
          <Button icon="rotate" disabled={busy} onClick={on.resolve}>
            Resolve Dispute
          </Button>
        </div>
      ) : (
        <RoleHint
          text={`Escrow is frozen on Stage ${idx + 1}. A verifier must resolve the dispute.`}
          role="Verifier"
          onSwitchRole={setRole}
        />
      );
  } else if (m.status === 'pending') {
    body =
      role === 'Recipient' ? (
        <div className="space-y-2">
          <div className="text-sm text-slate-600">
            Describe the deliverable for “{m.label}”. It is fingerprinted with SHA-256 and recorded
            in a new block.
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="proof-note" className="sr-only">
              Deliverable note or file name
            </label>
            <input
              id="proof-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. well-commissioning-photos.zip"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm placeholder:text-slate-400"
            />
            <Button
              icon="upload"
              disabled={busy || !note.trim()}
              onClick={() => on.proof(note.trim())}
            >
              Submit Proof
            </Button>
          </div>
          <button
            type="button"
            onClick={() => setNote(`stage-${idx + 1}-completion-report.pdf`)}
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            Use a sample file name
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <RoleHint
            text={`Waiting for the recipient to submit proof for Stage ${idx + 1}.`}
            role="Recipient"
            onSwitchRole={setRole}
          />
          {role === 'Donor' && (
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
              {!confirm ? (
                <Button tone="ghost" icon="rotate" onClick={() => setConfirm(true)}>
                  Settle and return remaining balance
                </Button>
              ) : (
                <>
                  <span className="text-sm text-slate-600">
                    Settle all remaining stages? ({RULES[c.rule].short})
                  </span>
                  <Button
                    disabled={busy}
                    onClick={() => {
                      setConfirm(false);
                      on.settle();
                    }}
                  >
                    Yes, settle
                  </Button>
                  <Button tone="ghost" onClick={() => setConfirm(false)}>
                    Cancel
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      );
  } else if (m.status === 'awaiting') {
    body =
      role !== 'Verifier' ? (
        <RoleHint
          text={`Waiting for verifiers: ${m.signers.length} of 2 have signed Stage ${idx + 1}.`}
          role="Verifier"
          onSwitchRole={setRole}
        />
      ) : m.signers.includes(me) ? (
        <RoleHint
          text="You already signed this stage. A second, different verifier must sign to release the money."
          role="Verifier"
          onSwitchRole={setRole}
        />
      ) : (
        <div className="space-y-3">
          <div className="text-sm text-slate-600">
            Two verifier signatures release {fmt(m.amount)} automatically.
          </div>
          <div className="flex flex-wrap gap-2">
            <Button icon="shieldCheck" disabled={busy} onClick={on.approve}>
              Approve &amp; Sign ({m.signers.length + 1} of 2)
            </Button>
            <Button tone="danger" icon="flag" disabled={busy} onClick={on.flag}>
              Flag Dispute
            </Button>
          </div>
        </div>
      );
  } else {
    body = (
      <div className="text-sm text-slate-600">
        Stage {idx + 1} unlocks when the previous tranche is released.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5">
      <div className="mb-3 flex items-center gap-2">
        {role && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white">
            <Icon n={ROLE_TILE[role].icon} size={13} />
            {ROLE_TILE[role].t}
          </span>
        )}
        <span className="text-sm font-semibold">{role ? 'Your next step' : 'Take part'}</span>
      </div>
      {body}
    </div>
  );
}
