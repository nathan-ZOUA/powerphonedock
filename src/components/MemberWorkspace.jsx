import { useMemo, useState } from 'react';
import { BadgeCheck, BellRing, Gauge, Target, TrendingDown } from 'lucide-react';
import KpiCard from './KpiCard';
import MemberGantt from './MemberGantt';
import ProgressChart from './ProgressChart';
import BurndownChart from './BurndownChart';
import ReminderDrawer from './ReminderDrawer';
import { assignmentStatus, memberHealth, tasksOf } from '../lib/calc';
import { useData } from '../context/DataContext';

/** Les 4 métriques d'un membre : réel, attendu, écart, livrables validés. */
export function MemberMetrics({ memberId }) {
  const { data, time } = useData();
  const h = memberHealth(data, memberId, time.position);
  const tasks = tasksOf(memberId);
  const validated = tasks.filter((t) => assignmentStatus(data, memberId, t) === 'validated').length;
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <KpiCard icon={Gauge} label="Avancement réel" value={`${h.actual} %`} />
      <KpiCard icon={Target} label="Attendu (S courante)" value={`${h.expected} %`} />
      <KpiCard
        icon={TrendingDown}
        label="Écart"
        value={`${h.gap} pts`}
        tone={h.level === 'ok' ? 'success' : h.level === 'moderate' ? 'warn' : 'danger'}
      />
      <KpiCard icon={BadgeCheck} label="Livrables validés" value={`${validated}/${tasks.length}`} tone="success" />
    </div>
  );
}

/**
 * Espace de travail d'un membre : métriques, rappel, burndown, double courbe et Gantt.
 * Utilisé pour « Mon Gantt » (membre), « Mon Espace » (Naj) et la supervision (lecture seule).
 */
export default function MemberWorkspace({ memberId, readOnly = false, canReport = false, showReminder = false, extra, defaultWeek = 'all' }) {
  const { time } = useData();
  const [reminder, setReminder] = useState(false);
  const ids = useMemo(() => [memberId], [memberId]);

  return (
    <div className="space-y-5">
      <MemberMetrics memberId={memberId} />

      {showReminder && (
        <div className="flex justify-end">
          <button type="button" className="btn btn-secondary" onClick={() => setReminder(true)}>
            <BellRing className="h-4 w-4" aria-hidden="true" /> Rappel de la semaine S{time.week}
          </button>
          <ReminderDrawer open={reminder} onClose={() => setReminder(false)} memberId={memberId} />
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        <BurndownChart memberIds={ids} title="Diagramme de Burndown" />
        <ProgressChart memberId={memberId} />
      </div>
      <MemberGantt memberId={memberId} readOnly={readOnly} canReport={canReport} extra={extra} defaultWeek={defaultWeek} />
    </div>
  );
}
