import { useState } from 'react';
import { CalendarDays, Package, ListChecks, Users, BookOpen } from 'lucide-react';
import Modal from './Modal';
import VideoList from './VideoList';
import { CodeChip, PartChip } from './Badges';
import { PARTS } from '../data/project';
import { memberName } from '../data/members';
import { TRAINING } from '../data/training';
import { formatDateShort, weekEndDate, weekStartDate } from '../lib/dates';
import { useAuth } from '../context/AuthContext';

/** Fenêtre « Détailler » : livrable, détails d'exécution, semaines, coéquipiers (+ vidéos pour le chef). */
export default function TaskDetailModal({ task, onClose }) {
  const { isChef } = useAuth();
  const [openVideo, setOpenVideo] = useState(null);
  if (!task) return null;
  const training = isChef ? TRAINING[task.key] : null;

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={
        <span className="flex flex-wrap items-center gap-2">
          <CodeChip id={task.id} /> {task.title}
        </span>
      }
      subtitle={`Partie ${task.part} — ${PARTS[task.part]}`}
    >
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
            <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> Plage de semaines
            </p>
            <p className="text-sm font-medium">
              {task.start === task.end ? `S${task.start}` : `S${task.start} → S${task.end}`}
              <span className="font-normal text-slate-500 dark:text-slate-400">
                {' '}
                ({formatDateShort(weekStartDate(task.start))} au {formatDateShort(weekEndDate(task.end))})
              </span>
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
            <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <Users className="h-3.5 w-3.5" aria-hidden="true" /> Équipe assignée
            </p>
            <div className="flex flex-wrap gap-1.5">
              {task.assignees.map((id) => (
                <span key={id} className="badge bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  {memberName(id)}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-4 dark:border-brand-500/30 dark:bg-brand-500/10">
          <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">
            <Package className="h-3.5 w-3.5" aria-hidden="true" /> Livrable attendu
          </p>
          <p className="text-sm font-medium">{task.deliverable}</p>
        </div>

        <div>
          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
            <ListChecks className="h-4 w-4 text-slate-500" aria-hidden="true" /> Sous-tâches (détails d'exécution)
          </p>
          <ol className="space-y-2">
            {task.subtasks.map((s) => (
              <li key={s.idx} className="flex gap-3 text-sm text-slate-700 dark:text-slate-300">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[11px] font-semibold dark:bg-slate-700">
                  {s.idx + 1}
                </span>
                <span className="min-w-0 flex-1">{s.label}</span>
                <span className="badge h-fit shrink-0 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {s.start === s.end ? `S${s.start}` : `S${s.start}–S${s.end}`}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {training && (
          <div className="space-y-4 border-t border-slate-200 pt-5 dark:border-slate-800">
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <BookOpen className="h-4 w-4 text-slate-500" aria-hidden="true" /> Notions clés à maîtriser
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
                {training.notions.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">Tutoriels vidéo</p>
              <VideoList taskKey={task.key} videos={training.videos} openKey={openVideo} onOpen={setOpenVideo} />
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
