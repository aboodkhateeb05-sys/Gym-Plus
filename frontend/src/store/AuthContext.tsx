import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, ApiError, errorKey, getSession, signIn } from '../services/api';
import type { UserEntity } from '../types';

interface AuthCtx {
  user: UserEntity | null;
  isAdmin: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<string | null>;
  logout: () => Promise<string | null>;
  expire: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserEntity | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getSession()
      .then((account) => { if (active) setUser(account); })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const login = async (username: string, password: string) => {
    try {
      await getSession();
      setUser(await signIn(username, password));
      return null;
    } catch (error) {
      return error instanceof ApiError && error.status === 401 ? 'err_invalid' : errorKey(error);
    }
  };

  const logout = async () => {
    try {
      if (await getSession()) await api('session', 'DELETE');
      setUser(null);
      return null;
    } catch (error) {
      return errorKey(error);
    }
  };

  return (
    <Ctx.Provider value={{ user, isAdmin: user?.role === 'Admin', loading, login, logout, expire: () => setUser(null) }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used inside AuthProvider');
  return c;
};
