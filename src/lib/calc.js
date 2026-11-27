/**
 * Calculs purs (sans effet de bord) : avancement, statuts, santé des membres,
 * courbes théorique/réelle et bilan du jeudi.
 *
 * `d` désigne l'état de données synchronisé :
 *   { users, progress[memberId][taskKey], validations[memberId][taskKey],
 *     issues[], watched{}, history[memberId][week] }
 */
import { MEMBERS, memberName } from '../data/members';
import { TOTAL_WEEKS } from '../data/project';
import { TASKS, TASKS_BY_MEMBER } from '../data/tasks';
import { addDays, clamp, weekEndDate, weekStartDate } from './dates';

export const STATUS = {
  todo: { label: 'À faire' },
  progress: { label: 'En cours' },
  to_validate: { label: 'À valider' },
  validated: { label: 'Validé' },
  correction: { label: 'Correction demandée' },
};

export const HEALTH = {
  ok: { label: 'À jour' },
  moderate: { label: 'Retard modéré' },
  blocked: { label: 'Bloqué' },
};

export const SEVERITY = {
  modere: { label: 'Modéré' },
  bloquant: { label: 'Bloquant' },
};

export const tasksOf = (memberId) => TASKS_BY_MEMBER[memberId] ?? [];

export const getPct = (d, memberId, taskKey) => d.progress?.[memberId]?.[taskKey] ?? 0;
export const getValidation = (d, memberId, taskKey) => d.validations?.[memberId]?.[taskKey] ?? null;

/** Statut d'une affectation (tâche × membre). */
export function assignmentStatus(d, memberId, task) {
  const pct = getPct(d, memberId, task.key);
  const v = getValidation(d, memberId, task.key);
  if (pct >= 100) return v?.status === 'validated' ? 'validated' : 'to_validate';
  if (v?.status === 'correction') return 'correction';
  return pct > 0 ? 'progress' : 'todo';
}

/** Avancement d'une tâche = moyenne de ses assignés. */
export function taskProgress(d, task) {
  const sum = task.assignees.reduce((s, id) => s + getPct(d, id, task.key), 0);
  return sum / task.assignees.length;
}

/** Statut agrégé d'une tâche (tous assignés confondus). */
export function taskStatus(d, task) {
  const statuses = task.assignees.map((id) => assignmentStatus(d, id, task));
  if (statuses.every((s) => s === 'validated')) return 'validated';
  if (statuses.includes('to_validate')) return 'to_validate';
  if (statuses.includes('correction')) return 'correction';
  if (statuses.some((s) => s === 'progress' || s === 'validated')) return 'progress';
  return 'todo';
}

/** Avancement attendu (%) d'une tâche à une position du calendrier (0..13). */
export function expectedTaskPct(task, position) {
  const span = task.end - task.start + 1;
  return clamp((position - (task.start - 1)) / span, 0, 1) * 100;
}

const mean = (arr) => (arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : 0);

export const memberProgress = (d, memberId) =>
  mean(tasksOf(memberId).map((t) => getPct(d, memberId, t.key)));

export const memberExpected = (memberId, position) =>
  mean(tasksOf(memberId).map((t) => expectedTaskPct(t, position)));

/** Tâche dont l'échéance est dépassée sans être terminée. */
export const isOverdue = (d, memberId, task, week) =>
  week > task.end && getPct(d, memberId, task.key) < 100;

/** Tâche en retard : écart de plus de 10 points avec le théorique. */
export const isBehind = (d, memberId, task, position) =>
  getPct(d, memberId, task.key) < 100 &&
  expectedTaskPct(task, position) - getPct(d, memberId, task.key) > 10;

export const openIssues = (d) => (d.issues ?? []).filter((i) => i.status === 'open');

/**
 * Indicateur de santé :
 *  - Bloqué : écart > 25 % ou problème bloquant ouvert
 *  - Retard modéré : écart 10–25 % ou alerte modérée ouverte
 *  - À jour : écart ≤ 10 %
 */
export function memberHealth(d, memberId, position) {
  const expected = Math.round(memberExpected(memberId, position));
  const actual = Math.round(memberProgress(d, memberId));
  const gap = Math.max(0, expected - actual);
  const open = openIssues(d).filter((i) => i.memberId === memberId);
  const blocking = open.some((i) => i.severity === 'bloquant');
  const moderate = open.some((i) => i.severity === 'modere');
  let level = 'ok';
  if (blocking || gap > 25) level = 'blocked';
  else if (gap > 10 || moderate) level = 'moderate';
  return { level, gap, expected, actual, open };
}

export function globalProgress(d) {
  return mean(TASKS.map((t) => taskProgress(d, t)));
}

export function globalStats(d) {
  return {
    progress: Math.round(globalProgress(d)),
    toValidate: TASKS.filter((t) => taskStatus(d, t) === 'to_validate').length,
    openIssues: openIssues(d).length,
    validated: TASKS.filter((t) => taskStatus(d, t) === 'validated').length,
    total: TASKS.length,
  };
}

/**
 * Avancement réel (%) d'un membre à la fin de la semaine `w`.
 * - semaine courante : valeur en direct (curseurs) ;
 * - semaines passées : dernière valeur enregistrée jusqu'à `w` (historique) ;
 * - semaines futures : null.
 */
export function memberValueAt(d, memberId, w, currentWeek) {
  if (w > currentWeek) return null;
  if (w === currentWeek) return Math.round(memberProgress(d, memberId));
  const history = d.history?.[memberId] ?? {};
  let value = 0;
  for (let i = 0; i <= w; i += 1) if (history[i] !== undefined) value = history[i];
  return value;
}

/** Progression (en points) réalisée par un membre pendant la semaine `w`. */
export function weeklyDelta(d, memberId, w, currentWeek) {
  const cur = memberValueAt(d, memberId, w, currentWeek);
  if (cur == null) return null;
  const prev = w <= 1 ? 0 : memberValueAt(d, memberId, w - 1, currentWeek);
  return Math.round(cur - prev);
}

/** Données du graphique : courbe théorique (S0..S13) et courbe réelle (jusqu'à la semaine courante). */
export function buildChartData(d, memberId, week) {
  const rows = [];
  for (let w = 0; w <= TOTAL_WEEKS; w += 1) {
    rows.push({
      week: w,
      label: w === 0 ? 'Départ' : `S${w}`,
      theorique: Math.round(memberExpected(memberId, w)),
      reel: memberValueAt(d, memberId, w, week),
    });
  }
  return rows;
}

const round1 = (v) => Math.round(v * 10) / 10;

/**
 * Burndown : travail restant exprimé en « tâches restantes » (une tâche à 40 %
 * compte pour 0,6). Agrège un ou plusieurs membres (burndown d'équipe).
 *  - idéal : selon les plages de semaines planifiées ;
 *  - restant : d'après l'historique des curseurs, jusqu'à la semaine courante.
 */
export function buildBurndown(d, memberIds, week) {
  const rows = [];
  for (let w = 0; w <= TOTAL_WEEKS; w += 1) {
    let ideal = 0;
    let remaining = w <= week ? 0 : null;
    memberIds.forEach((id) => {
      const n = tasksOf(id).length;
      ideal += n * (1 - memberExpected(id, w) / 100);
      if (remaining !== null) remaining += n * (1 - (memberValueAt(d, id, w, week) ?? 0) / 100);
    });
    rows.push({
      week: w,
      label: w === 0 ? 'Départ' : `S${w}`,
      ideal: round1(ideal),
      restant: remaining === null ? null : round1(remaining),
    });
  }
  return rows;
}

// ── Sous-tâches ──────────────────────────────────────────────────────────────
export const subtaskMap = (d, memberId, taskKey) => d.subtasks?.[memberId]?.[taskKey] ?? {};

export const subtasksDone = (d, memberId, task) => {
  const map = subtaskMap(d, memberId, task.key);
  return task.subtasks.filter((s) => map[s.idx]).length;
};

/** Nombre de sous-tâches cochées par un membre pendant la semaine calendaire `w`. */
export function subtasksCheckedInWeek(d, memberId, w) {
  const from = weekStartDate(w).getTime();
  const to = addDays(weekEndDate(w), 1).getTime();
  let count = 0;
  Object.values(d.subtasks?.[memberId] ?? {}).forEach((map) =>
    Object.values(map ?? {}).forEach((ts) => {
      if (typeof ts === 'number' && ts >= from && ts < to) count += 1;
    }),
  );
  return count;
}

/**
 * Activité de l'équipe pendant la semaine `w` : qui a avancé, qui n'a pas avancé
 * (alors que des tâches étaient prévues), et qui n'avait rien de prévu.
 */
export function weeklyActivity(d, w, currentWeek) {
  const rows = MEMBERS.map((m) => {
    const planned = tasksOf(m.id).filter((t) => t.start <= w && w <= t.end);
    const delta = weeklyDelta(d, m.id, w, currentWeek) ?? 0;
    const checked = subtasksCheckedInWeek(d, m.id, w);
    return {
      id: m.id,
      name: m.name,
      delta,
      checked,
      planned,
      value: memberValueAt(d, m.id, w, currentWeek) ?? 0,
      expected: Math.round(memberExpected(m.id, w)),
      lastActivity: d.activity?.[m.id] ?? null,
      advanced: delta > 0 || checked > 0,
    };
  });
  const advanced = rows.filter((r) => r.advanced).sort((a, b) => b.delta - a.delta);
  const stalled = rows.filter((r) => !r.advanced && r.planned.length > 0).sort((a, b) => b.planned.length - a.planned.length);
  const idle = rows.filter((r) => !r.advanced && r.planned.length === 0);
  return { rows, advanced, stalled, idle };
}

/** Résumé d'un membre pour le bilan (qui a fait quoi / qui est en retard). */
export function memberSummary(d, memberId, time) {
  const tasks = tasksOf(memberId);
  const done = tasks.filter((t) => getPct(d, memberId, t.key) >= 100);
  const late = tasks.filter(
    (t) => isOverdue(d, memberId, t, time.week) || isBehind(d, memberId, t, time.position),
  );
  const lateKeys = new Set(late.map((t) => t.key));
  const doneKeys = new Set(done.map((t) => t.key));
  const ongoing = tasks.filter(
    (t) =>
      !doneKeys.has(t.key) &&
      !lateKeys.has(t.key) &&
      getPct(d, memberId, t.key) > 0,
  );
  return {
    id: memberId,
    name: memberName(memberId),
    health: memberHealth(d, memberId, time.position),
    done,
    late,
    ongoing,
  };
}

export function buildBilan(d, time) {
  const columns = { ok: [], moderate: [], blocked: [] };
  MEMBERS.forEach((m) => {
    const s = memberSummary(d, m.id, time);
    columns[s.health.level].push(s);
  });
  return columns;
}
