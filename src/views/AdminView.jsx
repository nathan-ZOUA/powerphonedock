import { BellRing, LayoutDashboard, PlayCircle, ShieldCheck, TrendingUp, UserRound, Users } from 'lucide-react';
import GlobalTab from './admin/GlobalTab';
import SupervisionTab from './admin/SupervisionTab';
import TeamProgressTab from './admin/TeamProgressTab';
import TrainingTab from './admin/TrainingTab';
import AlertsTab from './admin/AlertsTab';
import SecurityTab from './admin/SecurityTab';
import MemberWorkspace from '../components/MemberWorkspace';
import { useAuth } from '../context/AuthContext';

export const ADMIN_TABS = [
  { id: 'global', label: 'Gantt Global', icon: LayoutDashboard },
  { id: 'team', label: 'Avancement Équipe', icon: TrendingUp },
  { id: 'supervision', label: 'Supervision Membres', icon: Users },
  { id: 'space', label: 'Mon Espace', icon: UserRound },
  { id: 'training', label: 'Formation Vidéo', icon: PlayCircle },
  { id: 'alerts', label: 'Alertes & Bilan du Jeudi', icon: BellRing },
  { id: 'security', label: 'Sécurité & PIN', icon: ShieldCheck },
];

/** Interface Chef de groupe : 6 onglets. */
export default function AdminView({ tab, setTab }) {
  const { user } = useAuth();

  return (
    <div className="space-y-5">
      <nav
        className="thin-scroll -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
        aria-label="Sections administrateur"
      >
        <div className="flex min-w-max gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900" role="tablist">
          {ADMIN_TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                id={`tab-${id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="admin-panel"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                  active
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </nav>

      <div id="admin-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'global' && <GlobalTab />}
        {tab === 'team' && <TeamProgressTab />}
        {tab === 'supervision' && <SupervisionTab />}
        {tab === 'space' && <MemberWorkspace memberId={user.id} showReminder defaultWeek="current" />}
        {tab === 'training' && <TrainingTab />}
        {tab === 'alerts' && <AlertsTab />}
        {tab === 'security' && <SecurityTab />}
      </div>
    </div>
  );
}
