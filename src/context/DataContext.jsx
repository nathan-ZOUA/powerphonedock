import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfig, isFirebaseConfigured } from '../lib/firebaseConfig';
import { createLocalStore } from '../lib/stores/localStore';
import { getTimeContext } from '../lib/dates';
import { getValidation, memberProgress } from '../lib/calc';
import { useToast } from './ToastContext';

const DataContext = createContext(null);

const EMPTY = { users: {}, progress: {}, validations: {}, issues: [], watched: {}, history: {}, subtasks: {}, activity: {} };
const CLOUD_TIMEOUT_MS = 10000;

const withTimeout = (promise, ms) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);

/**
 * Fournit l'état synchronisé + les actions d'écriture.
 * - Firebase configuré et joignable : synchronisation temps réel (Firestore).
 * - Sinon (ou en cas d'échec) : bascule automatique en session locale.
 */
export function DataProvider({ children }) {
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [data, setData] = useState(EMPTY);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState('local');
  const [now, setNow] = useState(() => new Date());
  const [simWeek, setSimWeekState] = useState(() => {
    const v = Number(sessionStorage.getItem('ppd:simWeek'));
    return v >= 1 && v <= 13 ? v : null;
  });

  const storeRef = useRef(null);
  const dataRef = useRef(data);
  dataRef.current = data;

  // ── Connexion au store (Firebase ou local) ───────────────────────────────
  useEffect(() => {
    let cancelled = false;
    let unsub = () => {};
    let timer;

    const activate = (store) => {
      unsub();
      clearTimeout(timer);
      storeRef.current = store;
      setMode(store.mode);
      let received = false;

      const fallbackToLocal = (reason) => {
        if (cancelled || store.mode === 'local') return;
        console.warn('[PowerPhoneDock] Firebase indisponible, bascule en local :', reason);
        toastRef.current.info('Synchronisation cloud indisponible : session locale activée.');
        activate(createLocalStore());
      };

      if (store.mode === 'firebase') {
        timer = setTimeout(() => !received && fallbackToLocal('timeout'), CLOUD_TIMEOUT_MS);
      }
      unsub = store.subscribe(
        (next) => {
          received = true;
          clearTimeout(timer);
          setData(next);
          setReady(true);
        },
        (err) => fallbackToLocal(err),
      );
    };

    (async () => {
      if (isFirebaseConfigured) {
        try {
          const { createFirebaseStore } = await import('../lib/stores/firebaseStore');
          const store = await withTimeout(createFirebaseStore(firebaseConfig), CLOUD_TIMEOUT_MS);
          if (cancelled) return;
          activate(store);
          return;
        } catch (err) {
          console.warn('[PowerPhoneDock] Initialisation Firebase impossible :', err);
          if (!cancelled) toastRef.current.info('Synchronisation cloud indisponible : session locale activée.');
        }
      }
      if (!cancelled) activate(createLocalStore());
    })();

    return () => {
      cancelled = true;
      unsub();
      clearTimeout(timer);
    };
  }, []);

  // Rafraîchit la date toutes les 5 minutes (changement de jour, jeudi, jalons).
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 5 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  const time = useMemo(() => getTimeContext(now, simWeek), [now, simWeek]);
  const timeRef = useRef(time);
  timeRef.current = time;

  const setSimWeek = useCallback((week) => {
    const value = week ? Number(week) : null;
    setSimWeekState(value);
    if (value) sessionStorage.setItem('ppd:simWeek', String(value));
    else sessionStorage.removeItem('ppd:simWeek');
  }, []);

  // ── Actions ──────────────────────────────────────────────────────────────
  const run = useCallback(async (fn, errorMessage = 'Action impossible. Veuillez réessayer.') => {
    try {
      await fn(storeRef.current);
      return true;
    } catch (err) {
      console.error(err);
      toastRef.current.error(errorMessage);
      return false;
    }
  }, []);

  /** Moyenne du membre après modification d'un slider (alimente la courbe réelle). */
  const averageAfter = (memberId, taskKey, pct) => {
    const d = dataRef.current;
    const next = {
      ...d,
      progress: { ...d.progress, [memberId]: { ...d.progress[memberId], [taskKey]: pct } },
    };
    return Math.round(memberProgress(next, memberId));
  };

  const updateProgress = useCallback(
    (memberId, taskKey, pct) => {
      const avg = averageAfter(memberId, taskKey, pct);
      const v = getValidation(dataRef.current, memberId, taskKey);
      return run(async (s) => {
        await s.setProgress(memberId, taskKey, pct, { week: timeRef.current.week, avg });
        // Une validation devient caduque si l'avancement baisse ; une demande de
        // correction est soldée quand le membre repasse à 100 %.
        if (v && ((v.status === 'validated' && pct < 100) || (v.status === 'correction' && pct >= 100))) {
          await s.setValidation(memberId, taskKey, null);
        }
      }, "Impossible d'enregistrer l'avancement.");
    },
    [run],
  );

  const validateTask = useCallback(
    async (memberId, taskKey) => {
      if ((dataRef.current.progress[memberId]?.[taskKey] ?? 0) < 100) return false;
      return run((s) => s.setValidation(memberId, taskKey, { status: 'validated', at: Date.now() }));
    },
    [run],
  );

  const revokeValidation = useCallback(
    (memberId, taskKey) => run((s) => s.setValidation(memberId, taskKey, null)),
    [run],
  );

  const requestCorrection = useCallback(
    (memberId, taskKey, note) => {
      const avg = averageAfter(memberId, taskKey, 90);
      return run(async (s) => {
        await s.setProgress(memberId, taskKey, 90, { week: timeRef.current.week, avg });
        await s.setValidation(memberId, taskKey, { status: 'correction', note, at: Date.now() });
      });
    },
    [run],
  );

  /**
   * Coche / décoche une sous-tâche. L'avancement de la tâche est recalculé
   * automatiquement (sous-tâches faites / total, arrondi à 5 %).
   */
  const toggleSubtask = useCallback(
    async (memberId, task, idx, checked) => {
      const current = { ...(dataRef.current.subtasks?.[memberId]?.[task.key] ?? {}) };
      const stamp = Date.now();
      if (checked) current[idx] = stamp;
      else delete current[idx];
      const done = task.subtasks.filter((s) => current[s.idx]).length;
      const pct = Math.round((done / task.subtasks.length) * 20) * 5;
      const ok = await run(
        (s) => s.setSubtask(memberId, task.key, idx, checked ? stamp : null),
        "Impossible d'enregistrer la sous-tâche.",
      );
      if (ok) await updateProgress(memberId, task.key, pct);
      return ok;
    },
    [run, updateProgress],
  );

  const addIssue = useCallback(
    (issue) => run((s) => s.addIssue(issue), "Impossible d'envoyer le signalement."),
    [run],
  );
  const resolveIssue = useCallback((id) => run((s) => s.resolveIssue(id)), [run]);
  const setPin = useCallback((memberId, pin) => run((s) => s.setPin(memberId, pin)), [run]);
  const setWatched = useCallback((key, checked) => run((s) => s.setWatched(key, checked)), [run]);

  const value = useMemo(
    () => ({
      ...data,
      data,
      ready,
      mode,
      time,
      simWeek,
      setSimWeek,
      updateProgress,
      toggleSubtask,
      validateTask,
      revokeValidation,
      requestCorrection,
      addIssue,
      resolveIssue,
      setPin,
      setWatched,
    }),
    [data, ready, mode, time, simWeek, setSimWeek, updateProgress, toggleSubtask, validateTask, revokeValidation, requestCorrection, addIssue, resolveIssue, setPin, setWatched],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
