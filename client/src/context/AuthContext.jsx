import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, tokenStore } from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));
  const [error, setError] = useState(null);

  // After a page refresh, use the saved token to load the account again
  const restore = useCallback(async () => {
    if (!tokenStore.get()) return;
    setLoading(true);
    setError(null);
    try {
      setUser((await authApi.me()).user);
    } catch (err) {
      if (err.status !== 401) setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    restore();
    const onExpired = () => setUser(null);
    window.addEventListener('session-expired', onExpired);
    return () => window.removeEventListener('session-expired', onExpired);
  }, [restore]);

  const startSession = ({ token, user: account }) => {
    tokenStore.set(token);
    setError(null);
    setUser(account);
    return account;
  };

  const value = {
    user,
    setUser,
    loading,
    error,
    restore,
    login: async (data) => startSession(await authApi.login(data)),
    register: async (data) => startSession(await authApi.register(data)),
    logout: () => {
      tokenStore.clear();
      setUser(null);
    },
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}
