import { useNavigate } from 'react-router-dom';
import { AlertTriangle, BarChart3, CheckCircle2, DollarSign, Plus, Search, Users, XCircle } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAuth } from '../store/AuthContext';
import { useData } from '../store/DataContext';
import { dashboardStats, expiringSubs } from '../services/gymService';
import { Button, Card, Empty, Stat, StatusBadge, Table, Td, Th } from '../components/ui';
import { remainingDays } from '../utils/date';
import type { MembershipStatus } from '../types';

const DIST: { key: MembershipStatus; bar: string }[] = [
  { key: 'Active', bar: 'bg-emerald-500' },
  { key: 'Expiring Soon', bar: 'bg-amber-500' },
  { key: 'Expired', bar: 'bg-rose-500' },
  { key: 'Frozen', bar: 'bg-sky-500' },
  { key: 'Cancelled', bar: 'bg-slate-400' },
];

export default function Dashboard() {
  const { db } = useData();
  const { isAdmin } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const s = dashboardStats(db);
  const upcoming = expiringSubs(db);
  const total = Object.values(s.counts).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="space-y-6">
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-bold">{t('quick')}</span>
        <div className="flex flex-wrap gap-2">
          {isAdmin && (
            <Button variant="primary" onClick={() => navigate('/members?new=1')}><Plus size={16} />{t('register_member')}</Button>
          )}
          <Button variant="success" onClick={() => navigate('/subscriptions?new=1')}><Plus size={16} />{t('create_sub')}</Button>
          <Button onClick={() => navigate('/members')}><Search size={16} />{t('search_member')}</Button>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label={t('total_members')} value={s.members} tone="blue" icon={<Users size={18} />} />
        <Stat label={t('active_subs')} value={s.counts.Active} tone="green" icon={<CheckCircle2 size={18} />} />
        <Stat label={t('expiring')} value={s.counts['Expiring Soon']} tone="amber" icon={<AlertTriangle size={18} />} />
        <Stat label={t('expired_subs')} value={s.counts.Expired} tone="red" icon={<XCircle size={18} />} />
      </div>

      {isAdmin && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Stat label={t('revenue')} value={`${s.revenue} JD`} tone="blue" icon={<DollarSign size={18} />} />
          <Stat label={t('month_revenue')} value={`${s.monthRevenue} JD`} tone="green" icon={<BarChart3 size={18} />} />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <h2 className="text-sm font-bold">{t('upcoming')}</h2>
          <Table>
            <thead>
              <tr>
                <Th>{t('member')}</Th><Th>{t('phone')}</Th><Th>{t('plan')}</Th><Th>{t('expiry')}</Th><Th>{t('remaining')}</Th><Th>{t('status')}</Th>
              </tr>
            </thead>
            <tbody>
              {upcoming.length === 0 ? (
                <tr><td colSpan={6}><Empty text={t('no_alerts')} /></td></tr>
              ) : (
                upcoming.map((sub) => {
                  const m = db.members.find((x) => x.id_member === sub.id_member);
                  const p = db.plans.find((x) => x.id_plan === sub.id_plan);
                  return (
                    <tr key={sub.id_sub}>
                      <Td className="font-semibold">{m?.name_full}</Td>
                      <Td className="font-mono text-xs">{m?.phone}</Td>
                      <Td>{p ? (p.name_plan) : ''}</Td>
                      <Td className="font-mono text-xs">{sub.end_date}</Td>
                      <Td className="font-bold text-amber-600">{remainingDays(sub.end_date)} {t('days')}</Td>
                      <Td><StatusBadge status="Expiring Soon" /></Td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </Table>
        </div>

        <Card>
          <h2 className="mb-4 text-sm font-bold">{t('distribution')}</h2>
          <div className="space-y-4">
            {DIST.map((d) => {
              const c = s.counts[d.key];
              return (
                <div key={d.key}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <StatusBadge status={d.key} />
                    <span className="text-xs font-semibold text-slate-500">{c}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className={`h-full rounded-full ${d.bar}`} style={{ width: `${(c / total) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

    </div>
  );
}
