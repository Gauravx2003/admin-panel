import { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { ADMIN_PROFILE_KEY, ADMIN_TOKEN_KEY } from '../constants/storageKeys';
import apiClient from '../lib/apiClient';

type AdminProfile = {
  name: string;
  email: string;
};

interface AuthContextValue {
  token: string | null;
  admin: AdminProfile | null;
  isAuthenticating: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem(ADMIN_TOKEN_KEY);
    const storedProfile = localStorage.getItem(ADMIN_PROFILE_KEY);

    if (storedToken) {
      setToken(storedToken);
    }

    if (storedProfile) {
      try {
        setAdmin(JSON.parse(storedProfile));
      } catch {
        localStorage.removeItem(ADMIN_PROFILE_KEY);
      }
    }

    setIsAuthenticating(false);
  }, []);

  const login = useCallback(async ({ email, password }: { email: string; password: string }) => {
    const response = await apiClient.post('/admin/login', { email, password });
    const { token: accessToken, admin: adminProfile } = response.data.data;

    localStorage.setItem(ADMIN_TOKEN_KEY, accessToken);
    localStorage.setItem(ADMIN_PROFILE_KEY, JSON.stringify(adminProfile));

    setToken(accessToken);
    setAdmin(adminProfile);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_PROFILE_KEY);
    setToken(null);
    setAdmin(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        admin,
        isAuthenticating,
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
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};


