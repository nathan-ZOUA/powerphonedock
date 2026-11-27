import { useMemo, useState } from 'react';
import { BookOpen, PlayCircle } from 'lucide-react';
import VideoList from '../../components/VideoList';
import { CodeChip, PartChip } from '../../components/Badges';
import { PARTS } from '../../data/project';
import { TASKS_BY_MEMBER } from '../../data/tasks';
import { TOTAL_VIDEOS, TRAINING, videoKey } from '../../data/training';
import { useData } from '../../context/DataContext';

/** Onglet 4 : Formation vidéo de Naj (15 tâches, notions clés, lecteurs YouTube). */
export default function TrainingTab() {
  const { watched } = useData();
  const [part, setPart] = useState('all');
  const [openKey, setOpenKey] = useState(null); // un seul lecteur ouvert à la fois

  const tasks = TASKS_BY_MEMBER.naj.filter((t) => TRAINING[t.key]);
  const shown = useMemo(() => tasks.filter((t) => part === 'all' || t.part === Number(part)), [tasks, part]);

  const done = tasks.reduce(
    (n, t) => n + TRAINING[t.key].videos.filter((v) => watched[videoKey(t.key, v.id)]).length,
    0,
  );
  const pct = Math.round((done / TOTAL_VIDEOS) * 100);
  const parts = [...new Set(tasks.map((t) => t.part))];

  return (
    <div className="space-y-5">
      <section className="card p-4" aria-label="Progression de visionnage">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="section-title flex items-center gap-2">
            <PlayCircle className="h-5 w-5 text-brand-600" aria-hidden="true" /> Progression de visionnage
          </h2>
          <span className="text-sm font-semibold tabular-nums">{done}/{TOTAL_VIDEOS} vidéos · {pct} %</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </section>

      <div className="thin-scroll flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filtrer par partie">
        {['all', ...parts].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPart(String(p))}
            aria-pressed={String(p) === part}
            title={p === 'all' ? undefined : PARTS[p]}
            className={`btn btn-sm shrink-0 ${String(p) === part ? 'btn-primary' : 'btn-secondary'}`}
          >
            {p === 'all' ? 'Toutes' : `P${p}`}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {shown.map((t) => {
          const tr = TRAINING[t.key];
          const seen = tr.videos.filter((v) => watched[videoKey(t.key, v.id)]).length;
          return (
            <article key={t.key} className="card p-4 sm:p-5">
              <header className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-2.5">
                  <CodeChip id={t.id} />
                  <div>
                    <h3 className="text-sm font-semibold leading-snug sm:text-base">{t.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.start === t.end ? `S${t.start}` : `S${t.start}–S${t.end}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <PartChip part={t.part} />
                  <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {seen}/{tr.videos.length} visionnée{tr.videos.length > 1 ? 's' : ''}
                  </span>
                </div>
              </header>

              <div className="mb-4 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
                <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> Notions clés à maîtriser
                </p>
                <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
                  {tr.notions.map((n) => <li key={n}>{n}</li>)}
                </ul>
              </div>

              <VideoList taskKey={t.key} videos={tr.videos} openKey={openKey} onOpen={setOpenKey} />
            </article>
          );
        })}
      </div>
    </div>
  );
}
