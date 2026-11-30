import { createContext, useCallback, useContext, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  async function login(username, password) {
    const { data } = await api.post('/auth/login/', { username, password });
    localStorage.setItem('access', data.access);
    localStorage.setItem('refresh', data.refresh);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }

  async function register(form) {
    await api.post('/auth/register/', form);
  }

  function logout() {
    localStorage.clear();
    setUser(null);
  }

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me/');
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
    } catch {
      // ignore: the interceptor handles expired logins
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}