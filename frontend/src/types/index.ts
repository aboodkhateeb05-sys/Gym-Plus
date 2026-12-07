export type UserRole = 'Admin' | 'User';
export type EntityStatus = 'Active' | 'Inactive';
export type MembershipStatus = 'Active' | 'Expiring Soon' | 'Expired' | 'Frozen' | 'Cancelled';
export type SubscriptionType = 'New' | 'Renewal' | 'Freeze' | 'Cancel';
export type Lang = 'en' | 'ar';
export type Theme = 'light' | 'dark';

export interface UserEntity {
  id_user: string;
  name_full: string;
  username: string;
  role: UserRole;
}

export interface PlanEntity {
  id_plan: string;
  name_plan: string;
  duration_days: number;
  price_amount: number;
  status: EntityStatus;
}

export interface MemberEntity {
  id_member: string;
  name_full: string;
  phone: string;
  join_date: string;
  expiry_date: string | null;
  status: MembershipStatus;
}

export interface SubscriptionEntity {
  id_sub: string;
  id_member: string;
  id_plan: string;
  id_user: string;
  type: SubscriptionType;
  start_date: string;
  end_date: string;
  amount_paid: number;
  status: MembershipStatus;
  created_at: string;
}

export interface Summary {
  members: number;
  counts: Record<MembershipStatus, number>;
  revenue: number;
  monthRevenue: number;
  monthlyRevenue: Record<string, number>;
}

export interface DbState {
  users: UserEntity[];
  plans: PlanEntity[];
  members: MemberEntity[];
  subscriptions: SubscriptionEntity[];
  current_subscriptions: Record<string, number>;
  summary: Summary | null;
}
