import { useState } from 'react';
import { CheckCircle2, Eye } from 'lucide-react';
import MemberWorkspace from '../../components/MemberWorkspace';
import { HealthBadge, SeverityBadge, CodeChip } from '../../components/Badges';
import { ValidationActions } from '../../components/Validation';
import { HEALTH, memberHealth } from '../../lib/calc';
import { MEMBERS, ROLE_LABEL, memberName } from '../../data/members';
import { TASKS_BY_KEY } from '../../data/tasks';
import { formatDate } from '../../lib/dates';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';

/** Onglet 2 : supervision des 11 membres, en lecture seule (sliders verrouillés). */
export default function SupervisionTab() {
  const { data, time, resolveIssue } = useData();
  const toast = useToast();
  const [memberId, setMemberId] = useState(MEMBERS[1].id);
  const health = memberHealth(data, memberId, time.position);
  const open = health.open;

  return (
    <div className="space-y-5">
      <div className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="sm:w-80">
          <label htmlFor="supervision-member" className="label">Membre supervisé</label>
          <select
            id="supervision-member"
            className="input"
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
          >
            {MEMBERS.map((m) => {
              const h = memberHealth(data, m.id, time.position);
              return (
                <option key={m.id} value={m.id}>
                  {m.name} — {HEALTH[h.level].label}
                </option>
              );
            })}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <HealthBadge level={health.level} />
          <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {ROLE_LABEL[MEMBERS.find((m) => m.id === memberId).role]}
          </span>
          <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Eye className="h-3 w-3" aria-hidden="true" /> Lecture seule
          </span>
        </div>
      </div>

      {open.length > 0 && (
        <section className="card border-rose-200 p-4 dark:border-rose-500/30" aria-label="Problèmes ouverts">
          <h2 className="section-title mb-3">Problèmes ouverts ({open.length})</h2>
          <ul className="space-y-2">
            {open.map((i) => (
              <li key={i.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 text-sm">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    <CodeChip id={TASKS_BY_KEY[i.taskKey]?.id ?? '?'} />
                    <SeverityBadge severity={i.severity} />
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">{formatDate(i.createdAt)}</span>
                  </p>
                  <p className="mt-1.5 text-slate-600 dark:text-slate-300">{i.description}</p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm shrink-0"
                  onClick={async () => (await resolveIssue(i.id)) && toast.success('Problème marqué comme résolu.')}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Marquer comme résolu
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* `key` : réinitialise l'état interne (modales, rappel) au changement de membre */}
      <MemberWorkspace
        key={memberId}
        memberId={memberId}
        readOnly
        extra={(task, status) => <ValidationActions task={task} memberId={memberId} status={status} />}
      />
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Gantt de {memberName(memberId)} en lecture seule : seul le membre peut déplacer ses curseurs.
      </p>
    </div>
  );
}
