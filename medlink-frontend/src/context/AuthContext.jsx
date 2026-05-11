import { createContext, useContext, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('medlink_token'));
  const [hospital, setHospital] = useState(() => {
    const stored = localStorage.getItem('medlink_hospital');
    return stored ? JSON.parse(stored) : null;
  });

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

  const logout = () => {
    localStorage.removeItem('medlink_token');
    localStorage.removeItem('medlink_hospital');
    setToken(null);
    setHospital(null);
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
