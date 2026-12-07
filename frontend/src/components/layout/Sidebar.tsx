import { NavLink } from 'react-router-dom';
import {
  BarChart3, BellRing, ChevronLeft, CreditCard, Dumbbell, LayoutDashboard, type LucideIcon, Repeat, Settings, UserCog, Users, X,
} from 'lucide-react';
import { useI18n } from '../../i18n';
import { useAuth } from '../../store/AuthContext';

export const NAV: { to: string; key: string; icon: LucideIcon; admin?: boolean; badge?: boolean; end?: boolean }[] = [
  { to: '/', key: 'nav_dashboard', icon: LayoutDashboard, end: true, admin: true },
  { to: '/members', key: 'nav_members', icon: Users },
  { to: '/plans', key: 'nav_plans', icon: CreditCard },
  { to: '/subscriptions', key: 'nav_subs', icon: Repeat },
  { to: '/renewals', key: 'nav_renewals', icon: BellRing, badge: true },
  { to: '/reports', key: 'nav_reports', icon: BarChart3, admin: true },
  { to: '/employees', key: 'nav_employees', icon: UserCog, admin: true },
  { to: '/settings', key: 'nav_settings', icon: Settings },
];

interface Props {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onClose: () => void;
  badge: number;
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onClose, badge }: Props) {
  const { t, isRtl } = useI18n();
  const { isAdmin } = useAuth();

  return (
    <>
      {mobileOpen && <div onClick={onClose} className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" />}
      <aside
        className={`fixed start-0 top-0 z-40 flex h-screen flex-col border-e border-slate-200 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 lg:sticky ${
          collapsed ? 'w-20' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : isRtl ? 'translate-x-full' : '-translate-x-full'} lg:translate-x-0`}
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-slate-200 px-4 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Dumbbell size={18} />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{t('app')}</p>
                <p className="truncate text-[11px] text-slate-500">{t('tagline')}</p>
              </div>
            )}
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800" aria-label="close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV.filter((n) => !n.admin || isAdmin).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                title={collapsed ? t(item.key) : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  } ${collapsed ? 'justify-center' : ''}`
                }
              >
                <Icon size={18} className="shrink-0" />
                {!collapsed && <span className="flex-1 truncate">{t(item.key)}</span>}
                {!collapsed && item.badge && badge > 0 && (
                  <span className="rounded-full bg-amber-500 px-2 text-xs font-bold text-white">{badge}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="hidden border-t border-slate-200 p-3 lg:block dark:border-slate-800">
          <button
            type="button"
            onClick={onToggle}
            className="flex w-full items-center justify-center rounded-lg py-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label={t('toggle_sidebar')}
          >
            <ChevronLeft size={18} className={`transition ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </aside>
    </>
  );
}
