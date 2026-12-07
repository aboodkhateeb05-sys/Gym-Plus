import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { Card } from './components/ui';
import { useI18n } from './i18n';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Login from './pages/Login';
import Members from './pages/Members';
import Plans from './pages/Plans';
import Renewals from './pages/Renewals';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Subscriptions from './pages/Subscriptions';
import { useAuth } from './store/AuthContext';
import { DataProvider } from './store/DataContext';

function AdminOnly({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth();
  const { t } = useI18n();
  return isAdmin ? <>{children}</> : <Card>{t('admin_only')}</Card>;
}

export default function App() {
  const { user, loading, isAdmin } = useAuth();
  const { t } = useI18n();
  if (loading) return <div className="p-6" role="status">{t('loading_data')}</div>;
  if (!user) return <Login />;
  return (
    <DataProvider key={user.id_user}>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={isAdmin ? <Dashboard /> : <Navigate to="/members" replace />} />
        <Route path="members" element={<Members />} />
        <Route path="plans" element={<Plans />} />
        <Route path="subscriptions" element={<Subscriptions />} />
        <Route path="renewals" element={<Renewals />} />
        <Route path="reports" element={<AdminOnly><Reports /></AdminOnly>} />
        <Route path="employees" element={<AdminOnly><Employees /></AdminOnly>} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
    </DataProvider>
  );
}
