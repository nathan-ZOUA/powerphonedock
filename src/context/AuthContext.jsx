import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useData } from './DataContext';
import { useToast } from './ToastContext';

const SESSION_KEY = 'ppd:session';
const AuthContext = createContext(null);

const readSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
};

/** Session = { id, pin }. Le PIN y est conservé pour invalider la session s'il est modifié. */
export function AuthProvider({ children }) {
  const { users, ready, setSimWeek } = useData();
  const toast = useToast();
  const [session, setSession] = useState(readSession);

  const persist = useCallback((s) => {
    try {
      if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      /* stockage indisponible */
    }
    setSession(s);
  }, []);

  const logout = useCallback(() => {
    persist(null);
    setSimWeek(null);
  }, [persist, setSimWeek]);

  // Invalide la session si le compte a disparu ou si son PIN a été réinitialisé.
  useEffect(() => {
    if (!ready || !session) return;
    const u = users[session.id];
    if (!u || u.pin !== session.pin) {
      logout();
      toast.info('Votre code PIN a été modifié. Veuillez vous reconnecter.');
    }
  }, [users, ready, session, logout, toast]);

  /** `admin` = formulaire « Compte Admin » (réservé au chef). */
  const login = useCallback(
    (memberId, pin, { admin = false } = {}) => {
      const u = users[memberId];
      const roleOk = u && (admin ? u.role === 'CHEF' : u.role === 'MEMBRE');
      if (!roleOk || u.pin !== pin) return false;
      setSimWeek(null);
      persist({ id: u.id, pin: u.pin });
      return true;
    },
    [users, persist, setSimWeek],
  );

  const updateSessionPin = useCallback((pin) => {
    setSession((s) => {
      if (!s) return s;
      const next = { ...s, pin };
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const user = useMemo(() => {
    const u = session && users[session.id];
    return u ? { id: u.id, name: u.name, role: u.role } : null;
  }, [session, users]);

  const value = useMemo(
    () => ({ user, isChef: user?.role === 'CHEF', login, logout, updateSessionPin }),
    [user, login, logout, updateSessionPin],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
