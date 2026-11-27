import { useMemo, useState } from 'react';
import {
  AlertTriangle, CalendarDays, ChevronDown, ChevronsDownUp, ChevronsUpDown, FileText, ListChecks,
  MessageSquareWarning, Users,
} from 'lucide-react';
import Timeline, { TimelineHeader } from './Timeline';
import ProgressSlider from './ProgressSlider';
import { CodeChip, PartChip, StatusBadge } from './Badges';
import TaskDetailModal from './TaskDetailModal';
import ReportIssueModal from './ReportIssueModal';
import { memberName } from '../data/members';
import { TOTAL_WEEKS } from '../data/project';
import { coversWeek, weekRange } from '../data/tasks';
import { assignmentStatus, getPct, getValidation, subtaskMap, tasksOf } from '../lib/calc';
import { formatDateShort, weekEndDate, weekStartDate } from '../lib/dates';
import { useData } from '../context/DataContext';

const WEEKS = Array.from({ length: TOTAL_WEEKS }, (_, i) => i + 1);

/** Sélecteur de semaine : « Toutes » ou S1…S13, avec le nombre de tâches prévues. */
function WeekFilter({ value, onChange, tasks, currentWeek }) {
  const count = (w) => tasks.filter((t) => coversWeek(t, w)).length;
  const chip = (active, empty) =>
    `relative flex shrink-0 flex-col items-center rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
      active
        ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
        : empty
          ? 'border-slate-200 bg-white text-slate-400 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600'
          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
    }`;

  return (
    <div className="thin-scroll -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1" role="group" aria-label="Filtrer mes tâches par semaine">
      <button type="button" className={chip(value === 'all', false)} aria-pressed={value === 'all'} onClick={() => onChange('all')}>
        <span>Toutes</span>
        <span className={`text-[10px] font-medium ${value === 'all' ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>
          {tasks.length} tâche{tasks.length > 1 ? 's' : ''}
        </span>
      </button>
      {WEEKS.map((w) => {
        const n = count(w);
        const active = value === w;
        return (
          <button
            key={w}
            type="button"
            className={chip(active, n === 0)}
            aria-pressed={active}
            onClick={() => onChange(w)}
            title={`Semaine S${w} : du ${formatDateShort(weekStartDate(w))} au ${formatDateShort(weekEndDate(w))}`}
          >
            {w === currentWeek && (
              <span className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${active ? 'bg-white' : 'bg-brand-500'}`} aria-label="semaine courante" />
            )}
            <span>S{w}</span>
            <span className={`text-[10px] font-medium ${active ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>{n}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Liste des sous-tâches d'une tâche (cochables si l'espace est modifiable). */
function SubtaskList({ task, memberId, readOnly, filterWeek, currentWeek }) {
  const { data, toggleSubtask } = useData();
  const map = subtaskMap(data, memberId, task.key);
  const shown = filterWeek === 'all' ? task.subtasks : task.subtasks.filter((s) => coversWeek(s, filterWeek));
  const hidden = task.subtasks.length - shown.length;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/30">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
        Sous-tâches {filterWeek === 'all' ? '' : `de la semaine S${filterWeek}`}
      </p>
      {shown.length ? (
        <ul className="space-y-1.5">
          {shown.map((s) => {
            const done = Boolean(map[s.idx]);
            const late = !done && s.end < currentWeek;
            return (
              <li key={s.idx}>
                <label
                  className={`flex items-start gap-3 rounded-lg p-2 text-sm ${
                    readOnly ? 'cursor-default' : 'cursor-pointer hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-brand-600 focus:ring-brand-500 disabled:opacity-60"
                    checked={done}
                    disabled={readOnly}
                    onChange={(e) => toggleSubtask(memberId, task, s.idx, e.target.checked)}
                  />
                  <span className="min-w-0 flex-1">
                    <span className={done ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-700 dark:text-slate-200'}>
                      {s.label}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="badge !px-2 bg-white text-[11px] text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
                        <CalendarDays className="h-3 w-3" aria-hidden="true" /> {weekRange(s)}
                      </span>
                      {done && (
                        <span className="badge !px-2 bg-emerald-100 text-[11px] text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">Faite</span>
                      )}
                      {late && (
                        <span className="badge !px-2 bg-rose-100 text-[11px] text-rose-800 dark:bg-rose-500/15 dark:text-rose-300">En retard</span>
                      )}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="p-2 text-sm text-slate-500">Aucune sous-tâche prévue cette semaine.</p>
      )}
      {hidden > 0 && (
        <p className="mt-2 px-2 text-xs text-slate-500 dark:text-slate-400">
          + {hidden} sous-tâche{hidden > 1 ? 's' : ''} prévue{hidden > 1 ? 's' : ''} d'autres semaines.
        </p>
      )}
      {!readOnly && (
        <p className="mt-2 px-2 text-[11px] text-slate-400">
          Cocher une sous-tâche met à jour automatiquement l'avancement de la tâche.
        </p>
      )}
    </div>
  );
}

function TaskRow({ task, memberId, readOnly, canReport, highlightWeek, currentWeek, filterWeek, expanded, onToggle, onDetail, onReport, extra }) {
  const { data, updateProgress } = useData();
  const pct = getPct(data, memberId, task.key);
  const status = assignmentStatus(data, memberId, task);
  const validation = getValidation(data, memberId, task.key);
  const mates = task.assignees.filter((id) => id !== memberId);
  const map = subtaskMap(data, memberId, task.key);
  const doneSubs = task.subtasks.filter((s) => map[s.idx]).length;
  const panelId = `subtasks-${memberId}-${task.key}`;

  return (
    <li className="space-y-3 border-t border-slate-200 px-4 py-4 first:border-t-0 dark:border-slate-800">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="group flex min-w-0 flex-1 items-start gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          title={expanded ? 'Masquer les sous-tâches' : 'Afficher les sous-tâches'}
        >
          <ChevronDown
            className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:text-slate-600 dark:group-hover:text-slate-200 ${expanded ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
          <CodeChip id={task.id} />
          <span className="min-w-0">
            <span className="block text-sm font-semibold leading-snug group-hover:text-brand-700 dark:group-hover:text-brand-300">
              {task.title}
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{weekRange(task)}</span>
              <span className="inline-flex items-center gap-1">
                <ListChecks className="h-3 w-3" aria-hidden="true" />
                {doneSubs}/{task.subtasks.length} sous-tâches
              </span>
              {mates.length > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3 w-3" aria-hidden="true" />
                  avec {mates.map(memberName).join(', ')}
                </span>
              )}
            </span>
          </span>
        </button>
        <div className="flex items-center gap-2">
          <PartChip part={task.part} />
          <StatusBadge status={status} />
        </div>
      </div>

      <Timeline start={task.start} end={task.end} pct={pct} week={highlightWeek} done={pct >= 100} />

      {expanded && (
        <div id={panelId}>
          <SubtaskList task={task} memberId={memberId} readOnly={readOnly} filterWeek={filterWeek} currentWeek={currentWeek} />
        </div>
      )}

      {status === 'correction' && validation?.note && (
        <div className="flex gap-2 rounded-xl border border-orange-200 bg-orange-50 p-3 text-sm text-orange-900 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p><span className="font-semibold">Correction demandée :</span> {validation.note}</p>
        </div>
      )}

      <div className="flex items-center gap-3">
        <div className="flex-1">
          <ProgressSlider
            value={pct}
            disabled={readOnly}
            label={`Avancement de la tâche ${task.id}`}
            onCommit={(v) => updateProgress(memberId, task.key, v)}
          />
        </div>
        <span className="w-12 text-right text-sm font-semibold tabular-nums">{pct} %</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onDetail(task)}>
          <FileText className="h-3.5 w-3.5" aria-hidden="true" /> Détailler
        </button>
        {canReport && (
          <button type="button" className="btn btn-warn btn-sm" onClick={() => onReport(task)}>
            <MessageSquareWarning className="h-3.5 w-3.5" aria-hidden="true" /> Signaler un problème
          </button>
        )}
        {extra?.(task, status)}
      </div>
    </li>
  );
}

/**
 * Diagramme de Gantt d'un membre sur la frise S1–S13 (jalons J1–J5).
 * - Filtre par semaine : seules les tâches (et sous-tâches) de la semaine choisie.
 * - Clic sur une tâche : affiche ses sous-tâches.
 * - `readOnly` : curseurs et sous-tâches verrouillés (supervision du chef).
 * - `extra(task, status)` : actions supplémentaires par tâche (validation).
 */
export default function MemberGantt({ memberId, readOnly = false, canReport = false, extra, defaultWeek = 'all' }) {
  const { time } = useData();
  const [filterWeek, setFilterWeek] = useState(defaultWeek === 'current' ? time.week : defaultWeek);
  const [expanded, setExpanded] = useState(() => new Set());
  const [detail, setDetail] = useState(null);
  const [report, setReport] = useState(null);

  const all = useMemo(
    () => [...tasksOf(memberId)].sort((a, b) => a.start - b.start || a.end - b.end),
    [memberId],
  );
  const tasks = filterWeek === 'all' ? all : all.filter((t) => coversWeek(t, filterWeek));
  const subCount = filterWeek === 'all'
    ? tasks.reduce((n, t) => n + t.subtasks.length, 0)
    : tasks.reduce((n, t) => n + t.subtasks.filter((s) => coversWeek(s, filterWeek)).length, 0);
  const highlightWeek = filterWeek === 'all' ? time.week : filterWeek;
  const allExpanded = tasks.length > 0 && tasks.every((t) => expanded.has(t.key));

  const toggle = (key) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const toggleAll = () => setExpanded(allExpanded ? new Set() : new Set(tasks.map((t) => t.key)));

  return (
    <section className="card overflow-hidden" aria-label="Diagramme de Gantt">
      <div className="space-y-3 border-b border-slate-200 px-4 pb-3 pt-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="section-title">
              {filterWeek === 'all' ? 'Toutes mes tâches' : `Semaine S${filterWeek}`}
              {filterWeek === time.week && (
                <span className="badge ml-2 bg-brand-100 align-middle text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">Semaine courante</span>
              )}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {filterWeek !== 'all' && `Du ${formatDateShort(weekStartDate(filterWeek))} au ${formatDateShort(weekEndDate(filterWeek))} · `}
              {tasks.length} tâche{tasks.length > 1 ? 's' : ''} · {subCount} sous-tâche{subCount > 1 ? 's' : ''}
              {' '}· cliquez sur une tâche pour voir ses sous-tâches
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {filterWeek !== time.week && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setFilterWeek(time.week)}>
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> Semaine courante (S{time.week})
              </button>
            )}
            {tasks.length > 0 && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={toggleAll}>
                {allExpanded ? <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />}
                {allExpanded ? 'Tout replier' : 'Tout déplier'}
              </button>
            )}
          </div>
        </div>
        <WeekFilter value={filterWeek} onChange={setFilterWeek} tasks={all} currentWeek={time.week} />
        <TimelineHeader week={highlightWeek} />
      </div>

      {tasks.length ? (
        <ul>
          {tasks.map((t) => (
            <TaskRow
              key={t.key}
              task={t}
              memberId={memberId}
              readOnly={readOnly}
              canReport={canReport}
              highlightWeek={highlightWeek}
              currentWeek={time.week}
              filterWeek={filterWeek}
              expanded={expanded.has(t.key)}
              onToggle={() => toggle(t.key)}
              onDetail={setDetail}
              onReport={setReport}
              extra={extra}
            />
          ))}
        </ul>
      ) : (
        <p className="flex items-center justify-center gap-2 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          Aucune tâche prévue en semaine S{filterWeek}.
        </p>
      )}
      {detail && <TaskDetailModal task={detail} onClose={() => setDetail(null)} />}
      {report && <ReportIssueModal task={report} memberId={memberId} onClose={() => setReport(null)} />}
    </section>
  );
}
