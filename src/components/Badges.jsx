import { HEALTH, SEVERITY, STATUS } from '../lib/calc';

const STATUS_STYLE = {
  todo: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  progress: 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300',
  to_validate: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  validated: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  correction: 'bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300',
};

const HEALTH_STYLE = {
  ok: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  moderate: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  blocked: 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300',
};

const DOT = { ok: 'bg-emerald-500', moderate: 'bg-amber-500', blocked: 'bg-rose-500' };

export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_STYLE[status]}`}>{STATUS[status].label}</span>;
}

export function HealthBadge({ level }) {
  return (
    <span className={`badge ${HEALTH_STYLE[level]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[level]}`} aria-hidden="true" />
      {HEALTH[level].label}
    </span>
  );
}

export function SeverityBadge({ severity }) {
  const cls =
    severity === 'bloquant'
      ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300'
      : 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300';
  return <span className={`badge ${cls}`}>{SEVERITY[severity]?.label ?? severity}</span>;
}

export function PartChip({ part }) {
  return (
    <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">P{part}</span>
  );
}

export function CodeChip({ id }) {
  return (
    <span className="inline-flex min-w-[2.5rem] justify-center rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-200">
      {id}
    </span>
  );
}

export function Avatar({ name, size = 'md' }) {
  const dim = size === 'sm' ? 'h-7 w-7 text-xs' : 'h-9 w-9 text-sm';
  return (
    <span
      className={`inline-flex ${dim} shrink-0 items-center justify-center rounded-full bg-brand-600 font-semibold text-white`}
      aria-hidden="true"
    >
      {name?.charAt(0).toUpperCase()}
    </span>
  );
}
