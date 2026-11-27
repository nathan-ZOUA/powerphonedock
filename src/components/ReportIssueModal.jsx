import { useState } from 'react';
import { Send } from 'lucide-react';
import Modal from './Modal';
import { CodeChip } from './Badges';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';

const LEVELS = [
  { id: 'modere', label: 'Modéré', hint: 'Je peux avancer mais avec du retard ou une gêne.' },
  { id: 'bloquant', label: 'Bloquant', hint: 'Je ne peux plus avancer sans aide.' },
];

/** Signalement ciblé à Naj : gravité + description détaillée. */
export default function ReportIssueModal({ task, memberId, onClose }) {
  const { addIssue } = useData();
  const toast = useToast();
  const [severity, setSeverity] = useState('modere');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!task) return null;

  const submit = async (e) => {
    e.preventDefault();
    const text = description.trim();
    if (text.length < 10) return setError('Décrivez le problème en au moins 10 caractères.');
    setBusy(true);
    const ok = await addIssue({ memberId, taskKey: task.key, severity, description: text });
    setBusy(false);
    if (ok) {
      toast.success('Signalement envoyé à Naj.');
      onClose();
    }
    return undefined;
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Signaler un problème"
      subtitle={<span className="inline-flex items-center gap-2"><CodeChip id={task.id} />{task.title}</span>}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
          <button type="submit" form="report-form" className="btn btn-primary" disabled={busy}>
            <Send className="h-4 w-4" aria-hidden="true" /> Envoyer à Naj
          </button>
        </>
      }
    >
      <form id="report-form" onSubmit={submit} className="space-y-4" noValidate>
        <fieldset>
          <legend className="label">Niveau de gravité</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {LEVELS.map((l) => (
              <label
                key={l.id}
                className={`cursor-pointer rounded-xl border p-3 text-sm transition ${
                  severity === l.id
                    ? l.id === 'bloquant'
                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/10'
                      : 'border-amber-500 bg-amber-50 dark:bg-amber-500/10'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                }`}
              >
                <input
                  type="radio"
                  name="severity"
                  className="sr-only"
                  checked={severity === l.id}
                  onChange={() => setSeverity(l.id)}
                />
                <span className="block font-semibold">{l.label}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{l.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="issue-desc" className="label">Description détaillée</label>
          <textarea
            id="issue-desc"
            rows={5}
            className="input"
            placeholder="Que se passe-t-il ? Qu'avez-vous essayé ? De quoi avez-vous besoin ?"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setError('');
            }}
          />
          {error && <p role="alert" className="mt-1 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
        </div>
      </form>
    </Modal>
  );
}
