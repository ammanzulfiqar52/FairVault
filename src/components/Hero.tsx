import { Button } from '@/src/components/ui';
import { ROLE_TILE } from '@/src/lib/constants';
import type { User, UserRole } from '@/src/types/fairvault';

const STEPS = [
  {
    t: 'Someone asks for help',
    d: 'A person or group posts what they need and how the money will be used in 3 milestones.',
  },
  {
    t: 'Donors fund it',
    d: 'Donations go into escrow, a locked pot. Nobody can spend it yet.',
  },
  {
    t: 'The recipient shows proof',
    d: 'For each milestone they submit a deliverable. It is fingerprinted, so it cannot be swapped later.',
  },
  {
    t: 'Two verifiers sign off',
    d: 'Only when both sign is that payment released. Any doubt freezes the money.',
  },
];

export function Hero({
  user,
  onSignIn,
  onDonate,
  onAsk,
}: {
  user: User | null;
  onSignIn: (role: UserRole) => void;
  onDonate: () => void;
  onAsk: () => void;
}) {
  return (
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
          For donors who want proof
        </div>
        <h1
          className="mt-1 font-display text-3xl font-bold leading-tight sm:text-4xl"
          style={{ textWrap: 'balance' }}
        >
          See exactly where your donation goes.
        </h1>
        <p className="mt-2 text-slate-600">
          FairVault holds donated money in escrow and releases it in stages, only after independent
          verifiers confirm the work was done. Every step is recorded on a blockchain, so nothing
          can be quietly changed.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {!user && (
            <>
              <Button icon="heart" onClick={() => onSignIn('Donor')}>
                Sign in to donate
              </Button>
              <Button tone="ghost" icon="user" onClick={() => onSignIn('Recipient')}>
                Sign in to ask for help
              </Button>
            </>
          )}
          {user && user.role === 'Donor' && (
            <Button icon="heart" onClick={onDonate}>
              Donate to a project
            </Button>
          )}
          {user && user.role === 'Recipient' && (
            <Button icon="plus" onClick={onAsk}>
              Ask for help
            </Button>
          )}
          {user && user.role === 'Verifier' && (
            <span className="self-center text-sm text-slate-600">
              Open a case below and sign to verify its proof.
            </span>
          )}
        </div>
      </div>

      <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <li key={i} className="flex gap-3 rounded-xl bg-slate-50 p-3.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
              {i + 1}
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold">{s.t}</div>
              <div className="mt-0.5 text-sm text-slate-600">{s.d}</div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-4 space-y-1 text-sm text-slate-600">
        <p>
          <b className="text-slate-800">How to use this page:</b> sign in as a <b>Donor</b> to fund
          a project and follow your money, as <b>Needs help</b> to post a request, or as a{' '}
          <b>Verifier</b> to check proof and release payments. Sample accounts are on the sign-in
          screen. If a verifier flags a problem, the case freezes, and unused money follows the rule
          chosen in the request.
        </p>
        <p>
          {user ? (
            <>
              You are signed in as <b className="text-indigo-700">{user.name}</b> (
              {ROLE_TILE[user.role].t}).
            </>
          ) : (
            'You are browsing as a guest. You can look around, but you need to sign in to take part.'
          )}{' '}
          <span className="text-slate-400">The cases shown are sample data.</span>
        </p>
      </div>
    </section>
  );
}
