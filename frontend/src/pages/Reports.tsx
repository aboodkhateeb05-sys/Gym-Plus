import { useMemo, useState } from 'react';
import { Download, Users, CheckCircle2, XCircle, Snowflake, DollarSign, RefreshCw } from 'lucide-react';
import { useI18n } from '../i18n';
import { useData } from '../store/DataContext';
import { useUi } from '../store/UiContext';
import { currentSubs, dashboardStats, statusOf } from '../services/gymService';
import { Button, Card, Field, Input, PageHeader, Stat } from '../components/ui';
import { fmt, todayStr } from '../utils/date';

const pad = (n: number) => String(n).padStart(2, '0');

export default function Reports() {
  const { db } = useData();
  const { t, lang } = useI18n();
  const { toast } = useUi();
  const [from, setFrom] = useState(() => fmt(new Date(new Date().getFullYear(), new Date().getMonth(), 1)));
  const [to, setTo] = useState(todayStr());

  const s = dashboardStats(db);
  const cur = currentSubs(db);
  const inRange = useMemo(
    () => db.subscriptions.filter((x) => x.start_date >= from && x.start_date <= to),
    [db.subscriptions, from, to]
  );
  const rangeRevenue = inRange.reduce((a, x) => a + x.amount_paid, 0);
  const renewals = inRange.filter((x) => x.type === 'Renewal').length;

  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - (5 - i));
    const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
    return {
      key,
      label: d.toLocaleDateString(lang === 'ar' ? 'ar-JO' : 'en-US', { month: 'short' }),
      value: s.monthlyRevenue[key] ?? 0,
    };
  });
  const maxMonth = Math.max(1, ...months.map((m) => m.value));

  const planRows = db.plans.map((p) => ({
    name: p.name_plan,
    value: inRange.filter((x) => x.id_plan === p.id_plan).reduce((a, x) => a + x.amount_paid, 0),
  }));
  const maxPlan = Math.max(1, ...planRows.map((p) => p.value));

  const exportCsv = () => {
    const header = ['id_sub', 'id_member', 'member', 'id_plan', 'plan', 'type', 'start_date', 'end_date', 'amount_paid', 'status'];
    const lines = inRange.map((x) => {
      const m = db.members.find((y) => y.id_member === x.id_member);
      const p = db.plans.find((y) => y.id_plan === x.id_plan);
      return [x.id_sub, x.id_member, m?.name_full ?? '', x.id_plan, p?.name_plan ?? '', x.type, x.start_date, x.end_date, x.amount_paid, statusOf(x)]
        .map((v) => {
          const text = String(v);
          const safe = /^[\t\r\n]|^\s*[=+@-]/.test(text) ? "'" + text : text;
          return '"' + safe.replace(/"/g, '""') + '"';
        })
        .join(',');
    });
    const blob = new Blob(['\uFEFF' + [header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gympulse-report-${todayStr()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast('success', t('export_done'));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('reports_title')}
        subtitle={t('reports_sub')}
        actions={<Button variant="success" onClick={exportCsv}><Download size={16} />{t('export_csv')}</Button>}
      />

      <Card className="grid gap-4 sm:grid-cols-2">
        <Field label={t('from_date')}><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
        <Field label={t('to_date')}><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label={t('total_members')} value={s.members} tone="blue" icon={<Users size={18} />} />
        <Stat label={t('active_subs')} value={cur.filter((x) => statusOf(x) === 'Active').length} tone="green" icon={<CheckCircle2 size={18} />} />
        <Stat label={t('expired_subs')} value={s.counts.Expired} tone="red" icon={<XCircle size={18} />} />
        <Stat label={t('frozen_subs')} value={s.counts.Frozen} tone="sky" icon={<Snowflake size={18} />} />
        <Stat label={t('range_revenue')} value={`${rangeRevenue} JD`} tone="blue" icon={<DollarSign size={18} />} />
        <Stat label={t('renewals_count')} value={renewals} tone="green" icon={<RefreshCw size={18} />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 text-sm font-bold">{t('month_chart')}</h3>
          <div className="flex h-56 items-end gap-3">
            {months.map((m) => (
              <div key={m.key} className="flex h-full flex-1 flex-col justify-end gap-2">
                <span className="text-center text-xs font-semibold">{m.value}</span>
                <div className="rounded-t-md bg-blue-600" style={{ height: `${Math.max(3, (m.value / maxMonth) * 100)}%` }} />
                <span className="text-center text-xs text-slate-500">{m.label}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 text-sm font-bold">{t('plan_breakdown')}</h3>
          <div className="space-y-4">
            {planRows.map((p) => (
              <div key={p.name}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium">{p.name}</span>
                  <span className="font-semibold">{p.value} JD</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-full rounded-full bg-blue-600" style={{ width: `${(p.value / maxPlan) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
