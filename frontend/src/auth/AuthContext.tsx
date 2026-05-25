import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, getAuthToken, setAuthToken } from '../api/client';

export type UserRole = 'foreman' | 'admin';

interface AuthState {
  token: string | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(getAuthToken());
  const [role, setRole] = useState<UserRole | null>(
    () => (localStorage.getItem('work_journal_role') as UserRole) || null,
  );

  const login = useCallback(async (username: string, password: string) => {
    const { data } = await api.post<{ accessToken: string; role: UserRole }>(
      '/auth/login',
      { username, password },
    );
    setAuthToken(data.accessToken);
    localStorage.setItem('work_journal_role', data.role);
    setToken(data.accessToken);
    setRole(data.role);
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    localStorage.removeItem('work_journal_role');
    setToken(null);
    setRole(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      role,
      isAuthenticated: !!token,
      login,
      logout,
    }),
    [token, role, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
