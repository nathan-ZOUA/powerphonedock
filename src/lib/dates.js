import { PROJECT_START, TOTAL_WEEKS } from '../data/project';

const DAY = 86400000;

export const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

/** Différence en jours entiers (a - b), insensible aux changements d'heure. */
export const diffDays = (a, b) => Math.round((startOfDay(a) - startOfDay(b)) / DAY);

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export const weekStartDate = (w) => addDays(PROJECT_START, (w - 1) * 7);
export const weekEndDate = (w) => addDays(PROJECT_START, w * 7 - 1);

export const formatDate = (d) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export const formatDateShort = (d) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });

export const formatDateLong = (d) => {
  const s = new Date(d).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/**
 * Contexte temporel de l'application.
 * - `date` : date effective (réelle, ou jeudi de la semaine simulée).
 * - `position` : avancement dans le calendrier, de 0 à 13 (fractionnaire), utilisé
 *   pour calculer l'avancement théorique attendu.
 * - `week` : semaine courante S1..S13 (bornée).
 */
export function getTimeContext(now = new Date(), simWeek = null) {
  const simulated = Number.isInteger(simWeek) && simWeek >= 1 && simWeek <= TOTAL_WEEKS;
  // Une semaine débute le samedi : le jeudi est le 6e jour (index 5).
  const date = simulated ? addDays(weekStartDate(simWeek), 5) : startOfDay(now);
  const elapsed = diffDays(date, PROJECT_START);
  const position = clamp((elapsed + 1) / 7, 0, TOTAL_WEEKS);
  const week = clamp(Math.floor(elapsed / 7) + 1, 1, TOTAL_WEEKS);
  const phase = elapsed < 0 ? 'before' : elapsed >= TOTAL_WEEKS * 7 ? 'after' : 'during';
  return { date, position, week, phase, simulated, isThursday: date.getDay() === 4 };
}
