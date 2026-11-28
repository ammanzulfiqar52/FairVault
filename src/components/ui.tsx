import type { ButtonHTMLAttributes, ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Box,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Hash,
  Heart,
  Link,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  Upload,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { TONES } from '@/src/lib/constants';
import { short } from '@/src/lib/format';
import type { IconName, Tone } from '@/src/types/fairvault';

const ICON_MAP = {
  shieldCheck: ShieldCheck,
  shieldAlert: ShieldAlert,
  plus: Plus,
  lock: Lock,
  unlock: Unlock,
  check: Check,
  circleCheck: CheckCircle2,
  alert: AlertTriangle,
  flag: Flag,
  upload: Upload,
  hash: Hash,
  wallet: Wallet,
  award: Award,
  x: X,
  rotate: RotateCcw,
  link: Link,
  heart: Heart,
  user: User,
  clock: Clock,
  arrowRight: ArrowRight,
  box: Box,
  server: Server,
  logout: LogOut,
} as const;

export function Icon({
  n,
  size = 18,
  cls = '',
  sw = 2,
}: {
  n: IconName;
  size?: number;
  cls?: string;
  sw?: number;
}) {
  const Component = ICON_MAP[n];
  return <Component size={size} strokeWidth={sw} className={`shrink-0 ${cls}`} aria-hidden="true" />;
}

export function Badge({
  tone,
  icon,
  children,
  cls = '',
}: {
  tone: Tone;
  icon?: IconName;
  children: ReactNode;
  cls?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${TONES[tone]} ${cls}`}
    >
      {icon && <Icon n={icon} size={13} />}
      {children}
    </span>
  );
}

export function HashChip({
  hash,
  tone = 'slate',
  icon = 'hash',
}: {
  hash: string;
  tone?: Tone;
  icon?: IconName;
}) {
  return (
    <span
      title={hash}
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[11px] ring-1 ring-inset ${TONES[tone]}`}
    >
      <Icon n={icon} size={11} />
      {short(hash)}
    </span>
  );
}

export function ProgressBar({
  parts,
  ht = 'h-2.5',
}: {
  parts: Array<{ pct: number; cls: string }>;
  ht?: string;
}) {
  return (
    <div className={`flex w-full overflow-hidden rounded-full bg-slate-100 ${ht}`}>
      {parts.map((p, i) => (
        <div
          key={i}
          className={`${p.cls} transition-all duration-500`}
          style={{ width: `${p.pct}%` }}
        />
      ))}
    </div>
  );
}

export function Button({
  tone = 'primary',
  icon,
  children,
  ...rest
}: {
  tone?: 'primary' | 'emerald' | 'danger' | 'ghost';
  icon?: IconName;
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'>) {
  const cls = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700',
    emerald: 'bg-emerald-500 text-white hover:bg-emerald-600',
    danger: 'border border-red-200 bg-white text-red-600 hover:bg-red-50',
    ghost: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
  }[tone];

  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${cls}`}
    >
      {icon && <Icon n={icon} size={16} />}
      {children}
    </button>
  );
}

export function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className={`font-display text-2xl font-semibold tnum ${color}`}>{value}</div>
    </div>
  );
}
