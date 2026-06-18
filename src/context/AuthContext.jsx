import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, adminPortalAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(() => localStorage.getItem('bhm_token'));
  const [loading, setLoading] = useState(true);

  // Fetch current user profile on mount / token change
  useEffect(() => {
    if (!token) { setLoading(false); return; }
    authAPI.getMe()
      .then(({ data }) => setUser(data.user))
      .catch(() => { localStorage.removeItem('bhm_token'); setToken(null); })
      .finally(() => setLoading(false));
  }, [token]);

  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    localStorage.setItem('bhm_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const adminLogin = useCallback(async (credentials) => {
    const { data } = await adminPortalAPI.login(credentials);
    localStorage.setItem('bhm_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (formData) => {
    const { data } = await authAPI.register(formData);
    localStorage.setItem('bhm_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('bhm_token');
    setToken(null);
    setUser(null);
    window.location.href = '/login';
  }, []);

  const updateUser = useCallback((updated) => {
    setUser((prev) => ({ ...prev, ...updated }));
  }, []);

  const value = {
    user, token, loading,
    login, register, logout, updateUser, adminLogin,
    isAdmin:  user?.role === 'Admin',
    isOwner:  user?.role === 'Owner',
    isTenant: user?.role === 'Tenant',
    isAuthenticated: !!token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
