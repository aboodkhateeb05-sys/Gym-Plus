import type { DbState, MemberEntity, UserEntity } from '../types';

type ApiMember = Omit<MemberEntity, 'id_member'> & { id_member: number };
type ApiUser = Omit<UserEntity, 'id_user'> & { id_user: number };
type ApiPlan = Omit<DbState['plans'][number], 'id_plan' | 'price_amount'> & { id_plan: number; price_amount: string };
type ApiSubscription = Omit<DbState['subscriptions'][number], 'id_sub' | 'id_member' | 'id_user' | 'id_plan' | 'amount_paid'> & {
  id_sub: number; id_member: number; id_user: number; id_plan: number; amount_paid: string;
};
type ApiState = Omit<DbState, 'users' | 'plans' | 'members' | 'subscriptions'> & {
  users: ApiUser[];
  plans: ApiPlan[];
  members: ApiMember[];
  subscriptions: ApiSubscription[];
};

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T>(path: string, method = 'GET', body?: unknown, signal?: AbortSignal): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET') {
    const csrf = document.cookie.split('; ').find((entry) => entry.startsWith('XSRF-TOKEN='));
    if (csrf) headers['X-XSRF-TOKEN'] = decodeURIComponent(csrf.slice('XSRF-TOKEN='.length));
  }
  const response = await fetch('/api/v1/' + path, {
    method, headers, credentials: 'same-origin', cache: 'no-store', signal,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) {
    const message = payload?.data?.message ?? payload?.message;
    throw new ApiError(response.status, typeof message === 'string' && /^[a-z_]+$/.test(message)
      ? message : response.status === 422 ? 'invalid_value' : response.status === 419 ? 'session_expired' : 'err_server');
  }
  return payload.data as T;
}

const userFromApi = (user: ApiUser): UserEntity => ({ ...user, id_user: String(user.id_user) });
const memberFromApi = (member: ApiMember): MemberEntity => ({ ...member, id_member: String(member.id_member) });

export async function getSession() {
  const result = await api<ApiUser | { message: string }>('session');
  return 'id_user' in result ? userFromApi(result) : null;
}

export async function signIn(username: string, password: string) {
  return userFromApi(await api<ApiUser>('session', 'POST', { username, password }));
}

export async function searchMembers(term: string, signal: AbortSignal) {
  return (await api<ApiMember[]>('members?q=' + encodeURIComponent(term), 'GET', undefined, signal)).map(memberFromApi);
}

export async function getDashboard(): Promise<DbState> {
  const data = await api<ApiState>('dashboard');
  return {
    ...data,
    users: data.users.map(userFromApi),
    members: data.members.map(memberFromApi),
    plans: data.plans.map((p) => ({ ...p, id_plan: String(p.id_plan), price_amount: Number(p.price_amount) })),
    subscriptions: data.subscriptions.map((s) => ({
      ...s, id_sub: String(s.id_sub), id_member: String(s.id_member), id_user: String(s.id_user),
      id_plan: String(s.id_plan), amount_paid: Number(s.amount_paid),
    })),
  };
}

export const errorKey = (error: unknown) => error instanceof ApiError ? error.message : 'err_server';
