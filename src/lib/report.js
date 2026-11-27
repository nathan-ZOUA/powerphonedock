import { MILESTONES } from '../data/project';
import { TASKS_BY_KEY } from '../data/tasks';
import { memberName } from '../data/members';
import { buildBilan, getPct, globalStats, openIssues, SEVERITY, weeklyActivity } from './calc';
import { diffDays, formatDate, formatDateLong, weekEndDate } from './dates';

const codes = (list) => list.map((t) => t.id).join(', ');

function line(s, d) {
  const parts = [`- ${s.name} : ${s.health.actual} % (attendu ${s.health.expected} %)`];
  const details = [];
  if (s.done.length) details.push(`fait : ${codes(s.done)}`);
  if (s.ongoing.length) {
    details.push(`en cours : ${s.ongoing.map((t) => `${t.id} (${Math.round(getPct(d, s.id, t.key))} %)`).join(', ')}`);
  }
  if (s.late.length) {
    details.push(`EN RETARD : ${s.late.map((t) => `${t.id} (${Math.round(getPct(d, s.id, t.key))} %)`).join(', ')}`);
  }
  if (s.health.open.length) details.push(`${s.health.open.length} problème(s) signalé(s)`);
  return details.length ? `${parts[0]}\n    ${details.join(' ; ')}` : parts[0];
}

/** Rapport texte prêt à coller dans WhatsApp (gras = *texte*). */
export function buildWhatsappReport(d, time) {
  const cols = buildBilan(d, time);
  const stats = globalStats(d);
  const next = MILESTONES.find((m) => diffDays(weekEndDate(m.week), time.date) >= 0);
  const out = [];
  out.push(`*BILAN SOLARDOCK - ${formatDateLong(time.date)}*`);
  out.push(`Semaine S${time.week} sur 13 | Avancement global : ${stats.progress} %`);
  out.push(`Livrables validés : ${stats.validated}/${stats.total} | À valider : ${stats.toValidate}`);
  if (next) {
    const left = diffDays(weekEndDate(next.week), time.date);
    out.push(
      `Prochain jalon : ${next.id} - ${next.label} (${formatDate(weekEndDate(next.week))}), ${
        left === 0 ? "c'est aujourd'hui" : `dans ${left} jour${left > 1 ? 's' : ''}`
      }`,
    );
  }
  const activity = weeklyActivity(d, time.week, time.week);
  out.push('');
  out.push(`*AVANCEMENT DE LA SEMAINE S${time.week}*`);
  out.push(
    `Ont avancé (${activity.advanced.length}) : ${
      activity.advanced.map((r) => `${r.name} (${r.delta > 0 ? '+' : ''}${r.delta} pts)`).join(', ') || 'personne'
    }`,
  );
  out.push(`N'ont pas avancé (${activity.stalled.length}) : ${activity.stalled.map((r) => r.name).join(', ') || 'aucun'}`);

  const section = (title, list) => {
    out.push('');
    out.push(`*${title} (${list.length})*`);
    if (!list.length) out.push('- Aucun');
    list.forEach((s) => out.push(line(s, d)));
  };
  section('À JOUR', cols.ok);
  section('RETARD MODÉRÉ', cols.moderate);
  section('BLOQUÉS / CRITIQUES', cols.blocked);

  const issues = openIssues(d);
  out.push('');
  out.push(`*PROBLÈMES SIGNALÉS OUVERTS (${issues.length})*`);
  if (!issues.length) out.push('- Aucun');
  issues.forEach((i) => {
    const t = TASKS_BY_KEY[i.taskKey];
    out.push(`- ${memberName(i.memberId)} - tâche ${t?.id ?? '?'} [${SEVERITY[i.severity]?.label ?? i.severity}] : ${i.description}`);
  });
  out.push('');
  out.push('_Généré par PowerPhoneDock_');
  return out.join('\n');
}
