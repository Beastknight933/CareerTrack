import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(authService.getStoredAdmin());
  const [isAuthenticated, setIsAuthenticated] = useState(authService.hasToken());
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const verifySession = async () => {
      if (authService.hasToken()) {
        try {
          const res = await authService.getMe();
          if (res.data?.admin) {
            setAdmin(res.data.admin);
            setIsAuthenticated(true);
          }
        } catch (err) {
          console.warn('Session verification failed, logging out:', err.message);
          await authService.logout();
          setAdmin(null);
          setIsAuthenticated(false);
        }
      } else {
        setAdmin(null);
        setIsAuthenticated(false);
      }
      setIsLoading(false);
    };

    verifySession();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await authService.login(email, password);
      setAdmin(res.data.admin);
      setIsAuthenticated(true);
      showToast('success', `Welcome back, ${res.data.admin.name}!`);
      return res;
    } catch (err) {
      showToast('error', err.message || 'Login failed. Please check credentials.');
      throw err;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      showToast('info', 'You have been logged out.');
    } finally {
      setAdmin(null);
      setIsAuthenticated(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated,
        isLoading,
        login,
        logout,
      }}
    >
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
