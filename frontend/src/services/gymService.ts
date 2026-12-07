import type { DbState, MembershipStatus, PlanEntity, SubscriptionEntity } from '../types';
import { addDays, remainingDays, todayStr } from '../utils/date';

export const statusOf = (subscription: SubscriptionEntity) => subscription.status;

export const currentSub = (db: DbState, memberId: string) =>
  db.subscriptions.find((s) => s.id_sub === String(db.current_subscriptions[memberId]));

export const currentSubs = (db: DbState) =>
  db.members.flatMap((member) => {
    const subscription = currentSub(db, member.id_member);
    return subscription ? [subscription] : [];
  });

export const memberStatus = (db: DbState, id: string): MembershipStatus | 'None' =>
  currentSub(db, id)?.status ?? 'None';

export const expiringSubs = (db: DbState) =>
  currentSubs(db).filter((s) => s.status === 'Expiring Soon').sort((a, b) => a.end_date.localeCompare(b.end_date));

export const renewalEnd = (sub: SubscriptionEntity, plan: PlanEntity) =>
  addDays(remainingDays(sub.end_date) >= 0 ? sub.end_date : todayStr(), plan.duration_days);

export const dashboardStats = (db: DbState) => {
  if (db.summary) return db.summary;
  const counts: Record<MembershipStatus, number> = { Active: 0, 'Expiring Soon': 0, Expired: 0, Frozen: 0, Cancelled: 0 };
  currentSubs(db).forEach((s) => { counts[s.status] += 1; });
  return { members: db.members.length, counts, revenue: 0, monthRevenue: 0, monthlyRevenue: {} as Record<string, number> };
};

export const subscriptionTypeKey = (type: SubscriptionEntity['type']) => 'type_' + type.toLowerCase();
