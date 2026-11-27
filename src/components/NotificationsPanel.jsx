import { BellRing, ClipboardCheck, ShieldAlert } from 'lucide-react';
import Modal from './Modal';
import { ReminderContent } from './ReminderDrawer';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { globalStats } from '../lib/calc';
import { formatDateLong } from '../lib/dates';

function Notice({ icon: Icon, tone, title, children, action, onAction }) {
  const tones = {
    amber: 'border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10',
    rose: 'border-rose-200 bg-rose-50 dark:border-rose-500/30 dark:bg-rose-500/10',
    brand: 'border-brand-200 bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10',
  };
  return (
    <div className={`rounded-xl border p-3.5 ${tones[tone]}`}>
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="h-4 w-4" aria-hidden="true" /> {title}
      </p>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{children}</p>
      {action && (
        <button type="button" className="btn btn-secondary btn-sm mt-2.5" onClick={onAction}>{action}</button>
      )}
    </div>
  );
}

/** Cloche : rappel de la semaine (membre) ; alertes, validations et bilan du jeudi (chef). */
export default function NotificationsPanel({ open, onClose, onNavigate }) {
  const { user, isChef } = useAuth();
  const { data, time } = useData();
  const stats = globalStats(data);

  const go = (tab) => {
    onNavigate(tab);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} variant="drawer" title="Notifications" subtitle={`Semaine S${time.week}`}>
      <div className="space-y-6">
        {isChef && (
          <div className="space-y-3">
            {time.isThursday && (
              <Notice
                icon={BellRing}
                tone="brand"
                title="Bilan du jeudi disponible"
                action="Consulter le bilan"
                onAction={() => go('alerts')}
              >
                {formatDateLong(time.date)} : faites le point avec toute l'équipe.
              </Notice>
            )}
            <Notice
              icon={ShieldAlert}
              tone={stats.openIssues ? 'rose' : 'brand'}
              title={`Signalements ouverts : ${stats.openIssues}`}
              action={stats.openIssues ? 'Voir les signalements' : undefined}
              onAction={() => go('alerts')}
            >
              {stats.openIssues ? 'Des membres attendent votre réponse.' : 'Aucun problème signalé en ce moment.'}
            </Notice>
            <Notice
              icon={ClipboardCheck}
              tone={stats.toValidate ? 'amber' : 'brand'}
              title={`Tâches à valider : ${stats.toValidate}`}
              action={stats.toValidate ? 'Ouvrir le Gantt global' : undefined}
              onAction={() => go('global')}
            >
              {stats.toValidate ? 'Des livrables à 100 % attendent votre contrôle.' : 'Aucun livrable en attente de validation.'}
            </Notice>
            <h3 className="pt-2 text-sm font-semibold">Mon rappel de la semaine</h3>
          </div>
        )}
        <ReminderContent memberId={user.id} />
      </div>
    </Modal>
  );
}
