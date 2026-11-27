/**
 * Store « session locale » : l'état est conservé dans le localStorage du navigateur
 * (synchronisé entre onglets). Utilisé quand Firebase n'est pas configuré
 * ou indisponible. Même interface que le store Firebase.
 */
import { buildSeedUsers } from '../pin';

const STORAGE_KEY = 'ppd:state:v1';

const emptyState = () => ({
  users: {},
  progress: {},
  validations: {},
  issues: [],
  watched: {},
  history: {},
  subtasks: {},
  activity: {},
});

const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.users && Object.keys(parsed.users).length) return { ...emptyState(), ...parsed };
    }
  } catch {
    /* état corrompu : on repart d'un état propre */
  }
  const state = emptyState();
  buildSeedUsers().forEach((u) => (state.users[u.id] = u));
  return state;
}

export function createLocalStore() {
  let state = load();
  const listeners = new Set();

  const persist = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* quota dépassé ou stockage indisponible : l'état reste en mémoire */
    }
  };
  const commit = (next) => {
    state = next;
    persist();
    listeners.forEach((cb) => cb(state));
  };
  persist();

  const onStorage = (e) => {
    if (e.key !== STORAGE_KEY || !e.newValue) return;
    try {
      state = { ...emptyState(), ...JSON.parse(e.newValue) };
      listeners.forEach((cb) => cb(state));
    } catch {
      /* ignore */
    }
  };

  return {
    mode: 'local',

    subscribe(cb) {
      listeners.add(cb);
      if (listeners.size === 1) window.addEventListener('storage', onStorage);
      cb(state);
      return () => {
        listeners.delete(cb);
        if (!listeners.size) window.removeEventListener('storage', onStorage);
      };
    },

    async setProgress(memberId, taskKey, pct, { week, avg }) {
      commit({
        ...state,
        progress: { ...state.progress, [memberId]: { ...state.progress[memberId], [taskKey]: pct } },
        history: { ...state.history, [memberId]: { ...state.history[memberId], [week]: avg } },
        activity: { ...state.activity, [memberId]: Date.now() },
      });
    },

    /** `value` = horodatage de la coche, ou null pour décocher. */
    async setSubtask(memberId, taskKey, idx, value) {
      const memberSubs = { ...state.subtasks[memberId] };
      const taskSubs = { ...memberSubs[taskKey] };
      if (value) taskSubs[idx] = value;
      else delete taskSubs[idx];
      memberSubs[taskKey] = taskSubs;
      commit({ ...state, subtasks: { ...state.subtasks, [memberId]: memberSubs } });
    },

    async setValidation(memberId, taskKey, value) {
      const current = { ...state.validations[memberId] };
      if (value) current[taskKey] = value;
      else delete current[taskKey];
      commit({ ...state, validations: { ...state.validations, [memberId]: current } });
    },

    async addIssue(issue) {
      const full = { ...issue, id: newId(), status: 'open', createdAt: Date.now() };
      commit({ ...state, issues: [full, ...state.issues] });
    },

    async resolveIssue(id) {
      commit({
        ...state,
        issues: state.issues.map((i) => (i.id === id ? { ...i, status: 'resolved', resolvedAt: Date.now() } : i)),
      });
    },

    async setPin(memberId, pin) {
      commit({ ...state, users: { ...state.users, [memberId]: { ...state.users[memberId], pin } } });
    },

    async setWatched(key, checked) {
      const watched = { ...state.watched };
      if (checked) watched[key] = true;
      else delete watched[key];
      commit({ ...state, watched });
    },
  };
}
