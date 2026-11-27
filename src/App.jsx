import { useState } from 'react';
import { BellRing } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { DataProvider, useData } from './context/DataContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginScreen from './components/LoginScreen';
import TopBar from './components/TopBar';
import MilestoneBanner from './components/MilestoneBanner';
import NotificationsPanel from './components/NotificationsPanel';
import MemberView from './views/MemberView';
import AdminView from './views/AdminView';
import { getPct, isOverdue, globalStats } from './lib/calc';
import { TASKS_BY_MEMBER } from './data/tasks';

/** Compte du badge de la cloche : rappels (membre) ou alertes à traiter (chef). */
function useBellCount() {
  const { user, isChef } = useAuth();
  const { data, time } = useData();
  const mine = TASKS_BY_MEMBER[user.id] ?? [];
  const reminders = mine.filter(
    (t) =>
      getPct(data, user.id, t.key) < 100 &&
      ((t.start <= time.week && time.week <= t.end) || isOverdue(data, user.id, t, time.week)),
  ).length;
  if (!isChef) return reminders;
  const s = globalStats(data);
  return s.openIssues + s.toValidate + (time.isThursday ? 1 : 0);
}

function Shell() {
  const { isChef } = useAuth();
  const { time } = useData();
  const [tab, setTab] = useState('global');
  const [panel, setPanel] = useState(false);
  const bell = useBellCount();

  return (
    <div className="min-h-screen">
      <TopBar bellCount={bell} onBell={() => setPanel(true)} />
      <MilestoneBanner />

      {isChef && time.isThursday && (
        <div className="border-b border-brand-200 bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
            <p className="flex items-center gap-2 text-sm font-medium text-brand-800 dark:text-brand-200">
              <BellRing className="h-4 w-4" aria-hidden="true" /> C'est jeudi : le bilan hebdomadaire est prêt.
            </p>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setTab('alerts')}>
              Ouvrir le bilan du jeudi
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {isChef ? <AdminView tab={tab} setTab={setTab} /> : <MemberView />}
      </main>

      <NotificationsPanel open={panel} onClose={() => setPanel(false)} onNavigate={setTab} />
    </div>
  );
}

function Gate() {
  const { user } = useAuth();
  const { ready } = useData();
  if (!user) return <LoginScreen />;
  if (!ready) return null;
  return <Shell />;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <DataProvider>
          <AuthProvider>
            <Gate />
          </AuthProvider>
        </DataProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
