import { useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Eye, Plus } from 'lucide-react';
import { useI18n } from '../i18n';
import { useData } from '../store/DataContext';
import { useUi } from '../store/UiContext';
import { currentSub, statusOf, subscriptionTypeKey } from '../services/gymService';
import { useSubscriptionActions } from '../components/SubscriptionActions';
import { Button, Card, Empty, Field, Input, Modal, PageHeader, Pager, Select, StatusBadge, Table, Td, Th } from '../components/ui';
import { addDays, todayStr } from '../utils/date';
import type { SubscriptionEntity } from '../types';

const PAGE = 8;
const FILTERS: [string, string][] = [
  ['ALL', 'all'], ['Active', 's_active'], ['Expiring Soon', 's_expiring'], ['Expired', 's_expired'], ['Frozen', 's_frozen'], ['Cancelled', 's_cancelled'],
];

export default function Subscriptions() {
  const { db } = useData();
  const { t } = useI18n();
  const [params] = useSearchParams();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [sort, setSort] = useState<'newest' | 'end' | 'amount'>('newest');
  const [page, setPage] = useState(1);
  const [newOpen, setNewOpen] = useState(params.get('new') === '1');
  const [detailId, setDetailId] = useState<string | null>(null);
  const { request, dialog } = useSubscriptionActions();

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return db.subscriptions
      .map((s) => ({
        s,
        st: statusOf(s),
        member: db.members.find((m) => m.id_member === s.id_member),
        plan: db.plans.find((p) => p.id_plan === s.id_plan),
        emp: db.users.find((u) => u.id_user === s.id_user),
      }))
      .filter((r) =>
        (filter === 'ALL' || r.st === filter) &&
        (!term || r.s.id_sub.toLowerCase().includes(term) || !!r.member?.name_full.toLowerCase().includes(term) || !!r.plan?.name_plan.toLowerCase().includes(term))
      )
      .sort((a, b) => {
        if (sort === 'end') return a.s.end_date.localeCompare(b.s.end_date);
        if (sort === 'amount') return b.s.amount_paid - a.s.amount_paid;
        return b.s.created_at.localeCompare(a.s.created_at);
      });
  }, [db, q, filter, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages);
  const visible = rows.slice((cur - 1) * PAGE, cur * PAGE);
  const detail = detailId ? db.subscriptions.find((s) => s.id_sub === detailId) : undefined;
  const detailCurrent = detail ? currentSub(db, detail.id_member)?.id_sub === detail.id_sub : false;
  const detailSt = detail ? statusOf(detail) : null;

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('subs_title')}
        subtitle={t('subs_sub')}
        actions={<Button variant="primary" onClick={() => setNewOpen(true)}><Plus size={16} />{t('new_sub')}</Button>}
      />

      <Card className="grid gap-3 sm:grid-cols-4">
        <div className="sm:col-span-2"><Input placeholder={t('search')} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
        <Select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
          {FILTERS.map(([v, k]) => <option key={v} value={v}>{t(k)}</option>)}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
          <option value="newest">{t('sort_newest')}</option>
          <option value="end">{t('sort_end')}</option>
          <option value="amount">{t('sort_amount')}</option>
        </Select>
      </Card>

      <Table>
        <thead>
          <tr>
            <Th>{t('sub_id')}</Th><Th>{t('member')}</Th><Th>{t('plan')}</Th><Th>{t('type')}</Th><Th>{t('employee')}</Th>
            <Th>{t('start')}</Th><Th>{t('end')}</Th><Th>{t('amount')}</Th><Th>{t('status')}</Th><Th>{t('actions')}</Th>
          </tr>
        </thead>
        <tbody>
          {visible.length === 0 ? (
            <tr><td colSpan={10}><Empty text={t('no_records')} /></td></tr>
          ) : (
            visible.map(({ s, st, member, plan, emp }) => (
              <tr key={s.id_sub} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <Td className="font-mono text-xs font-bold">{s.id_sub}</Td>
                <Td className="font-semibold">{member?.name_full ?? s.id_member}</Td>
                <Td>{plan ? (plan.name_plan) : s.id_plan}</Td>
                <Td>{t(subscriptionTypeKey(s.type))}</Td>
                <Td className="text-xs text-slate-500">{emp?.name_full ?? s.id_user}</Td>
                <Td className="font-mono text-xs">{s.start_date}</Td>
                <Td className="font-mono text-xs">{s.end_date}</Td>
                <Td className="font-bold">{s.amount_paid} JD</Td>
                <Td><StatusBadge status={st} /></Td>
                <Td><Button size="sm" onClick={() => setDetailId(s.id_sub)}><Eye size={14} />{t('view')}</Button></Td>
              </tr>
            ))
          )}
        </tbody>
      </Table>
      <Pager page={cur} pages={pages} onChange={setPage} />

      {newOpen && <NewSubscriptionModal initialMember={params.get('member') ?? ''} onClose={() => setNewOpen(false)} />}

      {detail && detailSt && (
        <Modal open title={t('sub_details')} onClose={() => setDetailId(null)}>
          <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
            {[
              [t('sub_id'), detail.id_sub],
              [t('member'), db.members.find((m) => m.id_member === detail.id_member)?.name_full ?? ''],
              [t('plan'), (() => { const p = db.plans.find((x) => x.id_plan === detail.id_plan); return p ? (p.name_plan) : ''; })()],
              [t('employee'), db.users.find((u) => u.id_user === detail.id_user)?.name_full ?? ''],
              [t('start') + ' → ' + t('end'), `${detail.start_date} → ${detail.end_date}`],
              [t('amount'), `${detail.amount_paid} JD`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2">
                <dt className="text-slate-500">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-slate-500">{t('status')}</dt>
              <dd><StatusBadge status={detailSt} /></dd>
            </div>
          </dl>
          {detailCurrent && (
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              {['Active', 'Expiring Soon', 'Expired'].includes(detailSt) && (
                <Button variant="success" onClick={() => { request('renew', detail); setDetailId(null); }}>{t('renew')}</Button>
              )}
              {['Active', 'Expiring Soon'].includes(detailSt) && (
                <Button onClick={() => { request('freeze', detail); setDetailId(null); }}>{t('freeze')}</Button>
              )}
              {detailSt === 'Frozen' && (
                <Button variant="primary" onClick={() => { request('resume', detail); setDetailId(null); }}>{t('resume')}</Button>
              )}
              {detailSt !== 'Cancelled' && (
                <Button variant="danger" onClick={() => { request('cancel', detail); setDetailId(null); }}>{t('cancel_sub')}</Button>
              )}
            </div>
          )}
        </Modal>
      )}
      {dialog}
    </div>
  );
}

function NewSubscriptionModal({ initialMember, onClose }: { initialMember: string; onClose: () => void }) {
  const { db, run, saving } = useData();
  const { t } = useI18n();
  const { toast } = useUi();
  const activePlans = db.plans.filter((p) => p.status === 'Active');
  const [memberId, setMemberId] = useState(initialMember || db.members[0]?.id_member || 'new');
  const [member, setMember] = useState({ name_full: '', phone: '', join_date: todayStr() });
  const [planId, setPlanId] = useState(activePlans[0]?.id_plan ?? '');
  const [start, setStart] = useState(todayStr());
  const [amount, setAmount] = useState(String(activePlans[0]?.price_amount ?? 0));
  const [error, setError] = useState('');

  const plan = db.plans.find((p) => p.id_plan === planId);
  const end = plan && start ? addDays(start, plan.duration_days) : '—';

  const onPlan = (id: string) => {
    setPlanId(id);
    const p = db.plans.find((x) => x.id_plan === id);
    if (p) setAmount(String(p.price_amount));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!memberId || !planId || !start) { setError(t('required')); return; }
    const input = memberId === 'new' ? { member } : { id_member: Number(memberId) };
    const r = await run('subscriptions', 'POST', { ...input, id_plan: Number(planId), start_date: start, amount_paid: amount });
    if (r.ok) { toast('success', t('done_new')); onClose(); } else setError(t(r.error));
  };

  return (
    <Modal open title={t('new_sub')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('select_member')}>
          <Select value={memberId} onChange={(e) => { setMemberId(e.target.value); setError(''); }}>
            <option value="new">{t('add_member')}</option>
            {db.members.map((m) => <option key={m.id_member} value={m.id_member}>{m.name_full} ({m.id_member})</option>)}
          </Select>
        </Field>
        {memberId === 'new' && <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('full_name')}><Input required value={member.name_full} onChange={(e) => setMember({ ...member, name_full: e.target.value })} /></Field>
          <Field label={t('phone')}><Input required dir="ltr" value={member.phone} onChange={(e) => setMember({ ...member, phone: e.target.value })} /></Field>
          <Field label={t('join_date')}><Input required type="date" value={member.join_date} onChange={(e) => setMember({ ...member, join_date: e.target.value })} /></Field>
        </div>}
        <Field label={t('select_plan')}>
          <Select value={planId} onChange={(e) => onPlan(e.target.value)}>
            {activePlans.map((p) => (
              <option key={p.id_plan} value={p.id_plan}>
                {p.name_plan} · {p.duration_days} {t('days')} · {p.price_amount} JD
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('start')}><Input type="date" value={start} onChange={(e) => { setStart(e.target.value); setError(''); }} /></Field>
          <Field label={t('amount')}><Input type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-blue-50 px-4 py-3 text-sm dark:bg-blue-500/10">
          <span className="font-semibold text-blue-700 dark:text-blue-300">{t('calc_end')}</span>
          <span className="font-mono font-bold text-blue-700 dark:text-blue-300">{end}</span>
        </div>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>{t('cancel')}</Button>
          <Button type="submit" disabled={saving} variant="primary">{t('save')}</Button>
        </div>
      </form>
    </Modal>
  );
}

export type { SubscriptionEntity };
