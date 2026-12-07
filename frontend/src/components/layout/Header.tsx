import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, Languages, LogOut, Menu, Moon, Search, Settings as SettingsIcon, Sun } from 'lucide-react';
import { useI18n } from '../../i18n';
import { useAuth } from '../../store/AuthContext';
import { useData } from '../../store/DataContext';
import { useUi } from '../../store/UiContext';
import { expiringSubs } from '../../services/gymService';
import { remainingDays } from '../../utils/date';
import { Button } from '../ui';

export default function Header({ title, onMenu }: { title: string; onMenu: () => void }) {
  const { t, lang } = useI18n();
  const { user, logout } = useAuth();
  const { db } = useData();
  const { theme, toggleTheme, toggleLang, toast } = useUi();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [bell, setBell] = useState(false);
  const [menu, setMenu] = useState(false);
  const alerts = expiringSubs(db);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/members?q=${encodeURIComponent(q.trim())}`);
    setQ('');
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 sm:px-6">
      <Button className="lg:hidden" onClick={onMenu} aria-label="menu"><Menu size={18} /></Button>
      <h1 className="min-w-0 flex-1 truncate text-base font-bold sm:text-lg">{title}</h1>

      <form onSubmit={submit} className="relative hidden w-64 md:block">
        <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('search')}
          className="w-full rounded-lg bg-slate-100 py-2 pe-3 ps-9 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 dark:bg-slate-800"
        />
      </form>

      <div className="relative">
        <Button onClick={() => { setBell((b) => !b); setMenu(false); }} aria-label={t('notifs')}>
          <Bell size={18} />
          {alerts.length > 0 && (
            <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
              {alerts.length}
            </span>
          )}
        </Button>
        {bell && (
          <div className="absolute end-0 z-30 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-xl sm:w-80 dark:border-slate-800 dark:bg-slate-900">
            <p className="mb-2 text-xs font-bold">{t('notifs')}</p>
            {alerts.length === 0 ? (
              <p className="py-3 text-center text-xs text-slate-500">{t('no_alerts')}</p>
            ) : (
              alerts.slice(0, 5).map((s) => {
                const m = db.members.find((x) => x.id_member === s.id_member);
                return (
                  <div key={s.id_sub} className="flex items-center justify-between border-t border-slate-100 py-2 text-xs first:border-0 dark:border-slate-800">
                    <span className="font-semibold">{m?.name_full}</span>
                    <span className="font-mono text-amber-600">{remainingDays(s.end_date)} {t('days')}</span>
                  </div>
                );
              })
            )}
            <Link to="/renewals" onClick={() => setBell(false)} className="mt-2 block text-center text-xs font-semibold text-blue-600 dark:text-blue-400">
              {t('view_all')}
            </Link>
          </div>
        )}
      </div>

      <Button onClick={toggleLang} aria-label={t('switch_lang')}>
        <Languages size={16} />{lang === 'en' ? 'AR' : 'EN'}
      </Button>
      <Button onClick={toggleTheme} aria-label={t('switch_theme')}>
        {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
      </Button>

      <div className="relative">
        <button
          type="button"
          onClick={() => { setMenu((m) => !m); setBell(false); }}
          className="flex items-center gap-2 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 text-white">{user?.name_full.charAt(0)}</span>
          <span className="hidden max-w-[120px] truncate sm:inline">{user?.name_full}</span>
          <ChevronDown size={14} />
        </button>
        {menu && (
          <div className="absolute end-0 z-30 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-3 py-2 dark:border-slate-800">
              <p className="text-xs font-bold">{user?.name_full}</p>
              <p className="text-[11px] text-slate-500">{user?.role === 'Admin' ? t('admin') : t('receptionist')}</p>
            </div>
            <button type="button" onClick={() => { setMenu(false); navigate('/settings'); }} className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800">
              <SettingsIcon size={14} />{t('nav_settings')}
            </button>
            <button type="button" onClick={() => { void logout().then((error) => { if (error) toast('error', t(error)); }); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10">
              <LogOut size={14} />{t('logout')}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
