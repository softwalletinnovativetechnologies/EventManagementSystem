import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getMe } from '../api/api.js';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('eventpulse_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('eventpulse_token');
      if (storedToken) {
        try {
          const res = await getMe();
          setUser(res.user);
        } catch (e) {
          console.warn('Session expired or invalid token');
          localStorage.removeItem('eventpulse_token');
          setToken(null);
          setUser(null);
        }
      } else {
        // Start unauthenticated so users see the public events showcase
        setUser(null);
        setToken(null);
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, pass) => {
    const res = await loginUser({ email, password: pass });
    if (res.token) {
      localStorage.setItem('eventpulse_token', res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const register = async (data) => {
    const res = await registerUser(data);
    if (res.token && res.user) {
      localStorage.setItem('eventpulse_token', res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const logout = () => {
    localStorage.removeItem('eventpulse_token');
    setToken(null);
    setUser(null);
  };

  const quickLogin = async (role) => {
    if (role === 'Admin') {
      await login('admin@eventpulse.ai', 'password123');
    } else if (role === 'Speaker') {
      await login('elena.rostova@nexus.ai', 'password123');
    } else if (role === 'Attendee') {
      await login('jordan.miller@techpulse.dev', 'password123');
    } else if (role === 'PendingSpeaker') {
      await login('sophia.l@quantedge.tech', 'password123');
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, setUser, quickLogin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
