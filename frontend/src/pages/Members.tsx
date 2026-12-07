import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, Pencil, Plus } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAuth } from '../store/AuthContext';
import { useData } from '../store/DataContext';
import { useUi } from '../store/UiContext';
import { currentSub, memberStatus, statusOf } from '../services/gymService';
import { Button, Card, Empty, Field, Input, Modal, PageHeader, Pager, Select, StatusBadge, Table, Td, Th } from '../components/ui';
import { searchMembers, errorKey } from '../services/api';
import { todayStr } from '../utils/date';
import type { MemberEntity, SubscriptionEntity } from '../types';

const PAGE = 8;
const FILTERS: [string, string][] = [
  ['ALL', 'all'], ['Active', 's_active'], ['Expiring Soon', 's_expiring'], ['Expired', 's_expired'],
  ['Frozen', 's_frozen'], ['Cancelled', 's_cancelled'], ['None', 's_none'],
];

export default function Members() {
  const { db, run, saving } = useData();
  const { isAdmin } = useAuth();
  const { toast } = useUi();
  const { t } = useI18n();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  useEffect(() => { setQ(params.get('q') ?? ''); setPage(1); }, [params]);
  const [filter, setFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<MemberEntity | 'new' | null>(() => (params.get('new') === '1' && isAdmin ? 'new' : null));
  const [profileId, setProfileId] = useState<string | null>(null);

  const [result, setResult] = useState<{ term: string; members: MemberEntity[]; error?: string } | null>(null);
  const term = q.trim();
  useEffect(() => {
    if (!term) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      searchMembers(term, controller.signal)
        .then((members) => { if (!controller.signal.aborted) setResult({ term, members }); })
        .catch((failure) => { if (!controller.signal.aborted) setResult({ term, members: [], error: errorKey(failure) }); });
    }, 200);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [term, db.members]);

  const rows = useMemo(() => (term ? (result?.term === term ? result.members : []) : db.members)
    .map((m) => ({ m, st: memberStatus(db, m.id_member) }))
    .filter(({ st }) => filter === 'ALL' || st === filter), [db, filter, result, term]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages);
  const visible = rows.slice((cur - 1) * PAGE, cur * PAGE);

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('members_title')}
        subtitle={t('members_sub')}
        actions={isAdmin && <Button variant="primary" onClick={() => setEditing('new')}><Plus size={16} />{t('add_member')}</Button>}
      />

      <Card className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input placeholder={t('search')} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
        <Select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
          {FILTERS.map(([v, k]) => <option key={v} value={v}>{t(k)}</option>)}
        </Select>
      </Card>

      {term && result?.term === term && result.error && <p role="alert">{t(result.error)}</p>}
      <Table>
        <thead>
          <tr>
            <Th>{t('id')}</Th><Th>{t('member')}</Th><Th>{t('phone')}</Th><Th>{t('join_date')}</Th><Th>{t('expiry')}</Th><Th>{t('status')}</Th><Th>{t('actions')}</Th>
          </tr>
        </thead>
        <tbody>
          {visible.length === 0 ? (
            <tr><td colSpan={7}><Empty text={t('no_records')} /></td></tr>
          ) : (
            visible.map(({ m, st }) => {
              const s = currentSub(db, m.id_member);
              return (
                <tr key={m.id_member} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <Td className="font-mono text-xs">{m.id_member}</Td>
                  <Td className="font-semibold">{m.name_full}</Td>
                  <Td className="font-mono text-xs">{m.phone}</Td>
                  <Td className="font-mono text-xs">{m.join_date}</Td>
                  <Td className="font-mono text-xs">{s ? s.end_date : '—'}</Td>
                  <Td><StatusBadge status={st} /></Td>
                  <Td>
                    <div className="flex gap-1.5">
                      <Button size="sm" onClick={() => setProfileId(m.id_member)}><Eye size={14} />{t('view')}</Button>
                      {isAdmin && <Button size="sm" onClick={() => setEditing(m)}><Pencil size={14} />{t('edit')}</Button>}
                      {isAdmin && !s && <Button size="sm" variant="danger" disabled={saving} onClick={async () => {
                        if (!window.confirm(t('confirm_delete'))) return;
                        const result = await run('members/' + m.id_member, 'DELETE');
                        if (!result.ok) toast('error', t(result.error));
                        else toast('success', t('deleted'));
                      }}>{t('delete_record')}</Button>}
                    </div>
                  </Td>
                </tr>
              );
            })
          )}
        </tbody>
      </Table>
      <Pager page={cur} pages={pages} onChange={setPage} />

      {profileId && <ProfileModal memberId={profileId} onClose={() => setProfileId(null)} />}
      {editing && (
        <MemberForm
          key={editing === 'new' ? 'new' : editing.id_member}
          initial={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function MemberForm({ initial, onClose }: { initial: MemberEntity | null; onClose: () => void }) {
  const { run, saving } = useData();
  const { t } = useI18n();
  const { toast } = useUi();
  const [name, setName] = useState(initial?.name_full ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [joinDate, setJoinDate] = useState(initial?.join_date ?? todayStr());
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const input = { name_full: name, phone, join_date: joinDate };
    const r = await run(initial ? 'members/' + initial.id_member : 'members', initial ? 'PATCH' : 'POST', input);
    if (r.ok) {
      toast('success', t('saved'));
      onClose();
    } else {
      setError(t(r.error));
    }
  };

  return (
    <Modal open title={initial ? t('edit_member') : t('add_member')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('full_name')}><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label={t('phone')}><Input dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+962 79 000 0000" /></Field>
        <Field label={t('join_date')}><Input type="date" value={joinDate} onChange={(e) => setJoinDate(e.target.value)} /></Field>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>{t('cancel')}</Button>
          <Button type="submit" disabled={saving} variant="primary">{t('save')}</Button>
        </div>
      </form>
    </Modal>
  );
}

function ProfileModal({ memberId, onClose }: { memberId: string; onClose: () => void }) {
  const { db } = useData();
  const { t } = useI18n();
  const navigate = useNavigate();
  const m = db.members.find((x) => x.id_member === memberId);
  if (!m) return null;
  const subs: SubscriptionEntity[] = db.subscriptions
    .filter((s) => s.id_member === memberId)
    .sort((a, b) => b.end_date.localeCompare(a.end_date));
  const cur = currentSub(db, memberId);
  const st = memberStatus(db, memberId);
  const paid = subs.reduce((a, s) => a + s.amount_paid, 0);
  const planName = (id: string) => {
    const p = db.plans.find((x) => x.id_plan === id);
    return p ? (p.name_plan) : id;
  };

  return (
    <Modal open wide title={t('profile')} onClose={onClose}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-4">
          <h4 className="mb-2 text-xs font-bold uppercase text-slate-500">{t('personal')}</h4>
          <p className="font-bold">{m.name_full}</p>
          <p className="font-mono text-sm">{m.phone}</p>
          <p className="mt-1 text-sm text-slate-500">{t('join_date')}: {m.join_date}</p>
        </Card>
        <Card className="p-4">
          <h4 className="mb-2 text-xs font-bold uppercase text-slate-500">{t('current_sub')}</h4>
          {cur ? (
            <>
              <p className="font-semibold">{planName(cur.id_plan)}</p>
              <p className="font-mono text-xs text-slate-500">{cur.start_date} → {cur.end_date}</p>
              <div className="mt-2"><StatusBadge status={st} /></div>
            </>
          ) : (
            <p className="text-sm text-slate-500">{t('s_none')}</p>
          )}
          <Button size="sm" variant="success" className="mt-3" onClick={() => { onClose(); navigate(`/subscriptions?new=1&member=${memberId}`); }}>
            <Plus size={14} />{t('create_for_member')}
          </Button>
        </Card>
      </div>

      <h4 className="mb-2 mt-5 text-sm font-bold">{t('history')}</h4>
      <Table>
        <thead>
          <tr>
            <Th>{t('sub_id')}</Th><Th>{t('plan')}</Th><Th>{t('start')}</Th><Th>{t('end')}</Th><Th>{t('amount')}</Th><Th>{t('status')}</Th>
          </tr>
        </thead>
        <tbody>
          {subs.length === 0 ? (
            <tr><td colSpan={6}><Empty text={t('no_records')} /></td></tr>
          ) : (
            subs.map((s) => (
              <tr key={s.id_sub}>
                <Td className="font-mono text-xs">{s.id_sub}</Td>
                <Td>{planName(s.id_plan)}</Td>
                <Td className="font-mono text-xs">{s.start_date}</Td>
                <Td className="font-mono text-xs">{s.end_date}</Td>
                <Td>{s.amount_paid} JD</Td>
                <Td><StatusBadge status={statusOf(s)} /></Td>
              </tr>
            ))
          )}
        </tbody>
      </Table>
      <p className="mt-3 text-sm">{t('total_paid')}: <span className="font-bold">{paid} JD</span></p>
    </Modal>
  );
}
