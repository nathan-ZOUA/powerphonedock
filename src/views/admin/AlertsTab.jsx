import { useMemo, useState } from 'react';
import { BellRing, CheckCircle2, ClipboardCopy, MessageSquareWarning } from 'lucide-react';
import { CodeChip, HealthBadge, SeverityBadge } from '../../components/Badges';
import { TASKS_BY_KEY } from '../../data/tasks';
import { memberName } from '../../data/members';
import { buildBilan, getPct } from '../../lib/calc';
import { formatDate, formatDateLong } from '../../lib/dates';
import { buildWhatsappReport } from '../../lib/report';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';

const COLUMNS = [
  { level: 'ok', title: 'À jour', cls: 'border-emerald-300/70 dark:border-emerald-500/30' },
  { level: 'moderate', title: 'Retard modéré', cls: 'border-amber-300/70 dark:border-amber-500/30' },
  { level: 'blocked', title: 'Bloqués / Critiques', cls: 'border-rose-300/70 dark:border-rose-500/30' },
];

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* repli ci-dessous */
    }
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(area);
  return ok;
}

function MemberBilanCard({ s }) {
  const { data } = useData();
  const list = (items, withPct) => items.map((t) => (withPct ? `${t.id} (${Math.round(getPct(data, s.id, t.key))} %)` : t.id)).join(', ');
  return (
    <li className="rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">{s.name}</span>
        <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {s.health.actual} % / attendu {s.health.expected} %
        </span>
      </div>
      <dl className="mt-2 space-y-1 text-xs">
        <div className="flex gap-1.5"><dt className="font-medium text-emerald-700 dark:text-emerald-400">Fait :</dt><dd className="text-slate-600 dark:text-slate-300">{s.done.length ? list(s.done) : '—'}</dd></div>
        <div className="flex gap-1.5"><dt className="font-medium text-sky-700 dark:text-sky-400">En cours :</dt><dd className="text-slate-600 dark:text-slate-300">{s.ongoing.length ? list(s.ongoing, true) : '—'}</dd></div>
        <div className="flex gap-1.5"><dt className="font-medium text-rose-700 dark:text-rose-400">En retard :</dt><dd className="text-slate-600 dark:text-slate-300">{s.late.length ? list(s.late, true) : '—'}</dd></div>
      </dl>
      {s.health.open.length > 0 && (
        <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-400">
          <MessageSquareWarning className="h-3.5 w-3.5" aria-hidden="true" />
          {s.health.open.length} problème{s.health.open.length > 1 ? 's' : ''} ouvert{s.health.open.length > 1 ? 's' : ''}
        </p>
      )}
    </li>
  );
}

/** Onglet 5 : Bilan du jeudi (3 colonnes + export WhatsApp) et liste des problèmes signalés. */
export default function AlertsTab() {
  const { data, time, issues, resolveIssue } = useData();
  const toast = useToast();
  const [showResolved, setShowResolved] = useState(false);
  const bilan = useMemo(() => buildBilan(data, time), [data, time]);
  const shown = showResolved ? issues : issues.filter((i) => i.status === 'open');

  const copy = async () => {
    const ok = await copyText(buildWhatsappReport(data, time));
    if (ok) toast.success('Bilan copié : collez-le dans le groupe WhatsApp.');
    else toast.error('Copie impossible : autorisez l\'accès au presse-papiers.');
  };

  return (
    <div className="space-y-6">
      <section aria-label="Bilan du jeudi" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="section-title flex flex-wrap items-center gap-2">
              <BellRing className="h-5 w-5 text-brand-600" aria-hidden="true" /> Bilan du jeudi
              {time.isThursday && (
                <span className="badge bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">Aujourd'hui</span>
              )}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {formatDateLong(time.date)} · semaine S{time.week}
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={copy}>
            <ClipboardCopy className="h-4 w-4" aria-hidden="true" /> Copier le bilan pour WhatsApp
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {COLUMNS.map((c) => (
            <div key={c.level} className={`rounded-2xl border-2 bg-slate-50/70 p-3 dark:bg-slate-900/50 ${c.cls}`}>
              <div className="mb-3 flex items-center justify-between px-1">
                <HealthBadge level={c.level} />
                <span className="text-sm font-semibold tabular-nums">{bilan[c.level].length}</span>
              </div>
              {bilan[c.level].length ? (
                <ul className="space-y-2">
                  {bilan[c.level].map((s) => <MemberBilanCard key={s.id} s={s} />)}
                </ul>
              ) : (
                <p className="px-1 py-4 text-center text-sm text-slate-400">Aucun membre</p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="card p-4" aria-label="Problèmes signalés">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">Problèmes signalés ({issues.filter((i) => i.status === 'open').length} ouverts)</h2>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              checked={showResolved}
              onChange={(e) => setShowResolved(e.target.checked)}
            />
            Afficher les problèmes résolus
          </label>
        </div>
        {shown.length ? (
          <ul className="space-y-2">
            {shown.map((i) => (
              <li key={i.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 text-sm">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    {memberName(i.memberId)}
                    <CodeChip id={TASKS_BY_KEY[i.taskKey]?.id ?? '?'} />
                    <SeverityBadge severity={i.severity} />
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      {formatDate(i.createdAt)}
                      {i.status === 'resolved' && ' · Résolu'}
                    </span>
                  </p>
                  <p className="mt-1.5 text-slate-600 dark:text-slate-300">{i.description}</p>
                </div>
                {i.status === 'open' ? (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm shrink-0"
                    onClick={async () => (await resolveIssue(i.id)) && toast.success('Problème marqué comme résolu.')}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Marquer comme résolu
                  </button>
                ) : (
                  <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">Résolu</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
            Aucun problème à afficher.
          </p>
        )}
      </section>
    </div>
  );
}
