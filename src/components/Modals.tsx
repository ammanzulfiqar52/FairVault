import { useEffect, useState, type ReactNode } from 'react';
import { Badge, Button, Icon, ProgressBar } from '@/src/components/ui';
import { DEFAULT_STAGE_NAMES, ROLE_TILE, RULES, SAMPLES } from '@/src/lib/constants';
import { fmt } from '@/src/lib/format';
import type { EscrowCase, UnusedRuleKey, User, UserRole } from '@/src/types/fairvault';

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm placeholder:text-slate-400';

function ModalShell({
  title,
  onClose,
  onSubmit,
  children,
}: {
  title: string;
  onClose: () => void;
  onSubmit: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 sm:items-center"
      style={{
        padding:
          'max(16px, env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px)) max(16px, env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px))',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        className="pop max-h-full w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <Icon n="x" size={18} />
          </button>
        </div>
        {children}
      </form>
    </div>
  );
}

export function SignInModal({
  initialRole,
  onClose,
  onSignIn,
}: {
  initialRole: UserRole;
  onClose: () => void;
  onSignIn: (user: User) => void;
}) {
  const [role, setRole] = useState<UserRole>(initialRole || 'Donor');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const ok = Boolean(name.trim() && /.+@.+/.test(email.trim()));

  return (
    <ModalShell
      title="Sign in to FairVault"
      onClose={onClose}
      onSubmit={() => ok && onSignIn({ name: name.trim(), email: email.trim(), role })}
    >
      <div className="space-y-4">
        <div>
          <div className="mb-1 text-sm font-medium">I am joining as</div>
          <div className="grid gap-2">
            {(Object.entries(ROLE_TILE) as Array<[UserRole, (typeof ROLE_TILE)[UserRole]]>).map(
              ([k, r]) => (
                <label
                  key={k}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 transition ${
                    role === k ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="si-role"
                    className="mt-1 accent-indigo-600"
                    checked={role === k}
                    onChange={() => setRole(k)}
                  />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 text-sm font-semibold">
                      <Icon n={r.icon} size={15} cls="text-indigo-600" />
                      {r.t}
                    </span>
                    <span className="block text-xs text-slate-500">{r.d}</span>
                  </span>
                </label>
              )
            )}
          </div>
        </div>

        <div>
          <div className="mb-1 text-xs font-medium text-slate-500">
            Sample {ROLE_TILE[role].t.toLowerCase()} accounts (tap to fill)
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLES[role].map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => {
                  setName(s.name);
                  setEmail(s.email);
                }}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="si-name" className="mb-1 block text-sm font-medium">
              Full name
            </label>
            <input
              id="si-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              autoComplete="name"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="si-email" className="mb-1 block text-sm font-medium">
              Email
            </label>
            <input
              id="si-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className={inputCls}
            />
          </div>
        </div>
      </div>

      <p className="mt-5 text-xs text-slate-500">
        This is a prototype sign-in. There is no password or server, and your details stay in this
        browser.
      </p>
      <div className="mt-3 flex justify-end gap-2">
        <Button tone="ghost" onClick={onClose}>
          Cancel
        </Button>
        <button
          type="submit"
          disabled={!ok}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Continue
        </button>
      </div>
    </ModalShell>
  );
}

export function DonateModal({
  projects,
  initialId,
  onClose,
  onDonate,
  busy,
}: {
  projects: EscrowCase[];
  initialId: string | null;
  onClose: () => void;
  onDonate: (payload: { caseId: string; amount: number }) => void;
  busy: boolean;
}) {
  const [pid, setPid] = useState(() =>
    projects.find((p) => p.id === initialId) ? initialId! : projects[0]?.id || ''
  );
  const [amt, setAmt] = useState('');

  const proj = projects.find((p) => p.id === pid);
  const remaining = proj ? proj.total - proj.raised : 0;
  const a = Math.round(Number(amt) || 0);
  const ok = Boolean(proj && a > 0 && a <= remaining);
  const chips = [100, 500, 1000].filter((v) => v < remaining);

  return (
    <ModalShell
      title="Donate to a project"
      onClose={onClose}
      onSubmit={() => ok && onDonate({ caseId: pid, amount: a })}
    >
      {!projects.length ? (
        <>
          <p className="text-sm text-slate-600">
            Every project is fully funded right now. Check back soon, or open a project to follow
            its progress.
          </p>
          <div className="mt-5 flex justify-end">
            <Button tone="ghost" onClick={onClose}>
              Close
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="space-y-4">
            <div>
              <label htmlFor="dn-project" className="mb-1 block text-sm font-medium">
                Project you are funding
              </label>
              <select
                id="dn-project"
                value={pid}
                onChange={(e) => setPid(e.target.value)}
                className={inputCls}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({fmt(p.total - p.raised)} still needed)
                  </option>
                ))}
              </select>
              {proj && (
                <>
                  <div className="mt-2">
                    <ProgressBar
                      parts={[{ pct: (proj.raised / proj.total) * 100, cls: 'bg-indigo-400' }]}
                      ht="h-2"
                    />
                  </div>
                  <div className="mt-1 text-xs text-slate-500 tnum">
                    {fmt(proj.raised)} raised of {fmt(proj.total)} · requested by {proj.owner}
                  </div>
                </>
              )}
            </div>

            <div>
              <label htmlFor="dn-amount" className="mb-1 block text-sm font-medium">
                Donation amount (USD)
              </label>
              <input
                id="dn-amount"
                type="number"
                min={1}
                max={remaining}
                inputMode="numeric"
                value={amt}
                onChange={(e) => setAmt(e.target.value)}
                placeholder="500"
                className={`${inputCls} tnum`}
              />
              <div className="mt-2 flex flex-wrap gap-2">
                {chips.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setAmt(String(v))}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 tnum"
                  >
                    {fmt(v)}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAmt(String(remaining))}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  Fund the rest ({fmt(remaining)})
                </button>
              </div>
              {a > remaining && (
                <div className="mt-2 text-xs font-medium text-red-600">
                  That is more than the {fmt(remaining)} this project still needs.
                </div>
              )}
            </div>
          </div>

          <p className="mt-5 text-xs text-slate-500">
            Payment is simulated in this prototype. No real money moves. Your donation is locked in
            escrow and released only as milestones are verified.
          </p>
          <div className="mt-3 flex justify-end gap-2">
            <Button tone="ghost" onClick={onClose}>
              Cancel
            </Button>
            <button
              type="submit"
              disabled={!ok || busy}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Icon n="heart" size={16} />
              Donate and lock in escrow
            </button>
          </div>
        </>
      )}
    </ModalShell>
  );
}

export function AskHelpModal({
  onClose,
  onCreate,
  busy,
}: {
  onClose: () => void;
  onCreate: (payload: {
    title: string;
    total: number;
    pct: number[];
    labels: string[];
    rule: UnusedRuleKey;
  }) => void;
  busy: boolean;
}) {
  const [title, setTitle] = useState('');
  const [budget, setBudget] = useState('');
  const [p, setP] = useState(['40', '40', '20']);
  const [names, setNames] = useState(['', '', '']);
  const [rule, setRule] = useState<UnusedRuleKey>('return');

  const total = p.reduce((a, b) => a + (Number(b) || 0), 0);
  const b = Number(budget) || 0;
  const ok = Boolean(title.trim() && b > 0 && total === 100);

  return (
    <ModalShell
      title="Ask for help"
      onClose={onClose}
      onSubmit={() =>
        ok &&
        onCreate({
          title: title.trim(),
          total: b,
          pct: p.map(Number),
          labels: names.map((n, i) => n.trim() || DEFAULT_STAGE_NAMES[i]),
          rule,
        })
      }
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="ask-title" className="mb-1 block text-sm font-medium">
            What do you need help with?
          </label>
          <input
            id="ask-title"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Clean water for our village"
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="ask-budget" className="mb-1 block text-sm font-medium">
            Amount needed (USD)
          </label>
          <input
            id="ask-budget"
            type="number"
            min={1}
            inputMode="numeric"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="30000"
            className={`${inputCls} tnum`}
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm font-medium">
              How the money will be used, in 3 milestones
            </span>
            <Badge tone={total === 100 ? 'emerald' : 'red'}>{total}% of 100%</Badge>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {p.map((v, i) => (
              <div key={i} className="space-y-1.5">
                <label htmlFor={`ask-n${i}`} className="block text-xs text-slate-500">
                  Stage {i + 1} name
                </label>
                <input
                  id={`ask-n${i}`}
                  value={names[i]}
                  onChange={(e) =>
                    setNames(names.map((x, k) => (k === i ? e.target.value : x)))
                  }
                  placeholder={DEFAULT_STAGE_NAMES[i]}
                  className={inputCls}
                />
                <label htmlFor={`ask-p${i}`} className="sr-only">
                  Stage {i + 1} percent
                </label>
                <div className="relative">
                  <input
                    id={`ask-p${i}`}
                    type="number"
                    min={0}
                    max={100}
                    value={v}
                    onChange={(e) => setP(p.map((x, k) => (k === i ? e.target.value : x)))}
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-3 pr-7 text-sm tnum"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    %
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 tnum">
                  {fmt(Math.round((b * (Number(v) || 0)) / 100))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1 text-sm font-medium">If funds go unused</div>
          <div className="grid gap-2">
            {(Object.entries(RULES) as Array<[UnusedRuleKey, (typeof RULES)[UnusedRuleKey]]>).map(
              ([k, r]) => (
                <label
                  key={k}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                    rule === k
                      ? 'border-indigo-400 bg-indigo-50 text-indigo-800'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="ask-rule"
                    className="accent-indigo-600"
                    checked={rule === k}
                    onChange={() => setRule(k)}
                  />
                  {r.label}
                </label>
              )
            )}
          </div>
        </div>
      </div>

      <p className="mt-5 text-xs text-slate-500">
        Donors will see this request. Money is released to you only after two verifiers approve each
        milestone.
      </p>
      <div className="mt-3 flex justify-end gap-2">
        <Button tone="ghost" onClick={onClose}>
          Cancel
        </Button>
        <button
          type="submit"
          disabled={!ok || busy}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon n="plus" size={16} />
          Post my request
        </button>
      </div>
    </ModalShell>
  );
}
