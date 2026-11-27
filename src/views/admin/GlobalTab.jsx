import { useMemo, useState } from 'react';
import { Check, ClipboardCheck, FileText, Gauge, MessageSquareWarning, RotateCcw, Search, ShieldAlert, BadgeCheck } from 'lucide-react';
import KpiCard from '../../components/KpiCard';
import Timeline, { TimelineHeader } from '../../components/Timeline';
import TaskDetailModal from '../../components/TaskDetailModal';
import { CorrectionModal } from '../../components/Validation';
import { CodeChip, PartChip, StatusBadge } from '../../components/Badges';
import { PARTS } from '../../data/project';
import { TASKS } from '../../data/tasks';
import { memberName } from '../../data/members';
import { assignmentStatus, getPct, globalStats, taskProgress, taskStatus } from '../../lib/calc';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';

const GRID = 'lg:grid-cols-[3.25rem_minmax(0,1.5fr)_minmax(0,1.4fr)_8rem_auto]';

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function Row({ task, week, onDetail, onCorrect }) {
  const { data, validateTask } = useData();
  const toast = useToast();
  const pct = Math.round(taskProgress(data, task));
  const status = taskStatus(data, task);
  const pending = task.assignees.filter((id) => assignmentStatus(data, id, task) === 'to_validate');

  const validateAll = async () => {
    const results = await Promise.all(pending.map((id) => validateTask(id, task.key)));
    if (results.every(Boolean)) toast.success(`Livrable ${task.id} validé.`);
  };

  return (
    <li className={`grid gap-3 border-t border-slate-200 px-4 py-3.5 first:border-t-0 dark:border-slate-800 lg:items-center ${GRID}`}>
      <div className="flex items-center gap-2 lg:block">
        <CodeChip id={task.id} />
        <span className="lg:hidden"><PartChip part={task.part} /></span>
      </div>

      <div className="min-w-0">
        <p className="text-sm font-semibold leading-snug">{task.title}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {task.assignees.map((id) => {
            const s = assignmentStatus(data, id, task);
            return (
              <span
                key={id}
                className={`badge !px-2 text-[11px] ${
                  s === 'validated'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : s === 'to_validate'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                      : s === 'correction'
                        ? 'bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
                title={`${memberName(id)} : ${getPct(data, id, task.key)} %`}
              >
                {memberName(id)} {getPct(data, id, task.key)}%
              </span>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-1 text-[11px] font-medium text-slate-500 lg:hidden dark:text-slate-400">
          {task.start === task.end ? `S${task.start}` : `S${task.start}–S${task.end}`}
        </p>
        <Timeline start={task.start} end={task.end} pct={pct} week={week} done={pct >= 100} />
      </div>

      <div className="flex items-center justify-between gap-2 lg:flex-col lg:items-start">
        <span className="text-sm font-semibold tabular-nums">{pct} %</span>
        <StatusBadge status={status} />
      </div>

      <div className="flex flex-wrap items-center gap-2 lg:justify-end">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onDetail(task)}>
          <FileText className="h-3.5 w-3.5" aria-hidden="true" /> Détailler
        </button>
        {pending.length > 0 && (
          <>
            <button type="button" className="btn btn-success btn-sm" onClick={validateAll}>
              <Check className="h-3.5 w-3.5" aria-hidden="true" /> Valider
            </button>
            <button type="button" className="btn btn-warn btn-sm" onClick={() => onCorrect(task, pending)}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Corriger
            </button>
          </>
        )}
      </div>
    </li>
  );
}

/** Onglet 1 : Gantt global (lecture seule) + KPI, recherche, filtre par partie, validation. */
export default function GlobalTab() {
  const { data, time } = useData();
  const [query, setQuery] = useState('');
  const [part, setPart] = useState('all');
  const [detail, setDetail] = useState(null);
  const [correction, setCorrection] = useState(null);
  const stats = globalStats(data);

  const rows = useMemo(() => {
    const q = norm(query.trim());
    return TASKS.filter((t) => {
      if (part !== 'all' && t.part !== Number(part)) return false;
      if (!q) return true;
      const hay = norm(`${t.id} ${t.title} ${t.assignees.map(memberName).join(' ')}`);
      return hay.includes(q);
    });
  }, [query, part]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard icon={Gauge} label="Avancement global" value={`${stats.progress} %`} />
        <KpiCard icon={ClipboardCheck} label="Tâches à valider" value={stats.toValidate} tone={stats.toValidate ? 'warn' : 'default'} />
        <KpiCard icon={ShieldAlert} label="Signalements ouverts" value={stats.openIssues} tone={stats.openIssues ? 'danger' : 'default'} />
        <KpiCard icon={BadgeCheck} label="Livrables validés" value={`${stats.validated}/${stats.total}`} tone="success" />
      </div>

      <div className="card flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            className="input !pl-10"
            placeholder="Rechercher par code, titre ou membre"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Rechercher une tâche"
          />
        </div>
        <select className="input sm:!w-72" value={part} onChange={(e) => setPart(e.target.value)} aria-label="Filtrer par partie">
          <option value="all">Toutes les parties</option>
          {Object.entries(PARTS).map(([n, label]) => (
            <option key={n} value={n}>P{n} — {label}</option>
          ))}
        </select>
      </div>

      <section className="card overflow-hidden" aria-label="Gantt global">
        <div className={`hidden gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 lg:grid dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 ${GRID}`}>
          <span>Code</span>
          <span>Tâche / assignés</span>
          <TimelineHeader week={time.week} />
          <span>Avancement</span>
          <span className="text-right">Actions</span>
        </div>
        {rows.length ? (
          <ul>
            {rows.map((t) => (
              <Row key={t.key} task={t} week={time.week} onDetail={setDetail} onCorrect={(task, ids) => setCorrection({ task, ids })} />
            ))}
          </ul>
        ) : (
          <p className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
            <MessageSquareWarning className="h-4 w-4" aria-hidden="true" /> Aucune tâche ne correspond à votre recherche.
          </p>
        )}
        <p className="border-t border-slate-200 px-4 py-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          {rows.length} tâche{rows.length > 1 ? 's' : ''} affichée{rows.length > 1 ? 's' : ''} sur {TASKS.length}
        </p>
      </section>

      {detail && <TaskDetailModal task={detail} onClose={() => setDetail(null)} />}
      {correction && <CorrectionModal task={correction.task} memberIds={correction.ids} onClose={() => setCorrection(null)} />}
    </div>
  );
}
