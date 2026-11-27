import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CalendarDays, CircleSlash, Clock, ListChecks, MinusCircle, TrendingUp, Users } from 'lucide-react';
import KpiCard from '../../components/KpiCard';
import BurndownChart from '../../components/BurndownChart';
import { Avatar, CodeChip } from '../../components/Badges';
import { MEMBERS } from '../../data/members';
import { TOTAL_WEEKS } from '../../data/project';
import { memberProgress, tasksOf, weeklyActivity, weeklyDelta } from '../../lib/calc';
import { formatDateShort, weekEndDate, weekStartDate } from '../../lib/dates';
import { useData } from '../../context/DataContext';
import { useTheme } from '../../context/ThemeContext';

const ALL_IDS = MEMBERS.map((m) => m.id);
const WEEKS = Array.from({ length: TOTAL_WEEKS }, (_, i) => i + 1);

const sign = (v) => (v > 0 ? `+${v}` : `${v}`);

function lastSeen(ts) {
  if (!ts) return 'Aucune mise à jour';
  const days = Math.floor((Date.now() - ts) / 86400000);
  if (days <= 0) return "Mis à jour aujourd'hui";
  if (days === 1) return 'Mis à jour hier';
  return `Mis à jour il y a ${days} j (${formatDateShort(ts)})`;
}

function MemberLine({ r, tone }) {
  const deltaCls =
    tone === 'ok'
      ? 'text-emerald-700 dark:text-emerald-400'
      : r.delta < 0
        ? 'text-orange-700 dark:text-orange-400'
        : 'text-slate-500 dark:text-slate-400';
  return (
    <li className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <Avatar name={r.name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{r.name}</p>
          <p className="flex items-center gap-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" /> {lastSeen(r.lastActivity)}
          </p>
        </div>
        <div className="text-right">
          <p className={`text-base font-bold tabular-nums ${deltaCls}`}>{sign(r.delta)} pts</p>
          <p className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">{r.value} % / attendu {r.expected} %</p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {r.checked > 0 && (
          <span className="badge !px-2 bg-emerald-100 text-[11px] text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
            <ListChecks className="h-3 w-3" aria-hidden="true" /> {r.checked} sous-tâche{r.checked > 1 ? 's' : ''} cochée{r.checked > 1 ? 's' : ''}
          </span>
        )}
        {r.planned.length > 0 ? (
          <>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Prévu :</span>
            {r.planned.map((t) => <CodeChip key={t.key} id={t.id} />)}
          </>
        ) : (
          <span className="text-[11px] text-slate-400">Aucune tâche prévue cette semaine</span>
        )}
      </div>
    </li>
  );
}

function Column({ title, icon: Icon, list, tone, cls, empty }) {
  return (
    <div className={`rounded-2xl border-2 bg-slate-50/70 p-3 dark:bg-slate-900/50 ${cls}`}>
      <div className="mb-3 flex items-center justify-between px-1">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Icon className="h-4 w-4" aria-hidden="true" /> {title}
        </p>
        <span className="text-sm font-semibold tabular-nums">{list.length}</span>
      </div>
      {list.length ? (
        <ul className="space-y-2">{list.map((r) => <MemberLine key={r.id} r={r} tone={tone} />)}</ul>
      ) : (
        <p className="px-1 py-6 text-center text-sm text-slate-400">{empty}</p>
      )}
    </div>
  );
}

/** Cellule de la matrice membre × semaine. */
function cellStyle(delta, planned) {
  if (delta == null) return 'bg-transparent text-slate-300 dark:text-slate-700';
  if (delta >= 15) return 'bg-emerald-500 text-white';
  if (delta > 0) return 'bg-emerald-200 text-emerald-900 dark:bg-emerald-500/30 dark:text-emerald-200';
  if (delta < 0) return 'bg-orange-200 text-orange-900 dark:bg-orange-500/30 dark:text-orange-200';
  return planned
    ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
    : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500';
}

/** Onglet chef : qui a avancé, qui n'a pas avancé, semaine par semaine. */
export default function TeamProgressTab() {
  const { data, time } = useData();
  const { isDark } = useTheme();
  const [week, setWeek] = useState(time.week);
  const w = Math.min(week, time.week);
  const act = useMemo(() => weeklyActivity(data, w, time.week), [data, w, time.week]);

  const avgDelta = Math.round(act.rows.reduce((s, r) => s + r.delta, 0) / act.rows.length);
  const checkedTotal = act.rows.reduce((s, r) => s + r.checked, 0);
  const chartRows = act.rows.map((r) => ({ name: r.name, delta: r.delta, planned: r.planned.length > 0 }));
  const axis = isDark ? '#94a3b8' : '#64748b';
  const grid = isDark ? '#1e293b' : '#e2e8f0';

  return (
    <div className="space-y-5">
      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="section-title flex items-center gap-2">
            <Users className="h-5 w-5 text-brand-600" aria-hidden="true" /> Qui a avancé ?
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Semaine S{w} · du {formatDateShort(weekStartDate(w))} au {formatDateShort(weekEndDate(w))}
            {w === time.week && ' (en cours)'}
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <CalendarDays className="h-4 w-4" aria-hidden="true" /> Semaine
          <select className="input !w-auto" value={w} onChange={(e) => setWeek(Number(e.target.value))} aria-label="Semaine analysée">
            {WEEKS.filter((x) => x <= time.week).map((x) => (
              <option key={x} value={x}>S{x}{x === time.week ? ' (courante)' : ''}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard icon={TrendingUp} label="Ont avancé" value={`${act.advanced.length}/${MEMBERS.length}`} tone="success" />
        <KpiCard icon={MinusCircle} label="N'ont pas avancé" value={act.stalled.length} tone={act.stalled.length ? 'danger' : 'default'} hint="avec des tâches prévues" />
        <KpiCard icon={TrendingUp} label="Progression moyenne" value={`${sign(avgDelta)} pts`} />
        <KpiCard icon={ListChecks} label="Sous-tâches cochées" value={checkedTotal} hint={`pendant la semaine S${w}`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Column title="Ont avancé" icon={TrendingUp} list={act.advanced} tone="ok" cls="border-emerald-300/70 dark:border-emerald-500/30" empty="Personne n'a encore avancé cette semaine." />
        <Column title="N'ont pas avancé" icon={MinusCircle} list={act.stalled} tone="ko" cls="border-rose-300/70 dark:border-rose-500/30" empty="Tous les membres attendus ont avancé." />
        <Column title="Rien de prévu" icon={CircleSlash} list={act.idle} tone="idle" cls="border-slate-300/70 dark:border-slate-700" empty="Chaque membre avait une tâche prévue." />
      </div>

      <section className="card p-4" aria-label="Progression de la semaine par membre">
        <h3 className="section-title mb-3">Progression de la semaine S{w} par membre (points)</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartRows} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
              <XAxis dataKey="name" tick={{ fill: axis, fontSize: 11 }} stroke={grid} interval={0} angle={-35} textAnchor="end" height={50} />
              <YAxis tick={{ fill: axis, fontSize: 11 }} stroke={grid} allowDecimals={false} />
              <ReferenceLine y={0} stroke={axis} />
              <Tooltip
                formatter={(v) => [`${sign(v)} pts`, 'Progression']}
                cursor={{ fill: isDark ? '#1e293b' : '#f1f5f9' }}
                contentStyle={{ borderRadius: 12, border: `1px solid ${grid}`, background: isDark ? '#0f172a' : '#fff', color: isDark ? '#e2e8f0' : '#0f172a', fontSize: 12 }}
              />
              <Bar dataKey="delta" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                {chartRows.map((r) => (
                  <Cell key={r.name} fill={r.delta > 0 ? '#10b981' : r.delta < 0 ? '#f97316' : r.planned ? '#f43f5e' : '#94a3b8'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="card overflow-hidden" aria-label="Historique semaine par semaine">
        <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <h3 className="section-title">Historique : progression par membre et par semaine</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Vert : a avancé · Rouge : n'a pas avancé alors qu'une tâche était prévue · Gris : rien de prévu · Orange : recul (correction)
          </p>
        </div>
        <div className="thin-scroll overflow-x-auto">
          <table className="w-full min-w-[44rem] text-center text-xs">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
              <tr>
                <th scope="col" className="sticky left-0 bg-slate-50 px-3 py-2 text-left font-semibold dark:bg-slate-900">Membre</th>
                {WEEKS.map((x) => (
                  <th key={x} scope="col" className={`px-1 py-2 font-semibold ${x === w ? 'text-brand-600 dark:text-brand-400' : ''}`}>
                    <button type="button" className="rounded px-1 hover:underline disabled:no-underline" disabled={x > time.week} onClick={() => setWeek(x)}>
                      S{x}
                    </button>
                  </th>
                ))}
                <th scope="col" className="px-3 py-2 font-semibold">Avancement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {MEMBERS.map((m) => {
                const tasks = tasksOf(m.id);
                return (
                  <tr key={m.id}>
                    <th scope="row" className="sticky left-0 bg-white px-3 py-1.5 text-left text-sm font-medium dark:bg-slate-900">{m.name}</th>
                    {WEEKS.map((x) => {
                      const delta = weeklyDelta(data, m.id, x, time.week);
                      const planned = tasks.some((t) => t.start <= x && x <= t.end);
                      return (
                        <td key={x} className="p-0.5">
                          <span
                            className={`flex h-7 min-w-[2.25rem] items-center justify-center rounded-md font-semibold tabular-nums ${cellStyle(delta, planned)} ${x === w ? 'ring-2 ring-brand-500' : ''}`}
                            title={delta == null ? `S${x} : à venir` : `S${x} : ${sign(delta)} pts${planned ? '' : ' (rien de prévu)'}`}
                          >
                            {delta == null ? '·' : delta === 0 ? '0' : sign(delta)}
                          </span>
                        </td>
                      );
                    })}
                    <td className="whitespace-nowrap px-3 text-sm font-semibold tabular-nums">
                      {Math.round(memberProgress(data, m.id))} %
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <BurndownChart memberIds={ALL_IDS} title="Burndown de l'équipe" unit="affectations" />
    </div>
  );
}
