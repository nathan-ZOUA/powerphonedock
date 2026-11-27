/**
 * Store Firebase : Firestore (temps réel) + Authentification anonyme.
 * Chargé dynamiquement uniquement si la configuration est renseignée.
 *
 * Collections :
 *   users/{memberId}        -> { id, name, role, pin }
 *   progress/{memberId}     -> { tasks: { [taskKey]: pct }, history: { [week]: avg },
 *                                subtasks: { [taskKey]: { [idx]: horodatage } }, updatedAt }
 *   validations/{memberId}  -> { [taskKey]: { status, note?, at } }
 *   issues/{id}             -> { memberId, taskKey, severity, description, status, createdAt }
 *   watched/naj             -> { [taskKey__videoId]: true }
 *   meta/seed               -> marqueur d'initialisation (évite les doubles semis)
 */
import { buildSeedUsers } from '../pin';

export async function createFirebaseStore(config) {
  const [{ initializeApp, getApps, getApp }, { getAuth, signInAnonymously }, fs] = await Promise.all([
    import('firebase/app'),
    import('firebase/auth'),
    import('firebase/firestore'),
  ]);

  const app = getApps().length ? getApp() : initializeApp(config);
  await signInAnonymously(getAuth(app));
  const db = fs.getFirestore(app);
  const { doc, collection, setDoc, updateDoc, onSnapshot, deleteField } = fs;

  // Semis initial des 11 comptes, une seule fois (transaction).
  await fs.runTransaction(db, async (tx) => {
    const metaRef = doc(db, 'meta', 'seed');
    const snap = await tx.get(metaRef);
    if (snap.exists()) return;
    tx.set(metaRef, { at: Date.now() });
    buildSeedUsers().forEach((u) => tx.set(doc(db, 'users', u.id), u));
  });

  return {
    mode: 'firebase',

    subscribe(cb, onError) {
      const parts = { users: {}, progress: {}, validations: {}, issues: [], watched: {}, history: {}, subtasks: {}, activity: {} };
      const ready = new Set();
      const SOURCES = 5;
      const emit = (name) => {
        ready.add(name);
        if (ready.size === SOURCES) cb({ ...parts });
      };
      const fail = (err) => onError?.(err);

      const unsubs = [
        onSnapshot(collection(db, 'users'), (snap) => {
          const users = {};
          snap.forEach((d) => (users[d.id] = { id: d.id, ...d.data() }));
          parts.users = users;
          emit('users');
        }, fail),
        onSnapshot(collection(db, 'progress'), (snap) => {
          const progress = {};
          const history = {};
          const subtasks = {};
          const activity = {};
          snap.forEach((d) => {
            const data = d.data();
            progress[d.id] = data.tasks ?? {};
            history[d.id] = data.history ?? {};
            subtasks[d.id] = data.subtasks ?? {};
            activity[d.id] = data.updatedAt ?? null;
          });
          parts.progress = progress;
          parts.history = history;
          parts.subtasks = subtasks;
          parts.activity = activity;
          emit('progress');
        }, fail),
        onSnapshot(collection(db, 'validations'), (snap) => {
          const validations = {};
          snap.forEach((d) => (validations[d.id] = d.data()));
          parts.validations = validations;
          emit('validations');
        }, fail),
        onSnapshot(collection(db, 'issues'), (snap) => {
          const issues = [];
          snap.forEach((d) => issues.push({ id: d.id, ...d.data() }));
          issues.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
          parts.issues = issues;
          emit('issues');
        }, fail),
        onSnapshot(collection(db, 'watched'), (snap) => {
          const watched = {};
          snap.forEach((d) => Object.assign(watched, d.data()));
          parts.watched = watched;
          emit('watched');
        }, fail),
      ];
      return () => unsubs.forEach((u) => u());
    },

    async setProgress(memberId, taskKey, pct, { week, avg }) {
      await setDoc(
        doc(db, 'progress', memberId),
        { tasks: { [taskKey]: pct }, history: { [String(week)]: avg }, updatedAt: Date.now() },
        { merge: true },
      );
    },

    /** `value` = horodatage de la coche, ou null pour décocher. */
    async setSubtask(memberId, taskKey, idx, value) {
      await setDoc(
        doc(db, 'progress', memberId),
        { subtasks: { [taskKey]: { [String(idx)]: value ?? deleteField() } } },
        { merge: true },
      );
    },

    async setValidation(memberId, taskKey, value) {
      await setDoc(
        doc(db, 'validations', memberId),
        { [taskKey]: value ?? deleteField() },
        { merge: true },
      );
    },

    async addIssue(issue) {
      const ref = doc(collection(db, 'issues'));
      await setDoc(ref, { ...issue, status: 'open', createdAt: Date.now() });
    },

    async resolveIssue(id) {
      await updateDoc(doc(db, 'issues', id), { status: 'resolved', resolvedAt: Date.now() });
    },

    async setPin(memberId, pin) {
      await updateDoc(doc(db, 'users', memberId), { pin });
    },

    async setWatched(key, checked) {
      await setDoc(doc(db, 'watched', 'naj'), { [key]: checked ? true : deleteField() }, { merge: true });
    },
  };
}
