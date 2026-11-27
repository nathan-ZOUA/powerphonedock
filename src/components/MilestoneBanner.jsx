import { Flag } from 'lucide-react';
import { MILESTONES } from '../data/project';
import { diffDays, formatDate, weekEndDate } from '../lib/dates';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

/** Bandeau des jalons J1–J5 avec compte à rebours + simulateur de semaine (chef). */
export default function MilestoneBanner() {
  const { isChef } = useAuth();
  const { time, simWeek, setSimWeek } = useData();

  const items = MILESTONES.map((m) => {
    const date = weekEndDate(m.week);
    return { ...m, date, left: diffDays(date, time.date) };
  });
  const next = items.find((m) => m.left >= 0);

  return (
    <div className="border-b border-slate-200 bg-white/70 dark:border-slate-800 dark:bg-slate-900/60">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Flag className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
            {next
              ? `Prochain jalon : ${next.id} — ${next.left === 0 ? "aujourd'hui" : `dans ${next.left} jour${next.left > 1 ? 's' : ''}`}`
              : 'Tous les jalons sont atteints'}
            {time.simulated && (
              <span className="badge ml-1 bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                Simulation S{simWeek}
              </span>
            )}
          </p>
          {isChef && (
            <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              Simuler semaine
              <select
                className="input !w-auto !rounded-lg !py-1 !pl-2 !pr-7 !text-xs"
                value={simWeek ?? ''}
                onChange={(e) => setSimWeek(e.target.value)}
                aria-label="Simuler semaine (S1 à S13)"
              >
                <option value="">Temps réel</option>
                {Array.from({ length: 13 }, (_, i) => i + 1).map((w) => (
                  <option key={w} value={w}>S{w}</option>
                ))}
              </select>
            </label>
          )}
        </div>

        <ul className="thin-scroll -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0">
          {items.map((m) => {
            const reached = m.left < 0;
            const isNext = next?.id === m.id;
            return (
              <li
                key={m.id}
                className={`min-w-[10.5rem] shrink-0 snap-start rounded-xl border p-2.5 sm:min-w-0 ${
                  isNext
                    ? 'border-brand-500 bg-brand-50 dark:border-brand-400 dark:bg-brand-500/10'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                } ${reached ? 'opacity-60' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-rose-500 px-1.5 text-xs font-bold text-white">{m.id}</span>
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      reached ? 'text-emerald-600 dark:text-emerald-400' : isNext ? 'text-brand-700 dark:text-brand-300' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {reached ? 'Atteint' : m.left === 0 ? "Aujourd'hui" : `J-${m.left}`}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs font-medium" title={m.label}>{m.label}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Fin S{m.week} · {formatDate(m.date)}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
