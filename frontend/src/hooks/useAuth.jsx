import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setRole(null);
      setLoading(false);
      return null;
    }
    try {
      const data = await api.me();
      setUser(data.user);
      setRole(data.role);
      return data;
    } catch {
      setStoredToken(null);
      setUser(null);
      setRole(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const handleAuthSuccess = (res) => {
    setStoredToken(res.access_token);
    setUser(res.user);
    setRole(res.role);
    return res;
  };

  const login = async (credentials) => {
    const res = await api.login(credentials);
    return handleAuthSuccess(res);
  };

  const registerStudent = async (payload) => {
    const res = await api.registerStudent(payload);
    return handleAuthSuccess(res);
  };

  const registerEmployer = async (payload) => {
    const res = await api.registerEmployer(payload);
    return handleAuthSuccess(res);
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    setRole(null);
  };

  const updateUserLocal = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        loading,
        isAuthenticated: Boolean(user && role),
        login,
        registerStudent,
        registerEmployer,
        logout,
        refreshUser,
        updateUserLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
