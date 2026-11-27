import { CheckCircle2, MessageSquareWarning } from 'lucide-react';
import MemberWorkspace from '../components/MemberWorkspace';
import { SeverityBadge } from '../components/Badges';
import { TASKS_BY_KEY } from '../data/tasks';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { formatDate } from '../lib/dates';

/** Interface Membre : uniquement « Mon diagramme de Gantt ». */
export default function MemberView() {
  const { user } = useAuth();
  const { issues } = useData();
  const mine = issues.filter((i) => i.memberId === user.id);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Mon diagramme de Gantt</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Bonjour {user.name}, mettez à jour votre avancement avec les curseurs.
        </p>
      </div>

      <MemberWorkspace memberId={user.id} canReport showReminder defaultWeek="current" />

      {mine.length > 0 && (
        <section className="card p-4" aria-label="Mes signalements">
          <h2 className="section-title mb-3">Mes signalements</h2>
          <ul className="space-y-2">
            {mine.map((i) => (
              <li key={i.id} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-800">
                {i.status === 'resolved' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                ) : (
                  <MessageSquareWarning className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    Tâche {TASKS_BY_KEY[i.taskKey]?.id} <SeverityBadge severity={i.severity} />
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      {formatDate(i.createdAt)} · {i.status === 'resolved' ? 'Résolu' : 'En attente'}
                    </span>
                  </p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">{i.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
