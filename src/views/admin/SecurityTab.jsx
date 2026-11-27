import { useState } from 'react';
import { Eye, EyeOff, KeyRound, RefreshCw, Save } from 'lucide-react';
import ConfirmModal from '../../components/ConfirmModal';
import { MEMBERS, ROLE_LABEL } from '../../data/members';
import { isValidPin, randomPin } from '../../lib/pin';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';

/** Onglet 6 : PIN personnel du chef + administration des PIN des 11 membres. */
export default function SecurityTab() {
  const { user, updateSessionPin } = useAuth();
  const { users, setPin } = useData();
  const toast = useToast();
  const [own, setOwn] = useState('');
  const [showOwn, setShowOwn] = useState(false);
  const [ownError, setOwnError] = useState('');
  const [revealed, setRevealed] = useState({});
  const [toReset, setToReset] = useState(null);

  /** Met à jour un PIN ; si c'est celui du chef connecté, sa session est conservée. */
  const applyPin = async (memberId, pin) => {
    const previous = users[memberId]?.pin;
    if (memberId === user.id) updateSessionPin(pin);
    const ok = await setPin(memberId, pin);
    if (!ok && memberId === user.id) updateSessionPin(previous);
    return ok;
  };

  const saveOwn = async (e) => {
    e.preventDefault();
    if (!isValidPin(own)) return setOwnError('Le code PIN doit comporter exactement 4 chiffres.');
    if (await applyPin(user.id, own)) {
      toast.success('Votre code PIN a été mis à jour.');
      setOwn('');
      setOwnError('');
    }
    return undefined;
  };

  const confirmReset = async () => {
    const member = toReset;
    setToReset(null);
    const used = Object.values(users).map((u) => u.pin);
    const pin = randomPin(used);
    if (await applyPin(member.id, pin)) {
      setRevealed((r) => ({ ...r, [member.id]: true }));
      toast.success(`Nouveau code PIN de ${member.name} : ${pin}`, 9000);
    }
  };

  return (
    <div className="space-y-5">
      <section className="card p-5" aria-label="Mon code PIN personnel">
        <h2 className="section-title flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-brand-600" aria-hidden="true" /> Mon code PIN personnel (Naj)
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Définissez votre propre code à 4 chiffres pour le compte administrateur.
        </p>
        <form onSubmit={saveOwn} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start" noValidate>
          <div className="sm:w-64">
            <label htmlFor="own-pin" className="label sr-only">Nouveau code PIN</label>
            <div className="relative">
              <input
                id="own-pin"
                className="input pr-11 tracking-[0.4em] placeholder:tracking-normal"
                type={showOwn ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                autoComplete="off"
                placeholder="4 chiffres"
                value={own}
                onChange={(e) => {
                  setOwn(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setOwnError('');
                }}
              />
              <button
                type="button"
                onClick={() => setShowOwn((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label={showOwn ? 'Masquer le code' : 'Afficher le code'}
              >
                {showOwn ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {ownError && <p role="alert" className="mt-1 text-sm text-rose-600 dark:text-rose-400">{ownError}</p>}
          </div>
          <button type="submit" className="btn btn-primary">
            <Save className="h-4 w-4" aria-hidden="true" /> Enregistrer mon PIN
          </button>
        </form>
      </section>

      <section className="card overflow-hidden" aria-label="Codes PIN des membres">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="section-title">Codes PIN des membres</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Révélez un code avec l'icône œil ; la réinitialisation en génère un nouveau immédiatement.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
              <tr>
                <th scope="col" className="px-5 py-2.5 font-semibold">Membre</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Rôle</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Code PIN</th>
                <th scope="col" className="px-5 py-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {MEMBERS.map((m) => {
                const pin = users[m.id]?.pin ?? '';
                const show = Boolean(revealed[m.id]);
                return (
                  <tr key={m.id}>
                    <td className="px-5 py-3 font-medium">{m.name}</td>
                    <td className="px-3 py-3">
                      <span className={`badge ${m.role === 'CHEF' ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                        {ROLE_LABEL[m.role]}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center gap-2">
                        <span className="w-14 font-mono tracking-widest tabular-nums">{show ? pin : '••••'}</span>
                        <button
                          type="button"
                          className="btn btn-ghost h-8 w-8 !p-0"
                          onClick={() => setRevealed((r) => ({ ...r, [m.id]: !r[m.id] }))}
                          aria-label={`${show ? 'Masquer' : 'Afficher'} le PIN de ${m.name}`}
                        >
                          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setToReset(m)}>
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Réinitialiser le PIN
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmModal
        open={Boolean(toReset)}
        title="Réinitialiser le code PIN"
        message={
          toReset
            ? `Un nouveau code à 4 chiffres sera généré pour ${toReset.name}. L'ancien code ne fonctionnera plus${
                toReset.id === user.id ? ' (votre session reste ouverte)' : " et la session ouverte de ce membre sera fermée"
              }.`
            : ''
        }
        confirmLabel="Générer un nouveau PIN"
        onConfirm={confirmReset}
        onCancel={() => setToReset(null)}
      />
    </div>
  );
}
