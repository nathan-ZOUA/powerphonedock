import { MILESTONES, TOTAL_WEEKS } from '../data/project';
import { formatDate, weekEndDate } from '../lib/dates';

const WEEKS = Array.from({ length: TOTAL_WEEKS }, (_, i) => i + 1);
const pctOfWeeks = (w) => `${(w / TOTAL_WEEKS) * 100}%`;

/** Repères verticaux J1–J5 (fin de semaine du jalon). */
function MilestoneLines({ className = '' }) {
  return MILESTONES.map((m) => (
    <span
      key={m.id}
      className={`pointer-events-none absolute top-0 bottom-0 border-l-2 border-dashed border-rose-400/70 ${className}`}
      style={{ left: pctOfWeeks(m.week) }}
      aria-hidden="true"
    />
  ));
}

/** En-tête de la frise : jalons J1–J5 puis semaines S1–S13. */
export function TimelineHeader({ week }) {
  return (
    <div className="select-none" aria-hidden="true">
      <div className="relative h-5">
        {MILESTONES.map((m) => (
          <span
            key={m.id}
            title={`${m.id} - ${m.label} (${formatDate(weekEndDate(m.week))})`}
            className="absolute top-0 -translate-x-full rounded-sm bg-rose-500 px-1 text-[10px] font-bold leading-4 text-white"
            style={{ left: pctOfWeeks(m.week) }}
          >
            {m.id}
          </span>
        ))}
      </div>
      <div className="relative grid grid-cols-13 text-center text-[10px] font-medium text-slate-500 dark:text-slate-400"
        style={{ gridTemplateColumns: `repeat(${TOTAL_WEEKS}, minmax(0, 1fr))` }}>
        {WEEKS.map((w) => (
          <span
            key={w}
            className={`rounded-sm py-0.5 ${w === week ? 'bg-brand-600 font-bold text-white' : ''}`}
          >
            S{w}
          </span>
        ))}
        <MilestoneLines className="!border-rose-400/40" />
      </div>
    </div>
  );
}

/** Barre de tâche sur la frise S1–S13 avec remplissage = avancement. */
export default function Timeline({ start, end, pct, week, done }) {
  const left = ((start - 1) / TOTAL_WEEKS) * 100;
  const width = ((end - start + 1) / TOTAL_WEEKS) * 100;
  return (
    <div
      className="relative h-6 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800"
      role="img"
      aria-label={`Semaines S${start} à S${end}, avancement ${Math.round(pct)} %`}
    >
      <div
        className="absolute inset-0 grid"
        style={{ gridTemplateColumns: `repeat(${TOTAL_WEEKS}, minmax(0, 1fr))` }}
        aria-hidden="true"
      >
        {WEEKS.map((w) => (
          <span
            key={w}
            className={`border-l border-slate-200/80 first:border-l-0 dark:border-slate-700/70 ${
              w === week ? 'bg-brand-500/15' : ''
            }`}
          />
        ))}
      </div>
      <div
        className="absolute top-1 bottom-1 overflow-hidden rounded-md bg-brand-200 dark:bg-brand-500/30"
        style={{ left: `${left}%`, width: `${width}%` }}
      >
        <div
          className={`h-full transition-all duration-300 ${done ? 'bg-emerald-500' : 'bg-brand-600'}`}
          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
        />
      </div>
      <MilestoneLines />
    </div>
  );
}
