import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('carepin_token');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .getMe()
      .then((res) => setUser(res.user))
      .catch(() => {
        localStorage.removeItem('carepin_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  function setSession(token, userData) {
    localStorage.setItem('carepin_token', token);
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem('carepin_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, setSession, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
