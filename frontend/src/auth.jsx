import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from './api';
import AuthModal from './components/AuthModal';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only "checking" if there's a stored token to verify
  const [checking, setChecking] = useState(() => !!api.getToken());
  const [modalMode, setModalMode] = useState(null); // 'login' | 'register' | null

  useEffect(() => {
    if (!api.getToken()) return;
    api.getMe()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener(api.AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(api.AUTH_EXPIRED_EVENT, onExpired);
  }, []);

  const refreshUser = useCallback(() => {
    if (api.getToken()) api.getMe().then(setUser).catch(() => {});
  }, []);

  const value = useMemo(() => ({
    user,
    checking,
    openAuth: (mode = 'login') => setModalMode(mode),
    /** Run `fn` if signed in, otherwise prompt to log in. */
    requireAuth: fn => (...args) => (user ? fn(...args) : setModalMode('login')),
    refreshUser,
    async logout() {
      await api.logout().catch(() => {});
      setUser(null);
    },
  }), [user, checking, refreshUser]);

  const onAuthenticated = u => {
    setUser(u);
    setModalMode(null);
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      {modalMode && (
        <AuthModal
          mode={modalMode}
          onModeChange={setModalMode}
          onClose={() => setModalMode(null)}
          onAuthenticated={onAuthenticated}
        />
      )}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
