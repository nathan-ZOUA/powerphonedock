import { useMemo } from 'react';
import {
  Area, CartesianGrid, ComposedChart, Legend, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { TrendingDown } from 'lucide-react';
import { MILESTONES } from '../data/project';
import { buildBurndown } from '../lib/calc';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';

const fmt = (v) => (v == null ? '—' : v.toLocaleString('fr-FR', { maximumFractionDigits: 1 }));

/**
 * Diagramme de Burndown : travail restant (en tâches) de S0 à S13.
 *  - « Idéal » (pointillés) : diminution prévue selon la planification ;
 *  - « Restant » (trait plein + aire) : travail réellement restant.
 * Une tâche avancée à 40 % compte pour 0,6 tâche restante.
 */
export default function BurndownChart({ memberIds, title = 'Burndown', unit = 'tâches' }) {
  const { data, time } = useData();
  const { isDark } = useTheme();
  const rows = useMemo(() => buildBurndown(data, memberIds, time.week), [data, memberIds, time.week]);

  const now = rows[time.week];
  const gap = now.restant - now.ideal; // > 0 : en retard sur l'idéal
  const status =
    gap <= 0.05
      ? { label: "En avance ou dans l'idéal", cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300' }
      : gap <= rows[0].restant * 0.1
        ? { label: 'Léger retard', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300' }
        : { label: 'Retard important', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300' };

  const axis = isDark ? '#94a3b8' : '#64748b';
  const grid = isDark ? '#1e293b' : '#e2e8f0';

  return (
    <section className="card p-4" aria-label={title}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="section-title flex items-center gap-2">
            <TrendingDown className="h-4 w-4 text-brand-600" aria-hidden="true" /> {title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Restant en S{time.week} : <span className="font-semibold text-slate-700 dark:text-slate-200">{fmt(now.restant)}</span> {unit}
            {' '}· idéal : {fmt(now.ideal)} · total : {fmt(rows[0].restant)}
          </p>
        </div>
        <span className={`badge ${status.cls}`}>{status.label}</span>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={rows} margin={{ top: 18, right: 12, bottom: 0, left: -12 }}>
            <defs>
              <linearGradient id="burnFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f97316" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#f97316" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={grid} />
            <XAxis dataKey="label" tick={{ fill: axis, fontSize: 11 }} stroke={grid} interval="preserveStartEnd" />
            <YAxis domain={[0, 'dataMax']} allowDecimals={false} tick={{ fill: axis, fontSize: 11 }} stroke={grid} />
            <Tooltip
              formatter={(v, name) => [`${fmt(v)} ${unit}`, name]}
              contentStyle={{
                borderRadius: 12,
                border: `1px solid ${grid}`,
                background: isDark ? '#0f172a' : '#ffffff',
                color: isDark ? '#e2e8f0' : '#0f172a',
                fontSize: 12,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {MILESTONES.map((m) => (
              <ReferenceLine key={m.id} x={`S${m.week}`} stroke="#fb7185" strokeOpacity={0.45} strokeDasharray="2 4" />
            ))}
            <ReferenceLine
              x={`S${time.week}`}
              stroke="#4f46e5"
              strokeWidth={2}
              label={{ value: `S${time.week}`, position: 'top', fill: '#4f46e5', fontSize: 11, fontWeight: 600 }}
            />
            <Line
              type="linear"
              dataKey="ideal"
              name="Idéal"
              stroke={axis}
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={false}
              isAnimationActive={false}
            />
            <Area
              type="linear"
              dataKey="restant"
              name="Restant"
              stroke="#f97316"
              strokeWidth={3}
              fill="url(#burnFill)"
              dot={{ r: 3, fill: '#f97316' }}
              connectNulls={false}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
