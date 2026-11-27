import { CalendarClock, CheckCircle2, Hourglass } from 'lucide-react';
import { CodeChip } from './Badges';
import Modal from './Modal';
import { TASKS_BY_MEMBER } from '../data/tasks';
import { getPct, isOverdue } from '../lib/calc';
import { formatDateShort, weekEndDate, weekStartDate } from '../lib/dates';
import { useData } from '../context/DataContext';

function TaskLine({ task, pct }) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
      <CodeChip id={task.id} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{task.title}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {task.start === task.end ? `S${task.start}` : `S${task.start}–S${task.end}`} · échéance{' '}
          {formatDateShort(weekEndDate(task.end))}
        </p>
      </div>
      <span className="text-sm font-semibold tabular-nums">{pct} %</span>
    </li>
  );
}

/** Contenu du rappel : tâches actives cette semaine (start ≤ S ≤ end) + tâches en retard. */
export function ReminderContent({ memberId }) {
  const { data, time } = useData();
  const tasks = TASKS_BY_MEMBER[memberId] ?? [];
  const active = tasks.filter(
    (t) => t.start <= time.week && time.week <= t.end && getPct(data, memberId, t.key) < 100,
  );
  const overdue = tasks.filter((t) => isOverdue(data, memberId, t, time.week));

  return (
    <div className="space-y-6">
      <p className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
        <CalendarClock className="h-4 w-4" aria-hidden="true" />
        Semaine S{time.week} · du {formatDateShort(weekStartDate(time.week))} au {formatDateShort(weekEndDate(time.week))}
      </p>

      <div>
        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <Hourglass className="h-4 w-4 text-brand-600" aria-hidden="true" />
          Tâches actives cette semaine ({active.length})
        </h3>
        {active.length ? (
          <ul className="space-y-2">
            {active.map((t) => <TaskLine key={t.key} task={t} pct={getPct(data, memberId, t.key)} />)}
          </ul>
        ) : (
          <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Aucune tâche active à traiter.
          </p>
        )}
      </div>

      <div>
        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-rose-700 dark:text-rose-300">
          <CalendarClock className="h-4 w-4" aria-hidden="true" />
          Tâches en retard ({overdue.length})
        </h3>
        {overdue.length ? (
          <ul className="space-y-2">
            {overdue.map((t) => <TaskLine key={t.key} task={t} pct={getPct(data, memberId, t.key)} />)}
          </ul>
        ) : (
          <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
            Aucune tâche en retard.
          </p>
        )}
      </div>
    </div>
  );
}

/** Panneau latéral de rappel de la semaine courante. */
export default function ReminderDrawer({ open, onClose, memberId }) {
  const { time } = useData();
  return (
    <Modal open={open} onClose={onClose} variant="drawer" title="Rappel de la semaine" subtitle={`Semaine S${time.week}`}>
      <ReminderContent memberId={memberId} />
    </Modal>
  );
}
