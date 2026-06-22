import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

const API_BASE = "https://buzzlie-2.onrender.com";

export interface User {
  id: number;
  login: string | null;
  username: string;
  avatar: string | null;
  bio: string | null;
  is_admin: boolean;
  muted_until: string | null;
  username_changed_at?: string | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (loginVal: string, password: string) => Promise<void>;
  register: (loginVal: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  getToken: () => string | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = "buzzlie_token";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, token: null, loading: true });

  useEffect(() => {
    AsyncStorage.getItem(TOKEN_KEY).then(async (token) => {
      if (token) {
        try {
          const res = await fetch(`${API_BASE}/api/users/me`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const user: User = await res.json();
            setState({ user, token, loading: false });
            return;
          }
        } catch {}
        await AsyncStorage.removeItem(TOKEN_KEY);
      }
      setState({ user: null, token: null, loading: false });
    });
  }, []);

  const login = async (loginVal: string, password: string) => {
    const res = await fetch(`${API_BASE}/api/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login: loginVal, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Ошибка входа");
    await AsyncStorage.setItem(TOKEN_KEY, data.access_token);
    setState({ user: data.user, token: data.access_token, loading: false });
  };

  const register = async (loginVal: string, username: string, password: string) => {
    const res = await fetch(`${API_BASE}/api/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login: loginVal, username, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Ошибка регистрации");
    await AsyncStorage.setItem(TOKEN_KEY, data.access_token);
    setState({ user: data.user, token: data.access_token, loading: false });
  };

  const logout = async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    setState({ user: null, token: null, loading: false });
  };

  const refreshUser = async () => {
    if (!state.token) return;
    try {
      const res = await fetch(`${API_BASE}/api/users/me`, {
        headers: { Authorization: `Bearer ${state.token}` },
      });
      if (res.ok) {
        const user: User = await res.json();
        setState((s) => ({ ...s, user }));
      }
    } catch {}
  };

  const getToken = () => state.token;

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, refreshUser, getToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export { API_BASE };
