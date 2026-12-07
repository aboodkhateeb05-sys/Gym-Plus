import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useI18n } from '../../i18n';
import { useData } from '../../store/DataContext';
import { expiringSubs } from '../../services/gymService';
import Header from './Header';
import Sidebar, { NAV } from './Sidebar';

export default function Layout() {
  const { t } = useI18n();
  const { db } = useData();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const current =
    NAV.find((n) => n.to === pathname) ??
    NAV.find((n) => n.to !== '/' && pathname.startsWith(n.to)) ??
    NAV[0];

  return (
    <div className="flex min-h-screen">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        badge={expiringSubs(db).length}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={t(current.key)} onMenu={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
