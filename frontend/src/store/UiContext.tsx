import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Lang, Theme } from '../types';

type ToastType = 'success' | 'error' | 'info';
interface Toast { id: number; type: ToastType; message: string }
interface UiCtx {
  lang: Lang;
  theme: Theme;
  setLang: (l: Lang) => void;
  setTheme: (t: Theme) => void;
  toggleLang: () => void;
  toggleTheme: () => void;
  toasts: Toast[];
  toast: (type: ToastType, message: string) => void;
}

const Ctx = createContext<UiCtx | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('gympulse.lang') === 'ar' ? 'ar' : 'en'));
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('gympulse.theme') === 'dark' ? 'dark' : 'light'));
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('gympulse.lang', lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('gympulse.theme', theme);
  }, [theme]);

  const toast = (type: ToastType, message: string) => {
    const id = Date.now() + Math.random();
    setToasts((p) => [...p, { id, type, message }]);
    setTimeout(() => setToasts((p) => p.filter((x) => x.id !== id)), 3800);
  };

  const value = useMemo<UiCtx>(
    () => ({
      lang, theme, setLang, setTheme, toasts, toast,
      toggleLang: () => setLang((l) => (l === 'en' ? 'ar' : 'en')),
      toggleTheme: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
    }),
    [lang, theme, toasts]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useUi = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useUi must be used inside UiProvider');
  return c;
};
