'use client';

import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { authService } from '@/services/auth.service';
import type { User, Token } from '@/lib/types';
import api from '@/lib/api';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setToken: (token: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock user for development
const MOCK_USER: User = {
    id: "user_mock_123",
    name: "Usuário Mock",
    email: "mock@email.com",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
};
const MOCK_TOKEN = "mock_auth_token";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const setToken = (newToken: string | null) => {
    setTokenState(newToken);
    if (newToken) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('authToken', newToken);
      }
      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    } else {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('authToken');
      }
      delete api.defaults.headers.common['Authorization'];
    }
  };

  useEffect(() => {
    const checkUser = async () => {
        // --- Development Mock Logic ---
        // For development, we'll bypass the real auth flow and set a mock user.
        // In a real build, you would remove this block.
        setToken(MOCK_TOKEN);
        setUser(MOCK_USER);
        setIsLoading(false);
        return;
        // --- End of Mock Logic ---

        /*
        // Original logic
        const storedToken = localStorage.getItem('authToken');
        if (storedToken) {
            setToken(storedToken);
            try {
            const currentUser = await authService.getCurrentUser();
            setUser(currentUser);
            } catch (error) {
            console.error("Failed to fetch user, logging out", error);
            setToken(null);
            setUser(null);
            }
        }
        setIsLoading(false);
        */
    };
    checkUser();
  }, []);

  const login = async (email: string, password: string) => {
    // This will now be bypassed by the mock logic in useEffect
    const response: Token = await authService.login({ email, password });
    setToken(response.access_token);
    setUser(response.user);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!token, user, token, login, logout, isLoading, setToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
