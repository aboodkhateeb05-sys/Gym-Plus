import { useState } from 'react';
import { useData } from '../store/DataContext';
import { useUi } from '../store/UiContext';
import { useI18n } from '../i18n';
import { renewalEnd } from '../services/gymService';
import type { SubscriptionEntity } from '../types';
import { Button, Modal } from './ui';

export type SubAction = 'renew' | 'freeze' | 'resume' | 'cancel';

/**
 * Shared confirmation flow for renew / freeze / resume / cancel.
 * Pages call request(kind, sub) and render the returned `dialog`.
 */
export function useSubscriptionActions() {
  const { db, run, saving } = useData();
  const { t } = useI18n();
  const { toast } = useUi();
  const [pending, setPending] = useState<{ kind: SubAction; sub: SubscriptionEntity } | null>(null);

  const message = (kind: SubAction, sub: SubscriptionEntity) => {
    const member = db.members.find((m) => m.id_member === sub.id_member);
    const plan = db.plans.find((p) => p.id_plan === sub.id_plan);
    const name = member?.name_full ?? sub.id_member;
    const planName = plan ? (plan.name_plan) : sub.id_plan;
    if (kind === 'renew') return t('msg_renew', { plan: planName, name, end: plan ? renewalEnd(sub, plan) : '-' });
    if (kind === 'freeze') return t('msg_freeze', { name });
    if (kind === 'resume') return t('msg_resume', { name });
    return t('msg_cancel', { name });
  };

  const exec = async () => {
    if (!pending) return;
    const { kind, sub } = pending;
    const path = 'subscriptions/' + sub.id_sub;
    const r = kind === 'cancel' ? await run(path, 'DELETE') : await run(path + '/' + kind, 'PATCH');
    if (r.ok) toast('success', t(`done_${kind}`));
    else toast('error', t(r.error));
    setPending(null);
  };

  const dialog = pending ? (
    <Modal open title={t('confirm_title')} onClose={() => setPending(null)}>
      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{message(pending.kind, pending.sub)}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button onClick={() => setPending(null)}>{t('cancel')}</Button>
        <Button disabled={saving} variant={pending.kind === 'cancel' ? 'danger' : 'primary'} onClick={exec}>{t('confirm')}</Button>
      </div>
    </Modal>
  ) : null;

  return {
    request: (kind: SubAction, sub: SubscriptionEntity) => setPending({ kind, sub }),
    dialog,
  };
}
