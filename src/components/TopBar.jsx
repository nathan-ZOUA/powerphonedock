import { Bell, Cloud, HardDrive, LogOut, PlugZap } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { Avatar } from './Badges';
import { ROLE_LABEL } from '../data/members';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export default function TopBar({ bellCount, onBell }) {
  const { user, logout } = useAuth();
  const { mode, time } = useData();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
            <PlugZap className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold">PowerPhoneDock</p>
            <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">Projet SolarDock</p>
          </div>
          <span className="badge ml-1 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300" title="Semaine courante">
            S{time.week}/13
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="hidden items-center gap-1.5 text-xs text-slate-500 md:inline-flex dark:text-slate-400"
            title={mode === 'firebase' ? 'Données synchronisées en temps réel (Firebase)' : 'Données enregistrées dans ce navigateur'}
          >
            {mode === 'firebase' ? <Cloud className="h-4 w-4" aria-hidden="true" /> : <HardDrive className="h-4 w-4" aria-hidden="true" />}
            {mode === 'firebase' ? 'Temps réel' : 'Session locale'}
          </span>

          <ThemeToggle />

          <button
            type="button"
            onClick={onBell}
            className="btn btn-secondary relative h-10 w-10 !p-0"
            aria-label={`Notifications${bellCount ? ` (${bellCount})` : ''}`}
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            {bellCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">
                {bellCount}
              </span>
            )}
          </button>

          <div className="ml-1 hidden items-center gap-2.5 border-l border-slate-200 pl-3 sm:flex dark:border-slate-700">
            <Avatar name={user.name} />
            <div className="leading-tight">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{ROLE_LABEL[user.role]}</p>
            </div>
          </div>

          <button type="button" onClick={logout} className="btn btn-secondary h-10 w-10 !p-0" aria-label="Se déconnecter" title="Se déconnecter">
            <LogOut className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
