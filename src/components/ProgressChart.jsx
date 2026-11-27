import { useMemo } from 'react';
import {
  CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { MILESTONES } from '../data/project';
import { buildChartData } from '../lib/calc';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';

/**
 * Double courbe d'évolution :
 *  - théorique (pointillés) : selon les plages de semaines des tâches ;
 *  - réelle (trait plein) : d'après les curseurs, avec historique hebdomadaire ;
 *  - repère vertical sur la semaine courante.
 */
export default function ProgressChart({ memberId, title = "Courbe d'évolution" }) {
  const { data, time } = useData();
  const { isDark } = useTheme();
  const rows = useMemo(() => buildChartData(data, memberId, time.week), [data, memberId, time.week]);

  const axis = isDark ? '#94a3b8' : '#64748b';
  const grid = isDark ? '#1e293b' : '#e2e8f0';
  const label = (v) => `${v} %`;

  return (
    <section className="card p-4" aria-label={title}>
      <h3 className="section-title mb-3">{title}</h3>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 18, right: 12, bottom: 0, left: -12 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={grid} />
            <XAxis dataKey="label" tick={{ fill: axis, fontSize: 11 }} stroke={grid} interval="preserveStartEnd" />
            <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={label} tick={{ fill: axis, fontSize: 11 }} stroke={grid} />
            <Tooltip
              formatter={(v, name) => [v == null ? '—' : `${v} %`, name]}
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
              type="monotone"
              dataKey="theorique"
              name="Théorique"
              stroke={isDark ? '#94a3b8' : '#64748b'}
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="reel"
              name="Réel"
              stroke="#4f46e5"
              strokeWidth={3}
              dot={{ r: 3 }}
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
