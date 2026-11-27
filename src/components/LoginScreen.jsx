import { useEffect, useState } from 'react';
import { ArrowLeft, Cloud, HardDrive, Lock, PlugZap } from 'lucide-react';
import { REGULAR_MEMBERS } from '../data/members';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import ThemeToggle from './ThemeToggle';

const LOCK_KEY = 'ppd:lock';
const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 30;

const readLock = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCK_KEY)) ?? { fails: 0, until: 0 };
  } catch {
    return { fails: 0, until: 0 };
  }
};

/** Écran de connexion : membres (liste + PIN) ou compte administrateur (chef). */
export default function LoginScreen() {
  const { login } = useAuth();
  const { ready, mode } = useData();
  const [adminMode, setAdminMode] = useState(false);
  const [memberId, setMemberId] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [remaining, setRemaining] = useState(() => Math.max(0, Math.ceil((readLock().until - Date.now()) / 1000)));

  // Compte à rebours du verrouillage temporaire après trop d'essais.
  useEffect(() => {
    if (remaining <= 0) return undefined;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((readLock().until - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) setError('');
    }, 500);
    return () => clearInterval(id);
  }, [remaining]);

  const switchMode = (admin) => {
    setAdminMode(admin);
    setPin('');
    setError('');
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (remaining > 0 || !ready) return;
    const id = adminMode ? 'naj' : memberId;
    if (!id) return setError('Sélectionnez votre nom.');
    if (!/^\d{4}$/.test(pin)) return setError('Le code PIN comporte 4 chiffres.');

    if (login(id, pin, { admin: adminMode })) {
      localStorage.removeItem(LOCK_KEY);
      return undefined;
    }
    const lock = readLock();
    const fails = lock.fails + 1;
    if (fails >= MAX_ATTEMPTS) {
      const until = Date.now() + LOCK_SECONDS * 1000;
      localStorage.setItem(LOCK_KEY, JSON.stringify({ fails: 0, until }));
      setRemaining(LOCK_SECONDS);
      setError('');
    } else {
      localStorage.setItem(LOCK_KEY, JSON.stringify({ fails, until: 0 }));
      setError('Identifiants incorrects.');
    }
    setPin('');
    return undefined;
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/30">
            <PlugZap className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight">PowerPhoneDock</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Supervision de l'équipe SolarDock</p>
        </div>

        <form onSubmit={onSubmit} className="card p-6" noValidate>
          <h2 className="mb-4 text-base font-semibold">
            {adminMode ? 'Accès administrateur' : 'Connexion'}
          </h2>

          <div className="space-y-4">
            {adminMode ? (
              <div className="flex items-center gap-3 rounded-xl bg-slate-100 px-3.5 py-2.5 dark:bg-slate-800">
                <Lock className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <span className="text-sm">
                  <span className="font-medium">Naj</span>
                  <span className="text-slate-500 dark:text-slate-400"> — Chef de groupe</span>
                </span>
              </div>
            ) : (
              <div>
                <label htmlFor="member" className="label">Membre</label>
                <select
                  id="member"
                  className="input"
                  value={memberId}
                  onChange={(e) => {
                    setMemberId(e.target.value);
                    setError('');
                  }}
                >
                  <option value="">Sélectionner votre nom</option>
                  {REGULAR_MEMBERS.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="pin" className="label">Code PIN</label>
              <input
                id="pin"
                className="input tracking-[0.5em]"
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                autoComplete="off"
                placeholder="••••"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setError('');
                }}
                aria-describedby="login-error"
              />
            </div>

            <p id="login-error" role="alert" className="min-h-[1.25rem] text-sm text-rose-600 dark:text-rose-400">
              {remaining > 0 ? `Trop de tentatives. Réessayez dans ${remaining} s.` : error}
            </p>

            <button type="submit" className="btn btn-primary w-full py-2.5" disabled={!ready || remaining > 0}>
              {ready ? 'Se connecter' : 'Chargement…'}
            </button>
          </div>

          <div className="mt-5 flex justify-end">
            {adminMode ? (
              <button
                type="button"
                onClick={() => switchMode(false)}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                <ArrowLeft className="h-3 w-3" aria-hidden="true" /> Connexion membre
              </button>
            ) : (
              <button
                type="button"
                onClick={() => switchMode(true)}
                className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                Compte Admin
              </button>
            )}
          </div>
        </form>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          {mode === 'firebase' ? (
            <><Cloud className="h-3.5 w-3.5" aria-hidden="true" /> Synchronisation temps réel</>
          ) : (
            <><HardDrive className="h-3.5 w-3.5" aria-hidden="true" /> Session locale</>
          )}
        </p>
      </div>
    </div>
  );
}
