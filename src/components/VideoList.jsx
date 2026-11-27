import { ExternalLink, Play, PlayCircle, X } from 'lucide-react';
import { embedUrl, videoKey, watchUrl } from '../data/training';
import { useData } from '../context/DataContext';

/**
 * Liste de vidéos d'une tâche : case « Visionnée » (synchronisée en base),
 * lecteur YouTube <iframe> 16:9 déplié à la demande (un seul ouvert à la fois,
 * géré par le parent via `openKey` / `onOpen`) et lien externe.
 */
export default function VideoList({ taskKey, videos, openKey, onOpen }) {
  const { watched, setWatched } = useData();

  return (
    <ul className="space-y-3">
      {videos.map((v) => {
        const key = videoKey(taskKey, v.id);
        const isOpen = openKey === key;
        const isWatched = Boolean(watched[key]);
        return (
          <li
            key={key}
            className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/40"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-medium leading-snug">{v.title}</p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {v.channel} · {v.duration}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-1 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    checked={isWatched}
                    onChange={(e) => setWatched(key, e.target.checked)}
                  />
                  Visionnée
                </label>
                <button
                  type="button"
                  className={`btn btn-sm ${isOpen ? 'btn-secondary' : 'btn-primary'}`}
                  onClick={() => onOpen(isOpen ? null : key)}
                  aria-expanded={isOpen}
                >
                  {isOpen ? <X className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
                  {isOpen ? 'Fermer le lecteur' : 'Suivre la vidéo'}
                </button>
                <a
                  className="btn btn-secondary btn-sm"
                  href={watchUrl(v.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> YouTube
                </a>
              </div>
            </div>

            {isOpen && (
              <div className="mt-3 aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
                <iframe
                  className="h-full w-full"
                  src={embedUrl(v.id)}
                  title={v.title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function VideoCountIcon() {
  return <PlayCircle className="h-4 w-4" aria-hidden="true" />;
}
