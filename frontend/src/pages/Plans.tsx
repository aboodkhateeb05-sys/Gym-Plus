import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { useI18n } from '../i18n';
import { useAuth } from '../store/AuthContext';
import { useData } from '../store/DataContext';
import { useUi } from '../store/UiContext';
import { Button, Card, Field, Input, Modal, PageHeader, StatusBadge } from '../components/ui';
import type { PlanEntity } from '../types';

export default function Plans() {
  const { db, run, saving } = useData();
  const { isAdmin } = useAuth();
  const { t } = useI18n();
  const { toast } = useUi();
  const [editing, setEditing] = useState<PlanEntity | 'new' | null>(null);

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('plans_title')}
        subtitle={t('plans_sub')}
        actions={isAdmin && <Button variant="primary" onClick={() => setEditing('new')}><Plus size={16} />{t('add_plan')}</Button>}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {db.plans.filter((p) => isAdmin || p.status === 'Active').map((p) => (
          <Card key={p.id_plan} className="flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] text-slate-400">{p.id_plan}</p>
                  <h3 className="text-base font-bold">{p.name_plan}</h3>
                </div>
                <StatusBadge status={p.status} />
              </div>
              <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                <span className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">{p.price_amount} <span className="text-sm">JD</span></span>
                <span className="text-sm text-slate-500">{p.duration_days} {t('days')}</span>
              </div>
            </div>
            {isAdmin && (
              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => setEditing(p)}>{t('edit')}</Button>
                <Button disabled={saving} onClick={async () => {
                  const r = await run('plans/' + p.id_plan, 'PATCH', { status: p.status === 'Active' ? 'Inactive' : 'Active' });
                  if (r.ok) toast('info', t('saved')); else toast('error', t(r.error));
                }}>
                  {p.status === 'Active' ? t('deactivate') : t('activate')}
                </Button>
                <Button variant="danger" disabled={saving} onClick={async () => {
                  if (!window.confirm(t('confirm_delete'))) return;
                  const result = await run('plans/' + p.id_plan, 'DELETE');
                  if (!result.ok) toast('error', t(result.error));
                  else toast('success', t('deleted'));
                }}>{t('delete_record')}</Button>
              </div>
            )}
          </Card>
        ))}
      </div>

      {editing && <PlanForm key={editing === 'new' ? 'new' : editing.id_plan} initial={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function PlanForm({ initial, onClose }: { initial: PlanEntity | null; onClose: () => void }) {
  const { run, saving } = useData();
  const { t } = useI18n();
  const { toast } = useUi();
  const [nameEn, setNameEn] = useState(initial?.name_plan ?? '');
  const [days, setDays] = useState(String(initial?.duration_days ?? 30));
  const [price, setPrice] = useState(String(initial?.price_amount ?? 0));
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const input = { name_plan: nameEn, duration_days: days, price_amount: price };
    const r = await run(initial ? 'plans/' + initial.id_plan : 'plans', initial ? 'PATCH' : 'POST', input);
    if (r.ok) { toast('success', t('saved')); onClose(); } else setError(t(r.error));
  };

  return (
    <Modal open title={initial ? t('edit_plan') : t('add_plan')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('plan_name')}><Input value={nameEn} onChange={(e) => setNameEn(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('duration')}><Input type="number" min={1} value={days} onChange={(e) => setDays(e.target.value)} /></Field>
          <Field label={t('price')}><Input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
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
