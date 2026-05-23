import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('medlink_token'));
  const [hospital, setHospital] = useState(() => {
    const stored = localStorage.getItem('medlink_hospital');
    try {
      return stored ? JSON.parse(stored) : null;
    } catch {
      localStorage.removeItem('medlink_hospital');
      return null;
    }
  });

  const clearSession = useCallback(() => {
    localStorage.removeItem('medlink_token');
    localStorage.removeItem('medlink_hospital');
    sessionStorage.clear();
    setToken(null);
    setHospital(null);
  }, []);

  useEffect(() => {
    window.addEventListener('medlink:unauthorized', clearSession);
    return () => window.removeEventListener('medlink:unauthorized', clearSession);
  }, [clearSession]);

  const persistSession = (payload) => {
    localStorage.setItem('medlink_token', payload.token);
    localStorage.setItem('medlink_hospital', JSON.stringify(payload.hospital));
    setToken(payload.token);
    setHospital(payload.hospital);
  };

  const login = async (credentials) => {
    const response = await api.post('/auth/login.php', credentials);
    persistSession(response.data);
    return response;
  };

  const register = async (details) => {
    const response = await api.post('/auth/register.php', details);
    persistSession(response.data);
    return response;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout.php');
    } catch {
      // Client-side logout must succeed even if the PHP session endpoint is unavailable.
    } finally {
      clearSession();
    }
  };

  const updateHospital = (details) => {
    localStorage.setItem('medlink_hospital', JSON.stringify(details));
    setHospital(details);
  };

  const value = useMemo(
    () => ({
      token,
      hospital,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
      updateHospital,
    }),
    [token, hospital],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
