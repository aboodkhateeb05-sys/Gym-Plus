import { useState } from 'react';
import { BellRing, Snowflake, Ban, RefreshCw } from 'lucide-react';
import { useI18n } from '../i18n';
import { useData } from '../store/DataContext';
import { currentSubs, statusOf } from '../services/gymService';
import { useSubscriptionActions } from '../components/SubscriptionActions';
import { Button, Card, Empty, PageHeader, StatusBadge, Table, Td, Th } from '../components/ui';
import { remainingDays } from '../utils/date';
import type { MembershipStatus } from '../types';

type Tab = 'approaching' | 'expired' | 'paused';

const TABS: { key: Tab; label: string; statuses: MembershipStatus[] }[] = [
  { key: 'approaching', label: 'tab_approaching', statuses: ['Expiring Soon'] },
  { key: 'expired', label: 'tab_expired', statuses: ['Expired'] },
  { key: 'paused', label: 'tab_paused', statuses: ['Frozen', 'Cancelled'] },
];

export default function Renewals() {
  const { db } = useData();
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>('approaching');
  const { request, dialog } = useSubscriptionActions();

  const all = currentSubs(db);
  const countFor = (statuses: MembershipStatus[]) => all.filter((s) => statuses.includes(statusOf(s))).length;
  const current = TABS.find((x) => x.key === tab)!;
  const list = all
    .filter((s) => current.statuses.includes(statusOf(s)))
    .sort((a, b) => a.end_date.localeCompare(b.end_date));

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('renew_title')}
        subtitle={t('renew_sub')}
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            <BellRing size={14} />{t('rule')}
          </span>
        }
      />

      <div className="flex flex-wrap gap-2">
        {TABS.map((x) => (
          <Button key={x.key} variant={tab === x.key ? 'primary' : 'secondary'} onClick={() => setTab(x.key)}>
            {t(x.label)} ({countFor(x.statuses)})
          </Button>
        ))}
      </div>

      <Table>
        <thead>
          <tr>
            <Th>{t('member')}</Th><Th>{t('phone')}</Th><Th>{t('plan')}</Th><Th>{t('end')}</Th><Th>{t('remaining')}</Th><Th>{t('status')}</Th><Th>{t('actions')}</Th>
          </tr>
        </thead>
        <tbody>
          {list.length === 0 ? (
            <tr><td colSpan={7}><Empty text={t('no_records')} /></td></tr>
          ) : (
            list.map((s) => {
              const m = db.members.find((x) => x.id_member === s.id_member);
              const p = db.plans.find((x) => x.id_plan === s.id_plan);
              const st = statusOf(s);
              const rem = remainingDays(s.end_date);
              return (
                <tr key={s.id_sub} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <Td className="font-semibold">{m?.name_full}</Td>
                  <Td className="font-mono text-xs">{m?.phone}</Td>
                  <Td>{p ? (p.name_plan) : ''}</Td>
                  <Td className="font-mono text-xs">{s.end_date}</Td>
                  <Td className={`font-bold ${rem < 0 ? 'text-rose-600' : 'text-amber-600'}`}>
                    {rem < 0 ? `${Math.abs(rem)} ${t('days')} ${t('overdue')}` : `${rem} ${t('days')}`}
                  </Td>
                  <Td><StatusBadge status={st} /></Td>
                  <Td>
                    <div className="flex flex-wrap gap-1.5">
                      {(st === 'Expiring Soon' || st === 'Expired') && (
                        <Button size="sm" variant="success" onClick={() => request('renew', s)}><RefreshCw size={12} />{t('renew')}</Button>
                      )}
                      {st === 'Frozen' && (
                        <Button size="sm" variant="primary" onClick={() => request('resume', s)}>{t('resume')}</Button>
                      )}
                      {(st === 'Active' || st === 'Expiring Soon') && (
                        <Button size="sm" onClick={() => request('freeze', s)}><Snowflake size={12} />{t('freeze')}</Button>
                      )}
                      {st !== 'Cancelled' && (
                        <Button size="sm" variant="danger" onClick={() => request('cancel', s)}><Ban size={12} />{t('cancel_sub')}</Button>
                      )}
                    </div>
                  </Td>
                </tr>
              );
            })
          )}
        </tbody>
      </Table>

      {list.length > 0 && <Card className="text-xs text-slate-500">{t('rule')}</Card>}
      {dialog}
    </div>
  );
}
