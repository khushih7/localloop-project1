import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        const data = await api.get('/auth/me');
        if (!active) return;
        setUser(data.user);
        setBusiness(data.business);
      } catch {
        setToken(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    setToken(data.token);
    setUser(data.user);
    setBusiness(data.business);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await api.post('/auth/register', payload);
    setToken(data.token);
    setUser(data.user);
    setBusiness(data.business);
    return data;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setBusiness(null);
  }, []);

  const refresh = useCallback(async () => {
    const data = await api.get('/auth/me');
    setUser(data.user);
    setBusiness(data.business);
    return data;
  }, []);

  const value = useMemo(
    () => ({
      user,
      business,
      loading,
      isAuthenticated: Boolean(user),
      isVendor: user?.role === 'vendor',
      isCustomer: user?.role === 'customer',
      login,
      register,
      logout,
      refresh,
      setUser,
      setBusiness,
    }),
    [user, business, loading, login, register, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
