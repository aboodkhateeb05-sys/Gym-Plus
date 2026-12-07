import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { api, ApiError, errorKey, getDashboard } from '../services/api';
import type { DbState } from '../types';
import { useAuth } from './AuthContext';

type Result = { ok: true } | { ok: false; error: string };

interface DataCtx {
  db: DbState;
  saving: boolean;
  run: (path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) => Promise<Result>;
}

const Ctx = createContext<DataCtx | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DbState | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);
  const { expire } = useAuth();
  const { t } = useI18n();

  const refresh = async () => {
    setError('');
    try {
      setDb(await getDashboard());
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) expire();
      else setError(errorKey(failure));
    }
  };

  useEffect(() => { void refresh(); }, []);

  const run: DataCtx['run'] = async (path, method, body) => {
    if (pending.current) return { ok: false, error: 'request_pending' };
    pending.current = true;
    setSaving(true);
    try {
      await api(path, method, body);
      await refresh();
      return { ok: true };
    } catch (failure) {
      if (failure instanceof ApiError && [401, 419].includes(failure.status)) expire();
      return { ok: false, error: errorKey(failure) };
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };

  if (!db || error) {
    return <div className="p-6" role="status">
      {error ? <>{t(error)} <button type="button" className="underline" onClick={() => void refresh()}>{t('try_again')}</button></> : t('loading_data')}
    </div>;
  }

  return <Ctx.Provider value={{ db, run, saving }}>{children}</Ctx.Provider>;
}

export const useData = () => {
  const context = useContext(Ctx);
  if (!context) throw new Error('useData must be used inside DataProvider');
  return context;
};
