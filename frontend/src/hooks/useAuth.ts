import { useState, useEffect } from 'react';

const AUTH_STORAGE_KEY = 'task_manager_auth';

type AuthCredentials = {
  username: string;
  password: string;
};

export const useAuth = () => {
  const [credentials, setCredentials] = useState<AuthCredentials | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      try {
        setCredentials(JSON.parse(stored));
      } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || 'Invalid credentials.');
    }

    const creds = { username, password };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(creds));
    setCredentials(creds);
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setCredentials(null);
  };

  const getAuthHeader = (): string | null => {
    if (!credentials) return null;
    return `Basic ${btoa(`${credentials.username}:${credentials.password}`)}`;
  };

  return {
    credentials,
    isAuthenticated: !!credentials,
    isLoading,
    login,
    logout,
    getAuthHeader,
  };
};

