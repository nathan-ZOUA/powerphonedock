import { useState } from 'react';
import { Check, Undo2, RotateCcw } from 'lucide-react';
import Modal from './Modal';
import { CodeChip } from './Badges';
import { memberName } from '../data/members';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';

/** Demande de correction : motif obligatoire, appliqué aux membres cochés. */
export function CorrectionModal({ task, memberIds, onClose }) {
  const { requestCorrection } = useData();
  const toast = useToast();
  const [selected, setSelected] = useState(memberIds);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const toggle = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const submit = async (e) => {
    e.preventDefault();
    if (!selected.length) return setError('Sélectionnez au moins un membre.');
    if (note.trim().length < 5) return setError('Indiquez le motif de la correction (5 caractères minimum).');
    setBusy(true);
    const results = await Promise.all(selected.map((id) => requestCorrection(id, task.key, note.trim())));
    setBusy(false);
    if (results.every(Boolean)) {
      toast.success('Correction demandée : avancement ramené à 90 %.');
      onClose();
    }
    return undefined;
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Demander une correction"
      subtitle={<span className="inline-flex items-center gap-2"><CodeChip id={task.id} />{task.title}</span>}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
          <button type="submit" form="correction-form" className="btn btn-warn" disabled={busy}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Demander la correction
          </button>
        </>
      }
    >
      <form id="correction-form" onSubmit={submit} className="space-y-4" noValidate>
        {memberIds.length > 1 && (
          <fieldset>
            <legend className="label">Membres concernés</legend>
            <div className="flex flex-wrap gap-3">
              {memberIds.map((id) => (
                <label key={id} className="inline-flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    checked={selected.includes(id)}
                    onChange={() => toggle(id)}
                  />
                  {memberName(id)}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <div>
          <label htmlFor="correction-note" className="label">Motif de la correction</label>
          <textarea
            id="correction-note"
            rows={4}
            className="input"
            placeholder="Ce qui doit être repris ou complété dans le livrable…"
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setError('');
            }}
          />
          {error && <p role="alert" className="mt-1 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          L'avancement du membre repasse à 90 % et le motif lui est affiché sur la tâche.
        </p>
      </form>
    </Modal>
  );
}

/** Boutons de validation d'un livrable pour un membre précis (supervision). */
export function ValidationActions({ task, memberId, status }) {
  const { validateTask, revokeValidation } = useData();
  const toast = useToast();
  const [correction, setCorrection] = useState(false);

  if (status === 'validated') {
    return (
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={async () => (await revokeValidation(memberId, task.key)) && toast.info('Validation annulée.')}
      >
        <Undo2 className="h-3.5 w-3.5" aria-hidden="true" /> Annuler la validation
      </button>
    );
  }
  if (status !== 'to_validate') return null;

  return (
    <>
      <button
        type="button"
        className="btn btn-success btn-sm"
        onClick={async () => (await validateTask(memberId, task.key)) && toast.success(`Livrable ${task.id} validé.`)}
      >
        <Check className="h-3.5 w-3.5" aria-hidden="true" /> Valider
      </button>
      <button type="button" className="btn btn-warn btn-sm" onClick={() => setCorrection(true)}>
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Demander une correction
      </button>
      {correction && <CorrectionModal task={task} memberIds={[memberId]} onClose={() => setCorrection(false)} />}
    </>
  );
}
